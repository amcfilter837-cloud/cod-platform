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
