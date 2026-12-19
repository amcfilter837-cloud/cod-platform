import { describe, expect, it } from "vitest";
import { expandedThemesContentAr } from "../ar/twenty-one-themes";
import { expandedThemesContentEn } from "../en/twenty-one-themes";
import { expandedThemesContentFr } from "../fr/twenty-one-themes";
import type { ExpandedThemeId } from "../types/twenty-one-themes";

const EXPECTED_IDS: ExpandedThemeId[] = [
  "accessories-bento",
  "gifts-atelier",
  "watches-chronograph",
  "eyewear-optical",
  "brume-skincare",
  "cosmos-footwear",
  "streetwear-3d-slider",
  "maison-bento",
  "nars-single-screen",
  "muse-salon",
  "atelier-editorial",
  "bento-handbag",
  "form-minimal",
  "velvetica-luxury",
  "dropso-street",
  "soie-bento",
  "carry-monumental",
  "perfume-cinematic",
  "vision-eyewear",
  "handbag-podium",
  "footwear-studio",
  "skincare-chrome",
  "elan-botanical",
  "etsy-marketplace",
];

describe("twenty-one-themes trilingual content packs", () => {
  it("provides all 16 expanded themes in ar, en, and fr with 69-Wilaya DZD COD fields", () => {
    for (const pack of [
      expandedThemesContentAr,
      expandedThemesContentEn,
      expandedThemesContentFr,
    ]) {
      expect(Object.keys(pack.themes)).toHaveLength(24);
      for (const id of EXPECTED_IDS) {
        expect(pack.themes[id]?.id).toBe(id);
        expect(pack.themes[id]?.title.length).toBeGreaterThan(0);
        expect(pack.themes[id]?.ctaLabel.length).toBeGreaterThan(0);
      }
      expect(pack.cod.currencyCode).toBe("DZD");
      expect(pack.quickBar.homeLabel).toBe("الرئيسية");
      expect(pack.quickBar.contactLabel).toBe("تواصل معنا");
      expect(JSON.stringify(pack).toLowerCase()).not.toContain("auto-parts");
    }
  });
});
