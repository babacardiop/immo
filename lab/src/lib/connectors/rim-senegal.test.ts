import { describe, expect, it } from "vitest";
import { parseRimIndex, rimSenegal } from "@/lib/connectors/rim-senegal";

const props = [
  { id: "1603AS", reference: "1603AS", categorie: "APPARTEMENT", transaction: "Location", price: "1300000 F CFA", description: "Appartement meublé de 120M² à louer", images: ["a", "b"], date_creation: "2025-09-02", localisation: { ville: "DAKAR", quartier: "Centre Ville", latitude: "0", longitude: "0" }, nbchambres: "1", nbpieces: "2", surface: "120", agent: { email: "staff@rimsenegal.com", name: "X", phone: "" } },
  { id: "4920SC", reference: "4920SC", categorie: "FONDS COMMERCE", transaction: "Vente", price: "25000000 F CFA", description: "Restaurant", images: [], date_creation: "2026-01-10", localisation: { ville: "SENEGAL", quartier: "Almadies" }, nbchambres: "", nbpieces: "", surface: "" },
];
const html = `<script>const propertiesPerPage = 20; const allProperties = ${JSON.stringify(props)}; window.addEventListener('scroll', function() {});</script>`;

describe("rim-senegal", () => {
  it("reads the embedded catalogue, never the staff contact", () => {
    const [a, b] = parseRimIndex(html);
    expect(a).toMatchObject({
      externalId: "1603AS",
      url: "https://www.rimsenegal.com/nos-biens/1603AS",
      title: "Appartement à louer — Centre Ville",
      transaction: "RENT",
      propertyType: "appartement-meuble",
      priceXof: 1_300_000n,
      surfaceM2: 120,
      bedrooms: 1,
      city: "Dakar",
      locationRaw: "Centre Ville, Dakar",
      sellerName: "RIM Sénégal",
      postedAt: new Date("2025-09-02T00:00:00Z"),
      detail: { rooms: 2, photoCount: 2, sellerPhone: null },
    });
    expect(JSON.stringify(a, (_, v) => (typeof v === "bigint" ? String(v) : v))).not.toContain("staff@");
    expect(b).toMatchObject({ transaction: "SALE", propertyType: "commercial", city: "Dakar", locationRaw: "Almadies", surfaceM2: null });
    expect(rimSenegal.pageUrl(1)).toBe(rimSenegal.pageUrl(2));
  });
});
