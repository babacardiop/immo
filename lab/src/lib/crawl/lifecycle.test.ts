import { describe, expect, it } from "vitest";
import { redirectedAway, roughPrice } from "@/lib/crawl/ingest";

describe("redirectedAway", () => {
  it("same page (trailing slash, www, accents) = still online", () => {
    expect(redirectedAway("https://www.site.sn/bien/villa-ngor/", "https://site.sn/bien/villa-ngor")).toBe(false);
    expect(redirectedAway("https://site.sn/bien/caf%C3%A9", "https://site.sn/bien/café")).toBe(false);
  });
  it("renamed slug at the same depth = still online", () => {
    expect(redirectedAway("https://site.sn/annonces/villa-a-ngor-123", "https://site.sn/annonces/villa-a-ngor-pieds-dans-eau-123")).toBe(false);
  });
  it("sent back to a category, the home page or another site = taken down", () => {
    expect(redirectedAway("https://site.sn/annonces/villa-a-ngor-123", "https://site.sn/annonces")).toBe(true);
    expect(redirectedAway("https://site.sn/annonces/villa-a-ngor-123", "https://site.sn/")).toBe(true);
    expect(redirectedAway("https://site.sn/annonces/villa-a-ngor-123", "https://autre.sn/annonces/x")).toBe(true);
  });
});

describe("roughPrice (change detection)", () => {
  it("ignores currency-conversion drift, keeps real changes", () => {
    expect(roughPrice(249_999_854n)).toBe(roughPrice(250_000_040n));
    expect(roughPrice(135_127_060n)).toBe(roughPrice(135_127_161n));
    expect(roughPrice(250_000_000n)).not.toBe(roughPrice(240_000_000n));
    expect(roughPrice(450_000n)).not.toBe(roughPrice(500_000n));
    expect(roughPrice(null)).toBe("");
  });
});
