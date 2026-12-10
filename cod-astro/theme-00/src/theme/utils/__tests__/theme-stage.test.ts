/// <reference types="vitest/globals" />

import {
  THEME_LAYOUT_KEYS,
  THEME_LAYOUT_PRESETS,
  resolveThemeLayoutKey,
  themeStageStyleString,
} from "../theme-stage";

describe("theme-stage resolver", () => {
  it("normalizes all supported theme aliases cleanly", () => {
    expect(resolveThemeLayoutKey("cosmos_boutique")).toBe("cosmos-boutique");
    expect(resolveThemeLayoutKey("vitrine_360_showroom")).toBe("vitrine-360");
    expect(resolveThemeLayoutKey("hale_editorial_tryon")).toBe("hale-try-on");
    expect(resolveThemeLayoutKey("solene_3d_ring")).toBe("solene-3d-ring");
    expect(resolveThemeLayoutKey("urban_studio_editorial")).toBe("urban-studio");
    expect(resolveThemeLayoutKey("velvetica_dark_lookbook")).toBe("velvetica-dark");
    expect(resolveThemeLayoutKey("dropso_editorial_dtc")).toBe("dropso");
    expect(resolveThemeLayoutKey("auto_motion")).toBe("auto_motion");
  });

  it("keeps auto-parts permanently removed and falls back to cosmos-boutique", () => {
    expect((THEME_LAYOUT_KEYS as readonly string[]).includes("auto-parts")).toBe(false);
    expect(resolveThemeLayoutKey("auto-parts")).toBe("cosmos-boutique");
    expect(resolveThemeLayoutKey("auto_parts")).toBe("cosmos-boutique");
  });

  it("assigns signature product image stages and CSS variables for every theme", () => {
    expect(THEME_LAYOUT_PRESETS["velvetica-dark"].stagePreset).toBe("velvet-spotlight");
    expect(THEME_LAYOUT_PRESETS["velvetica-dark"].isDark).toBe(true);
    expect(THEME_LAYOUT_PRESETS["solene-3d-ring"].stagePreset).toBe("orbit-3d");
    expect(THEME_LAYOUT_PRESETS["vitrine-360"].stagePreset).toBe("orbit-3d");
    expect(THEME_LAYOUT_PRESETS["hale-try-on"].stagePreset).toBe("lookbook-3-4");
    expect(THEME_LAYOUT_PRESETS["hale-try-on"].cardAspect).toBe("3 / 4");
    expect(THEME_LAYOUT_PRESETS["cosmos-boutique"].stagePreset).toBe("geometric-crisp");
    expect(THEME_LAYOUT_PRESETS["urban-studio"].stagePreset).toBe("geometric-crisp");

    for (const key of THEME_LAYOUT_KEYS) {
      const style = themeStageStyleString(THEME_LAYOUT_PRESETS[key]);
      expect(style).toContain("--theme-stage-bg:");
      expect(style).toContain("--theme-stage-spotlight:");
    }
  });
});
