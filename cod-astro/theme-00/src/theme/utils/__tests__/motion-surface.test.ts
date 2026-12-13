/// <reference types="vitest/globals" />

import type { StoreConfig } from "@wocart/storefront";
import { resolveEffectiveTemplate, resolveMotionTemplateKey } from "../motion-surface";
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

  it("resolves streetwear_3d when template=streetwear-3d or streetwear/casual-streetwear niche is used", () => {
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
    expect(resolveStoreNichePreset(urlWithParams, baseConfig).key).toBe("streetwear-3d");

    const sectorCfg = { ...baseConfig, storeSector: "casual-streetwear" } as StoreConfig;
    const lpUrl = new URL("https://example.com/lp/oversized-tee");
    expect(
      resolveMotionTemplateKey({
        url: lpUrl,
        config: sectorCfg,
        effectiveTemplate: resolveEffectiveTemplate({ url: lpUrl, config: sectorCfg }),
      }),
    ).toBe("streetwear_3d");

    const fashionUrl = new URL("https://example.com/products/cargo-pant?niche=fashion");
    expect(
      resolveMotionTemplateKey({
        url: fashionUrl,
        config: baseConfig,
        effectiveTemplate: resolveEffectiveTemplate({ url: fashionUrl, config: baseConfig }),
      }),
    ).toBe("streetwear_3d");

    const apparelSectorCfg = { ...baseConfig, storeSector: "apparel" } as StoreConfig;
    expect(
      resolveMotionTemplateKey({
        url: lpUrl,
        config: apparelSectorCfg,
        effectiveTemplate: resolveEffectiveTemplate({ url: lpUrl, config: apparelSectorCfg }),
      }),
    ).toBe("streetwear_3d");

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
});
