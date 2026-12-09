import type { MotionShowcaseComponentName, ShowcaseType } from "./showcase-resolver";

export const NICHE_PRESET_KEYS = [
  "apparel",
  "perfume",
  "electronics",
  "auto-parts",
  "home-decor",
  "fitness",
  "cosmetics",
  "watches",
  "kids",
  "food",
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
  | "industrial-grid"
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
    muted: "#4B5563",
    accent: "#111315",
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
    bg: "#0F0E0D",
    surface: "#1A1816",
    ink: "#F8F5EF",
    muted: "#C7BFA9",
    accent: "#C6A86B",
    accentFg: "#0F0E0D",
    border: "#2E2A25",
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
    surface: "#111827",
    ink: "#F8FAFC",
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
  "auto-parts": {
    key: "auto-parts",
    isDark: true,
    bg: "#111827",
    surface: "#1F2937",
    ink: "#F9FAFB",
    muted: "#D1D5DB",
    accent: "#DC2626",
    accentFg: "#FFFFFF",
    border: "#374151",
    radius: "0.25rem",
    cardAspect: "4 / 3",
    heroStyle: "industrial-grid",
    showcaseType: "editorial_showcase",
    motionComponent: "EditorialShowcaseMotion",
    motionTemplate: "editorial",
  },
  "home-decor": {
    key: "home-decor",
    isDark: false,
    bg: "#F5F1EB",
    surface: "#FFFFFF",
    ink: "#1F1A14",
    muted: "#4A3F33",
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
    bg: "#FFFDFC",
    surface: "#FBF5F3",
    ink: "#1F1318",
    muted: "#593A46",
    accent: "#BE185D",
    accentFg: "#FFFFFF",
    border: "#F3DCE4",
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
    bg: "#0C0C0E",
    surface: "#16161A",
    ink: "#FAFAFA",
    muted: "#D4D4D8",
    accent: "#C59B27",
    accentFg: "#0C0C0E",
    border: "#27272A",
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
    bg: "#F8FBFF",
    surface: "#FFFFFF",
    ink: "#0F172A",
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
    bg: "#FAF7F2",
    surface: "#FFFFFF",
    ink: "#1C1917",
    muted: "#44403C",
    accent: "#B45309",
    accentFg: "#FFFFFF",
    border: "#E7E5E4",
    radius: "0.75rem",
    cardAspect: "4 / 3",
    heroStyle: "warm-organic",
    showcaseType: "editorial_showcase",
    motionComponent: "EditorialShowcaseMotion",
    motionTemplate: "editorial",
  },
  accessories: {
    key: "accessories",
    isDark: false,
    bg: "#F9F8F6",
    surface: "#FFFFFF",
    ink: "#18181B",
    muted: "#3F3F46",
    accent: "#18181B",
    accentFg: "#FFFFFF",
    border: "#E4E4E7",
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
    bg: "#FFFFFF",
    surface: "#F8FAFC",
    ink: "#0D0F12",
    muted: "#374151",
    accent: "#0D0F12",
    accentFg: "#FFFFFF",
    border: "#EAECEF",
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
  "auto-parts": "auto-parts",
  auto_parts: "auto-parts",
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
  // sectors-16 keys
  apparel_kids_workwear: "apparel",
  beauty_perfumes_salons: "perfume",
  audio_gaming: "electronics",
  networking_telecom: "electronics",
  smart_devices_photo: "electronics",
  home_electronics: "electronics",
  large_home_appliances: "electronics",
  appliances_electronics: "electronics",
  auto_accessories_obd: "auto-parts",
  trucks_moto_parts: "auto-parts",
  home_textiles_lighting: "home-decor",
  storage_cleaning_garden: "home-decor",
  agriculture_irrigation: "home-decor",
  corporate_services_brokerage: "general",
  horeca_supplies: "food",
  clinic_medical_supplies: "skincare",
  industrial_marine_enterprise: "auto-parts",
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
  footwear: "apparel",
  diagonal_staircase: "apparel",
  diagonal_staircase_motion: "apparel",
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
  if (/auto|car|moto|truck|tool|obd|سيار|قطع غيار/.test(normalized)) return "auto-parts";
  if (/home|decor|furniture|lighting|textile|أثاث|ديكور|منزل/.test(normalized)) return "home-decor";
  if (/fitness|gym|sport|nutrition|protein|whey|creatine|رياض|لياق|فيتنس|مكملات|بروتين|كرياتين/.test(normalized)) return "fitness";
  if (/cosmetic|makeup|مكياج|تجميل/.test(normalized)) return "cosmetics";
  if (/watch|jewelry|ساع|مجوهرات/.test(normalized)) return "watches";
  if (/kid|baby|طفل|أطفال/.test(normalized)) return "kids";
  if (/food|coffee|horeca|غذاء|قهوة/.test(normalized)) return "food";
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
  };
}

export function nichePresetStyleString(preset: NichePreset): string {
  return Object.entries(nichePresetCssVars(preset))
    .map(([k, v]) => `${k}: ${v}`)
    .join("; ");
}
