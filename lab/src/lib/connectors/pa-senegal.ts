import { decodeEntities } from "@/lib/connectors/expat-dakar";
import { immoPrice, immoTransaction, immoType } from "@/lib/connectors/immobilier-sn";
import { htmlToText, surfaceFromText, type Connector, type ParsedDetail, type ParsedListing } from "@/lib/connectors/types";

/**
 * PA Sénégal (pa-senegal.com) — generalist classifieds, real-estate section
 * /immobilier/?page=N (30 cards per page, ~6 pages in Nov 2026).
 *
 * ToS (/conditions.php, read 24/11/2026): no clause on automated access.
 * robots.txt: allows * except /photos/, /numero_image.php, /phoneNumber.png… →
 * phones are images behind disallowed URLs: we never fetch them.
 * Server-side rate limit "6 hits/min per /24, ban 2h" (robots comments) → 12 s
 * between requests. Cards carry price, title, place, date. Ad page: .sn-specs rows (Ville, Publiée le),
 * .sn-desc (first sentence is site boilerplate "Logement ou bien situé à … Déposée le …"),
 * "Annonceur · particulier|professionnel". No phone (image behind a disallowed URL). Removed ads = 410.
 */
const BASE = "https://www.pa-senegal.com";

const strip = (s: string) => decodeEntities(s.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();

/** "11/12/2024" → Date (UTC). */
export function parsePaDate(raw: string | null | undefined): Date | null {
  const m = raw?.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  return m ? new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])) : null;
}

export function parsePaIndex(html: string): ParsedListing[] {
  const out: ParsedListing[] = [];
  for (const card of html.split('<article class="sn-card"').slice(1)) {
    const href = card.match(/class="sn-card__link" href="([^"]+)"/)?.[1];
    if (!href) continue;
    // /annonce/<city-slug>/<id>/<slug>.html
    const m = href.match(/^\/annonce\/([^/]+)\/([^/]+)\//);
    if (!m) continue;
    const title = strip(card.match(/sn-card__title">([\s\S]*?)<\/div>/)?.[1] ?? "") || null;
    const priceRaw = strip(card.match(/sn-card__price">([\s\S]*?)<\/div>/)?.[1] ?? "") || null;
    const loc = strip(card.match(/class="loc">([\s\S]*?)<\/span>/)?.[1] ?? "").replace(/^📍\s*/, "") || null;
    const date = card.match(/class="cat">([\s\S]*?)<\/span>/)?.[1];
    const citySlug = m[1] === "senegal" ? null : m[1];
    out.push({
      externalId: m[2],
      url: BASE + href,
      title,
      transaction: immoTransaction(null, title ?? "", priceRaw ?? ""),
      propertyType: immoType(title, title ?? ""),
      priceXof: immoPrice(priceRaw),
      priceRaw,
      surfaceM2: surfaceFromText(title),
      bedrooms: null,
      city: citySlug ? citySlug.charAt(0).toUpperCase() + citySlug.slice(1) : null,
      locationRaw: loc,
      sellerName: null,
      postedAt: parsePaDate(date),
    });
  }
  return out;
}

function spec(html: string, k: string): string | null {
  const m = html.match(new RegExp(`<span class="k">${k}</span><span class="v"[^>]*>([^<]*)</span>`));
  return m ? strip(m[1]) || null : null;
}

export function parsePaDetail(html: string): ParsedDetail {
  const rawDesc = html.match(/<div class="sn-desc">\s*<h3>Description<\/h3>([\s\S]*?)<\/div>/)?.[1];
  const description = decodeEntities(htmlToText(rawDesc?.replace(/^\s*Logement ou bien situé[^<]*?Déposée le \d{2}\/\d{2}\/\d{4}\.\s*(<br\s*\/?>\s*)*/, "")) ?? "") || null;
  const gallery = html.match(/<div class="sn-gallery">([\s\S]*?)<!-- Fiche technique -->/)?.[1] ?? "";
  const photos = new Set([...gallery.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1])).size;
  const seller = html.match(/Annonceur · <b>([^<]+)<\/b>/)?.[1]?.trim().toLowerCase();
  const posted = parsePaDate(spec(html, "Publiée le"));
  return {
    description,
    rooms: null,
    bedrooms: Number(description?.match(/(\d+)\s*chambres?/i)?.[1]) || null,
    bathrooms: null,
    surfaceM2: surfaceFromText(description),
    photoCount: photos,
    locationRaw: spec(html, "Ville"),
    sellerPhone: null,
    ...(posted ? { postedAt: posted } : {}),
    ...(seller ? { sellerName: seller === "particulier" ? null : "Professionnel" } : {}),
  };
}

export const paSenegal: Connector = {
  slug: "pa-senegal",
  pageUrl: (page) => (page <= 1 ? `${BASE}/immobilier/` : `${BASE}/immobilier/?page=${page}`),
  parseIndex: (html) => parsePaIndex(html),
  minDelayMs: 12_000,
  parseDetail: parsePaDetail,
};
