/// <reference types="vitest/globals" />

import type { StoreConfig } from "@wocart/storefront";
import {
  THEME_LAYOUT_KEYS,
  THEME_LAYOUT_PRESETS,
  resolveStoreThemeLayout,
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
    expect(resolveThemeLayoutKey("maison-bento")).toBe("maison-bento");
    expect(resolveThemeLayoutKey("maison_bento")).toBe("maison-bento");
    expect(resolveThemeLayoutKey("maison")).toBe("maison-bento");
    expect(resolveThemeLayoutKey("nars-atelier")).toBe("nars-atelier");
    expect(resolveThemeLayoutKey("nars_atelier")).toBe("nars-atelier");
    expect(resolveThemeLayoutKey("nars")).toBe("nars-atelier");
    expect(resolveThemeLayoutKey("cosmetics")).toBe("nars-atelier");
    expect(resolveThemeLayoutKey("beauty")).toBe("nars-atelier");
    expect(resolveThemeLayoutKey("skincare")).toBe("nars-atelier");
    expect(resolveThemeLayoutKey("perfume")).toBe("nars-atelier");
    expect(resolveThemeLayoutKey("streetwear-3d")).toBe("streetwear-3d");
    expect(resolveThemeLayoutKey("streetwear_3d")).toBe("streetwear-3d");
    expect(resolveThemeLayoutKey("streetwear")).toBe("forme-hoodies");
    expect(resolveThemeLayoutKey("fashion")).toBe("forme-hoodies");
    expect(resolveThemeLayoutKey("apparel")).toBe("forme-hoodies");
    expect(resolveThemeLayoutKey("casual-streetwear")).toBe("forme-hoodies");
    expect(resolveThemeLayoutKey("hoodies")).toBe("forme-hoodies");
    expect(resolveThemeLayoutKey("auto_motion")).toBe("auto_motion");
  });

  it("binds fashion, apparel, streetwear, and hoodies niches to forme-hoodies by default while respecting explicit templates", () => {
    const baseCfg = {
      id: "store-1",
      name: "Fashion Test",
      currencySymbol: "DZD",
      lang: "ar",
    } as unknown as StoreConfig;

    expect(
      resolveStoreThemeLayout(new URL("https://example.com/?niche=fashion"), baseCfg).layoutKey,
    ).toBe("forme-hoodies");
    expect(
      resolveStoreThemeLayout(
        new URL("https://example.com/"),
        { ...baseCfg, storeSector: "apparel" } as StoreConfig,
      ).layoutKey,
    ).toBe("forme-hoodies");
    expect(
      resolveStoreThemeLayout(new URL("https://example.com/?niche=streetwear"), baseCfg).layoutKey,
    ).toBe("forme-hoodies");
    expect(
      resolveStoreThemeLayout(new URL("https://example.com/?niche=hoodies"), baseCfg).layoutKey,
    ).toBe("forme-hoodies");
    expect(
      resolveStoreThemeLayout(
        new URL("https://example.com/?niche=fashion&template=streetwear-3d"),
        baseCfg,
      ).layoutKey,
    ).toBe("streetwear-3d");
    expect(
      resolveStoreThemeLayout(
        new URL("https://example.com/?niche=fashion&template=maison-bento"),
        baseCfg,
      ).layoutKey,
    ).toBe("maison-bento");
    expect(
      resolveStoreThemeLayout(
        new URL("https://example.com/"),
        { ...baseCfg, storeSector: "fashion", themeLayout: "maison-bento" } as StoreConfig,
      ).layoutKey,
    ).toBe("maison-bento");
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
    expect(THEME_LAYOUT_PRESETS["maison-bento"].stagePreset).toBe("maison-bento");
    expect(THEME_LAYOUT_PRESETS["maison-bento"].isDark).toBe(false);
    expect(THEME_LAYOUT_PRESETS["maison-bento"].stageVars.bg).toBe("#F6F4EF");
    expect(THEME_LAYOUT_PRESETS["nars-atelier"].stagePreset).toBe("nars-atelier");
    expect(THEME_LAYOUT_PRESETS["nars-atelier"].isDark).toBe(false);
    expect(THEME_LAYOUT_PRESETS["nars-atelier"].stageVars.bg).toBe("#FFFFFF");
    expect(THEME_LAYOUT_PRESETS["nars-atelier"].stageVars.ink).toBe("#0A0A0A");
    expect(THEME_LAYOUT_PRESETS["nars-atelier"].stageVars.frameShadow).toBe("none");
    expect(THEME_LAYOUT_PRESETS["streetwear-3d"].stagePreset).toBe("streetwear-3d");
    expect(THEME_LAYOUT_PRESETS["streetwear-3d"].isDark).toBe(true);
    expect(THEME_LAYOUT_PRESETS["streetwear-3d"].stageVars.bg).toBe("#090A0D");
    expect(THEME_LAYOUT_PRESETS["streetwear-3d"].stageVars.accent).toBe("#CCFF00");
    expect(resolveThemeLayoutKey("forme-hoodies")).toBe("forme-hoodies");
    expect(resolveThemeLayoutKey("forme_hoodies")).toBe("forme-hoodies");
    expect(THEME_LAYOUT_PRESETS["forme-hoodies"].stagePreset).toBe("forme-hoodies");
    expect(THEME_LAYOUT_PRESETS["forme-hoodies"].isDark).toBe(false);
    expect(THEME_LAYOUT_PRESETS["forme-hoodies"].stageVars.bg).toBe("#F7F6F3");
    expect(THEME_LAYOUT_PRESETS["forme-hoodies"].stageVars.ink).toBe("#111111");
    expect(resolveThemeLayoutKey("handbags-pedestal")).toBe("handbags-pedestal");
    expect(resolveThemeLayoutKey("handbags_pedestal")).toBe("handbags-pedestal");
    expect(THEME_LAYOUT_PRESETS["handbags-pedestal"].stagePreset).toBe("handbags-pedestal");
    expect(THEME_LAYOUT_PRESETS["handbags-pedestal"].isDark).toBe(false);
    expect(THEME_LAYOUT_PRESETS["handbags-pedestal"].stageVars.bg).toBe("#F5EFE6");
    expect(THEME_LAYOUT_PRESETS["handbags-pedestal"].stageVars.surface).toBe("#FFFDF9");
    expect(THEME_LAYOUT_PRESETS["handbags-pedestal"].stageVars.accent).toBe("#C46D45");
    expect(THEME_LAYOUT_PRESETS["handbags-pedestal"].stageVars.ink).toBe("#1F1A17");
    expect(resolveThemeLayoutKey("eyewear-one-frame")).toBe("eyewear-one-frame");
    expect(resolveThemeLayoutKey("eyewear_one_frame")).toBe("eyewear-one-frame");
    expect(THEME_LAYOUT_PRESETS["eyewear-one-frame"].stagePreset).toBe("eyewear-one-frame");
    expect(THEME_LAYOUT_PRESETS["eyewear-one-frame"].isDark).toBe(false);
    expect(THEME_LAYOUT_PRESETS["eyewear-one-frame"].stageVars.bg).toBe("#FFFFFF");
    expect(THEME_LAYOUT_PRESETS["eyewear-one-frame"].stageVars.surface).toBe("#F8F8F7");
    expect(THEME_LAYOUT_PRESETS["eyewear-one-frame"].stageVars.ink).toBe("#111111");

    for (const key of THEME_LAYOUT_KEYS) {
      const style = themeStageStyleString(THEME_LAYOUT_PRESETS[key]);
      expect(style).toContain("--theme-stage-bg:");
      expect(style).toContain("--theme-stage-spotlight:");
    }
  });
});
