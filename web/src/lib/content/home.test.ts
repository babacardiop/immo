import { describe, expect, it } from "vitest";
import {
  getHomeFaq,
  getHomeSectionOrder,
  getHomeFacts,
} from "./home";

describe("home content", () => {
  it("exposes facts and FAQ", () => {
    expect(getHomeFacts()).toHaveLength(2);
    expect(getHomeFaq().length).toBeGreaterThanOrEqual(4);
  });

  it("states no unsourced marketing numbers", () => {
    const labels = getHomeFacts().map((f) => f.label.toLowerCase());
    expect(labels.some((l) => l.includes("avis"))).toBe(false);
    expect(labels.some((l) => l.includes("clients"))).toBe(false);
  });

  it("keeps mockup section order", () => {
    expect(getHomeSectionOrder()).toEqual([
      "hero",
      "story",
      "stats",
      "discover",
      "premier",
      "faq",
      "cta",
    ]);
  });
});
