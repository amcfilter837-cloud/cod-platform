import {
  LANDING_TEMPLATES,
  cloneTemplateDocument,
  type LandingBuilderDocument,
} from "../../../../cod-shared/landing-pages/builder";
import { SECTORS_16, type SectorKey } from "../../../../cod-shared/templates/sectors-16";
import {
  NICHE_LANDING_THEMES_6,
  toBuilderDocumentFromNicheTheme,
} from "../../../../cod-shared/templates/niche-landing-themes-6";
import {
  ECOMMERCE_TEMPLATES_50,
  toBuilderDocumentFromTemplate50,
  type TemplateCategoryId,
} from "../../../../cod-shared/templates/catalog-50";

export const UNIFIED_TEMPLATE_CATEGORIES = [
  "all",
  "apparel",
  "perfumes",
  "footwear",
  "watches_accessories",
  "kids",
  "wedding",
  "trousseau_lingerie",
  "appliances_electronics",
  "gifts",
  "cosmetics",
  "skincare",
  "press_on_nails",
  "fitness",
  "traditional-wear",
  "eyewear",
  "gaming",
  "wellness",
  "electronics",
  "general",
] as const;

export type UnifiedTemplateCategory = (typeof UNIFIED_TEMPLATE_CATEGORIES)[number];

export interface UnifiedTemplateEntry {
  id: string;
  source: "builder" | "sector" | "niche" | "catalog50";
  nameAr: string;
  nameFr: string;
  nameEn: string;
  descAr: string;
  descFr: string;
  descEn: string;
  categories: UnifiedTemplateCategory[];
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  borderRadius: string;
  blockCount: number;
  badge?: string;
  previewParam?: string;
  toDocument: (primaryImageUrl?: string) => LandingBuilderDocument;
}

export function createDemoVisualDataUri(
  label: string,
  primaryColor = "#0f172a",
  accentColor = "#38bdf8",
  variant: "hero" | "detail" | "gallery" = "hero",
): string {
  const safeLabel = label.replace(/[<>&"']/g, "").slice(0, 32) || "Wocart Showcase";
  const subtitle =
    variant === "hero"
      ? "Interactive Showcase • COD Ready"
      : variant === "detail"
        ? "Studio Detail View"
        : "Lifestyle Gallery";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${primaryColor}"/>
        <stop offset="100%" stop-color="${accentColor}" stop-opacity="0.82"/>
      </linearGradient>
    </defs>
    <rect width="800" height="520" rx="28" fill="url(#bg)"/>
    <circle cx="650" cy="110" r="140" fill="#ffffff" fill-opacity="0.09"/>
    <circle cx="140" cy="430" r="110" fill="#ffffff" fill-opacity="0.07"/>
    <rect x="64" y="84" width="672" height="352" rx="22" fill="#ffffff" fill-opacity="0.1" stroke="#ffffff" stroke-opacity="0.22"/>
    <text x="400" y="250" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="30" font-weight="700">${safeLabel}</text>
    <text x="400" y="294" text-anchor="middle" fill="#ffffff" fill-opacity="0.82" font-family="system-ui,sans-serif" font-size="16">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function withFallbackDemoVisuals(
  doc: LandingBuilderDocument,
  label: string,
  primaryColor: string,
  accentColor: string,
  primaryImageUrl?: string,
): LandingBuilderDocument {
  const heroFallback = primaryImageUrl || createDemoVisualDataUri(label, primaryColor, accentColor, "hero");
  const detailFallback = createDemoVisualDataUri(label, accentColor, primaryColor, "detail");
  const galleryFallback = createDemoVisualDataUri(label, primaryColor, accentColor, "gallery");

  const blocks = (doc.blocks ?? []).map((block) => {
    const content = { ...(block.content ?? {}) } as Record<string, unknown>;
    const blockType = block.type as string;
    if (blockType === "hero" || blockType === "HeroBanner") {
      if (!content.imageUrl) content.imageUrl = heroFallback;
      if (!content.secondaryImageUrl) content.secondaryImageUrl = detailFallback;
    } else if (blockType === "gallery" || blockType === "ImageGallery" || blockType === "ImageStack") {
      const existing = Array.isArray(content.images) ? content.images : [];
      if (existing.length === 0) {
        content.images = [heroFallback, detailFallback, galleryFallback];
      }
    } else if (blockType === "before_after") {
      if (!content.beforeImageUrl) content.beforeImageUrl = heroFallback;
      if (!content.afterImageUrl) content.afterImageUrl = detailFallback;
    }
    return { ...block, content };
  });

  return {
    ...doc,
    blocks,
  };
}

function mapBuilderSubSector(subSector?: string, id?: string): UnifiedTemplateCategory[] {
  if (id === "solene_3d_ring" || id === "solene-3d-ring-lookbook") return ["watches_accessories", "apparel", "wedding"];
  if (id === "vitrine_360_showroom" || id === "vitrine-360-showroom") return ["apparel", "watches_accessories", "perfumes"];
  if (id === "urban_studio_editorial" || id === "urban-studio-editorial") return ["apparel", "footwear", "watches_accessories"];
  if (id === "velvetica_dark_lookbook" || id === "velvetica-dark-lookbook") return ["apparel", "footwear", "watches_accessories"];
  if (id === "dropso_editorial_dtc" || id === "dropso-editorial-dtc") return ["apparel", "electronics", "gifts", "cosmetics"];
  switch (subSector) {
    case "men":
    case "women":
      return ["apparel"];
    case "kids":
    case "kids_baby":
      return ["kids"];
    case "footwear":
      return ["footwear"];
    case "robe_blanche":
      return ["wedding"];
    case "trousseau_lingerie":
      return ["trousseau_lingerie"];
    case "appliances_electronics":
      return ["appliances_electronics", "electronics"];
    case "gifts_boxes":
      return ["gifts"];
    case "cosmetics_makeup":
      return ["cosmetics"];
    case "skincare":
      return ["skincare"];
    case "press_on_nails":
      return ["press_on_nails"];
    case "fitness":
      return ["fitness"];
    case "jewelry_accessories":
      return ["watches_accessories"];
    default:
      return ["general", "apparel", "electronics", "gifts"];
  }
}

function mapSectorCategories(key: SectorKey): UnifiedTemplateCategory[] {
  switch (key) {
    case "apparel_kids_workwear":
      return ["apparel", "kids"];
    case "kids_baby":
      return ["kids"];
    case "robe_blanche":
      return ["wedding", "apparel"];
    case "trousseau_lingerie":
      return ["trousseau_lingerie", "apparel"];
    case "appliances_electronics":
      return ["appliances_electronics", "electronics"];
    case "gifts_boxes":
      return ["gifts"];
    case "cosmetics_makeup":
      return ["cosmetics"];
    case "skincare":
      return ["skincare"];
    case "press_on_nails":
      return ["press_on_nails"];
    case "fitness":
      return ["fitness"];
    case "traditional-wear":
      return ["traditional-wear", "apparel"];
    case "eyewear":
      return ["eyewear", "watches_accessories"];
    case "gaming":
      return ["gaming", "electronics"];
    case "wellness":
      return ["wellness", "skincare"];
    case "beauty_perfumes_salons":
      return ["perfumes", "cosmetics"];
    case "audio_gaming":
    case "networking_telecom":
    case "smart_devices_photo":
    case "home_electronics":
    case "large_home_appliances":
      return ["electronics"];
    default:
      return ["general", "gifts", "electronics"];
  }
}

function mapCatalog50Category(cat: TemplateCategoryId): UnifiedTemplateCategory[] {
  switch (cat) {
    case "sneakers-streetwear":
      return ["footwear", "apparel"];
    case "fashion-apparel":
      return ["apparel"];
    case "cosmetics-skincare":
      return ["cosmetics"];
    case "perfumes-watches-luxury":
      return ["perfumes", "watches_accessories"];
    case "electronics-gadgets":
      return ["electronics"];
    case "kids-baby-care":
      return ["kids"];
    case "fitness-wellness":
      return ["fitness", "wellness"];
    case "specialized-niches":
      return ["traditional-wear", "eyewear", "gifts", "gaming", "wellness"];
    case "home-kitchen":
    case "direct-cod-flash-deals":
    default:
      return ["general", "gifts", "electronics"];
  }
}

function mapNicheCategories(id: string): UnifiedTemplateCategory[] {
  switch (id) {
    case "perfumes":
      return ["perfumes"];
    case "watches":
    case "accessories":
      return ["watches_accessories"];
    case "cosmetics":
      return ["cosmetics"];
    case "phones_computers":
    case "it_equipment":
      return ["electronics"];
    default:
      return ["general", "gifts"];
  }
}

export function getAllUnifiedTemplates(): UnifiedTemplateEntry[] {
  const builderEntries: UnifiedTemplateEntry[] = LANDING_TEMPLATES.map((tpl) => {
    const { colors, shape } = tpl.document.pageDesign;
    return {
      id: `builder:${tpl.id}`,
      source: "builder",
      nameAr: tpl.nameAr,
      nameFr: tpl.nameFr,
      nameEn: tpl.nameEn,
      descAr: tpl.descAr,
      descFr: tpl.descFr,
      descEn: tpl.descEn,
      categories: mapBuilderSubSector(tpl.sector ?? tpl.subSector, tpl.id),
      primaryColor: colors.primaryButton,
      accentColor: colors.accentBadge,
      backgroundColor: colors.background,
      textColor: colors.textPrimary,
      borderRadius: shape.borderRadius,
      blockCount: tpl.document.blocks.length,
      previewParam:
        tpl.id === "solene_3d_ring" || tpl.id === "solene-3d-ring-lookbook"
          ? "solene"
          : tpl.id === "vitrine_360_showroom" || tpl.id === "vitrine-360-showroom"
            ? "vitrine"
            : tpl.id === "urban_studio_editorial" || tpl.id === "urban-studio-editorial"
              ? "urban-studio"
              : tpl.id === "velvetica_dark_lookbook" || tpl.id === "velvetica-dark-lookbook"
                ? "velvetica"
                : tpl.id === "dropso_editorial_dtc" || tpl.id === "dropso-editorial-dtc"
                  ? "dropso"
                  : tpl.sector === "trousseau_lingerie"
                  ? "showcase=trousseau"
                  : tpl.sector === "appliances_electronics"
                  ? "showcase=appliances"
                  : tpl.sector === "skincare"
                  ? "showcase=skincare"
                  : tpl.sector === "press_on_nails"
                  ? "showcase=nails"
                  : undefined,
      toDocument: (primaryImageUrl) =>
        withFallbackDemoVisuals(
          cloneTemplateDocument(tpl.id),
          tpl.nameEn,
          colors.primaryButton,
          colors.accentBadge,
          primaryImageUrl,
        ),
    };
  });

  const sectorEntries: UnifiedTemplateEntry[] = SECTORS_16.map((sector) => {
    const { colors, shape } = sector.pageDesign;
    return {
      id: `sector:${sector.key}`,
      source: "sector",
      nameAr: sector.nameAr,
      nameFr: sector.nameFr,
      nameEn: sector.nameEn,
      descAr: sector.descAr,
      descFr: sector.descFr,
      descEn: sector.descEn,
      categories: mapSectorCategories(sector.key),
      primaryColor: colors.primaryButton,
      accentColor: colors.accentBadge,
      backgroundColor: colors.background,
      textColor: colors.textPrimary,
      borderRadius: shape.borderRadius,
      blockCount: sector.blocks().length,
      badge: `#${sector.number}`,
      previewParam:
        sector.key === "trousseau_lingerie"
          ? "showcase=trousseau"
          : sector.key === "appliances_electronics"
            ? "showcase=appliances"
            : sector.key === "skincare"
              ? "showcase=skincare"
              : sector.key === "press_on_nails"
                ? "showcase=nails"
                : sector.key === "fitness"
                  ? "niche=fitness"
                  : sector.key === "traditional-wear"
                    ? "niche=traditional-wear"
                    : sector.key === "eyewear"
                      ? "niche=eyewear"
                      : sector.key === "gaming"
                        ? "niche=gaming"
                        : sector.key === "wellness"
                          ? "niche=wellness"
                          : undefined,
      toDocument: (primaryImageUrl) =>
        withFallbackDemoVisuals(
          {
            templateId: "direct-cod",
            mode: "builder",
            pageDesign: sector.pageDesign,
            blocks: sector.blocks(),
          },
          sector.nameEn,
          colors.primaryButton,
          colors.accentBadge,
          primaryImageUrl,
        ),
    };
  });

  const nicheEntries: UnifiedTemplateEntry[] = NICHE_LANDING_THEMES_6.map((theme) => ({
    id: `niche:${theme.id}`,
    source: "niche",
    nameAr: theme.nameAr,
    nameFr: theme.nameFr,
    nameEn: theme.nameEn,
    descAr: theme.badgeAr,
    descFr: theme.badgeAr,
    descEn: theme.badgeAr,
    categories: mapNicheCategories(theme.id),
    primaryColor: theme.themeTokens.primaryColor,
    accentColor: theme.themeTokens.accentColor,
    backgroundColor: theme.themeTokens.surfaceBg,
    textColor: theme.themeTokens.textColor,
    borderRadius: theme.themeTokens.borderRadius,
    blockCount: theme.blocks.length,
    badge: theme.badgeAr,
    toDocument: (primaryImageUrl) =>
      withFallbackDemoVisuals(
        toBuilderDocumentFromNicheTheme(theme) as unknown as LandingBuilderDocument,
        theme.nameEn,
        theme.themeTokens.primaryColor,
        theme.themeTokens.accentColor,
        primaryImageUrl,
      ),
  }));

  const catalog50Entries: UnifiedTemplateEntry[] = ECOMMERCE_TEMPLATES_50.map((tpl) => ({
    id: `catalog50:${tpl.id}`,
    source: "catalog50",
    nameAr: tpl.nameAr,
    nameFr: tpl.nameFr,
    nameEn: tpl.nameFr,
    descAr: tpl.badgeAr,
    descFr: tpl.badgeAr,
    descEn: tpl.badgeAr,
    categories: mapCatalog50Category(tpl.category),
    primaryColor: tpl.themeTokens.primaryColor,
    accentColor: tpl.themeTokens.accentColor,
    backgroundColor: tpl.themeTokens.surfaceBg,
    textColor: tpl.themeTokens.textColor,
    borderRadius: tpl.themeTokens.borderRadius,
    blockCount: tpl.blocks.length,
    badge: tpl.badgeAr,
    toDocument: (primaryImageUrl) =>
      withFallbackDemoVisuals(
        toBuilderDocumentFromTemplate50(tpl) as unknown as LandingBuilderDocument,
        tpl.nameFr,
        tpl.themeTokens.primaryColor,
        tpl.themeTokens.accentColor,
        primaryImageUrl,
      ),
  }));

  return [...builderEntries, ...nicheEntries, ...sectorEntries, ...catalog50Entries];
}
