/// <reference types="vitest/globals" />

import {
  NICHE_PRESET_KEYS,
  NICHE_PRESETS,
  filterOptionsForNiche,
  getNicheOptionLabel,
  getNichePreset,
  resolveNichePresetKey,
} from "../niche-presets";

describe("niche-presets optionSchema", () => {
  it("keeps auto-parts permanently removed and normalized to general", () => {
    expect((NICHE_PRESET_KEYS as readonly string[]).includes("auto-parts")).toBe(false);
    expect(resolveNichePresetKey("auto-parts")).toBe("general");
  });

  it("registers maison-bento with neutral bento palette and motion template", () => {
    expect((NICHE_PRESET_KEYS as readonly string[]).includes("maison-bento")).toBe(true);
    expect(resolveNichePresetKey("maison-bento")).toBe("maison-bento");
    expect(resolveNichePresetKey("maison_bento")).toBe("maison-bento");
    expect(resolveNichePresetKey("fashion")).toBe("apparel");
    const preset = getNichePreset("maison-bento");
    expect(preset.isDark).toBe(false);
    expect(preset.bg).toBe("#F6F4EF");
    expect(preset.motionTemplate).toBe("maison_bento");
    expect(preset.optionSchema.primary.kind).toBe("size");
    expect(preset.optionSchema.primary.defaultValues).toEqual(["XS", "S", "M", "L", "XL", "XXL"]);
    expect(preset.optionSchema.secondary?.kind).toBe("color");
  });

  it("registers nars-atelier with Swiss editorial beauty palette and motion template", () => {
    expect((NICHE_PRESET_KEYS as readonly string[]).includes("nars-atelier")).toBe(true);
    expect(resolveNichePresetKey("nars-atelier")).toBe("nars-atelier");
    expect(resolveNichePresetKey("nars_atelier")).toBe("nars-atelier");
    expect(resolveNichePresetKey("beauty")).toBe("nars-atelier");
    const preset = getNichePreset("nars-atelier");
    expect(preset.isDark).toBe(false);
    expect(preset.bg).toBe("#FFFFFF");
    expect(preset.ink).toBe("#0A0A0A");
    expect(preset.accent).toBe("#0A0A0A");
    expect(preset.motionTemplate).toBe("nars_atelier");
    expect(preset.optionSchema.primary.kind).toBe("shade");
    expect(preset.optionSchema.primary.isSwatch).toBe(true);
    expect(preset.optionSchema.secondary?.kind).toBe("volume");

    expect(getNichePreset("cosmetics").motionTemplate).toBe("nars_atelier");
    expect(getNichePreset("skincare").motionTemplate).toBe("nars_atelier");
    expect(getNichePreset("perfume").motionTemplate).toBe("nars_atelier");
    expect(getNichePreset("perfume").optionSchema.primary.kind).toBe("volume");
    expect(getNichePreset("perfume").optionSchema.primary.defaultValues).toEqual(["30ml", "50ml", "100ml"]);
  });

  it("registers streetwear-3d with dark obsidian + acid-lime palette and streetwear_3d motion", () => {
    expect((NICHE_PRESET_KEYS as readonly string[]).includes("streetwear-3d")).toBe(true);
    expect(resolveNichePresetKey("streetwear-3d")).toBe("streetwear-3d");
    expect(resolveNichePresetKey("streetwear_3d")).toBe("streetwear-3d");
    expect(resolveNichePresetKey("streetwear")).toBe("streetwear-3d");
    expect(resolveNichePresetKey("casual-streetwear")).toBe("streetwear-3d");
    expect(getNichePreset("streetwear-3d")).toBeDefined();
    expect(getNichePreset("fashion").motionTemplate).toBe("streetwear_3d");
    expect(getNichePreset("apparel").motionTemplate).toBe("streetwear_3d");
    const preset = getNichePreset("streetwear-3d");
    expect(preset.isDark).toBe(true);
    expect(preset.bg).toBe("#090A0D");
    expect(preset.accent).toBe("#CCFF00");
    expect(preset.motionTemplate).toBe("streetwear_3d");
    expect(preset.optionSchema.primary.kind).toBe("size");
    expect(preset.optionSchema.primary.defaultValues).toEqual(["XS", "S", "M", "L", "XL", "XXL"]);
    expect(preset.optionSchema.secondary?.kind).toBe("color");
  });

  it("defines complete localized optionSchema and motionTemplate for every niche", () => {
    for (const key of NICHE_PRESET_KEYS) {
      const preset = NICHE_PRESETS[key];
      expect(preset.optionSchema).toBeDefined();
      expect(preset.optionSchema.primary.defaultValues.length).toBeGreaterThan(0);
      expect(getNicheOptionLabel(preset.optionSchema.primary, "ar").length).toBeGreaterThan(0);
      expect(getNicheOptionLabel(preset.optionSchema.primary, "fr").length).toBeGreaterThan(0);
      expect(getNicheOptionLabel(preset.optionSchema.primary, "en").length).toBeGreaterThan(0);
      expect(preset.motionTemplate.length).toBeGreaterThan(0);
    }
  });

  it("filters and orders options per niche cleanly", () => {
    const mixedOptions = [
      { name: "Color" },
      { name: "Size" },
      { name: "Volume" },
      { name: "Weight" },
      { name: "Flavor" },
      { name: "Capacity" },
      { name: "Gift Wrap" },
    ];

    expect(filterOptionsForNiche(mixedOptions, getNichePreset("perfume").optionSchema).map((o) => o.name)).toEqual([
      "Volume",
    ]);
    expect(filterOptionsForNiche(mixedOptions, getNichePreset("fitness").optionSchema).map((o) => o.name)).toEqual([
      "Weight",
      "Flavor",
    ]);
    expect(filterOptionsForNiche(mixedOptions, getNichePreset("apparel").optionSchema).map((o) => o.name)).toEqual([
      "Size",
      "Color",
    ]);
    expect(filterOptionsForNiche(mixedOptions, getNichePreset("electronics").optionSchema).map((o) => o.name)).toEqual([
      "Capacity",
      "Color",
    ]);
    expect(filterOptionsForNiche(mixedOptions, getNichePreset("gifts").optionSchema).map((o) => o.name)).toEqual([
      "Gift Wrap",
      "Color",
    ]);
  });
});
