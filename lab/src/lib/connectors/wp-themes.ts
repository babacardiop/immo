import { decodeEntities } from "@/lib/connectors/expat-dakar";
import { immoPrice, immoType } from "@/lib/connectors/immobilier-sn";
import { htmlToText, surfaceFromText, type Connector, type ParsedListing } from "@/lib/connectors/types";
import { wpTransaction } from "@/lib/connectors/wpresidence";

/**
 * Agencies on the WordPress real-estate themes RealHomes and Houzez (Nov 2026). Both expose every ad
 * in the public WP REST API (/wp-json/wp/v2/properties?per_page=100&page=N&_embed=wp:term) with its
 * custom fields in `property_meta` — price, sizes, bedrooms, address, images, full description — so the
 * index carries the ad-page fields too (`detail`) and no ad page is fetched.
 * Past the last page WP answers HTTP 400 (rest_post_invalid_page_number) → end of results.
 *  - RealHomes: REAL_HOMES_property_price / _size / _lot_size / _bedrooms / _bathrooms / _address / _images.
 *  - Houzez:    fave_property_price / _size / _bedrooms / _bathrooms / _rooms / _map_address / _images (arrays).
 * Coordinates are theme defaults on most ads (Dakar centre for RealHomes, Miami for Houzez): kept only
 * when inside Senegal and not shared by most ads of the page.
 */
const PER_PAGE = 100;

type WpTerm = { taxonomy: string; name: string };
type Meta = Record<string, unknown>;
type WpProperty = {
  id: number;
  link: string;
  date_gmt?: string;
  title?: { rendered?: string };
  content?: { rendered?: string };
  property_meta?: Meta;
  _embedded?: { "wp:term"?: WpTerm[][] };
};

const text = (s: string | undefined) => decodeEntities((s ?? "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
/** Houzez stores each meta as a one-element array, RealHomes as a scalar. */
const one = (v: unknown): string => (Array.isArray(v) ? String(v[0] ?? "") : v == null ? "" : typeof v === "object" ? "" : String(v)).trim();
const num = (v: unknown) => {
  const n = Number(one(v).replace(/[\s  ]/g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
};
const inSenegal = (lat: number, lng: number) => lat > 12 && lat < 16.8 && lng > -17.6 && lng < -11.3;

type Theme = {
  price: string;
  pricePostfix: string;
  size: string;
  lotSize: string;
  bedrooms: string;
  bathrooms: string;
  rooms: string;
  address: string;
  images: string;
  latLng: (m: Meta) => [number, number] | null;
};

const REALHOMES: Theme = {
  price: "REAL_HOMES_property_price",
  pricePostfix: "REAL_HOMES_property_price_postfix",
  size: "REAL_HOMES_property_size",
  lotSize: "REAL_HOMES_property_lot_size",
  bedrooms: "REAL_HOMES_property_bedrooms",
  bathrooms: "REAL_HOMES_property_bathrooms",
  rooms: "REAL_HOMES_property_rooms",
  address: "REAL_HOMES_property_address",
  images: "REAL_HOMES_property_images",
  latLng: (m) => {
    const l = m.REAL_HOMES_property_location as { latitude?: string; longitude?: string } | undefined;
    return l?.latitude && l.longitude ? [Number(l.latitude), Number(l.longitude)] : null;
  },
};

const HOUZEZ: Theme = {
  price: "fave_property_price",
  pricePostfix: "fave_property_price_postfix",
  size: "fave_property_size",
  lotSize: "fave_property_land",
  bedrooms: "fave_property_bedrooms",
  bathrooms: "fave_property_bathrooms",
  rooms: "fave_property_rooms",
  address: "fave_property_map_address",
  images: "fave_property_images",
  latLng: (m) => {
    const lat = num(m.houzez_geolocation_lat);
    const lng = Number(one(m.houzez_geolocation_long));
    return lat && Number.isFinite(lng) ? [lat, lng] : null;
  },
};

function parseWpThemeIndex(json: string, theme: Theme): ParsedListing[] {
  let items: WpProperty[];
  try {
    items = JSON.parse(json);
  } catch {
    return [];
  }
  if (!Array.isArray(items)) return [];
  // Theme-default coordinates are shared by most ads of a page: drop those.
  const coordCount = new Map<string, number>();
  for (const p of items) {
    const c = theme.latLng(p.property_meta ?? {});
    if (c) coordCount.set(c.join(), (coordCount.get(c.join()) ?? 0) + 1);
  }
  return items.map((p) => {
    const m = p.property_meta ?? {};
    const terms = (p._embedded?.["wp:term"] ?? []).flat();
    const term = (...tax: string[]) => terms.find((t) => tax.includes(t.taxonomy))?.name ?? null;
    const title = text(p.title?.rendered) || null;
    const description = decodeEntities(htmlToText(p.content?.rendered ?? null) ?? "") || null;
    const status = term("property-status", "property_status", "statuts-bien");
    const type = term("property-type", "property_type", "types-bien");
    const city = term("property-city", "property_city", "villes-bien");
    const address = text(one(m[theme.address])) || null;
    let propertyType = immoType(type ?? title, title ?? "") ?? immoType(title, title ?? "");
    if (propertyType === "appartement" && /meubl/i.test(`${type} ${title}`)) propertyType = "appartement-meuble";
    const postfix = text(one(m[theme.pricePostfix]));
    const rawPrice = one(m[theme.price]);
    // Houzez agencies often leave the price field empty and write it in the text.
    const textPrice = description?.match(/(\d{1,3}(?:[\s.  ]\d{3})+|\d{5,})\s*(?:F\s*CFA|FCFA|XOF|CFA|F\b)(?!\s*\/\s*m[²2])/i)?.[0];
    const priceRaw = rawPrice ? `${rawPrice}${postfix ? ` ${postfix}` : ""}` : (textPrice ?? null);
    const surface = num(m[theme.size]) ?? num(m[theme.lotSize]) ?? surfaceFromText(title);
    const c = theme.latLng(m);
    const ownCoords = c && inSenegal(c[0], c[1]) && (coordCount.get(c.join()) ?? 0) <= Math.max(2, items.length / 4);
    const images = m[theme.images];
    const posted = p.date_gmt ? new Date(`${p.date_gmt}Z`) : null;
    const location = [address?.replace(/^S[ée]n[ée]gal,\s*/i, ""), city].filter(Boolean).join(", ") || null;
    return {
      externalId: String(p.id),
      url: p.link,
      title,
      transaction: wpTransaction(status, type, title),
      propertyType,
      priceXof: rawPrice ? (num(rawPrice) && num(rawPrice)! >= 1000 ? BigInt(Math.round(num(rawPrice)!)) : null) : immoPrice(textPrice),
      priceRaw,
      surfaceM2: surface,
      bedrooms: num(m[theme.bedrooms]),
      city: city ?? address?.split(",").pop()?.trim() ?? null,
      locationRaw: location,
      sellerName: null,
      postedAt: posted && !Number.isNaN(posted.getTime()) ? posted : null,
      ...(ownCoords ? { lat: c![0], lng: c![1] } : {}),
      detail: {
        description,
        rooms: num(m[theme.rooms]),
        bedrooms: num(m[theme.bedrooms]),
        bathrooms: num(m[theme.bathrooms]),
        surfaceM2: surface,
        photoCount: Array.isArray(images) ? images.length : null,
        locationRaw: location,
        sellerPhone: null,
      },
    };
  });
}

export const parseRealHomesIndex = (json: string) => parseWpThemeIndex(json, REALHOMES);
export const parseHouzezIndex = (json: string) => parseWpThemeIndex(json, HOUZEZ);

export function wpThemeConnector(slug: string, base: string, theme: "realhomes" | "houzez"): Connector {
  return {
    slug,
    pageUrl: (page) => `${base}/wp-json/wp/v2/properties?per_page=${PER_PAGE}&page=${Math.max(page, 1)}&_embed=wp:term`,
    parseIndex: theme === "realhomes" ? parseRealHomesIndex : parseHouzezIndex,
  };
}

export const immobilierAuSenegal = wpThemeConnector("immobilier-au-senegal", "https://www.immobilier-au-senegal.com", "realhomes");
export const altis = wpThemeConnector("altis-immobilier", "https://altisimmobilier.com", "houzez");
