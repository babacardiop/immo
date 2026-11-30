import { decodeEntities } from "@/lib/connectors/expat-dakar";
import { immoPrice, immoType } from "@/lib/connectors/immobilier-sn";
import { htmlToText, type Connector, type ParsedDetail, type ParsedListing } from "@/lib/connectors/types";

/**
 * Immo-Sénégal (immo-senegal.com) — aggregator of synced agency feeds (refs "IMP-…", "M13-…"),
 * ~157 ads (Nov 2026). Index /immobilier?page=N, 12 cards: data-contrat (vente|location),
 * type tag, place tag, "250 m²", "4 ch.", price "… Fcfa / mois".
 * Ad pages carry no phone (contact form only) → index only.
 * ToS: none published (probe 2026-11). robots.txt allows.
 */
const BASE = "https://www.immo-senegal.com";

const strip = (s: string) => decodeEntities(s.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();

export function parseImmoSenegalIndex(html: string): ParsedListing[] {
  const out: ParsedListing[] = [];
  for (const card of html.split('<article class="c-carte c-carte--annonce').slice(1)) {
    const m = card.match(/href="(https:\/\/www\.immo-senegal\.com\/immobilier\/bien\/(\d+)\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/);
    if (!m) continue;
    const contrat = card.match(/data-contrat="([a-z]+)"/)?.[1];
    const tags = [...card.matchAll(/class="c-carte__tag( c-carte__tag--lieu)? badge">([\s\S]*?)<\/span>/g)];
    const typeTag = tags.find((t) => !t[1])?.[2];
    const place = tags.find((t) => t[1])?.[2];
    const title = strip(m[3]) || null;
    const priceRaw = strip(card.match(/c-prix__montant">([\s\S]*?)<\/p>/)?.[1] ?? "").replace(/\s*🇸🇳/u, "") || null;
    const surface = card.match(/bi-aspect-ratio[^>]*><\/i>\s*([\d.,]+)\s*m²/)?.[1];
    const ch = card.match(/bi-door-open[^>]*><\/i>\s*(\d+)\s*ch\./)?.[1];
    const typeText = strip(typeTag ?? "") || title;
    let propertyType = immoType(typeText, title ?? "");
    if (propertyType === "appartement" && /meubl/i.test(`${typeText} ${title}`)) propertyType = "appartement-meuble";
    const city = place ? strip(place) : null;
    out.push({
      externalId: m[2],
      url: m[1],
      title,
      transaction: contrat === "vente" ? "SALE" : contrat === "location" ? "RENT" : "UNKNOWN",
      propertyType,
      priceXof: immoPrice(priceRaw),
      priceRaw,
      surfaceM2: surface ? Number(surface.replace(",", ".")) : null,
      bedrooms: ch ? Number(ch) : null,
      city,
      locationRaw: city,
      sellerName: null,
      postedAt: null,
    });
  }
  return out;
}

/**
 * Ad page: chips c-options__item--surface|terrain|chambres (first list = this ad, later ones = similar ads),
 * "N photos", agency badge (bi-buildings), description = accroche + .content.cotinymce. No phone (contact form).
 */
export function parseImmoSenegalDetail(html: string): ParsedDetail {
  const chips = new Map<string, string>();
  for (const m of html.matchAll(/c-options__item--(\w+) badge">\s*<i[^>]*><\/i>([^<]*)</g)) if (!chips.has(m[1])) chips.set(m[1], m[2].trim());
  const n = (v?: string) => Number(v?.replace(/[\s ]/g, "").match(/^(\d+)/)?.[1]) || null;
  const accroche = html.match(/<p class="c-fiche__accroche[^"]*">([\s\S]*?)<\/p>/)?.[1];
  const body = html.match(/<div class="content cotinymce">([\s\S]*?)<\/div>\s*<\/div>/)?.[1];
  const description = decodeEntities([accroche, body].map((x) => htmlToText(x ?? "") ?? "").filter(Boolean).join("\n")) || null;
  const agency = html.match(/bi-buildings[^>]*><\/i>\s*<a[^>]*>([^<]+)<\/a>/)?.[1];
  return {
    description,
    rooms: null,
    bedrooms: n(chips.get("chambres")),
    bathrooms: null,
    surfaceM2: n(chips.get("surface")) ?? n(chips.get("terrain")),
    photoCount: Number(html.match(/<\/i>(\d+) photos?\s*<\/a>/)?.[1]) || null,
    locationRaw: null,
    sellerPhone: null,
    ...(agency ? { sellerName: decodeEntities(agency).trim() } : {}),
  };
}

export const immoSenegal: Connector = {
  slug: "immo-senegal",
  pageUrl: (page) => (page <= 1 ? `${BASE}/immobilier` : `${BASE}/immobilier?page=${page}`),
  parseIndex: (html) => parseImmoSenegalIndex(html),
  parseDetail: parseImmoSenegalDetail,
};
