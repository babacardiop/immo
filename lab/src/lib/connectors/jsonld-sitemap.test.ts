import { describe, expect, it } from "vitest";
import { guessTransaction, monAgentImmo, oroSira, parseJsonLdDetail, parseSitemapAds } from "@/lib/connectors/jsonld-sitemap";

const ld = (o: object) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
const page =
  ld({ "@graph": [{ "@type": "Organization", name: "X" }] }) +
  ld({
    "@type": "RealEstateListing",
    name: "Terrain de 7,7 hectares - Thiès",
    description: "Belle parcelle",
    datePosted: "2026-11-18",
    address: { addressLocality: "Thiès", addressRegion: "Fandène" },
    geo: { latitude: 14.8, longitude: -16.86 },
    floorSize: { value: 77132 },
    image: ["a", "b"],
    offers: { price: "1735470000", priceCurrency: "XOF" },
    seller: { name: "Tterres", telephone: "+221785553030" },
  });

describe("jsonld-sitemap", () => {
  it("lists ads from the sitemap, dedup + path filter", () => {
    const xml = `<loc>https://immo.orosira.com/fr/property/f6d78933-cd48-4d07-9880-8adfe9e7e1e0</loc><loc>https://immo.orosira.com/fr/blog/x</loc>
<loc>https://immo.orosira.com/fr/property/f6d78933-cd48-4d07-9880-8adfe9e7e1e0</loc>`;
    const r = oroSira.parseIndex(xml);
    expect(r).toHaveLength(1);
    expect(r[0].externalId).toBe("f6d78933-cd48-4d07-9880-8adfe9e7e1e0");
    expect(parseSitemapAds("<loc>https://a.sn/bien/villa-a-louer-ngor/</loc>", /\/bien\/([a-z0-9-]+)\/?$/)[0]).toMatchObject({ transaction: "RENT", propertyType: "villa" });
  });
  it("reads the RealEstateListing JSON-LD (land defaults to sale)", () => {
    expect(parseJsonLdDetail(page)).toMatchObject({
      title: "Terrain de 7,7 hectares - Thiès",
      transaction: "SALE",
      propertyType: "terrain",
      priceXof: 1_735_470_000n,
      city: "Thiès",
      locationRaw: "Fandène, Thiès",
      lat: 14.8,
      lng: -16.86,
      surfaceM2: 77132,
      photoCount: 2,
      sellerPhone: "221785553030",
      sellerName: "Tterres",
      postedAt: new Date("2026-11-18T00:00:00Z"),
    });
  });
  it("reads contentLocation (Diaspora.immo) and the description's surface", () => {
    const html = ld({
      "@type": "RealEstateListing",
      name: "Terrain sis dans 1 zone résidentielle à keur Massar",
      description: "Terrain de 15 m sur 15 m soit 225 m2 situé en angle",
      offers: { price: 32000000, priceCurrency: "XOF" },
      contentLocation: { name: "Unité 12 Keur Massar, Dakar", address: { addressLocality: "Dakar" } },
    });
    expect(parseJsonLdDetail(html)).toMatchObject({ city: "Dakar", locationRaw: "Unité 12 Keur Massar, Dakar", surfaceM2: 225, transaction: "SALE" });
  });
  it("reads the property under `about`, flags SoldOut, drops non-ad sitemap pages (Mon Agent Immo)", () => {
    const html = ld({
      "@type": "RealEstateListing",
      name: "Villa à louer à Hann marinas Dakar",
      datePosted: "2019-09-04",
      about: {
        "@type": "Accommodation",
        additionalType: "À louer",
        numberOfBedrooms: 4,
        numberOfBathroomsTotal: 4,
        geo: { latitude: 14.70649, longitude: -17.43107 },
        address: { addressLocality: "Hann Marinas", addressRegion: "Dakar" },
        offers: { price: 450000, priceCurrency: "XOF", availability: "https://schema.org/SoldOut" },
      },
    });
    expect(monAgentImmo.parseDetail!(html)).toMatchObject({ transaction: "RENT", priceXof: 450_000n, bedrooms: 4, bathrooms: 4, lat: 14.70649, city: "Hann Marinas", unavailable: true });
    expect(monAgentImmo.parseDetail!(ld({ "@type": "BreadcrumbList" })).notAnAd).toBe(true);
    // Only connectors that opt in drop pages: OroSira keeps the row.
    expect(oroSira.parseDetail!(ld({ "@type": "BreadcrumbList" })).notAnAd).toBeUndefined();
    const xml = ["villa-a-louer-a-hann-marinas-dakar", "2-maison", "maison-a-louer-a-dakar-au-senegal", "faire-gerer-2"].map((s) => `<loc>https://monagentimmo.net/${s}</loc>`).join("");
    expect(monAgentImmo.parseIndex(xml).map((l) => l.externalId)).toEqual(["villa-a-louer-a-hann-marinas-dakar"]);
    // Past the last sitemap the URL repeats → ingest ends the crawl.
    expect([1, 2, 3].map((p) => monAgentImmo.pageUrl(p).match(/4seo\.(\d)\.xml$/)?.[1])).toEqual(["1", "2", "2"]);
  });
  it("guesses transaction", () => {
    expect(guessTransaction("Appartement F3 à louer")).toBe("RENT");
    expect(guessTransaction("Villa")).toBe("UNKNOWN");
  });
});
