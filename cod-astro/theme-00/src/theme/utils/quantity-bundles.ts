import type {
  ProductBundleFields,
  QuantityBundlesConfig,
  StoreBundleFields,
} from "@/theme/types";

export interface LandingBundleSource {
  quantityBundles?: QuantityBundlesConfig | null;
  builderConfig?: {
    quantityBundles?: QuantityBundlesConfig | null;
    conversionOptions?: {
      showBundleTiers?: boolean;
      quantityBundles?: QuantityBundlesConfig | null;
    } | null;
  } | null;
}

export function extractStoreQuantityBundles(
  storeConfig?: QuantityBundlesConfig | StoreBundleFields | null,
): QuantityBundlesConfig | null {
  if (!storeConfig) return null;
  if ("tiers" in storeConfig && Array.isArray(storeConfig.tiers)) {
    return storeConfig;
  }
  const cfg = storeConfig as StoreBundleFields;
  if (cfg.quantityBundles) return cfg.quantityBundles;
  const fromSettings = cfg.themeSettings?.quantityBundles;
  if (
    fromSettings &&
    typeof fromSettings === "object" &&
    "enabled" in fromSettings &&
    "tiers" in fromSettings
  ) {
    return fromSettings as QuantityBundlesConfig;
  }
  return null;
}

export function extractLandingQuantityBundles(
  landing?: LandingBundleSource | null,
  propBundles?: QuantityBundlesConfig | null,
): QuantityBundlesConfig | null {
  const raw =
    propBundles ??
    landing?.quantityBundles ??
    landing?.builderConfig?.quantityBundles ??
    landing?.builderConfig?.conversionOptions?.quantityBundles ??
    null;
  if (raw) return raw;
  if (landing?.builderConfig?.conversionOptions?.showBundleTiers === false) {
    return { enabled: false, tiers: [] };
  }
  return null;
}

export function resolveEffectiveQuantityBundles(
  product?: ProductBundleFields | null,
  landingBundles?: QuantityBundlesConfig | null,
  storeBundles?: QuantityBundlesConfig | StoreBundleFields | null,
): QuantityBundlesConfig | null {
  const mode = product?.bundleMode ?? "inherit";
  if (mode === "disabled") {
    return { enabled: false, tiers: [] };
  }
  if (mode === "custom") {
    return product?.quantityBundles ?? { enabled: false, tiers: [] };
  }
  return landingBundles ?? extractStoreQuantityBundles(storeBundles) ?? null;
}
