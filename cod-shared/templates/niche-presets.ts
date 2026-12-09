import type { MotionShowcaseComponentName, ShowcaseType } from "./showcase-resolver";

export const NICHE_PRESET_KEYS = [
  "apparel",
  "perfume",
  "electronics",
  "home-decor",
  "fitness",
  "cosmetics",
  "watches",
  "kids",
  "food",
  "footwear",
  "accessories",
  "general",
  "trousseau",
  "bridal",
  "gifts",
  "skincare",
  "nails",
] as const;

export type NichePresetKey = (typeof NICHE_PRESET_KEYS)[number];

export type NicheHeroStyle =
  | "editorial-split"
  | "velvet-atelier"
  | "tech-spec"
  | "warm-organic"
  | "kinetic-dark"
  | "swatch-studio"
  | "pedestal-dark"
  | "playful-stage";

export interface NichePreset {
  key: NichePresetKey;
  isDark: boolean;
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  accentFg: string;
  border: string;
  radius: string;
  cardAspect: string;
  heroStyle: NicheHeroStyle;
  showcaseType: ShowcaseType;
  motionComponent: MotionShowcaseComponentName;
  motionTemplate: string;
}

export const NICHE_PRESETS: Record<NichePresetKey, NichePreset> = {
  apparel: {
    key: "apparel",
    isDark: false,
    bg: "#FAF8F5",
    surface: "#FFFFFF",
    ink: "#111315",
    muted: "#374151",
    accent: "#18181B",
    accentFg: "#FFFFFF",
    border: "#E5E0D8",
    radius: "0.5rem",
    cardAspect: "3 / 4",
    heroStyle: "editorial-split",
    showcaseType: "apparel_rail",
    motionComponent: "ApparelRailMotion",
    motionTemplate: "apparel",
  },
  perfume: {
    key: "perfume",
    isDark: true,
    bg: "#0D0C0A",
    surface: "#171512",
    ink: "#F7F3EA",
    muted: "#D6CBB8",
    accent: "#C8A45D",
    accentFg: "#0D0C0A",
    border: "#2E2A23",
    radius: "1.25rem",
    cardAspect: "4 / 5",
    heroStyle: "velvet-atelier",
    showcaseType: "perfume_atelier",
    motionComponent: "PerfumeAtelierMotion",
    motionTemplate: "perfumes",
  },
  electronics: {
    key: "electronics",
    isDark: true,
    bg: "#0B0F17",
    surface: "#131A26",
    ink: "#F1F5F9",
    muted: "#CBD5E1",
    accent: "#2563EB",
    accentFg: "#FFFFFF",
    border: "#1E293B",
    radius: "0.25rem",
    cardAspect: "1 / 1",
    heroStyle: "tech-spec",
    showcaseType: "appliances_tech",
    motionComponent: "AppliancesTechAtelierMotion",
    motionTemplate: "appliances",
  },
  "home-decor": {
    key: "home-decor",
    isDark: false,
    bg: "#F5F1EB",
    surface: "#FFFFFF",
    ink: "#1C1917",
    muted: "#44403C",
    accent: "#5C4D3C",
    accentFg: "#FFFFFF",
    border: "#E2DAD0",
    radius: "0.875rem",
    cardAspect: "4 / 5",
    heroStyle: "warm-organic",
    showcaseType: "editorial_showcase",
    motionComponent: "EditorialShowcaseMotion",
    motionTemplate: "editorial",
  },
  fitness: {
    key: "fitness",
    isDark: true,
    bg: "#0A0D12",
    surface: "#11161F",
    ink: "#F8FAFC",
    muted: "#CBD5E1",
    accent: "#10B981",
    accentFg: "#052E16",
    border: "#1E293B",
    radius: "0.5rem",
    cardAspect: "4 / 5",
    heroStyle: "kinetic-dark",
    showcaseType: "fitness",
    motionComponent: "FitnessMotion",
    motionTemplate: "fitness",
  },
  cosmetics: {
    key: "cosmetics",
    isDark: false,
    bg: "#FDF8F6",
    surface: "#FFFFFF",
    ink: "#1E1618",
    muted: "#4A343B",
    accent: "#B85D6E",
    accentFg: "#FFFFFF",
    border: "#F0DCE0",
    radius: "1rem",
    cardAspect: "4 / 5",
    heroStyle: "swatch-studio",
    showcaseType: "cosmetics_swatch_studio",
    motionComponent: "CosmeticsSwatchStudioMotion",
    motionTemplate: "cosmetics_makeup",
  },
  watches: {
    key: "watches",
    isDark: true,
    bg: "#0E1013",
    surface: "#171A20",
    ink: "#F8FAFC",
    muted: "#CBD5E1",
    accent: "#B48A4E",
    accentFg: "#0E1013",
    border: "#272B33",
    radius: "0.75rem",
    cardAspect: "1 / 1",
    heroStyle: "pedestal-dark",
    showcaseType: "luxury_velvet_box",
    motionComponent: "LuxuryPedestalMotion",
    motionTemplate: "watch_box",
  },
  kids: {
    key: "kids",
    isDark: false,
    bg: "#F8FAFC",
    surface: "#FFFFFF",
    ink: "#1E293B",
    muted: "#334155",
    accent: "#0284C7",
    accentFg: "#FFFFFF",
    border: "#DBEAFE",
    radius: "1.25rem",
    cardAspect: "4 / 5",
    heroStyle: "playful-stage",
    showcaseType: "kids_playful_stage",
    motionComponent: "KidsPlayfulStageMotion",
    motionTemplate: "kids_baby",
  },
  food: {
    key: "food",
    isDark: false,
    bg: "#F7F6F0",
    surface: "#FFFFFF",
    ink: "#182018",
    muted: "#374437",
    accent: "#15803D",
    accentFg: "#FFFFFF",
    border: "#DCE2D8",
    radius: "0.75rem",
    cardAspect: "4 / 3",
    heroStyle: "warm-organic",
    showcaseType: "editorial_showcase",
    motionComponent: "EditorialShowcaseMotion",
    motionTemplate: "editorial",
  },
  footwear: {
    key: "footwear",
    isDark: false,
    bg: "#F4F4F5",
    surface: "#FFFFFF",
    ink: "#09090B",
    muted: "#3F3F46",
    accent: "#DC2626",
    accentFg: "#FFFFFF",
    border: "#E4E4E7",
    radius: "0.5rem",
    cardAspect: "4 / 5",
    heroStyle: "editorial-split",
    showcaseType: "editorial_showcase",
    motionComponent: "EditorialShowcaseMotion",
    motionTemplate: "footwear",
  },
  accessories: {
    key: "accessories",
    isDark: false,
    bg: "#FAF7F2",
    surface: "#FFFFFF",
    ink: "#161412",
    muted: "#443D37",
    accent: "#9A6B2F",
    accentFg: "#FFFFFF",
    border: "#E6DEC8",
    radius: "0.75rem",
    cardAspect: "3 / 4",
    heroStyle: "editorial-split",
    showcaseType: "solene_3d_ring",
    motionComponent: "Solene3DRingLookbookMotion",
    motionTemplate: "solene",
  },
  general: {
    key: "general",
    isDark: false,
    bg: "#FAFAFA",
    surface: "#FFFFFF",
    ink: "#0D0F12",
    muted: "#374151",
    accent: "#1E3A8A",
    accentFg: "#FFFFFF",
    border: "#E5E7EB",
    radius: "0.875rem",
    cardAspect: "3 / 4",
    heroStyle: "editorial-split",
    showcaseType: "editorial_showcase",
    motionComponent: "EditorialShowcaseMotion",
    motionTemplate: "editorial",
  },
  trousseau: {
    key: "trousseau",
    isDark: false,
    bg: "#FCF8F7",
    surface: "#FFFFFF",
    ink: "#23171B",
    muted: "#5C434B",
    accent: "#9F1239",
    accentFg: "#FFFFFF",
    border: "#F3E1E5",
    radius: "1rem",
    cardAspect: "3 / 4",
    heroStyle: "swatch-studio",
    showcaseType: "trousseau_lingerie",
    motionComponent: "TrousseauSilkAtelierMotion",
    motionTemplate: "trousseau",
  },
  bridal: {
    key: "bridal",
    isDark: false,
    bg: "#FDFBF7",
    surface: "#FFFFFF",
    ink: "#292524",
    muted: "#57534E",
    accent: "#9F1239",
    accentFg: "#FFFFFF",
    border: "#E7E5E4",
    radius: "1rem",
    cardAspect: "3 / 4",
    heroStyle: "warm-organic",
    showcaseType: "bridal_runway",
    motionComponent: "BridalRunwayMotion",
    motionTemplate: "robe_blanche",
  },
  gifts: {
    key: "gifts",
    isDark: false,
    bg: "#FFFDF9",
    surface: "#FFFFFF",
    ink: "#1C1917",
    muted: "#44403C",
    accent: "#BE185D",
    accentFg: "#FFFFFF",
    border: "#FDE68A",
    radius: "1rem",
    cardAspect: "1 / 1",
    heroStyle: "swatch-studio",
    showcaseType: "gift_box_unveil",
    motionComponent: "GiftBoxUnveilMotion",
    motionTemplate: "gifts_boxes",
  },
  skincare: {
    key: "skincare",
    isDark: false,
    bg: "#F6FAF7",
    surface: "#FFFFFF",
    ink: "#14261C",
    muted: "#3B5244",
    accent: "#15803D",
    accentFg: "#FFFFFF",
    border: "#DCFCE7",
    radius: "1rem",
    cardAspect: "4 / 5",
    heroStyle: "warm-organic",
    showcaseType: "skincare",
    motionComponent: "SkincareRitualMotion",
    motionTemplate: "skincare",
  },
  nails: {
    key: "nails",
    isDark: false,
    bg: "#FFF9FB",
    surface: "#FFFFFF",
    ink: "#26131D",
    muted: "#5C3D4D",
    accent: "#DB2777",
    accentFg: "#FFFFFF",
    border: "#FCE7F3",
    radius: "1.125rem",
    cardAspect: "1 / 1",
    heroStyle: "swatch-studio",
    showcaseType: "press_on_nails",
    motionComponent: "PressOnNailsStudioMotion",
    motionTemplate: "nails",
  },
};

export const NICHE_ALIAS_MAP: Record<string, NichePresetKey> = {
  // Direct keys
  apparel: "apparel",
  perfume: "perfume",
  perfumes: "perfume",
  electronics: "electronics",
  tech: "electronics",
  "home-decor": "home-decor",
  home_decor: "home-decor",
  fitness: "fitness",
  fitness_motion: "fitness",
  fitness_performance: "fitness",
  fitness_wellness: "fitness",
  cosmetics: "cosmetics",
  watches: "watches",
  kids: "kids",
  food: "food",
  accessories: "accessories",
  general: "general",
  trousseau: "trousseau",
  bridal: "bridal",
  gifts: "gifts",
  skincare: "skincare",
  nails: "nails",
  // Legacy / removed niches normalized to general
  "auto-parts": "general",
  auto_parts: "general",
  automotive: "general",
  // sectors-16 keys
  apparel_kids_workwear: "apparel",
  beauty_perfumes_salons: "perfume",
  audio_gaming: "electronics",
  networking_telecom: "electronics",
  smart_devices_photo: "electronics",
  home_electronics: "electronics",
  large_home_appliances: "electronics",
  appliances_electronics: "electronics",
  auto_accessories_obd: "general",
  trucks_moto_parts: "general",
  home_textiles_lighting: "home-decor",
  storage_cleaning_garden: "home-decor",
  agriculture_irrigation: "home-decor",
  corporate_services_brokerage: "general",
  horeca_supplies: "food",
  clinic_medical_supplies: "skincare",
  industrial_marine_enterprise: "general",
  kids_baby: "kids",
  robe_blanche: "bridal",
  trousseau_lingerie: "trousseau",
  gifts_boxes: "gifts",
  cosmetics_makeup: "cosmetics",
  press_on_nails: "nails",
  // Showcase / template keys
  apparel_rail: "apparel",
  apparel_rail_motion: "apparel",
  clothing_rail: "apparel",
  urban_studio: "apparel",
  urban_studio_editorial: "apparel",
  velvetica: "apparel",
  velvetica_dark_lookbook: "apparel",
  hale: "apparel",
  hale_editorial_tryon: "apparel",
  perfume_atelier: "perfume",
  perfume_atelier_motion: "perfume",
  appliances: "electronics",
  appliances_tech: "electronics",
  tech_showcase: "electronics",
  tech_showcase_motion: "electronics",
  vitrine: "electronics",
  vitrine_360_showroom: "electronics",
  watch_box: "watches",
  luxury_pedestal: "watches",
  luxury_velvet_box: "watches",
  luxury_velvet_box_motion: "watches",
  watches_accessories: "watches",
  solene: "accessories",
  solene_3d_ring: "accessories",
  footwear: "footwear",
  diagonal_staircase: "footwear",
  diagonal_staircase_motion: "footwear",
  kids_playful_stage: "kids",
  kids_playful_stage_motion: "kids",
  bridal_runway: "bridal",
  bridal_runway_motion: "bridal",
  trousseau_lingerie_motion: "trousseau",
  gift_box_unveil: "gifts",
  gift_box_unveil_motion: "gifts",
  cosmetics_swatch_studio: "cosmetics",
  cosmetics_swatch_studio_motion: "cosmetics",
  skincare_ritual: "skincare",
  "press-on-nails": "nails",
  dropso: "general",
  dropso_editorial_dtc: "general",
  editorial: "general",
  editorial_general: "general",
  editorial_showcase: "general",
  editorial_showcase_motion: "general",
};

export function resolveNichePresetKey(input?: string | null): NichePresetKey {
  if (!input) return "general";
  const normalized = input.trim().toLowerCase();
  if (!normalized) return "general";
  if (normalized in NICHE_ALIAS_MAP) {
    return NICHE_ALIAS_MAP[normalized]!;
  }
  const hyphenToUnderscore = normalized.replace(/-/g, "_");
  if (hyphenToUnderscore in NICHE_ALIAS_MAP) {
    return NICHE_ALIAS_MAP[hyphenToUnderscore]!;
  }
  if (/perfume|parfum|عطر|عطور/.test(normalized)) return "perfume";
  if (/electron|tech|appliance|gaming|audio|smart|هاتف|حاسوب|إلكترونيات/.test(normalized)) return "electronics";
  if (/home|decor|furniture|lighting|textile|أثاث|ديكور|منزل/.test(normalized)) return "home-decor";
  if (/fitness|gym|sport|nutrition|protein|whey|creatine|رياض|لياق|فيتنس|مكملات|بروتين|كرياتين/.test(normalized)) return "fitness";
  if (/cosmetic|makeup|مكياج|تجميل/.test(normalized)) return "cosmetics";
  if (/watch|jewelry|ساع|مجوهرات/.test(normalized)) return "watches";
  if (/kid|baby|طفل|أطفال/.test(normalized)) return "kids";
  if (/food|coffee|horeca|غذاء|قهوة/.test(normalized)) return "food";
  if (/footwear|shoe|sneaker|boot|حذاء|أحذية/.test(normalized)) return "footwear";
  if (/trousseau|lingerie|جهاز العروس|لانجري/.test(normalized)) return "trousseau";
  if (/bridal|wedding|زفاف/.test(normalized)) return "bridal";
  if (/gift|box|هدي|هدايا/.test(normalized)) return "gifts";
  if (/skincare|serum|بشرة/.test(normalized)) return "skincare";
  if (/nail|أظافر/.test(normalized)) return "nails";
  if (/accessor|bag|glasses|إكسسوار|حقيب/.test(normalized)) return "accessories";
  if (/apparel|cloth|fashion|ملابس|أزياء/.test(normalized)) return "apparel";
  return "general";
}

export function getNichePreset(input?: string | null): NichePreset {
  return NICHE_PRESETS[resolveNichePresetKey(input)];
}

export const NICHE_DESIGN_PRESETS = NICHE_PRESETS;

export function nichePresetCssVars(preset: NichePreset): Record<string, string> {
  return {
    "--niche-bg": preset.bg,
    "--niche-surface": preset.surface,
    "--niche-ink": preset.ink,
    "--niche-muted": preset.muted,
    "--niche-accent": preset.accent,
    "--niche-accent-fg": preset.accentFg,
    "--niche-border": preset.border,
    "--niche-radius": preset.radius,
    "--niche-card-aspect": preset.cardAspect,
    "--niche-hero-style": preset.heroStyle,
    "--niche-hero-variant": preset.heroStyle,
    "--niche-motion-preset": preset.motionTemplate,
  };
}

export function nichePresetStyleString(preset: NichePreset): string {
  return Object.entries(nichePresetCssVars(preset))
    .map(([k, v]) => `${k}: ${v}`)
    .join("; ");
}
