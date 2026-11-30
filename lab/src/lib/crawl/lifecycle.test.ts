import { describe, expect, it } from "vitest";
import { redirectedAway } from "@/lib/crawl/ingest";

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
