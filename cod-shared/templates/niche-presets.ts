import type { MotionShowcaseComponentName, ShowcaseType } from "./showcase-resolver";

export const NICHE_PRESET_KEYS = [
  "brume-skincare",
  "cosmos-footwear",
  "streetwear-3d-slider",
  "maison-bento",
  "nars-single-screen",
  "muse-salon",
  "atelier-editorial",
  "sole-bento",
  "handbags-pedestal",
  "forme-hoodies",
  "streetwear-3d",
  "nars-atelier",
  "eyewear-one-frame",
  "apparel",
  "traditional-wear",
  "perfume",
  "electronics",
  "home-appliances",
  "gaming",
  "home-decor",
  "fitness",
  "wellness",
  "cosmetics",
  "watches",
  "eyewear",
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
  | "haute-parfumerie"
  | "velvet-atelier"
  | "tech-spec"
  | "warm-organic"
  | "kinetic-dark"
  | "swatch-studio"
  | "pedestal-dark"
  | "playful-stage";

export type NicheOptionKind =
  | "size"
  | "color"
  | "volume"
  | "shade"
  | "weight"
  | "flavor"
  | "capacity"
  | "finish"
  | "frame"
  | "edition"
  | "gift_wrap";

export interface NicheOptionAxis {
  kind: NicheOptionKind;
  labels: {
    ar: string;
    fr: string;
    en: string;
  };
  defaultValues: readonly string[];
  isSwatch?: boolean;
  hasSizeGuide?: boolean;
}

export interface NicheOptionSchema {
  primary: NicheOptionAxis;
  secondary?: NicheOptionAxis;
  relevantKinds: readonly NicheOptionKind[];
  showQuickSelectOnCard: boolean;
}

export interface NichePreset {
  key: NichePresetKey;
  isDark: boolean;
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  accentFg: string;
  accentSecondary: string;
  border: string;
  radius: string;
  cardAspect: string;
  heroStyle: NicheHeroStyle;
  showcaseType: ShowcaseType;
  motionComponent: MotionShowcaseComponentName;
  motionTemplate: string;
  optionSchema: NicheOptionSchema;
}

const COLOR_AXIS: NicheOptionAxis = {
  kind: "color",
  labels: { ar: "اللون", fr: "Couleur", en: "Color" },
  defaultValues: ["Black", "White", "Beige", "Navy"],
  isSwatch: true,
};

const FINISH_AXIS: NicheOptionAxis = {
  kind: "finish",
  labels: { ar: "اللون / التشطيب", fr: "Couleur / Finition", en: "Color / Finish" },
  defaultValues: ["Black", "Silver", "Gold"],
  isSwatch: true,
};

export const NICHE_OPTION_SCHEMAS: Record<NichePresetKey, NicheOptionSchema> = {
  apparel: {
    primary: {
      kind: "size",
      labels: { ar: "المقاس", fr: "Taille", en: "Size" },
      defaultValues: ["XS", "S", "M", "L", "XL", "XXL"],
      hasSizeGuide: true,
    },
    secondary: COLOR_AXIS,
    relevantKinds: ["size", "color"],
    showQuickSelectOnCard: true,
  },
  "traditional-wear": {
    primary: {
      kind: "size",
      labels: { ar: "المقاس", fr: "Taille", en: "Size" },
      defaultValues: ["XS", "S", "M", "L", "XL", "XXL"],
      hasSizeGuide: true,
    },
    secondary: COLOR_AXIS,
    relevantKinds: ["size", "color"],
    showQuickSelectOnCard: true,
  },
  footwear: {
    primary: {
      kind: "size",
      labels: { ar: "المقاس", fr: "Pointure", en: "Size" },
      defaultValues: ["39", "40", "41", "42", "43", "44", "45"],
      hasSizeGuide: true,
    },
    secondary: COLOR_AXIS,
    relevantKinds: ["size", "color"],
    showQuickSelectOnCard: true,
  },
  kids: {
    primary: {
      kind: "size",
      labels: { ar: "العمر / المقاس", fr: "Âge / Taille", en: "Age / Size" },
      defaultValues: ["2Y", "4Y", "6Y", "8Y", "10Y", "12Y"],
      hasSizeGuide: true,
    },
    secondary: COLOR_AXIS,
    relevantKinds: ["size", "color"],
    showQuickSelectOnCard: true,
  },
  trousseau: {
    primary: {
      kind: "size",
      labels: { ar: "المقاس", fr: "Taille", en: "Size" },
      defaultValues: ["XS", "S", "M", "L", "XL", "XXL"],
      hasSizeGuide: true,
    },
    secondary: COLOR_AXIS,
    relevantKinds: ["size", "color"],
    showQuickSelectOnCard: true,
  },
  bridal: {
    primary: {
      kind: "size",
      labels: { ar: "المقاس", fr: "Taille", en: "Size" },
      defaultValues: ["XS", "S", "M", "L", "XL", "XXL"],
      hasSizeGuide: true,
    },
    secondary: COLOR_AXIS,
    relevantKinds: ["size", "color"],
    showQuickSelectOnCard: true,
  },
  perfume: {
    primary: {
      kind: "volume",
      labels: { ar: "السعة", fr: "Volume", en: "Volume" },
      defaultValues: ["30ml", "50ml", "100ml", "200ml"],
    },
    secondary: {
      kind: "shade",
      labels: { ar: "التركيز", fr: "Concentration", en: "Concentration" },
      defaultValues: ["EDP", "Extrait", "EDT"],
    },
    relevantKinds: ["volume", "shade"],
    showQuickSelectOnCard: true,
  },
  cosmetics: {
    primary: {
      kind: "shade",
      labels: { ar: "الدرجة", fr: "Teinte", en: "Shade" },
      defaultValues: ["Nude", "Rose", "Coral", "Berry"],
      isSwatch: true,
    },
    secondary: {
      kind: "volume",
      labels: { ar: "السعة", fr: "Volume", en: "Volume" },
      defaultValues: ["30ml", "50ml", "100ml"],
    },
    relevantKinds: ["shade", "color", "volume"],
    showQuickSelectOnCard: true,
  },
  skincare: {
    primary: {
      kind: "volume",
      labels: { ar: "السعة", fr: "Volume", en: "Volume" },
      defaultValues: ["30ml", "50ml", "100ml", "200ml"],
    },
    secondary: {
      kind: "shade",
      labels: { ar: "نوع البشرة / التركيبة", fr: "Type de peau", en: "Skin Type" },
      defaultValues: ["All Skin", "Sensitive", "Oily", "Dry"],
    },
    relevantKinds: ["volume", "shade"],
    showQuickSelectOnCard: true,
  },
  fitness: {
    primary: {
      kind: "weight",
      labels: { ar: "الوزن / الحصص", fr: "Poids / Portions", en: "Weight / Servings" },
      defaultValues: ["500g", "1kg", "2kg", "60 Caps"],
    },
    secondary: {
      kind: "flavor",
      labels: { ar: "النكهة", fr: "Saveur", en: "Flavor" },
      defaultValues: ["Chocolate", "Vanilla", "Strawberry", "Unflavored"],
    },
    relevantKinds: ["weight", "flavor"],
    showQuickSelectOnCard: true,
  },
  wellness: {
    primary: {
      kind: "weight",
      labels: { ar: "العبوة / الكمية", fr: "Format / Quantité", en: "Pack / Servings" },
      defaultValues: ["30 Caps", "60 Caps", "500g", "1kg"],
    },
    secondary: {
      kind: "flavor",
      labels: { ar: "التركيز / النكهة", fr: "Intensité / Saveur", en: "Intensity / Flavor" },
      defaultValues: ["Mild", "Classic", "Strong"],
    },
    relevantKinds: ["weight", "flavor", "volume"],
    showQuickSelectOnCard: true,
  },
  food: {
    primary: {
      kind: "weight",
      labels: { ar: "الوزن", fr: "Poids", en: "Weight" },
      defaultValues: ["250g", "500g", "1kg", "2kg"],
    },
    secondary: {
      kind: "flavor",
      labels: { ar: "النكهة / التحميص", fr: "Saveur / Intensité", en: "Flavor / Roast" },
      defaultValues: ["Original", "Medium", "Intense"],
    },
    relevantKinds: ["weight", "flavor"],
    showQuickSelectOnCard: true,
  },
  electronics: {
    primary: {
      kind: "capacity",
      labels: { ar: "السعة / المواصفة", fr: "Capacité / Spec", en: "Capacity / Spec" },
      defaultValues: ["128GB", "256GB", "512GB"],
    },
    secondary: FINISH_AXIS,
    relevantKinds: ["capacity", "finish", "color", "edition"],
    showQuickSelectOnCard: true,
  },
  "home-appliances": {
    primary: {
      kind: "capacity",
      labels: { ar: "السعة / الجهد", fr: "Capacité / Voltage", en: "Capacity / Spec" },
      defaultValues: ["1.5L", "3L", "5L", "220V"],
    },
    secondary: FINISH_AXIS,
    relevantKinds: ["capacity", "finish", "color"],
    showQuickSelectOnCard: true,
  },
  eyewear: {
    primary: {
      kind: "frame",
      labels: { ar: "الإطار / المقاس", fr: "Monture / Taille", en: "Frame / Fit" },
      defaultValues: ["Narrow", "Medium", "Wide"],
    },
    secondary: COLOR_AXIS,
    relevantKinds: ["frame", "color", "finish"],
    showQuickSelectOnCard: true,
  },
  watches: {
    primary: {
      kind: "size",
      labels: { ar: "قطر الإطار", fr: "Boîtier", en: "Case Size" },
      defaultValues: ["38mm", "40mm", "42mm", "44mm"],
    },
    secondary: FINISH_AXIS,
    relevantKinds: ["size", "finish", "color", "edition"],
    showQuickSelectOnCard: true,
  },
  accessories: {
    primary: {
      kind: "size",
      labels: { ar: "المقاس", fr: "Taille", en: "Size" },
      defaultValues: ["S", "M", "L", "One Size"],
    },
    secondary: FINISH_AXIS,
    relevantKinds: ["size", "finish", "color"],
    showQuickSelectOnCard: true,
  },
  gifts: {
    primary: {
      kind: "edition",
      labels: { ar: "الباقة / الإصدار", fr: "Coffret / Édition", en: "Edition / Bundle" },
      defaultValues: ["Classic", "Deluxe", "VIP"],
    },
    secondary: {
      kind: "gift_wrap",
      labels: { ar: "التغليف", fr: "Emballage cadeau", en: "Gift Wrap" },
      defaultValues: ["Standard", "Gift Box", "Ribbon + Card"],
    },
    relevantKinds: ["edition", "gift_wrap", "color"],
    showQuickSelectOnCard: true,
  },
  nails: {
    primary: {
      kind: "size",
      labels: { ar: "الطول / المقاس", fr: "Longueur / Taille", en: "Length / Fit" },
      defaultValues: ["Short", "Medium", "Long"],
    },
    secondary: {
      kind: "shade",
      labels: { ar: "اللون / اللمسة", fr: "Teinte / Finition", en: "Shade / Finish" },
      defaultValues: ["Glazed", "French", "Nude", "Ruby"],
      isSwatch: true,
    },
    relevantKinds: ["size", "shade", "color", "finish"],
    showQuickSelectOnCard: true,
  },
  gaming: {
    primary: {
      kind: "edition",
      labels: { ar: "الإصدار / الباقة", fr: "Édition / Pack", en: "Edition / Bundle" },
      defaultValues: ["Standard", "Pro Bundle", "RGB Edition"],
    },
    secondary: FINISH_AXIS,
    relevantKinds: ["edition", "capacity", "finish", "color"],
    showQuickSelectOnCard: true,
  },
  "home-decor": {
    primary: {
      kind: "size",
      labels: { ar: "المقاس", fr: "Dimensions", en: "Size" },
      defaultValues: ["S", "M", "L"],
    },
    secondary: FINISH_AXIS,
    relevantKinds: ["size", "finish", "color"],
    showQuickSelectOnCard: true,
  },
  "maison-bento": {
    primary: {
      kind: "size",
      labels: { ar: "المقاس", fr: "Taille", en: "Size" },
      defaultValues: ["XS", "S", "M", "L", "XL", "XXL"],
      hasSizeGuide: true,
    },
    secondary: COLOR_AXIS,
    relevantKinds: ["size", "color", "finish", "edition"],
    showQuickSelectOnCard: true,
  },
  "nars-atelier": {
    primary: {
      kind: "shade",
      labels: { ar: "الدرجة", fr: "Teinte", en: "Shade" },
      defaultValues: ["Nude", "Rose", "Coral", "Berry"],
      isSwatch: true,
    },
    secondary: {
      kind: "volume",
      labels: { ar: "السعة", fr: "Volume", en: "Volume" },
      defaultValues: ["30ml", "50ml", "100ml"],
    },
    relevantKinds: ["shade", "color", "volume", "finish"],
    showQuickSelectOnCard: true,
  },
  "brume-skincare": {
    primary: {
      kind: "volume",
      labels: { ar: "الحجم", fr: "Contenance", en: "Volume" },
      defaultValues: ["30 ml", "50 ml", "100 ml", "150 ml"],
    },
    secondary: {
      kind: "edition",
      labels: { ar: "النوع", fr: "Formule", en: "Formula" },
      defaultValues: ["Serum", "Cream", "Cleanser", "Moisturizer", "Oil", "Lotion"],
    },
    relevantKinds: ["volume", "edition", "finish"],
    showQuickSelectOnCard: true,
  },
  "cosmos-footwear": {
    primary: {
      kind: "size",
      labels: { ar: "المقاس", fr: "Pointure", en: "Size" },
      defaultValues: ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"],
      hasSizeGuide: true,
    },
    secondary: {
      kind: "color",
      labels: { ar: "اللون", fr: "Couleur", en: "Color" },
      defaultValues: ["Black", "White", "Espresso", "Stone"],
      isSwatch: true,
    },
    relevantKinds: ["size", "color", "edition"],
    showQuickSelectOnCard: true,
  },
  "streetwear-3d-slider": {
    primary: {
      kind: "size",
      labels: { ar: "المقاس", fr: "Taille", en: "Size" },
      defaultValues: ["XS", "S", "M", "L", "XL", "XXL"],
      hasSizeGuide: true,
    },
    secondary: {
      kind: "color",
      labels: { ar: "اللون", fr: "Coloris", en: "Colorway" },
      defaultValues: ["OBSIDIAN", "BONE", "STONE", "FOREST", "SAND", "CRIMSON"],
      isSwatch: true,
    },
    relevantKinds: ["size", "color", "edition"],
    showQuickSelectOnCard: true,
  },
  "streetwear-3d": {
    primary: {
      kind: "size",
      labels: { ar: "المقاس", fr: "Taille", en: "Size" },
      defaultValues: ["XS", "S", "M", "L", "XL", "XXL"],
      hasSizeGuide: true,
    },
    secondary: COLOR_AXIS,
    relevantKinds: ["size", "color", "edition"],
    showQuickSelectOnCard: true,
  },
  "forme-hoodies": {
    primary: {
      kind: "size",
      labels: { ar: "المقاس", fr: "Taille", en: "Size" },
      defaultValues: ["XS", "S", "M", "L", "XL", "XXL"],
      hasSizeGuide: true,
    },
    secondary: {
      kind: "color",
      labels: { ar: "اللون", fr: "Coloris", en: "Colorway" },
      defaultValues: ["OBSIDIAN", "BONE", "STONE", "FOREST", "SAND", "CRIMSON"],
      isSwatch: true,
    },
    relevantKinds: ["size", "color", "edition"],
    showQuickSelectOnCard: true,
  },
  "handbags-pedestal": {
    primary: {
      kind: "size",
      labels: { ar: "الحجم", fr: "Format", en: "Size" },
      defaultValues: ["Mini", "Medium", "Tote"],
    },
    secondary: {
      kind: "color",
      labels: { ar: "اللون", fr: "Coloris", en: "Colorway" },
      defaultValues: ["IVORY", "TERRACOTTA", "SAND", "ESPRESSO", "TAUPE", "NOIR"],
      isSwatch: true,
    },
    relevantKinds: ["size", "color", "finish", "edition"],
    showQuickSelectOnCard: true,
  },
  "eyewear-one-frame": {
    primary: {
      kind: "frame",
      labels: { ar: "مقاس الإطار", fr: "Taille Monture", en: "Frame Fit" },
      defaultValues: ["48-20", "50-21", "52-22"],
    },
    secondary: {
      kind: "color",
      labels: { ar: "الموديل / اللون", fr: "Modèle / Coloris", en: "Model / Colorway" },
      defaultValues: ["DEFAULT", "BUSINESS", "STREET", "ACTIVE", "COUTURE"],
      isSwatch: true,
    },
    relevantKinds: ["frame", "size", "color", "finish", "edition"],
    showQuickSelectOnCard: true,
  },
  "sole-bento": {
    primary: {
      kind: "size",
      labels: { ar: "المقاس", fr: "Pointure", en: "Size" },
      defaultValues: ["38", "39", "40", "41", "42", "43", "44", "45"],
      hasSizeGuide: true,
    },
    secondary: {
      kind: "color",
      labels: { ar: "اللون / الإصدار", fr: "Coloris / Édition", en: "Colorway" },
      defaultValues: ["CHALK", "ONYX", "STONE", "CARBON", "SAND"],
      isSwatch: true,
    },
    relevantKinds: ["size", "color", "finish", "edition"],
    showQuickSelectOnCard: true,
  },
  "atelier-editorial": {
    primary: {
      kind: "size",
      labels: { ar: "الحجم", fr: "Format", en: "Format" },
      defaultValues: ["Mini", "Medium", "Tote"],
    },
    secondary: {
      kind: "color",
      labels: { ar: "الجلد / اللون", fr: "Cuir / Coloris", en: "Leather / Colorway" },
      defaultValues: ["ECRU", "ESPRESSO", "TAUPE", "COGNAC", "NOIR"],
      isSwatch: true,
    },
    relevantKinds: ["size", "color", "finish", "edition"],
    showQuickSelectOnCard: true,
  },
  "muse-salon": {
    primary: {
      kind: "edition",
      labels: { ar: "الاختصاصية / الجلسة", fr: "Spécialiste / Séance", en: "Specialist / Session" },
      defaultValues: ["Master Stylist", "Senior Specialist", "Signature Ritual"],
    },
    secondary: {
      kind: "shade",
      labels: { ar: "الدرجة / العناية", fr: "Teinte / Soin", en: "Tone / Care" },
      defaultValues: ["Ivory", "Sand", "Olive", "Rosewood"],
      isSwatch: true,
    },
    relevantKinds: ["edition", "shade", "volume", "size", "color"],
    showQuickSelectOnCard: true,
  },
  "nars-single-screen": {
    primary: {
      kind: "shade",
      labels: { ar: "الدرجة", fr: "Teinte", en: "Shade" },
      defaultValues: ["Orgasm", "Dolce Vita", "Cruella", "Gipsy"],
      isSwatch: true,
    },
    secondary: {
      kind: "volume",
      labels: { ar: "الحجم", fr: "Format", en: "Size" },
      defaultValues: ["30 ml", "50 ml", "Full Size"],
    },
    relevantKinds: ["shade", "volume", "color", "finish", "edition"],
    showQuickSelectOnCard: true,
  },
  general: {
    primary: {
      kind: "size",
      labels: { ar: "المقاس", fr: "Taille", en: "Size" },
      defaultValues: ["S", "M", "L", "XL"],
      hasSizeGuide: true,
    },
    secondary: COLOR_AXIS,
    relevantKinds: [
      "size",
      "color",
      "volume",
      "shade",
      "weight",
      "flavor",
      "capacity",
      "finish",
      "frame",
      "edition",
      "gift_wrap",
    ],
    showQuickSelectOnCard: true,
  },
};

export const NICHE_BASE_PRESETS: Record<NichePresetKey, Omit<NichePreset, "optionSchema">> = {
  apparel: {
    key: "apparel",
    isDark: false,
    bg: "#FAF8F5",
    surface: "#FFFFFF",
    ink: "#111315",
    muted: "#374151",
    accent: "#18181B",
    accentFg: "#FFFFFF",
    accentSecondary: "#52525B",
    border: "#E5E0D8",
    radius: "0.5rem",
    cardAspect: "3 / 4",
    heroStyle: "editorial-split",
    showcaseType: "apparel_rail",
    motionComponent: "ApparelRailMotion",
    motionTemplate: "apparel",
  },
  "traditional-wear": {
    key: "traditional-wear",
    isDark: false,
    bg: "#FAF7F2",
    surface: "#FFFFFF",
    ink: "#140B0E",
    muted: "#3F2A30",
    accent: "#7A1C32",
    accentFg: "#FFFFFF",
    accentSecondary: "#C59B43",
    border: "#E8DFD1",
    radius: "0.625rem",
    cardAspect: "3 / 4",
    heroStyle: "editorial-split",
    showcaseType: "apparel_rail",
    motionComponent: "ApparelRailMotion",
    motionTemplate: "apparel",
  },
  perfume: {
    key: "perfume",
    isDark: false,
    bg: "#FFFFFF",
    surface: "#F8F7F4",
    ink: "#111111",
    muted: "#525252",
    accent: "#B89653",
    accentFg: "#FFFFFF",
    accentSecondary: "#8C6D32",
    border: "rgba(17, 17, 17, 0.08)",
    radius: "2px",
    cardAspect: "3 / 4",
    heroStyle: "haute-parfumerie",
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
    accentSecondary: "#06B6D4",
    border: "#1E293B",
    radius: "0.25rem",
    cardAspect: "1 / 1",
    heroStyle: "tech-spec",
    showcaseType: "appliances_tech",
    motionComponent: "AppliancesTechAtelierMotion",
    motionTemplate: "appliances",
  },
  "home-appliances": {
    key: "home-appliances",
    isDark: false,
    bg: "#F4F6F9",
    surface: "#FFFFFF",
    ink: "#0F172A",
    muted: "#334155",
    accent: "#0F2942",
    accentFg: "#FFFFFF",
    accentSecondary: "#0284C7",
    border: "#DCE3EC",
    radius: "0.375rem",
    cardAspect: "1 / 1",
    heroStyle: "tech-spec",
    showcaseType: "appliances_tech",
    motionComponent: "AppliancesTechAtelierMotion",
    motionTemplate: "appliances",
  },
  gaming: {
    key: "gaming",
    isDark: true,
    bg: "#090B10",
    surface: "#121622",
    ink: "#F8FAFC",
    muted: "#CBD5E1",
    accent: "#8B5CF6",
    accentFg: "#090B10",
    accentSecondary: "#06B6D4",
    border: "#22293D",
    radius: "0.5rem",
    cardAspect: "4 / 5",
    heroStyle: "kinetic-dark",
    showcaseType: "tech_showcase",
    motionComponent: "TechShowcaseMotion",
    motionTemplate: "tech_showcase",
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
    accentSecondary: "#A16207",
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
    accentSecondary: "#38BDF8",
    border: "#1E293B",
    radius: "0.5rem",
    cardAspect: "4 / 5",
    heroStyle: "kinetic-dark",
    showcaseType: "fitness",
    motionComponent: "FitnessMotion",
    motionTemplate: "fitness",
  },
  wellness: {
    key: "wellness",
    isDark: false,
    bg: "#F5F8F6",
    surface: "#FFFFFF",
    ink: "#0F241F",
    muted: "#2E4A42",
    accent: "#0F766E",
    accentFg: "#FFFFFF",
    accentSecondary: "#10B981",
    border: "#D5E5DF",
    radius: "1rem",
    cardAspect: "4 / 5",
    heroStyle: "warm-organic",
    showcaseType: "skincare",
    motionComponent: "SkincareRitualMotion",
    motionTemplate: "skincare",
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
    accentSecondary: "#E11D48",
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
    accentSecondary: "#D97706",
    border: "#272B33",
    radius: "0.75rem",
    cardAspect: "1 / 1",
    heroStyle: "pedestal-dark",
    showcaseType: "luxury_velvet_box",
    motionComponent: "LuxuryPedestalMotion",
    motionTemplate: "watch_box",
  },
  eyewear: {
    key: "eyewear",
    isDark: false,
    bg: "#F8FAFC",
    surface: "#FFFFFF",
    ink: "#0F172A",
    muted: "#334155",
    accent: "#0F172A",
    accentFg: "#FFFFFF",
    accentSecondary: "#D97706",
    border: "#E2E8F0",
    radius: "0.5rem",
    cardAspect: "4 / 3",
    heroStyle: "editorial-split",
    showcaseType: "luxury_pedestal",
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
    accentSecondary: "#F59E0B",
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
    accentSecondary: "#D97706",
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
    accentSecondary: "#18181B",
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
    accentSecondary: "#C59B43",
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
    accentSecondary: "#3B82F6",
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
    accentSecondary: "#C59B43",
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
    accentSecondary: "#C59B43",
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
    bg: "#FDF8F6",
    surface: "#FFFFFF",
    ink: "#1C1917",
    muted: "#44403C",
    accent: "#BE185D",
    accentFg: "#FFFFFF",
    accentSecondary: "#D97706",
    border: "#F3DCE4",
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
    accentSecondary: "#10B981",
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
    accentSecondary: "#F472B6",
    border: "#FCE7F3",
    radius: "1.125rem",
    cardAspect: "1 / 1",
    heroStyle: "swatch-studio",
    showcaseType: "press_on_nails",
    motionComponent: "PressOnNailsStudioMotion",
    motionTemplate: "nails",
  },
  "maison-bento": {
    key: "maison-bento",
    isDark: false,
    bg: "#F6F4EF",
    surface: "#FFFFFF",
    ink: "#18181B",
    muted: "#57534E",
    accent: "#18181B",
    accentFg: "#FAF9F6",
    accentSecondary: "#A8A29E",
    border: "#E7E5E0",
    radius: "1.25rem",
    cardAspect: "4 / 5",
    heroStyle: "editorial-split",
    showcaseType: "maison_bento",
    motionComponent: "MaisonBentoMotion",
    motionTemplate: "maison_bento",
  },
  "nars-atelier": {
    key: "nars-atelier",
    isDark: false,
    bg: "#FFFFFF",
    surface: "#FAFAFA",
    ink: "#0A0A0A",
    muted: "#525252",
    accent: "#0A0A0A",
    accentFg: "#FFFFFF",
    accentSecondary: "#404040",
    border: "rgba(10, 10, 10, 0.1)",
    radius: "0.25rem",
    cardAspect: "3 / 4",
    heroStyle: "swatch-studio",
    showcaseType: "nars_atelier",
    motionComponent: "NarsAtelierMotion",
    motionTemplate: "nars_atelier",
  },
  "brume-skincare": {
    key: "brume-skincare",
    isDark: false,
    bg: "#F6E7B4",
    surface: "#FFFDF8",
    ink: "#2F1E18",
    muted: "#5E4B42",
    accent: "#2F1E18",
    accentFg: "#FFFDF8",
    accentSecondary: "#6B705C",
    border: "rgba(47, 30, 24, 0.16)",
    radius: "999px",
    cardAspect: "4 / 5",
    heroStyle: "editorial-split",
    showcaseType: "brume_skincare",
    motionComponent: "BrumeSkincareMotion",
    motionTemplate: "brume_skincare",
  },
  "cosmos-footwear": {
    key: "cosmos-footwear",
    isDark: false,
    bg: "#FAF9F6",
    surface: "#FFFFFF",
    ink: "#141414",
    muted: "#57534E",
    accent: "#141414",
    accentFg: "#FFFFFF",
    accentSecondary: "#B45309",
    border: "rgba(20, 20, 20, 0.12)",
    radius: "1rem",
    cardAspect: "4 / 5",
    heroStyle: "editorial-split",
    showcaseType: "cosmos_footwear",
    motionComponent: "CosmosFootwearMotion",
    motionTemplate: "cosmos_footwear",
  },
  "streetwear-3d-slider": {
    key: "streetwear-3d-slider",
    isDark: true,
    bg: "#0D0D0F",
    surface: "#17171B",
    ink: "#F4F2EE",
    muted: "#A8A29E",
    accent: "#F4F2EE",
    accentFg: "#0D0D0F",
    accentSecondary: "#8B1E24",
    border: "rgba(244, 242, 238, 0.14)",
    radius: "1.25rem",
    cardAspect: "3 / 4",
    heroStyle: "kinetic-dark",
    showcaseType: "streetwear_3d_slider",
    motionComponent: "Streetwear3dSliderMotion",
    motionTemplate: "streetwear_3d_slider",
  },
  "streetwear-3d": {
    key: "streetwear-3d",
    isDark: true,
    bg: "#090A0D",
    surface: "#12141A",
    ink: "#F8FAFC",
    muted: "#A1A1AA",
    accent: "#CCFF00",
    accentFg: "#090A0D",
    accentSecondary: "#FFFFFF",
    border: "rgba(255, 255, 255, 0.14)",
    radius: "0.75rem",
    cardAspect: "3 / 4",
    heroStyle: "kinetic-dark",
    showcaseType: "streetwear_3d",
    motionComponent: "Streetwear3dMotion",
    motionTemplate: "streetwear_3d",
  },
  "forme-hoodies": {
    key: "forme-hoodies",
    isDark: false,
    bg: "#F7F6F3",
    surface: "#FFFFFF",
    ink: "#111111",
    muted: "#52525B",
    accent: "#111111",
    accentFg: "#FFFFFF",
    accentSecondary: "#8B1E24",
    border: "rgba(17, 17, 17, 0.12)",
    radius: "1.25rem",
    cardAspect: "3 / 4",
    heroStyle: "editorial-split",
    showcaseType: "forme_hoodies",
    motionComponent: "FormeHoodiesMotion",
    motionTemplate: "forme_hoodies",
  },
  "handbags-pedestal": {
    key: "handbags-pedestal",
    isDark: false,
    bg: "#F5EFE6",
    surface: "#FFFDF9",
    ink: "#1F1A17",
    muted: "#6B5E54",
    accent: "#C46D45",
    accentFg: "#FFFDF9",
    accentSecondary: "#8C4A2B",
    border: "rgba(31, 26, 23, 0.12)",
    radius: "1.25rem",
    cardAspect: "3 / 4",
    heroStyle: "editorial-split",
    showcaseType: "handbags_pedestal",
    motionComponent: "HandbagsPedestalMotion",
    motionTemplate: "handbags_pedestal",
  },
  "eyewear-one-frame": {
    key: "eyewear-one-frame",
    isDark: false,
    bg: "#FFFFFF",
    surface: "#F8F8F7",
    ink: "#111111",
    muted: "#52525B",
    accent: "#111111",
    accentFg: "#FFFFFF",
    accentSecondary: "#3F3F46",
    border: "rgba(17, 17, 17, 0.12)",
    radius: "0.75rem",
    cardAspect: "4 / 3",
    heroStyle: "editorial-split",
    showcaseType: "eyewear_one_frame",
    motionComponent: "EyewearOneFrameMotion",
    motionTemplate: "eyewear_one_frame",
  },
  "sole-bento": {
    key: "sole-bento",
    isDark: false,
    bg: "#F2F2F0",
    surface: "#FFFFFF",
    ink: "#171717",
    muted: "#737373",
    accent: "#171717",
    accentFg: "#FFFFFF",
    accentSecondary: "#E5E4DF",
    border: "rgba(23, 23, 23, 0.10)",
    radius: "1.5rem",
    cardAspect: "4 / 3",
    heroStyle: "editorial-split",
    showcaseType: "sole_bento",
    motionComponent: "SoleBentoMotion",
    motionTemplate: "sole_bento",
  },
  "atelier-editorial": {
    key: "atelier-editorial",
    isDark: false,
    bg: "#FAF8F5",
    surface: "#FFFFFF",
    ink: "#181615",
    muted: "#6B6560",
    accent: "#181615",
    accentFg: "#FAF8F5",
    accentSecondary: "#8C6D46",
    border: "rgba(24, 22, 21, 0.12)",
    radius: "0px",
    cardAspect: "3 / 4",
    heroStyle: "editorial-split",
    showcaseType: "atelier_editorial",
    motionComponent: "AtelierEditorialMotion",
    motionTemplate: "atelier_editorial",
  },
  "muse-salon": {
    key: "muse-salon",
    isDark: false,
    bg: "#FAF7F2",
    surface: "#FFFFFF",
    ink: "#252320",
    muted: "#6F6A62",
    accent: "#5D6652",
    accentFg: "#FAF7F2",
    accentSecondary: "#EDE6DA",
    border: "rgba(37, 35, 32, 0.10)",
    radius: "1.5rem",
    cardAspect: "4 / 5",
    heroStyle: "editorial-split",
    showcaseType: "muse_salon",
    motionComponent: "MuseSalonMotion",
    motionTemplate: "muse_salon",
  },
  "nars-single-screen": {
    key: "nars-single-screen",
    isDark: false,
    bg: "#FFFFFF",
    surface: "#FFFFFF",
    ink: "#0A0A0A",
    muted: "#525252",
    accent: "#0A0A0A",
    accentFg: "#FFFFFF",
    accentSecondary: "#F7F7F7",
    border: "rgba(10, 10, 10, 0.12)",
    radius: "0px",
    cardAspect: "4 / 5",
    heroStyle: "editorial-split",
    showcaseType: "nars_single_screen",
    motionComponent: "NarsSingleScreenMotion",
    motionTemplate: "nars_single_screen",
  },
};

export const NICHE_PRESETS: Record<NichePresetKey, NichePreset> = Object.fromEntries(
  NICHE_PRESET_KEYS.map((key) => [
    key,
    { ...NICHE_BASE_PRESETS[key], optionSchema: NICHE_OPTION_SCHEMAS[key] },
  ]),
) as Record<NichePresetKey, NichePreset>;

export function getNicheOptionLabel(axis: NicheOptionAxis, locale: string): string {
  if (locale === "ar") return axis.labels.ar;
  if (locale === "fr") return axis.labels.fr;
  return axis.labels.en;
}

export function classifyOptionKind(optionName: string): NicheOptionKind {
  const name = optionName.trim();
  if (/volume|contenance|flacon|\bml\b|حجم|سعة.*مل|مل/i.test(name)) return "volume";
  if (/weight|poids|gram|servings|caps|gélules|\boz\b|\bkg\b|\bg\b|وزن|الوزن|كغ|غ|كبسولة/i.test(name)) return "weight";
  if (/flavour|flavor|goût|saveur|arôme|intensit[ée]|نكهة|طعم|مذاق/i.test(name)) return "flavor";
  if (/capacity|storage|stockage|mémoire|ram|ssd|voltage|watt|litr|\bgb\b|\btb\b|\b220v\b|تخزين|ذاكرة|فولت|سعة|لتر/i.test(name)) return "capacity";
  if (/frame|fit|monture|bridge|temple|إطار|تناسب/i.test(name)) return "frame";
  if (/edition|édition|bundle|pack|kit|version|إصدار|باقة|طقم/i.test(name)) return "edition";
  if (/gift|wrap|cadeau|emballage|coffret|ribbon|هدية|تغليف|بوكس/i.test(name)) return "gift_wrap";
  if (/shade|teinte|concentration|skin\s*type|peau|درجة|بشرة|تركيز/i.test(name)) return "shade";
  if (/finish|finition|material|matière|تشطيب|معدن|خامة/i.test(name)) return "finish";
  if (/color|colour|couleur|لون|اللون/i.test(name)) return "color";
  return "size";
}

export function isOptionRelevantForNiche(optionName: string, schema: NicheOptionSchema): boolean {
  const kind = classifyOptionKind(optionName);
  return schema.relevantKinds.includes(kind);
}

export function sortOptionsForNiche<T extends { name: string }>(options: readonly T[], schema: NicheOptionSchema): T[] {
  return [...options].sort((a, b) => {
    const kindA = classifyOptionKind(a.name);
    const kindB = classifyOptionKind(b.name);
    const rank = (k: NicheOptionKind) => {
      if (k === schema.primary.kind) return 0;
      if (schema.secondary && k === schema.secondary.kind) return 1;
      const idx = schema.relevantKinds.indexOf(k);
      return idx >= 0 ? 2 + idx : 99;
    };
    return rank(kindA) - rank(kindB);
  });
}

export function filterOptionsForNiche<T extends { name: string }>(options: readonly T[], schema: NicheOptionSchema): T[] {
  if (options.length === 0) return [];
  const relevant = options.filter((opt) => isOptionRelevantForNiche(opt.name, schema));
  const pool = relevant.length > 0 ? relevant : options;
  return sortOptionsForNiche(pool, schema);
}

export const NICHE_ALIAS_MAP: Record<string, NichePresetKey> = {
  // Direct keys
  apparel: "apparel",
  "traditional-wear": "traditional-wear",
  traditional_wear: "traditional-wear",
  caftan: "traditional-wear",
  abaya: "traditional-wear",
  karakou: "traditional-wear",
  gandoura: "traditional-wear",
  perfume: "perfume",
  perfumes: "perfume",
  electronics: "electronics",
  tech: "electronics",
  "home-appliances": "home-appliances",
  home_appliances: "home-appliances",
  gaming: "gaming",
  "home-decor": "home-decor",
  home_decor: "home-decor",
  fitness: "fitness",
  fitness_motion: "fitness",
  fitness_performance: "fitness",
  fitness_wellness: "wellness",
  wellness: "wellness",
  "bien-etre": "wellness",
  cosmetics: "cosmetics",
  watches: "watches",
  eyewear: "eyewear",
  lunettes: "eyewear",
  glasses: "eyewear",
  sunglasses: "eyewear",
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
  audio_gaming: "gaming",
  networking_telecom: "electronics",
  smart_devices_photo: "electronics",
  home_electronics: "home-appliances",
  large_home_appliances: "home-appliances",
  appliances_electronics: "home-appliances",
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
  appliances: "home-appliances",
  appliances_tech: "home-appliances",
  tech_showcase: "gaming",
  tech_showcase_motion: "gaming",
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
  "maison-bento": "maison-bento",
  maison_bento: "maison-bento",
  maison: "maison-bento",
  "nars-atelier": "nars-atelier",
  nars_atelier: "nars-atelier",
  nars: "nars-atelier",
  beauty: "nars-atelier",
  "brume-skincare": "brume-skincare",
  brume_skincare: "brume-skincare",
  brume: "brume-skincare",
  "accessories-bento": "accessories",
  accessories_bento: "accessories",
  "gifts-atelier": "gifts",
  gifts_atelier: "gifts",
  "watches-chronograph": "watches",
  watches_chronograph: "watches",
  "eyewear-optical": "eyewear-one-frame",
  eyewear_optical: "eyewear-one-frame",
  "bento-handbag": "handbags-pedestal",
  bento_handbag: "handbags-pedestal",
  "form-minimal": "forme-hoodies",
  form_minimal: "forme-hoodies",
  "velvetica-luxury": "traditional-wear",
  velvetica_luxury: "traditional-wear",
  "dropso-street": "streetwear-3d-slider",
  dropso_street: "streetwear-3d-slider",
  "soie-bento": "sole-bento",
  soie_bento: "sole-bento",
  "carry-monumental": "handbags-pedestal",
  carry_monumental: "handbags-pedestal",
  "perfume-cinematic": "perfume",
  perfume_cinematic: "perfume",
  "vision-eyewear": "eyewear-one-frame",
  vision_eyewear: "eyewear-one-frame",
  "handbag-podium": "handbags-pedestal",
  handbag_podium: "handbags-pedestal",
  "footwear-studio": "sole-bento",
  footwear_studio: "sole-bento",
  "skincare-chrome": "brume-skincare",
  skincare_chrome: "brume-skincare",
  "elan-botanical": "brume-skincare",
  elan_botanical: "brume-skincare",
  "etsy-marketplace": "general",
  "arco-handbags": "handbags-pedestal",
  arco_handbags: "handbags-pedestal",
  "cotton-essentials": "maison-bento",
  cotton_essentials: "maison-bento",
  "aurel-jewelry": "watches",
  aurel_jewelry: "watches",
  "velle-handbags": "handbags-pedestal",
  velle_handbags: "handbags-pedestal",
  "nue-cosmetics": "brume-skincare",
  nue_cosmetics: "brume-skincare",
  etsy_marketplace: "general",
  "cosmos-footwear": "cosmos-footwear",
  cosmos_footwear: "cosmos-footwear",
  "streetwear-3d-slider": "streetwear-3d-slider",
  streetwear_3d_slider: "streetwear-3d-slider",
  "streetwear-3d": "streetwear-3d",
  streetwear_3d: "streetwear-3d",
  streetwear: "streetwear-3d",
  "casual-streetwear": "streetwear-3d",
  casual_streetwear: "streetwear-3d",
  "forme-hoodies": "forme-hoodies",
  forme_hoodies: "forme-hoodies",
  forme: "forme-hoodies",
  hoodie: "forme-hoodies",
  hoodies: "forme-hoodies",
  "handbags-pedestal": "handbags-pedestal",
  handbags_pedestal: "handbags-pedestal",
  handbags: "handbags-pedestal",
  handbag: "handbags-pedestal",
  "eyewear-one-frame": "eyewear-one-frame",
  eyewear_one_frame: "eyewear-one-frame",
  "one-frame": "eyewear-one-frame",
  "sole-bento": "sole-bento",
  sole_bento: "sole-bento",
  sole: "sole-bento",
  "atelier-editorial": "atelier-editorial",
  atelier_editorial: "atelier-editorial",
  atelier: "atelier-editorial",
  "muse-salon": "muse-salon",
  muse_salon: "muse-salon",
  muse: "muse-salon",
  "nars-single-screen": "nars-single-screen",
  nars_single_screen: "nars-single-screen",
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
  if (/maison[-_\s]?bento|maison\b/i.test(normalized)) return "maison-bento";
  if (/nars[-_\s]?atelier|nars\b/i.test(normalized)) return "nars-atelier";
  if (/forme[-_\s]?hoodies|forme\b|hoodie/i.test(normalized)) return "forme-hoodies";
  if (/handbags[-_\s]?pedestal|handbag|sac\s*[àa]\s*main|حقيبة\s*يد|حقائب/i.test(normalized)) return "handbags-pedestal";
  if (/eyewear[-_\s]?one[-_\s]?frame|one[-_\s]?frame/i.test(normalized)) return "eyewear-one-frame";
  if (/sole[-_\s]?bento|\bsole\b/i.test(normalized)) return "sole-bento";
  if (/atelier[-_\s]?editorial|\batelier\b/i.test(normalized)) return "atelier-editorial";
  if (/muse[-_\s]?salon|\bmuse\b/i.test(normalized)) return "muse-salon";
  if (/nars[-_\s]?single[-_\s]?screen/i.test(normalized)) return "nars-single-screen";
  if (/brume[-_\s]?skincare|\bbrume\b/i.test(normalized)) return "brume-skincare";
  if (/cosmos[-_\s]?footwear/i.test(normalized)) return "cosmos-footwear";
  if (/streetwear[-_\s]?3d[-_\s]?slider/i.test(normalized)) return "streetwear-3d-slider";
  if (/streetwear[-_\s]?3d|streetwear|casual[-_\s]?streetwear|ستريت\s*وير/i.test(normalized)) return "streetwear-3d";
  if (/beauty|beauté|جمال/.test(normalized)) return "nars-atelier";
  if (/perfume|parfum|عطر|عطور/.test(normalized)) return "perfume";
  if (/traditional|caftan|abaya|karakou|gandoura|jebba|عباية|قفطان|قندورة|كاراكو|جبة|تقليدي/.test(normalized)) return "traditional-wear";
  if (/eyewear|glasses|sunglasses|lunettes|optique|نظارات|نظارة/.test(normalized)) return "eyewear";
  if (/gaming|playstation|xbox|manette|console|esports|ألعاب|بلايستيشن|جيمنج|جيمينج/.test(normalized)) return "gaming";
  if (/home[-_\s]?appliance|appliance|electromenager|électroménager|air fryer|cafetière|aspirateur|كهرومنزلية|أجهزة منزلية|غسالة|ثلاجة/.test(normalized)) return "home-appliances";
  if (/wellness|bien[-_\s]?[eê]tre|massage|relaxation|spa|تدليك|استرخاء|عافية|مساج/.test(normalized)) return "wellness";
  if (/electron|tech|audio|smart|هاتف|حاسوب|إلكترونيات/.test(normalized)) return "electronics";
  if (/home|decor|furniture|lighting|textile|أثاث|ديكور|منزل/.test(normalized)) return "home-decor";
  if (/fitness|gym|sport|nutrition|protein|whey|creatine|رياض|لياق|فيتنس|مكملات|بروتين|كرياتين/.test(normalized)) return "fitness";
  if (/cosmetic|makeup|مكياج|تجميل/.test(normalized)) return "cosmetics";
  if (/watch|jewelry|ساع|مجوهرات/.test(normalized)) return "watches";
  if (/kid|baby|طفل|أطفال/.test(normalized)) return "kids";
  if (/food|coffee|horeca|غذاء|قهوة/.test(normalized)) return "food";
  if (/footwear|shoe|sneaker|boot|حذاء|أحذية/.test(normalized)) return "footwear";
  if (/trousseau|lingerie|جهاز العروس|لانجري/.test(normalized)) return "trousseau";
  if (/bridal|wedding|زفاف/.test(normalized)) return "bridal";
  if (/gift|box|cadeau|coffret|هدي|هدايا|بوكس/.test(normalized)) return "gifts";
  if (/skincare|serum|بشرة/.test(normalized)) return "skincare";
  if (/nail|أظافر/.test(normalized)) return "nails";
  if (/accessor|bag|إكسسوار|حقيب/.test(normalized)) return "accessories";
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
    "--niche-accent-secondary": preset.accentSecondary,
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
