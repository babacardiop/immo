import type { Transaction } from "@prisma/client";
import { decodeEntities } from "@/lib/connectors/expat-dakar";
import { immoType } from "@/lib/connectors/immobilier-sn";
import { htmlToText, surfaceFromText, type Connector, type ParsedDetail, type ParsedListing } from "@/lib/connectors/types";
import { normalizePhone } from "@/lib/privacy/phone";

/**
 * Generic connector for sites that list every ad in a sitemap and describe each ad page with a
 * schema.org RealEstateListing JSON-LD (OroSira Immo, Diaspora.immo… Nov 2026).
 * Index = sitemap <loc> matching `adPath` (title / type / transaction guessed from the slug when
 * it is readable). Ad page = JSON-LD: name, offers.price/priceCurrency, address, geo, floorSize,
 * numberOfRooms, datePosted, image[], seller.name / seller.telephone.
 */
const EUR_TO_XOF = 655.957;

type JsonLdDetail = ParsedDetail & {
  title?: string | null;
  transaction?: Transaction;
  propertyType?: string | null;
  priceXof?: bigint | null;
  priceRaw?: string | null;
  city?: string | null;
  lat?: number | null;
  lng?: number | null;
};

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function guessTransaction(text: string): Transaction {
  const t = fold(text);
  if (/\b(a louer|location|louer|bail|for rent)\b/.test(t)) return "RENT";
  if (/\b(a vendre|vente|vendre|cession|for sale)\b/.test(t)) return "SALE";
  return "UNKNOWN";
}

export function parseSitemapAds(xml: string, adPath: RegExp): ParsedListing[] {
  const out: ParsedListing[] = [];
  const seen = new Set<string>();
  for (const [, loc] of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) {
    const m = loc.match(adPath);
    if (!m || seen.has(m[1])) continue;
    seen.add(m[1]);
    const words = /[a-z]{3,}-[a-z]{3,}/.test(m[1]) ? m[1].replace(/-/g, " ") : "";
    out.push({
      externalId: m[1],
      url: loc,
      title: null,
      transaction: guessTransaction(words),
      propertyType: words ? immoType(words, words) : null,
      priceXof: null,
      priceRaw: null,
      surfaceM2: null,
      bedrooms: null,
      city: null,
      locationRaw: null,
      sellerName: null,
      postedAt: null,
    });
  }
  return out;
}

type Ld = Record<string, any>;

function findListing(html: string): Ld | null {
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1]);
      const nodes: Ld[] = Array.isArray(j) ? j : j["@graph"] ?? [j];
      const hit = nodes.find((n) => n?.["@type"] === "RealEstateListing" || (Array.isArray(n?.["@type"]) && n["@type"].includes("RealEstateListing")));
      if (hit) return hit;
    } catch {
      /* ignore malformed blocks */
    }
  }
  return null;
}

const count = (v: unknown) => (typeof v === "number" && v >= 0 ? v : typeof v === "string" && /^\d+$/.test(v) ? Number(v) : null);

export function parseJsonLdDetail(html: string): JsonLdDetail {
  const ld = findListing(html) ?? {};
  // Some sites (Mon Agent Immo) put the property itself under `about` (Accommodation / House…).
  const inner: Ld = ld.about && typeof ld.about === "object" ? ld.about : {};
  const title = typeof ld.name === "string" ? decodeEntities(ld.name).trim() || null : null;
  const description = typeof ld.description === "string" ? htmlToText(ld.description) : null;
  const offers = ld.offers ?? inner.offers;
  const offer = Array.isArray(offers) ? offers[0] : offers ?? {};
  const price = Number(offer?.price);
  const cur = String(offer?.priceCurrency ?? "XOF").toUpperCase();
  const priceXof = Number.isFinite(price) && price >= 1000 ? BigInt(Math.round(cur === "EUR" ? price * EUR_TO_XOF : price)) : null;
  // address directly on the listing (OroSira) or on contentLocation (Diaspora.immo: name = "Quartier, Ville").
  const addr = ld.address ?? ld.contentLocation?.address ?? inner.address ?? {};
  const city = typeof addr.addressLocality === "string" ? addr.addressLocality : null;
  const placeName = typeof ld.contentLocation?.name === "string" ? ld.contentLocation.name : null;
  const area = placeName ?? (typeof addr.addressRegion === "string" && addr.addressRegion ? addr.addressRegion : null);
  const size = Number((ld.floorSize ?? inner.floorSize)?.value);
  const posted = typeof ld.datePosted === "string" ? new Date(ld.datePosted.length === 10 ? `${ld.datePosted}T00:00:00Z` : ld.datePosted) : null;
  const seller = ld.seller ?? ld.offers?.seller ?? {};
  const tel = typeof seller.telephone === "string" ? seller.telephone : html.match(/href="tel:([+\d\s]+)"/)?.[1];
  const lat = Number((ld.geo ?? inner.geo)?.latitude);
  const lng = Number((ld.geo ?? inner.geo)?.longitude);
  let propertyType = immoType(title, title ?? "");
  let transaction = guessTransaction(`${title ?? ""} ${description?.slice(0, 200) ?? ""}`);
  if (transaction === "UNKNOWN" && typeof inner.additionalType === "string") transaction = guessTransaction(inner.additionalType);
  // Land is (almost) never let: default it to sale.
  if (transaction === "UNKNOWN" && propertyType === "terrain") transaction = "SALE";
  if (propertyType === "appartement" && /meubl/i.test(title ?? "")) propertyType = "appartement-meuble";
  return {
    title,
    ...(transaction !== "UNKNOWN" ? { transaction } : {}),
    propertyType,
    priceXof,
    priceRaw: Number.isFinite(price) ? `${price} ${cur}` : null,
    city,
    ...(Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 ? { lat, lng } : {}),
    description,
    rooms: count(ld.numberOfRooms ?? inner.numberOfRooms),
    bedrooms: count(ld.numberOfBedrooms ?? inner.numberOfBedrooms),
    bathrooms: count(ld.numberOfBathroomsTotal ?? inner.numberOfBathroomsTotal),
    surfaceM2: Number.isFinite(size) && size > 0 ? size : (surfaceFromText(title) ?? surfaceFromText(description)),
    photoCount: Array.isArray(ld.image) ? ld.image.length : null,
    locationRaw: placeName ?? ([area, city].filter(Boolean).join(", ") || null),
    sellerPhone: normalizePhone(tel?.replace(/\s/g, "")),
    sellerName: typeof seller.name === "string" ? seller.name : null,
    postedAt: posted && !Number.isNaN(posted.getTime()) ? posted : undefined,
    ...(/SoldOut|OutOfStock|Discontinued/i.test(String(offer?.availability ?? "")) ? { unavailable: true } : {}),
  };
}

type SitemapOptions = {
  /** More sitemap files (page N → sitemaps[N-1]); the first one is `sitemapUrl`. */
  more?: string[];
  /** Sitemap URLs that are certainly not ads. */
  exclude?: RegExp;
  /** The sitemap mixes ads with other pages: a page without RealEstateListing JSON-LD is dropped. */
  dropNonAds?: boolean;
};

export function jsonLdSitemapConnector(slug: string, sitemapUrl: string, adPath: RegExp, opts: SitemapOptions = {}): Connector {
  const maps = [sitemapUrl, ...(opts.more ?? [])];
  return {
    slug,
    // One page per sitemap file; past the last one → same URL again → nothing new → the crawl ends.
    pageUrl: (page) => maps[Math.min(Math.max(page, 1), maps.length) - 1],
    parseIndex: (xml) => parseSitemapAds(xml, adPath).filter((l) => !opts.exclude?.test(l.url)),
    parseDetail: (html) => (opts.dropNonAds && !findListing(html) ? { ...EMPTY_DETAIL, notAnAd: true } : parseJsonLdDetail(html)),
    ...(maps.length > 1 ? { continueOnEmpty: true } : {}),
  };
}

const EMPTY_DETAIL: ParsedDetail = { description: null, rooms: null, bedrooms: null, bathrooms: null, surfaceM2: null, photoCount: null, locationRaw: null, sellerPhone: null };

export const oroSira = jsonLdSitemapConnector("orosira-sn", "https://immo.orosira.com/sitemap.xml", /\/fr\/property\/([0-9a-f-]{36})\/?$/);

/** Diaspora.immo — 48 ads (Nov 2026). The site's own WhatsApp (wa.me/33…) is in the header; the ad's tel: is the advertiser. */
export const diasporaImmo = jsonLdSitemapConnector("diaspora-immo", "https://diaspora.immo/sitemap.xml", /\/fr\/annonce\/([a-z0-9-]+)\/?$/);

/**
 * Mon Agent Immo (monagentimmo.net, Joomla OS Property) — ~1 500 URLs in the 4SEO sitemaps, mixed with
 * category / tag / service pages. Ad pages: RealEstateListing JSON-LD with the property under `about`
 * (bedrooms, bathrooms, geo, address, offers.price XOF, availability SoldOut = already let / sold).
 * No phone on ad pages (agency switchboard only).
 */
export const monAgentImmo = jsonLdSitemapConnector("monagentimmo", "https://monagentimmo.net/sitemap.fr-FR.4seo.1.xml", /^https:\/\/monagentimmo\.net\/([a-z0-9-]+)$/, {
  more: ["https://monagentimmo.net/sitemap.fr-FR.4seo.2.xml"],
  exclude: /\/(\d+-[a-z-]+|liste-des-proprietes[a-z0-9-]*|[a-z-]*-au-senegal|agent-immobilier[a-z0-9-]*|faire-gerer[a-z0-9-]*|blog[a-z0-9-]*|contact[a-z-]*|a-propos[a-z-]*|mentions[a-z-]*|politique[a-z-]*|estimation[a-z-]*|gestion[a-z-]*|recrutement[a-z-]*|nos-[a-z-]*)$/,
  dropNonAds: true,
});
