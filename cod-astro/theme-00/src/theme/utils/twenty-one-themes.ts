import type { StoreConfig } from "@wocart/storefront";

export interface TwentyOneThemeEntry {
  id: string;
  folder: string;
  niche: string;
  templateKey: string;
}

export const TWENTY_ONE_THEMES_REGISTRY: readonly TwentyOneThemeEntry[] = [
  { id: "theme-01", folder: "theme-01", niche: "fashion", templateKey: "maison_bento" },
  { id: "theme-02", folder: "theme-02", niche: "electronics", templateKey: "vitrine_360_showroom" },
  { id: "theme-03", folder: "theme-03", niche: "cosmetics", templateKey: "nars_atelier" },
  { id: "theme-04", folder: "theme-04", niche: "general", templateKey: "cosmos_boutique" },
  { id: "theme-05", folder: "theme-05", niche: "general", templateKey: "dropso_editorial_dtc" },
  { id: "accessories-bento", folder: "theme-06", niche: "accessories", templateKey: "maison_bento" },
  { id: "gifts-atelier", folder: "theme-07", niche: "gifts", templateKey: "dropso_editorial_dtc" },
  { id: "watches-chronograph", folder: "theme-08", niche: "watches", templateKey: "solene_3d_ring" },
  { id: "eyewear-optical", folder: "theme-09", niche: "eyewear", templateKey: "eyewear_one_frame" },
  { id: "brume-skincare", folder: "theme-10", niche: "skincare", templateKey: "brume_skincare" },
  { id: "cosmos-footwear", folder: "theme-11", niche: "footwear", templateKey: "cosmos_footwear" },
  { id: "streetwear-3d-slider", folder: "theme-12", niche: "streetwear", templateKey: "streetwear_3d_slider" },
  { id: "maison-bento", folder: "theme-13", niche: "fashion", templateKey: "maison_bento" },
  { id: "nars-single-screen", folder: "theme-14", niche: "cosmetics", templateKey: "nars_single_screen" },
  { id: "muse-salon", folder: "theme-15", niche: "beauty-salon", templateKey: "muse_salon" },
  { id: "atelier-editorial", folder: "theme-16", niche: "editorial-fashion", templateKey: "atelier_editorial" },
  { id: "bento-handbag", folder: "theme-17", niche: "handbags", templateKey: "handbags_pedestal" },
  { id: "form-minimal", folder: "theme-18", niche: "minimal-design", templateKey: "forme_hoodies" },
  { id: "velvetica-luxury", folder: "theme-19", niche: "luxury", templateKey: "velvetica_dark_lookbook" },
  { id: "dropso-street", folder: "theme-20", niche: "street-drops", templateKey: "dropso_editorial_dtc" },
  { id: "soie-bento", folder: "theme-21", niche: "silk-fashion", templateKey: "sole_bento" },
  { id: "carry-monumental", folder: "theme-22", niche: "handbags", templateKey: "handbags_pedestal" },
  { id: "perfume-cinematic", folder: "theme-23", niche: "perfume", templateKey: "nars_single_screen" },
  { id: "vision-eyewear", folder: "theme-24", niche: "eyewear", templateKey: "eyewear_one_frame" },
  { id: "handbag-podium", folder: "theme-25", niche: "handbags", templateKey: "handbags_pedestal" },
  { id: "footwear-studio", folder: "theme-26", niche: "footwear", templateKey: "sole_bento" },
  { id: "skincare-chrome", folder: "theme-27", niche: "skincare", templateKey: "brume_skincare" },
  { id: "elan-botanical", folder: "theme-28", niche: "skincare", templateKey: "brume_skincare" },
  { id: "etsy-marketplace", folder: "theme-29", niche: "general", templateKey: "cosmos_boutique" },
  { id: "arco-handbags", folder: "theme-30", niche: "handbags", templateKey: "handbags_pedestal" },
  { id: "cotton-essentials", folder: "theme-31", niche: "fashion", templateKey: "forme_hoodies" },
  { id: "aurel-jewelry", folder: "theme-32", niche: "jewelry", templateKey: "solene_3d_ring" },
  { id: "velle-handbags", folder: "theme-33", niche: "handbags", templateKey: "handbags_pedestal" },
  { id: "nue-cosmetics", folder: "theme-34", niche: "cosmetics", templateKey: "brume_skincare" },
] as const;

const BY_ID_OR_FOLDER = new Map<string, TwentyOneThemeEntry>();
for (const entry of TWENTY_ONE_THEMES_REGISTRY) {
  BY_ID_OR_FOLDER.set(entry.id, entry);
  BY_ID_OR_FOLDER.set(entry.id.replace(/-/g, "_"), entry);
  BY_ID_OR_FOLDER.set(entry.folder, entry);
}

export function normalizeLegacyNicheValue(raw?: string | null): string {
  const normalized = (raw ?? "").trim().toLowerCase();
  if (!normalized || normalized === "auto-parts" || normalized === "auto_parts") {
    return "general";
  }
  return normalized;
}

export function findTwentyOneTheme(raw?: string | null): TwentyOneThemeEntry | null {
  if (!raw) return null;
  const normalized = normalizeLegacyNicheValue(raw);
  return BY_ID_OR_FOLDER.get(normalized) ?? null;
}

export function resolveTwentyOneThemeTemplate(raw?: string | null): string | null {
  return findTwentyOneTheme(raw)?.templateKey ?? null;
}

export function resolveStoreTwentyOneTheme(
  url: URL,
  config: StoreConfig,
): TwentyOneThemeEntry | null {
  const themeParam = url.searchParams.get("theme");
  const folderParam = url.searchParams.get("themeFolder");
  const templateParam = url.searchParams.get("template");
  const nicheParam = url.searchParams.get("niche");

  for (const candidate of [themeParam, folderParam, templateParam]) {
    const match = findTwentyOneTheme(candidate);
    if (match) return match;
  }

  const normalizedNicheParam = nicheParam ? normalizeLegacyNicheValue(nicheParam) : null;
  if (normalizedNicheParam) {
    const byNiche = TWENTY_ONE_THEMES_REGISTRY.find((entry) => entry.niche === normalizedNicheParam);
    if (byNiche) return byNiche;
  }

  const cfg = config as StoreConfig & {
    themeId?: string;
    storefrontTemplate?: string;
    storefront_template?: string;
    themeLayout?: string;
    storeSector?: string;
  };

  if (cfg.themeId) {
    const byThemeId = findTwentyOneTheme(cfg.themeId);
    if (byThemeId) return byThemeId;
  }

  const savedTemplate = cfg.storefrontTemplate ?? cfg.storefront_template ?? cfg.themeLayout;
  const savedSector = cfg.storeSector ? normalizeLegacyNicheValue(cfg.storeSector) : null;

  if (savedTemplate && savedSector) {
    const exactBoth = TWENTY_ONE_THEMES_REGISTRY.find(
      (entry) => entry.templateKey === savedTemplate && entry.niche === savedSector,
    );
    if (exactBoth) return exactBoth;
  }

  if (savedTemplate) {
    const byTemplate =
      findTwentyOneTheme(savedTemplate) ??
      TWENTY_ONE_THEMES_REGISTRY.find((entry) => entry.templateKey === savedTemplate);
    if (byTemplate) return byTemplate;
  }

  if (savedSector) {
    const bySector = TWENTY_ONE_THEMES_REGISTRY.find((entry) => entry.niche === savedSector);
    if (bySector) return bySector;
  }

  return null;
}
