import { describe, expect, it } from "vitest";
import { altis, immobilierAuSenegal, parseHouzezIndex, parseRealHomesIndex } from "@/lib/connectors/wp-themes";

const terms = (...t: [string, string][]) => [t.map(([taxonomy, name]) => ({ taxonomy, name }))];

describe("RealHomes REST (immobilier-au-senegal)", () => {
  const dakarDefault = { latitude: "14.7152572", longitude: "-17.4326392" };
  const item = (id: number, meta: object, t: [string, string][], title: string) => ({
    id,
    link: `https://immobilier-au-senegal.com/bien/${id}/`,
    date_gmt: "2026-11-19T09:48:35",
    title: { rendered: title },
    content: { rendered: "<p>À vendre Ferme agricole &#8211; équipée</p>" },
    property_meta: { REAL_HOMES_property_location: dakarDefault, ...meta },
    _embedded: { "wp:term": terms(...t) },
  });
  const json = JSON.stringify([
    item(1, { REAL_HOMES_property_price: "32000000", REAL_HOMES_property_lot_size: "15000", REAL_HOMES_property_address: "Sénégal, Ndianda", REAL_HOMES_property_images: [{}, {}, {}] }, [["property-type", "Terrains"], ["property-status", "À vendre"]], "Terrain de 15.000 m² à Ndianda"),
    item(2, { REAL_HOMES_property_price: "450000", REAL_HOMES_property_price_postfix: "/mois", REAL_HOMES_property_bedrooms: "3", REAL_HOMES_property_size: "120" }, [["property-type", "Appartements"], ["property-status", "À louer"]], "Appartement meublé à Ngor"),
    item(3, {}, [], "Villa"),
  ]);
  it("reads price, sizes, terms and the full ad, ignoring theme-default coordinates", () => {
    const [a, b] = parseRealHomesIndex(json);
    expect(a).toMatchObject({
      externalId: "1",
      transaction: "SALE",
      propertyType: "terrain",
      priceXof: 32_000_000n,
      surfaceM2: 15000,
      city: "Ndianda",
      locationRaw: "Ndianda",
      postedAt: new Date("2026-11-19T09:48:35Z"),
      detail: { description: "À vendre Ferme agricole – équipée", photoCount: 3 },
    });
    expect(a.lat).toBeUndefined();
    expect(b).toMatchObject({ transaction: "RENT", propertyType: "appartement-meuble", priceXof: 450_000n, priceRaw: "450000 /mois", bedrooms: 3, surfaceM2: 120 });
    expect(immobilierAuSenegal.pageUrl(2)).toBe("https://www.immobilier-au-senegal.com/wp-json/wp/v2/properties?per_page=100&page=2&_embed=wp:term");
  });
});

describe("Houzez REST (altis)", () => {
  const json = JSON.stringify([
    {
      id: 22161,
      link: "https://altisimmobilier.com/property/f2-liberte-1/",
      date_gmt: "2026-11-03T09:55:22",
      title: { rendered: "À LOUER &#8211; APPARTEMENT F2 À LIBERTÉ 1" },
      content: { rendered: "<p>Loyer : 1 600 000 FCFA / mois. Étages 2 et 3 : 850 000 FCFA/m²</p>" },
      property_meta: { fave_property_size: ["57"], fave_property_bedrooms: ["1"], fave_property_bathrooms: ["2"], fave_property_rooms: ["2"], fave_property_images: ["1", "2"], houzez_geolocation_lat: ["14.71"], houzez_geolocation_long: ["-17.46"] },
      _embedded: { "wp:term": terms(["property_status", "A LOUER"], ["property_type", "Appartement"], ["property_city", "Dakar"]) },
    },
  ]);
  it("reads array metas, takes the price from the text (not a per-m² figure)", () => {
    expect(parseHouzezIndex(json)[0]).toMatchObject({
      title: "À LOUER – APPARTEMENT F2 À LIBERTÉ 1",
      transaction: "RENT",
      propertyType: "appartement",
      priceXof: 1_600_000n,
      surfaceM2: 57,
      bedrooms: 1,
      city: "Dakar",
      lat: 14.71,
      lng: -17.46,
      detail: { rooms: 2, bathrooms: 2, photoCount: 2 },
    });
    expect(altis.slug).toBe("altis-immobilier");
  });
});
