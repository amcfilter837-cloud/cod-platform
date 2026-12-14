/// <reference types="vitest/globals" />

import type { StoreConfig } from "@wocart/storefront";
import { resolveEffectiveTemplate, resolveMotionTemplateKey, resolveNarsMotionMode, resolveStreetwear3dMotionMode } from "../motion-surface";
import { resolveStoreNichePreset } from "../niche-presets";

const baseConfig = {
  id: "store-1",
  name: "Maison Test",
  currencySymbol: "DZD",
  lang: "ar",
} as unknown as StoreConfig;

describe("motion-surface fashion + maison-bento resolution", () => {
  it("resolves maison-bento when combined with fashion niche query or saved storeSector", () => {
    const urlWithParams = new URL("https://example.com/products/hoodie?niche=fashion&template=maison-bento");
    const effective = resolveEffectiveTemplate({ url: urlWithParams, config: baseConfig });
    expect(effective).toBe("maison-bento");
    expect(
      resolveMotionTemplateKey({
        url: urlWithParams,
        config: baseConfig,
        effectiveTemplate: effective,
      }),
    ).toBe("maison_bento");
    expect(resolveStoreNichePreset(urlWithParams, baseConfig).key).toBe("apparel");
  });

  it("resolves maison_bento when storeSector is fashion and storefrontTemplate is maison-bento", () => {
    const url = new URL("https://example.com/lp/winter-coat");
    const cfg = {
      ...baseConfig,
      storeSector: "fashion",
      storefrontTemplate: "maison-bento",
    } as StoreConfig;
    const effective = resolveEffectiveTemplate({ url, config: cfg });
    expect(
      resolveMotionTemplateKey({
        url,
        config: cfg,
        effectiveTemplate: effective,
      }),
    ).toBe("maison_bento");
    expect(resolveStoreNichePreset(url, cfg).key).toBe("apparel");
  });

  it("resolves nars_atelier when template=nars-atelier or cosmetics/beauty/perfume/skincare niche is used", () => {
    const urlWithParams = new URL("https://example.com/products/velvet-lip?niche=cosmetics&template=nars-atelier");
    const effective = resolveEffectiveTemplate({ url: urlWithParams, config: baseConfig });
    expect(effective).toBe("nars-atelier");
    expect(
      resolveMotionTemplateKey({
        url: urlWithParams,
        config: baseConfig,
        effectiveTemplate: effective,
      }),
    ).toBe("nars_atelier");
    expect(resolveStoreNichePreset(urlWithParams, baseConfig).key).toBe("cosmetics");

    const perfumeUrl = new URL("https://example.com/lp/oud-elixir?niche=perfume");
    expect(
      resolveMotionTemplateKey({
        url: perfumeUrl,
        config: baseConfig,
        effectiveTemplate: resolveEffectiveTemplate({ url: perfumeUrl, config: baseConfig }),
      }),
    ).toBe("nars_atelier");
    expect(resolveStoreNichePreset(perfumeUrl, baseConfig).key).toBe("perfume");

    const sectorCfg = { ...baseConfig, storeSector: "skincare" } as StoreConfig;
    const lpUrl = new URL("https://example.com/lp/glow-serum");
    expect(
      resolveMotionTemplateKey({
        url: lpUrl,
        config: sectorCfg,
        effectiveTemplate: resolveEffectiveTemplate({ url: lpUrl, config: sectorCfg }),
      }),
    ).toBe("nars_atelier");
  });

  it("resolves forme_hoodies for fashion/apparel/streetwear/hoodies and streetwear_3d when explicitly requested", () => {
    const urlWithParams = new URL("https://example.com/products/boxy-hoodie?niche=streetwear&template=streetwear-3d");
    const effective = resolveEffectiveTemplate({ url: urlWithParams, config: baseConfig });
    expect(effective).toBe("streetwear-3d");
    expect(
      resolveMotionTemplateKey({
        url: urlWithParams,
        config: baseConfig,
        effectiveTemplate: effective,
      }),
    ).toBe("streetwear_3d");
    expect(resolveStoreNichePreset(urlWithParams, baseConfig).key).toBe("forme-hoodies");

    const sectorCfg = { ...baseConfig, storeSector: "casual-streetwear" } as StoreConfig;
    const lpUrl = new URL("https://example.com/lp/oversized-tee");
    expect(
      resolveMotionTemplateKey({
        url: lpUrl,
        config: sectorCfg,
        effectiveTemplate: resolveEffectiveTemplate({ url: lpUrl, config: sectorCfg }),
      }),
    ).toBe("forme_hoodies");

    const fashionUrl = new URL("https://example.com/products/cargo-pant?niche=fashion");
    expect(
      resolveMotionTemplateKey({
        url: fashionUrl,
        config: baseConfig,
        effectiveTemplate: resolveEffectiveTemplate({ url: fashionUrl, config: baseConfig }),
      }),
    ).toBe("forme_hoodies");

    const apparelSectorCfg = { ...baseConfig, storeSector: "apparel" } as StoreConfig;
    expect(
      resolveMotionTemplateKey({
        url: lpUrl,
        config: apparelSectorCfg,
        effectiveTemplate: resolveEffectiveTemplate({ url: lpUrl, config: apparelSectorCfg }),
      }),
    ).toBe("forme_hoodies");

    const handbagsUrl = new URL("https://example.com/products/terracotta-tote?template=handbags-pedestal");
    expect(
      resolveMotionTemplateKey({
        url: handbagsUrl,
        config: baseConfig,
        effectiveTemplate: resolveEffectiveTemplate({ url: handbagsUrl, config: baseConfig }),
      }),
    ).toBe("handbags_pedestal");
    expect(resolveStoreNichePreset(handbagsUrl, baseConfig).key).toBe("handbags-pedestal");

    const eyewearUrl = new URL("https://example.com/products/one-frame?template=eyewear-one-frame");
    expect(
      resolveMotionTemplateKey({
        url: eyewearUrl,
        config: baseConfig,
        effectiveTemplate: resolveEffectiveTemplate({ url: eyewearUrl, config: baseConfig }),
      }),
    ).toBe("eyewear_one_frame");
    expect(resolveStoreNichePreset(eyewearUrl, baseConfig).key).toBe("eyewear-one-frame");

    const hoodiesSectorCfg = { ...baseConfig, storeSector: "hoodies" } as StoreConfig;
    expect(
      resolveMotionTemplateKey({
        url: lpUrl,
        config: hoodiesSectorCfg,
        effectiveTemplate: resolveEffectiveTemplate({ url: lpUrl, config: hoodiesSectorCfg }),
      }),
    ).toBe("forme_hoodies");

    const explicitMaisonCfg = {
      ...baseConfig,
      storeSector: "fashion",
      themeLayout: "maison-bento",
    } as StoreConfig;
    expect(
      resolveMotionTemplateKey({
        url: lpUrl,
        config: explicitMaisonCfg,
        effectiveTemplate: resolveEffectiveTemplate({ url: lpUrl, config: explicitMaisonCfg }),
      }),
    ).toBe("maison_bento");
  });

  it("keeps auto-parts permanently removed and never resolves it to a dedicated motion template", () => {
    const url = new URL("https://example.com/?niche=auto-parts");
    expect(
      resolveMotionTemplateKey({
        url,
        config: baseConfig,
        effectiveTemplate: "auto-parts",
      }),
    ).toBe("editorial");
  });

  it("resolves forme_hoodies when template=forme-hoodies or forme-hoodies niche is used", () => {
    const urlWithTemplate = new URL("https://example.com/products/boxy-hoodie?template=forme-hoodies");
    const effective = resolveEffectiveTemplate({ url: urlWithTemplate, config: baseConfig });
    expect(effective).toBe("forme-hoodies");
    expect(
      resolveMotionTemplateKey({
        url: urlWithTemplate,
        config: baseConfig,
        effectiveTemplate: effective,
      }),
    ).toBe("forme_hoodies");
    expect(resolveStoreNichePreset(urlWithTemplate, baseConfig).key).toBe("forme-hoodies");
  });

  it("resolves cine-storyboard and editorial motion modes from URL or themeSettings", () => {
    const defaultUrl = new URL("https://example.com/products/oud-elixir");
    expect(resolveNarsMotionMode(defaultUrl, baseConfig)).toBe("cine-storyboard");

    const editorialCfg = {
      ...baseConfig,
      themeSettings: { motionMode: "editorial" },
    } as unknown as StoreConfig;
    expect(resolveNarsMotionMode(defaultUrl, editorialCfg)).toBe("editorial");

    const storyboardCfg = {
      ...baseConfig,
      themeSettings: { motionMode: "storyboard" },
    } as unknown as StoreConfig;
    expect(resolveNarsMotionMode(defaultUrl, storyboardCfg)).toBe("cine-storyboard");

    const queryOverrideUrl = new URL("https://example.com/products/oud-elixir?motionMode=storyboard");
    expect(resolveNarsMotionMode(queryOverrideUrl, editorialCfg)).toBe("cine-storyboard");
  });

  it("resolves streetwear-3d cine-storyboard and 3d-stage motion modes", () => {
    const defaultUrl = new URL("https://example.com/products/boxy-hoodie");
    expect(resolveStreetwear3dMotionMode(defaultUrl, baseConfig)).toBe("cine-storyboard");

    const stageCfg = {
      ...baseConfig,
      themeSettings: { motionMode: "3d-stage" },
    } as unknown as StoreConfig;
    expect(resolveStreetwear3dMotionMode(defaultUrl, stageCfg)).toBe("3d-stage");

    const queryOverrideUrl = new URL("https://example.com/products/boxy-hoodie?motionMode=storyboard");
    expect(resolveStreetwear3dMotionMode(queryOverrideUrl, stageCfg)).toBe("cine-storyboard");
  });
});
