import { decodeEntities } from "@/lib/connectors/expat-dakar";
import { immoPrice, immoType } from "@/lib/connectors/immobilier-sn";
import { htmlToText, type Connector, type ParsedListing } from "@/lib/connectors/types";

/**
 * RIM Sénégal (rimsenegal.com) — agency since 1956, ~160 ads (Nov 2026), Pagesimmo back-office.
 * /nos-biens embeds the whole catalogue as `allProperties = [...]` (the page reveals it on scroll):
 * reference, categorie, transaction (Location | Vente), price ("150000 F CFA"), description, images,
 * date_creation, localisation.quartier, nbchambres, nbpieces, surface. One request = every ad.
 * The agent's name / email per ad are staff data: not stored (agency name only). lat/lng are "0".
 */
const BASE = "https://www.rimsenegal.com";

type RimProperty = {
  id?: string;
  reference?: string;
  categorie?: string;
  transaction?: string;
  price?: string;
  description?: string;
  images?: string[];
  date_creation?: string;
  localisation?: { ville?: string; quartier?: string };
  nbchambres?: string;
  nbpieces?: string;
  surface?: string;
};

const n = (v?: string) => (v && /^\d+(?:[.,]\d+)?$/.test(v.trim()) ? Number(v.replace(",", ".")) || null : null);
const titleCase = (s: string) => s.toLowerCase().replace(/(^|[\s-])\p{L}/gu, (m) => m.toUpperCase());

export function parseRimIndex(html: string): ParsedListing[] {
  const m = html.match(/allProperties\s*=\s*(\[[\s\S]*?\}\]);/);
  if (!m) return [];
  let items: RimProperty[];
  try {
    items = JSON.parse(m[1]);
  } catch {
    return [];
  }
  return items.flatMap((p) => {
    const ref = p.reference ?? p.id;
    if (!ref) return [];
    const description = htmlToText(decodeEntities(p.description ?? "")) || null;
    const cat = (p.categorie ?? "").toLowerCase();
    let propertyType = immoType(cat, description ?? "") ?? immoType(description, description ?? "");
    if (/fonds commerce/.test(cat)) propertyType = "commercial";
    const quartier = p.localisation?.quartier?.trim() ? titleCase(p.localisation.quartier.trim()) : null;
    const ville = p.localisation?.ville && !/^s[ée]n[ée]gal$/i.test(p.localisation.ville) ? titleCase(p.localisation.ville) : null;
    const posted = p.date_creation ? new Date(`${p.date_creation}T00:00:00Z`) : null;
    const surface = n(p.surface);
    const title = [p.categorie && titleCase(p.categorie), p.transaction === "Vente" ? "à vendre" : "à louer", quartier && `— ${quartier}`].filter(Boolean).join(" ");
    return [
      {
        externalId: ref,
        url: `${BASE}/nos-biens/${ref}`,
        title,
        transaction: p.transaction === "Vente" ? "SALE" : p.transaction === "Location" ? "RENT" : "UNKNOWN",
        propertyType,
        priceXof: immoPrice(p.price),
        priceRaw: p.price ?? null,
        surfaceM2: surface,
        bedrooms: n(p.nbchambres),
        city: ville ?? (quartier ? "Dakar" : null),
        locationRaw: [quartier, ville].filter(Boolean).join(", ") || null,
        sellerName: "RIM Sénégal",
        postedAt: posted && !Number.isNaN(posted.getTime()) ? posted : null,
        detail: {
          description,
          rooms: n(p.nbpieces),
          bedrooms: n(p.nbchambres),
          bathrooms: null,
          surfaceM2: surface,
          photoCount: Array.isArray(p.images) ? p.images.length : null,
          locationRaw: [quartier, ville].filter(Boolean).join(", ") || null,
          sellerPhone: null,
        },
      },
    ];
  });
}

export const rimSenegal: Connector = {
  slug: "rim-senegal",
  // The whole catalogue is on one page; page 2 → same URL → the crawl ends.
  pageUrl: () => `${BASE}/nos-biens`,
  parseIndex: (html) => parseRimIndex(html),
};
