import { describe, expect, it } from "vitest";
import {
  NICHE_PRESET_KEYS,
  resolveNichePresetKey,
} from "../../../../cod-shared/templates/niche-presets";
import {
  STOREFRONT_MOTION_MODES,
  STOREFRONT_TEMPLATES,
  normalizeStorefrontMotionMode,
  normalizeStorefrontTemplate,
} from "../../../../cod-shared/templates/solene-3d-ring";
import {
  STOREFRONT_THEMES,
  STOREFRONT_THEME_REGISTRY,
} from "../../../../cod-shared/themes/registry";
import {
  getUnifiedTemplatesCatalog,
  resolveThemeFolder,
  THEME_FOLDER_BY_ID,
  TWENTY_ONE_THEMES_CATALOG,
} from "../../../../cod-shared/templates/unified-catalog";
import { groupThemesByNiche } from "../../../../cod-shared/templates/niche-groups";

describe("unified templates & niches catalog", () => {
  it("consolidates all templates, niches, and base themes without duplicates", () => {
    const catalog = getUnifiedTemplatesCatalog();
    const expectedCount =
      STOREFRONT_TEMPLATES.length + NICHE_PRESET_KEYS.length + STOREFRONT_THEMES.length;

    expect(catalog).toHaveLength(expectedCount);
    expect(new Set(catalog.map((e) => e.id)).size).toBe(expectedCount);

    expect(STOREFRONT_TEMPLATES.slice(0, 5)).toEqual([
      "brume_skincare",
      "cosmos_footwear",
      "streetwear_3d_slider",
      "maison_bento",
      "nars_single_screen",
    ]);
    expect(NICHE_PRESET_KEYS.slice(0, 5)).toEqual([
      "brume-skincare",
      "cosmos-footwear",
      "streetwear-3d-slider",
      "maison-bento",
      "nars-single-screen",
    ]);
    expect(catalog.slice(0, 5).map((e) => e.id)).toEqual([
      "template:brume_skincare",
      "template:cosmos_footwear",
      "template:streetwear_3d_slider",
      "template:maison_bento",
      "template:nars_single_screen",
    ]);
    expect(catalog.slice(0, 5).map((e) => e.stagePreset)).toEqual([
      "brume-skincare",
      "cosmos-footwear",
      "streetwear-3d-slider",
      "maison-bento",
      "nars-single-screen",
    ]);
    expect(catalog.slice(STOREFRONT_TEMPLATES.length, STOREFRONT_TEMPLATES.length + 6).map((e) => e.id)).toEqual([
      "theme:theme-00",
      "theme:theme-01",
      "theme:theme-02",
      "theme:theme-03",
      "theme:theme-04",
      "theme:theme-05",
    ]);
    const nicheStart = STOREFRONT_TEMPLATES.length + STOREFRONT_THEMES.length;
    expect(catalog.slice(nicheStart, nicheStart + 5).map((e) => e.id)).toEqual([
      "niche:brume-skincare",
      "niche:cosmos-footwear",
      "niche:streetwear-3d-slider",
      "niche:maison-bento",
      "niche:nars-single-screen",
    ]);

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

    const maisonTemplate = catalog.find((e) => e.id === "template:maison_bento");
    expect(maisonTemplate?.stagePreset).toBe("maison-bento");
    expect(maisonTemplate?.previewQuery).toBe("?template=maison-bento");
    expect(maisonTemplate?.linkedNiches).toContain("maison-bento");

    const narsTemplate = catalog.find((e) => e.id === "template:nars_atelier");
    expect(narsTemplate?.stagePreset).toBe("nars-atelier");
    expect(narsTemplate?.previewQuery).toBe("?template=nars-atelier");
    expect(narsTemplate?.linkedNiches).toContain("nars-atelier");

    const streetwearTemplate = catalog.find((e) => e.id === "template:streetwear_3d");
    expect(streetwearTemplate?.stagePreset).toBe("streetwear-3d");
    expect(streetwearTemplate?.previewQuery).toBe("?template=streetwear-3d");
    expect(streetwearTemplate?.linkedNiches).toContain("streetwear-3d");

    const formeTemplate = catalog.find((e) => e.id === "template:forme_hoodies");
    expect(formeTemplate?.stagePreset).toBe("forme-hoodies");
    expect(formeTemplate?.previewQuery).toBe("?template=forme-hoodies");
    expect(formeTemplate?.linkedNiches).toContain("forme-hoodies");
    expect(formeTemplate?.linkedNiches).toContain("apparel");
    expect(formeTemplate?.linkedNiches).toContain("streetwear-3d");
    expect(formeTemplate?.motionComponent).toBe("FormeHoodiesMotion");
    expect(formeTemplate?.motionBadge.en).toContain("Framer Motion");
    expect(formeTemplate?.swatches).toEqual([
      "#111111",
      "#F7F6F3",
      "#A8A29E",
      "#2E4233",
      "#C2B29F",
      "#8B1E24",
    ]);
    expect(formeTemplate?.optionSchema.primary.kind).toBe("size");
    expect(formeTemplate?.optionSchema.primary.defaultValues).toEqual([
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL",
    ]);
    expect(formeTemplate?.optionSchema.secondary?.kind).toBe("color");
    expect(formeTemplate?.optionSchema.secondary?.defaultValues).toEqual([
      "OBSIDIAN",
      "BONE",
      "STONE",
      "FOREST",
      "SAND",
      "CRIMSON",
    ]);
    expect(formeTemplate?.optionSchema.relevantKinds).toEqual(["size", "color", "edition"]);

    const formeNiche = catalog.find((e) => e.id === "niche:forme-hoodies");
    expect(formeNiche?.linkedTemplate).toBe("forme_hoodies");
    expect(formeNiche?.stagePreset).toBe("forme-hoodies");
    expect(formeNiche?.previewQuery).toBe("?niche=forme-hoodies");

    const handbagsTemplate = catalog.find((e) => e.id === "template:handbags_pedestal");
    expect(handbagsTemplate?.stagePreset).toBe("handbags-pedestal");
    expect(handbagsTemplate?.previewQuery).toBe("?template=handbags-pedestal");
    expect(handbagsTemplate?.linkedNiches).toContain("handbags-pedestal");
    expect(handbagsTemplate?.linkedNiches).toContain("accessories");
    expect(handbagsTemplate?.linkedNiches).toContain("apparel");
    expect(handbagsTemplate?.motionComponent).toBe("HandbagsPedestalMotion");
    expect(handbagsTemplate?.motionBadge.en).toContain("Framer Motion");
    expect(handbagsTemplate?.swatches).toEqual([
      "#F5EFE6",
      "#FFFDF9",
      "#C46D45",
      "#1F1A17",
      "#E6D8C5",
      "#8C4A2B",
    ]);
    expect(handbagsTemplate?.optionSchema.primary.kind).toBe("size");
    expect(handbagsTemplate?.optionSchema.primary.defaultValues).toEqual(["Mini", "Medium", "Tote"]);
    expect(handbagsTemplate?.optionSchema.secondary?.kind).toBe("color");
    expect(handbagsTemplate?.optionSchema.secondary?.defaultValues).toEqual([
      "IVORY",
      "TERRACOTTA",
      "SAND",
      "ESPRESSO",
      "TAUPE",
      "NOIR",
    ]);
    expect(handbagsTemplate?.optionSchema.relevantKinds).toEqual([
      "size",
      "color",
      "finish",
      "edition",
    ]);

    const handbagsNiche = catalog.find((e) => e.id === "niche:handbags-pedestal");
    expect(handbagsNiche?.linkedTemplate).toBe("handbags_pedestal");
    expect(handbagsNiche?.stagePreset).toBe("handbags-pedestal");
    expect(handbagsNiche?.previewQuery).toBe("?niche=handbags-pedestal");

    const eyewearTemplate = catalog.find((e) => e.id === "template:eyewear_one_frame");
    expect(eyewearTemplate?.stagePreset).toBe("eyewear-one-frame");
    expect(eyewearTemplate?.previewQuery).toBe("?template=eyewear-one-frame");
    expect(eyewearTemplate?.linkedNiches).toContain("eyewear-one-frame");
    expect(eyewearTemplate?.linkedNiches).toContain("eyewear");
    expect(eyewearTemplate?.motionComponent).toBe("EyewearOneFrameMotion");
    expect(eyewearTemplate?.motionBadge.en).toContain("Framer Motion");
    expect(eyewearTemplate?.swatches).toEqual([
      "#FFFFFF",
      "#F8F8F7",
      "#111111",
      "#3F3F46",
      "#D4D4D8",
      "#09090B",
    ]);

    const eyewearNiche = catalog.find((e) => e.id === "niche:eyewear-one-frame");
    expect(eyewearNiche?.linkedTemplate).toBe("eyewear_one_frame");
    expect(eyewearNiche?.stagePreset).toBe("eyewear-one-frame");
    expect(eyewearNiche?.previewQuery).toBe("?niche=eyewear-one-frame");

    for (const nicheKey of ["maison-bento", "nars-atelier", "streetwear-3d", "forme-hoodies", "handbags-pedestal", "eyewear-one-frame"] as const) {
      const nicheEntry = catalog.find((e) => e.id === `niche:${nicheKey}`);
      expect(nicheEntry).toBeDefined();
      expect(nicheEntry?.previewQuery).toBe(`?niche=${nicheKey}`);
    }

    expect(STOREFRONT_MOTION_MODES).toEqual(["cine-storyboard", "editorial", "3d-stage"]);
    expect(normalizeStorefrontMotionMode("editorial")).toBe("editorial");
    expect(normalizeStorefrontMotionMode("3d-stage")).toBe("3d-stage");
    expect(normalizeStorefrontMotionMode("cine-storyboard")).toBe("cine-storyboard");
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

    expect(TWENTY_ONE_THEMES_CATALOG).toHaveLength(33);
    expect(TWENTY_ONE_THEMES_CATALOG.filter((t) => t.featured)).toHaveLength(28);
    expect(TWENTY_ONE_THEMES_CATALOG.filter((t) => !t.featured)).toHaveLength(5);
    expect(JSON.stringify(TWENTY_ONE_THEMES_CATALOG).toLowerCase()).not.toContain("auto-parts");

    const nicheGroups = groupThemesByNiche();
    expect(nicheGroups).toHaveLength(20);
    expect(nicheGroups.reduce((sum, g) => sum + g.themes.length, 0)).toBe(33);
    expect(nicheGroups.every((g) => g.titleAr && g.titleEn && g.titleFr)).toBe(true);
    const autoPartsNormalized = groupThemesByNiche([
      {
        id: "theme-04",
        labelAr: "Theme 04",
        labelEn: "Theme 04",
        labelFr: "Theme 04",
        niche: "auto-parts",
        featured: false,
      },
    ]);
    expect(autoPartsNormalized[0]?.niche).toBe("general");
    expect(Object.keys(THEME_FOLDER_BY_ID)).toHaveLength(33);
    expect(resolveThemeFolder("accessories-bento")).toBe("theme-06");
    expect(resolveThemeFolder("soie-bento")).toBe("theme-21");
    expect(resolveThemeFolder("carry-monumental")).toBe("theme-22");
    expect(resolveThemeFolder("perfume-cinematic")).toBe("theme-23");
    expect(resolveThemeFolder("vision-eyewear")).toBe("theme-24");
    expect(resolveThemeFolder("handbag-podium")).toBe("theme-25");
    expect(resolveThemeFolder("footwear-studio")).toBe("theme-26");
    expect(resolveThemeFolder("skincare-chrome")).toBe("theme-27");
    expect(resolveThemeFolder("elan-botanical")).toBe("theme-28");
    expect(resolveThemeFolder("etsy-marketplace")).toBe("theme-29");
  });
});
