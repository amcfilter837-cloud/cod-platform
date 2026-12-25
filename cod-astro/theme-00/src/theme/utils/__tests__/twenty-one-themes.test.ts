import { describe, expect, it } from "vitest";
import type { StoreConfig } from "@wocart/storefront";
import {
  TWENTY_ONE_THEMES_REGISTRY,
  findTwentyOneTheme,
  normalizeLegacyNicheValue,
  resolveStoreTwentyOneTheme,
} from "@/theme/utils/twenty-one-themes";
import { resolveEffectiveTemplate, resolveMotionTemplateKey } from "@/theme/utils/motion-surface";
import { resolveStoreThemeLayout } from "@/theme/utils/theme-stage";
import { resolveStoreNichePreset } from "@/theme/utils/niche-presets";

const baseConfig = {
  id: "store-1",
  name: "Test Store",
  domain: "test.wocart.dz",
  lang: "ar",
  locale: "ar",
  locales: [],
  currency: "DZD",
  currencySymbol: "دج",
  media: { baseUrl: "https://media.example.com" },
  reviewsEnabled: true,
  cartEnabled: false,
  freeShippingThreshold: null,
  contentOverrides: {},
  themeSettings: {},
  checkoutForm: {},
  whatsapp: null,
  pixelId: null,
  pages: [],
  contact: {},
  otpEnabled: false,
  turnstileEnabled: false,
  turnstileSiteKey: null,
} as unknown as StoreConfig;

describe("twenty-one-themes storefront wiring", () => {
  it("registers all 33 themes from theme-01 through theme-33 without auto-parts", () => {
    expect(TWENTY_ONE_THEMES_REGISTRY).toHaveLength(33);
    const folders = TWENTY_ONE_THEMES_REGISTRY.map((entry) => entry.folder);
    for (let i = 1; i <= 33; i += 1) {
      const folder = `theme-${String(i).padStart(2, "0")}`;
      expect(folders).toContain(folder);
    }
    expect(JSON.stringify(TWENTY_ONE_THEMES_REGISTRY).toLowerCase()).not.toContain("auto-parts");
  });

  it("normalizes auto-parts permanently to general", () => {
    expect(normalizeLegacyNicheValue("auto-parts")).toBe("general");
    expect(normalizeLegacyNicheValue("auto_parts")).toBe("general");
    expect(findTwentyOneTheme("auto-parts")).toBeNull();
  });

  it("resolves ?theme=watches-chronograph&niche=watches to theme-08 and solene", () => {
    const url = new URL("https://partix-storefront.amcfilter837.workers.dev/?theme=watches-chronograph&niche=watches");
    const theme = resolveStoreTwentyOneTheme(url, baseConfig);
    expect(theme).toEqual({
      id: "watches-chronograph",
      folder: "theme-08",
      niche: "watches",
      templateKey: "solene_3d_ring",
    });

    const effective = resolveEffectiveTemplate({ url, config: baseConfig });
    expect(effective).toBe("solene_3d_ring");

    const motion = resolveMotionTemplateKey({ url, config: baseConfig, effectiveTemplate: effective });
    expect(motion).toBe("solene");

    const layout = resolveStoreThemeLayout(url, baseConfig);
    expect(layout.layoutKey).toBe("solene-3d-ring");

    const niche = resolveStoreNichePreset(url, baseConfig);
    expect(niche.key).toBe("watches");
  });

  it("resolves every theme-06 through theme-29 by ?theme=<id> and ?themeFolder=theme-XX", () => {
    for (const entry of TWENTY_ONE_THEMES_REGISTRY) {
      const byIdUrl = new URL(`https://example.com/?theme=${entry.id}&niche=${entry.niche}`);
      const byFolderUrl = new URL(`https://example.com/?themeFolder=${entry.folder}`);
      expect(resolveStoreTwentyOneTheme(byIdUrl, baseConfig)?.folder).toBe(entry.folder);
      expect(resolveStoreTwentyOneTheme(byFolderUrl, baseConfig)?.id).toBe(entry.id);

      const effective = resolveEffectiveTemplate({ url: byIdUrl, config: baseConfig });
      expect(effective).toBe(entry.templateKey);
    }
  });

  it("resolves active store config when activated from dashboard", () => {
    const activeConfig = {
      ...baseConfig,
      storefrontTemplate: "solene_3d_ring",
      storeSector: "watches",
    } as StoreConfig;
    const url = new URL("https://partix-storefront.amcfilter837.workers.dev/lp/luxury-watch");
    const theme = resolveStoreTwentyOneTheme(url, activeConfig);
    expect(theme?.id).toBe("watches-chronograph");
    expect(theme?.folder).toBe("theme-08");
  });
});
