import { describe, expect, it } from "vitest";
import {
  NICHE_LANDING_THEMES_6,
  findNicheLandingTheme,
  toBuilderDocumentFromNicheTheme,
} from "../../../cod-shared/templates/niche-landing-themes-6";

describe("6 Dedicated Niche Landing Page Themes", () => {
  it("registers all 6 niche themes with specialized blocks and builder conversion", () => {
    expect(NICHE_LANDING_THEMES_6).toHaveLength(7);

    const expectedIds = [
      "perfumes",
      "watches",
      "cosmetics",
      "accessories",
      "phones_computers",
      "it_equipment",
      "gifts",
    ];
    expect(NICHE_LANDING_THEMES_6.map((t) => t.id)).toEqual(expectedIds);

    expect(findNicheLandingTheme("perfumes")?.blocks.some((b) => b.type === "fragrance_pyramid")).toBe(true);
    expect(findNicheLandingTheme("watches")?.blocks.some((b) => b.type === "specs_table")).toBe(true);
    expect(findNicheLandingTheme("cosmetics")?.blocks.some((b) => b.type === "before_after")).toBe(true);
    expect(findNicheLandingTheme("cosmetics")?.blocks.some((b) => b.type === "usage_steps")).toBe(true);
    expect(findNicheLandingTheme("accessories")?.blocks.some((b) => b.type === "bundle_offer")).toBe(true);
    expect(findNicheLandingTheme("phones_computers")?.blocks.some((b) => b.type === "box_contents")).toBe(true);

    for (const theme of NICHE_LANDING_THEMES_6) {
      const doc = toBuilderDocumentFromNicheTheme(theme);
      expect(doc.stickyCtaBar).toBe(true);
      expect(doc.blocks.some((b) => b.type === "CodOrderForm")).toBe(true);
    }
  });
});
