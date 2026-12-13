import { describe, expect, it } from "vitest";
import {
  NICHE_PRESET_KEYS,
  resolveNichePresetKey,
} from "../../../../cod-shared/templates/niche-presets";
import {
  STOREFRONT_TEMPLATES,
  normalizeStorefrontTemplate,
} from "../../../../cod-shared/templates/solene-3d-ring";
import {
  STOREFRONT_THEMES,
  STOREFRONT_THEME_REGISTRY,
} from "../../../../cod-shared/themes/registry";
import { getUnifiedTemplatesCatalog } from "../../../../cod-shared/templates/unified-catalog";

describe("unified templates & niches catalog", () => {
  it("consolidates all templates, niches, and base themes without duplicates", () => {
    const catalog = getUnifiedTemplatesCatalog();
    const expectedCount =
      STOREFRONT_TEMPLATES.length + NICHE_PRESET_KEYS.length + STOREFRONT_THEMES.length;

    expect(catalog).toHaveLength(expectedCount);
    expect(new Set(catalog.map((e) => e.id)).size).toBe(expectedCount);

    for (const entry of catalog) {
      expect(entry.title.ar.length).toBeGreaterThan(0);
      expect(entry.title.en.length).toBeGreaterThan(0);
      expect(entry.title.fr.length).toBeGreaterThan(0);
      expect(entry.linkedNiches.length).toBeGreaterThan(0);
      expect(entry.swatches.length).toBeGreaterThanOrEqual(3);
      expect(entry.optionSchema.primary.labels.ar.length).toBeGreaterThan(0);
      expect(entry.optionSchema.primary.labels.en.length).toBeGreaterThan(0);
      expect(entry.optionSchema.primary.labels.fr.length).toBeGreaterThan(0);
      expect(entry.motionBadge.en).toContain("Framer Motion");
      expect(entry.stagePreset.length).toBeGreaterThan(0);
    }

    const narsTemplate = catalog.find((e) => e.id === "template:nars_atelier");
    expect(narsTemplate?.stagePreset).toBe("nars-atelier");
    const streetwearTemplate = catalog.find((e) => e.id === "template:streetwear_3d");
    expect(streetwearTemplate?.stagePreset).toBe("streetwear-3d");
  });

  it("keeps auto-parts and spare-parts copy permanently removed and normalized", () => {
    const catalog = getUnifiedTemplatesCatalog();
    const serialized = JSON.stringify(catalog).toLowerCase();
    expect(serialized).not.toContain("auto-parts");
    expect(serialized).not.toContain("auto_parts");
    expect(serialized).not.toContain("قطع غيار");
    expect(STOREFRONT_THEME_REGISTRY["theme-04"].name.en.toLowerCase()).not.toContain("auto spare");

    expect(resolveNichePresetKey("auto-parts")).toBe("general");
    expect(resolveNichePresetKey("auto_parts")).toBe("general");
    expect(normalizeStorefrontTemplate("auto-parts")).toBe("cosmos_boutique");
  });
});
