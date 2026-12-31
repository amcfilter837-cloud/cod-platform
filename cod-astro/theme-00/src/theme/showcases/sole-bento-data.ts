import { formatAmount } from "@/theme/utils/money";
export type SoleCategoryId = "All" | "Running" | "Lifestyle" | "Trail" | "Court";
export type SoleAngleId = "profile" | "three-quarter" | "top" | "heel" | "macro";
export type SoleSilhouetteId = "runner" | "chunky" | "court" | "trail" | "knit" | "retro";
export type SoleSneakerId =
  | "aero-01"
  | "cloud-stride"
  | "mono-court"
  | "terra-trail"
  | "flux-knit"
  | "verve-88";

export interface SoleColorwaySpec {
  id: string;
  upper: string;
  overlay: string;
  accent: string;
  sole: string;
  outsole: string;
  lace: string;
  lining: string;
}

export interface SoleReviewItem {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
}

export interface SoleSneakerSpec {
  id: SoleSneakerId;
  category: Exclude<SoleCategoryId, "All">;
  priceUsd: number;
  rating: number;
  reviewCount: number;
  featured: number;
  silhouette: SoleSilhouetteId;
  colorways: readonly SoleColorwaySpec[];
  specs: {
    weight: string;
    drop: string;
    upper: string;
    cushioning: string;
    outsole: string;
    origin: string;
  };
  reviews: SoleReviewItem[];
}

export interface SoleCartItem {
  key: string;
  productId: SoleSneakerId;
  colorwayId: string;
  colorway: SoleColorwaySpec;
  silhouette: SoleSilhouetteId;
  sizeLabel: string;
  priceUsd: number;
  qty: number;
}

export const SOLE_CATEGORIES: readonly SoleCategoryId[] = [
  "All",
  "Running",
  "Lifestyle",
  "Trail",
  "Court",
];

export const SOLE_SIZES_EU: readonly string[] = ["38", "39", "40", "41", "42", "43", "44", "45"];
export const SOLE_SIZES_US: readonly string[] = ["6", "6.5", "7.5", "8", "9", "9.5", "10.5", "11.5"];

export const SOLE_VIEW_ANGLES: readonly SoleAngleId[] = [
  "profile",
  "three-quarter",
  "top",
  "heel",
  "macro",
];

export const SOLE_SVG_TOKENS = {
  ink: "#171717",
  shadow: "#000000",
  pullBg: "#F2F2F0",
} as const;

export const SOLE_ANGLE_TRANSFORMS = {
  threeQuarter: "translate(300 205) scale(0.96 0.96) skewX(-6) rotate(-4) translate(-300 -205)",
  macro: "translate(-180 -95) scale(1.62)",
  profile: "",
} as const;

export const SOLE_SVG_PATHS = {
  midsoleCourt:
    "M78,248 L526,248 C536,252 540,260 538,268 C470,286 150,286 80,278 C72,272 72,258 78,248 Z",
  midsoleChunky:
    "M68,236 C160,248 410,242 528,236 C544,242 548,260 538,270 C475,292 145,294 74,282 C62,272 60,248 68,236 Z",
  midsoleDefault:
    "M72,238 C178,252 406,246 524,240 C538,246 542,258 536,268 C466,288 152,290 78,278 C66,268 66,248 72,238 Z",
  upperCourt:
    "M86,248 L96,154 C118,162 152,168 188,166 C224,162 246,138 274,126 L360,180 C414,196 476,204 516,222 C526,228 530,238 526,248 Z",
  upperDefault:
    "M78,242 L92,136 C118,154 156,166 198,164 C236,160 258,128 282,118 L364,174 C418,190 478,198 518,218 C528,224 532,234 524,242 Z",
  stripeRetro: "M186,212 L346,184 L354,198 L194,230 Z",
  stripeDefault: "M174,218 C236,202 316,192 384,198 C332,212 246,228 182,236 Z",
} as const;

export const SOLE_INITIAL_CATALOG: readonly SoleSneakerSpec[] = [
  {
    id: "aero-01",
    category: "Running",
    priceUsd: 185,
    rating: 4.9,
    reviewCount: 128,
    featured: 1,
    silhouette: "runner",
    colorways: [
      { id: "chalk", upper: "#ECEAE4", overlay: "#D3CFC6", accent: "#171717", sole: "#FAF9F6", outsole: "#262626", lace: "#171717", lining: "#2E2E2E" },
      { id: "slate", upper: "#9DA1A4", overlay: "#767A7D", accent: "#171717", sole: "#F2F2F0", outsole: "#1F1F1F", lace: "#2E2E2E", lining: "#171717" },
      { id: "carbon", upper: "#2B2B2B", overlay: "#1E1E1E", accent: "#737373", sole: "#232323", outsole: "#111111", lace: "#171717", lining: "#141414" },
    ],
    specs: {
      weight: "214 g (EU 42)",
      drop: "8 mm",
      upper: "Engineered Mono-Mesh & Taped TPU",
      cushioning: "NitroCore Dual-Density Foam",
      outsole: "High-Abrasion Carbon Rubber",
      origin: "Assembled in Porto, Portugal",
    },
    reviews: [
      { id: "r1", author: "Marc D.", rating: 5, date: "2w", comment: "Ridiculously light out of the box. The heel lock is spot on for fast 10k sessions." },
      { id: "r2", author: "Lina B.", rating: 5, date: "1m", comment: "Minimalist look that pairs with everything. True to size in EU 39." },
    ],
  },
  {
    id: "cloud-stride",
    category: "Lifestyle",
    priceUsd: 210,
    rating: 4.8,
    reviewCount: 94,
    featured: 2,
    silhouette: "chunky",
    colorways: [
      { id: "bone", upper: "#E8E3D9", overlay: "#CEC6B6", accent: "#4A4640", sole: "#F8F7F4", outsole: "#3A3732", lace: "#E8E3D9", lining: "#3F3B36" },
      { id: "ash", upper: "#CFCFD1", overlay: "#9E9FA3", accent: "#1E1E1E", sole: "#F2F2F0", outsole: "#262626", lace: "#F2F2F0", lining: "#262626" },
      { id: "espresso", upper: "#6C5F53", overlay: "#4D4238", accent: "#1C1917", sole: "#ECE9E1", outsole: "#2B2520", lace: "#ECE9E1", lining: "#292420" },
    ],
    specs: {
      weight: "318 g (EU 42)",
      drop: "10 mm",
      upper: "Italian Brushed Nubuck & Open Mesh",
      cushioning: "CloudForm Rocker Midsole",
      outsole: "Segmented Gum & Rubber Compound",
      origin: "Crafted in Marche, Italy",
    },
    reviews: [
      { id: "r3", author: "Julian K.", rating: 5, date: "3w", comment: "Most comfortable daily sneaker I own. Zero break-in required." },
    ],
  },
  {
    id: "mono-court",
    category: "Court",
    priceUsd: 165,
    rating: 4.9,
    reviewCount: 211,
    featured: 3,
    silhouette: "court",
    colorways: [
      { id: "white", upper: "#FAFAFA", overlay: "#E6E5E0", accent: "#171717", sole: "#F0EFEA", outsole: "#D6D4CC", lace: "#FFFFFF", lining: "#E5E4DF" },
      { id: "putty", upper: "#DFDCD5", overlay: "#CBC6BC", accent: "#171717", sole: "#E6E2DA", outsole: "#9A7D56", lace: "#DFDCD5", lining: "#2E2E2E" },
      { id: "onyx", upper: "#222222", overlay: "#171717", accent: "#525252", sole: "#1D1D1D", outsole: "#111111", lace: "#171717", lining: "#262626" },
    ],
    specs: {
      weight: "340 g (EU 42)",
      drop: "4 mm",
      upper: "LWG Gold Full-Grain Calf Leather",
      cushioning: "Molded Cork & OrthoLite Footbed",
      outsole: "Sidewall-Stitched Natural Rubber Cupsole",
      origin: "Handmade in Guimarães, Portugal",
    },
    reviews: [
      { id: "r4", author: "Sophie L.", rating: 5, date: "5d", comment: "Cleanest court silhouette on the market. Leather feels buttery and substantial." },
    ],
  },
  {
    id: "terra-trail",
    category: "Trail",
    priceUsd: 230,
    rating: 4.7,
    reviewCount: 67,
    featured: 4,
    silhouette: "trail",
    colorways: [
      { id: "olive", upper: "#6E7266", overlay: "#4A4E43", accent: "#171717", sole: "#DCDAD3", outsole: "#1A1A1A", lace: "#262626", lining: "#1A1A1A" },
      { id: "basalt", upper: "#434547", overlay: "#2B2C2E", accent: "#A8A59C", sole: "#2F3032", outsole: "#141414", lace: "#171717", lining: "#1C1C1C" },
      { id: "sandstone", upper: "#C7BDAE", overlay: "#9E9384", accent: "#2E2924", sole: "#E5E1D8", outsole: "#292420", lace: "#4A423A", lining: "#292420" },
    ],
    specs: {
      weight: "310 g (EU 42)",
      drop: "6 mm",
      upper: "Waterproof Ripstop & Abrasion Mudguard",
      cushioning: "TerraShield High-Return EVA",
      outsole: "5mm Multi-Directional Traction Lugs",
      origin: "Engineered in Vietnam",
    },
    reviews: [
      { id: "r5", author: "Karim S.", rating: 5, date: "1w", comment: "Took these through wet gravel and rain—feet stayed completely dry and planted." },
    ],
  },
  {
    id: "flux-knit",
    category: "Running",
    priceUsd: 195,
    rating: 4.8,
    reviewCount: 83,
    featured: 5,
    silhouette: "knit",
    colorways: [
      { id: "frost", upper: "#E2E2E0", overlay: "#C8C8C4", accent: "#171717", sole: "#FFFFFF", outsole: "#1F1F1F", lace: "#171717", lining: "#262626" },
      { id: "graphite", upper: "#525252", overlay: "#3A3A3A", accent: "#E5E4DF", sole: "#F2F2F0", outsole: "#171717", lace: "#262626", lining: "#171717" },
      { id: "pebble", upper: "#BEB9AE", overlay: "#9D978C", accent: "#171717", sole: "#F4F2ED", outsole: "#2E2C28", lace: "#3D3A34", lining: "#262421" },
    ],
    specs: {
      weight: "198 g (EU 42)",
      drop: "7 mm",
      upper: "Single-Piece Adaptive 3D Flyknit",
      cushioning: "Pebax-Blended Energy Core",
      outsole: "Micro-Pod Rubber Zones",
      origin: "Assembled in Porto, Portugal",
    },
    reviews: [
      { id: "r6", author: "Elena V.", rating: 5, date: "2w", comment: "Feels like wearing nothing. Ideal for travel days and tempo runs." },
    ],
  },
  {
    id: "verve-88",
    category: "Lifestyle",
    priceUsd: 175,
    rating: 4.9,
    reviewCount: 156,
    featured: 6,
    silhouette: "retro",
    colorways: [
      { id: "ivory", upper: "#EFECE5", overlay: "#D0CCC2", accent: "#1F1F1F", sole: "#F7F5F0", outsole: "#1A1A1A", lace: "#EFECE5", lining: "#2B2B2B" },
      { id: "sage", upper: "#B7BEB6", overlay: "#8E978D", accent: "#1E1E1E", sole: "#F0EFEA", outsole: "#262626", lace: "#EFECE5", lining: "#262626" },
      { id: "noir", upper: "#282828", overlay: "#1A1A1A", accent: "#B8B5AD", sole: "#E5E4DF", outsole: "#111111", lace: "#262626", lining: "#141414" },
    ],
    specs: {
      weight: "286 g (EU 42)",
      drop: "9 mm",
      upper: "Matte Cow Suede & Nylon Ripstop",
      cushioning: "Dual-Layer Vintage Wedge EVA",
      outsole: "Sawtooth Heritage Rubber",
      origin: "Crafted in Valencia, Spain",
    },
    reviews: [
      { id: "r7", author: "Thomas R.", rating: 5, date: "4d", comment: "The proportions are timeless. Easily my favorite everyday pair this year." },
    ],
  },
];

export const SOLE_COLORWAY_NAMES: Record<string, string> = {
  chalk: "Chalk / Obsidian",
  slate: "Stone / Graphite",
  carbon: "Triple Carbon",
  bone: "Bone / Sand",
  ash: "Ash / Charcoal",
  espresso: "Raw Umber / Cream",
  white: "Pure White",
  putty: "Putty / Gum",
  onyx: "Onyx Leather",
  olive: "Muted Moss / Black",
  basalt: "Basalt / Stone",
  sandstone: "Sandstone / Bark",
  frost: "Frost / Ink",
  graphite: "Graphite Knit",
  pebble: "Warm Pebble",
  ivory: "Ivory / Charcoal",
  sage: "Stone Sage",
  noir: "Noir Suede",
};

export const SOLE_DZD_PER_USD = 135;

export function formatSolePrice(amountUsd: number, currency: "USD" | "DZD", dzdSymbol = "DZD"): string {
  if (currency === "DZD") {
    return formatAmount(Math.round(amountUsd * SOLE_DZD_PER_USD), "en-US") + " " + (dzdSymbol || "DZD");
  }
  return "$" + formatAmount(amountUsd, "en-US");
}

export function loadSoleStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window === "undefined") return fallback;
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveSoleStorage<T>(key: string, value: T): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

export function cloneSoleCatalog(): SoleSneakerSpec[] {
  return SOLE_INITIAL_CATALOG.map((item) => ({
    ...item,
    reviews: item.reviews.map((r) => ({ ...r })),
  }));
}
