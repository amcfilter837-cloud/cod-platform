import { formatAmount } from "@/theme/utils/money";
export type MaisonCategoryId = "All" | "Outerwear" | "Tailoring" | "Knitwear" | "Dresses";
export type MaisonSizeId = "XS" | "S" | "M" | "L" | "XL";
export type MaisonViewModeId = "front" | "back" | "side" | "on-model" | "detail";
export type MaisonSilhouetteId = "coat" | "blazer" | "turtleneck" | "dress" | "trench" | "trousers";
export type MaisonFitId = "Runs Small" | "True to Size" | "Runs Large";
export type MaisonProductId =
  | "wool-coat"
  | "structured-blazer"
  | "cashmere-turtleneck"
  | "silk-slip-dress"
  | "cropped-trench"
  | "wool-trousers";

export interface MaisonColorwaySpec {
  id: string;
  primary: string;
  shade: string;
  light: string;
  lining: string;
  button: string;
  stitch: string;
}

export interface MaisonReviewItem {
  id: string;
  author: string;
  rating: number;
  fit: MaisonFitId;
  date: string;
  comment: string;
}

export interface MaisonProductSpec {
  id: MaisonProductId;
  category: Exclude<MaisonCategoryId, "All">;
  priceUSD: number;
  priceDZD: number;
  rating: number;
  reviewCount: number;
  isNew: boolean;
  inStock: boolean;
  silhouette: MaisonSilhouetteId;
  fitScore: number;
  outOfStockSizes: readonly MaisonSizeId[];
  colorways: readonly MaisonColorwaySpec[];
  reviews: MaisonReviewItem[];
}

export interface MaisonCartItem {
  key: string;
  productId: MaisonProductId;
  silhouette: MaisonSilhouetteId;
  colorway: MaisonColorwaySpec;
  size: MaisonSizeId;
  priceUSD: number;
  priceDZD: number;
  qty: number;
}

export const MAISON_CATEGORIES: readonly MaisonCategoryId[] = [
  "All",
  "Outerwear",
  "Tailoring",
  "Knitwear",
  "Dresses",
];

export const MAISON_SIZES: readonly MaisonSizeId[] = ["XS", "S", "M", "L", "XL"];

export const MAISON_VIEW_MODES: readonly MaisonViewModeId[] = [
  "front",
  "back",
  "side",
  "on-model",
  "detail",
];

export const MAISON_FREE_SHIPPING_USD = 400;

export const MAISON_SIZE_GUIDE_ROWS: ReadonlyArray<readonly [string, string, string, string]> = [
  ["XS", "80–84", "62–66", "88–92"],
  ["S", "85–89", "67–71", "93–97"],
  ["M", "90–94", "72–76", "98–102"],
  ["L", "95–100", "77–82", "103–108"],
  ["XL", "101–107", "83–89", "109–115"],
];

export const MAISON_SVG_TOKENS = {
  white: "#FFFFFF",
  border: "#E8E6E1",
  ink: "#1A1918",
  muted: "#6E6B66",
  black: "#000000",
} as const;

export const MAISON_SVG_PATHS = {
  sideLong: "M152,78 C156,70 202,70 212,86 L236,368 L134,368 C134,260 144,150 152,78 Z",
  sideShort: "M152,78 C156,70 202,70 212,86 L222,262 L140,262 C142,190 146,126 152,78 Z",
  dressBack: "M138,136 Q180,180 222,136 L228,224 Q248,308 262,390 Q180,404 98,390 Q112,308 132,224 Z",
  dressFront: "M138,128 Q180,162 222,128 L226,220 Q246,308 262,390 Q180,404 98,390 Q114,308 134,220 Z",
} as const;

export function buildMaisonGarmentPath(bottomY: number): string {
  return (
    "M140,78 L80,104 L54,284 L96,290 L114,164 L106," +
    bottomY +
    " L254," +
    bottomY +
    " L246,164 L264,290 L306,284 L280,104 L220,78 Q180,118 140,78 Z"
  );
}

export const MAISON_COLORWAY_NAMES: Record<string, string> = {
  camel: "Camel",
  noir: "Noir",
  oat: "Oat",
  espresso: "Espresso",
  slate: "Slate",
  ivory: "Ivory",
  champagne: "Champagne",
  sand: "Sand",
};

export const MAISON_INITIAL_CATALOG: readonly MaisonProductSpec[] = [
  {
    id: "wool-coat",
    category: "Outerwear",
    priceUSD: 480,
    priceDZD: 64800,
    rating: 4.9,
    reviewCount: 64,
    isNew: true,
    inStock: true,
    silhouette: "coat",
    fitScore: 52,
    outOfStockSizes: ["XL"],
    colorways: [
      { id: "camel", primary: "#B89772", shade: "#9C7D5A", light: "#CCA983", lining: "#6E553C", button: "#3B2F23", stitch: "#876B4B" },
      { id: "noir", primary: "#222120", shade: "#141312", light: "#363432", lining: "#0F0F0E", button: "#0A0A09", stitch: "#3F3D3B" },
      { id: "oat", primary: "#DDD4C6", shade: "#C4B9A8", light: "#EAE3D8", lining: "#9E9382", button: "#6E6354", stitch: "#B5AA99" },
      { id: "espresso", primary: "#4B3A2F", shade: "#362820", light: "#614D40", lining: "#261C16", button: "#1E1612", stitch: "#3A2C23" },
    ],
    reviews: [
      { id: "r1", author: "Camille D.", rating: 5, fit: "True to Size", date: "1w", comment: "Impeccable drape and surprisingly lightweight for how warm it keeps you." },
      { id: "r2", author: "Nadia B.", rating: 5, fit: "True to Size", date: "3w", comment: "The Camel tone is exact and the hand-stitched seams look genuinely couture." },
    ],
  },
  {
    id: "structured-blazer",
    category: "Tailoring",
    priceUSD: 340,
    priceDZD: 45900,
    rating: 4.8,
    reviewCount: 49,
    isNew: true,
    inStock: true,
    silhouette: "blazer",
    fitScore: 46,
    outOfStockSizes: [],
    colorways: [
      { id: "slate", primary: "#5B5E60", shade: "#434648", light: "#73777A", lining: "#2E3032", button: "#1E2021", stitch: "#4B4E50" },
      { id: "noir", primary: "#201F1E", shade: "#131211", light: "#353331", lining: "#0E0E0D", button: "#0A0A09", stitch: "#3C3A38" },
      { id: "ivory", primary: "#ECE8DF", shade: "#D6D0C4", light: "#F5F2EC", lining: "#B8B0A0", button: "#8C8170", stitch: "#C7C0B3" },
    ],
    reviews: [
      { id: "r3", author: "Sarah M.", rating: 5, fit: "True to Size", date: "5d", comment: "Instant polish over denim or tailored trousers. Zero stiffness." },
    ],
  },
  {
    id: "cashmere-turtleneck",
    category: "Knitwear",
    priceUSD: 265,
    priceDZD: 35800,
    rating: 4.9,
    reviewCount: 82,
    isNew: false,
    inStock: true,
    silhouette: "turtleneck",
    fitScore: 54,
    outOfStockSizes: ["XS"],
    colorways: [
      { id: "oat", primary: "#DFD6C7", shade: "#C5B9A7", light: "#EDE6DA", lining: "#A39684", button: "#8C806F", stitch: "#B8AC9B" },
      { id: "espresso", primary: "#4D3B30", shade: "#382A21", light: "#634E41", lining: "#291E18", button: "#1F1712", stitch: "#3D2E24" },
      { id: "slate", primary: "#636668", shade: "#4B4E50", light: "#7A7D80", lining: "#36383A", button: "#262829", stitch: "#525557" },
      { id: "ivory", primary: "#F0ECE4", shade: "#D9D3C7", light: "#F8F6F1", lining: "#BCB5A7", button: "#A39B8D", stitch: "#CFC8BC" },
    ],
    reviews: [
      { id: "r4", author: "Lina K.", rating: 5, fit: "True to Size", date: "2w", comment: "Exceptionally soft right out of the package and holds its rib structure." },
    ],
  },
  {
    id: "silk-slip-dress",
    category: "Dresses",
    priceUSD: 320,
    priceDZD: 43200,
    rating: 4.8,
    reviewCount: 41,
    isNew: true,
    inStock: true,
    silhouette: "dress",
    fitScore: 44,
    outOfStockSizes: [],
    colorways: [
      { id: "ivory", primary: "#EFECE4", shade: "#D7D1C5", light: "#F8F6F1", lining: "#BFB8AA", button: "#A39B8D", stitch: "#CBC4B6" },
      { id: "noir", primary: "#201F1E", shade: "#121211", light: "#383634", lining: "#0B0B0A", button: "#0A0A09", stitch: "#3D3B39" },
      { id: "champagne", primary: "#C6AA88", shade: "#AB8F6E", light: "#D6BE9F", lining: "#8A7154", button: "#6E5840", stitch: "#9B8061" },
    ],
    reviews: [
      { id: "r5", author: "Elena R.", rating: 5, fit: "Runs Small", date: "10d", comment: "Heavyweight silk means it never clings awkwardly. Worth sizing up if between sizes." },
    ],
  },
  {
    id: "cropped-trench",
    category: "Outerwear",
    priceUSD: 295,
    priceDZD: 39800,
    rating: 4.7,
    reviewCount: 37,
    isNew: false,
    inStock: true,
    silhouette: "trench",
    fitScore: 58,
    outOfStockSizes: ["XS"],
    colorways: [
      { id: "sand", primary: "#C7B299", shade: "#AC967D", light: "#D8C6B0", lining: "#8A765F", button: "#4D4032", stitch: "#9C8770" },
      { id: "espresso", primary: "#4D3C31", shade: "#372921", light: "#634F42", lining: "#281E17", button: "#1E1612", stitch: "#3B2D24" },
      { id: "slate", primary: "#5E6264", shade: "#46494B", light: "#75797B", lining: "#313335", button: "#212324", stitch: "#4E5153" },
    ],
    reviews: [
      { id: "r6", author: "Ines A.", rating: 5, fit: "Runs Large", date: "4w", comment: "Super flattering cropped length with high-waisted trousers." },
    ],
  },
  {
    id: "wool-trousers",
    category: "Tailoring",
    priceUSD: 245,
    priceDZD: 33100,
    rating: 4.9,
    reviewCount: 58,
    isNew: false,
    inStock: true,
    silhouette: "trousers",
    fitScore: 50,
    outOfStockSizes: [],
    colorways: [
      { id: "espresso", primary: "#48382E", shade: "#33271F", light: "#5E4B3E", lining: "#241B15", button: "#1C1510", stitch: "#382B22" },
      { id: "noir", primary: "#21201F", shade: "#141312", light: "#353432", lining: "#0E0D0D", button: "#0A0A09", stitch: "#3C3A38" },
      { id: "oat", primary: "#DED5C6", shade: "#C5B9A7", light: "#EBE4D8", lining: "#A39684", button: "#7A6E5E", stitch: "#B5AA99" },
    ],
    reviews: [
      { id: "r7", author: "Sofia H.", rating: 5, fit: "True to Size", date: "6d", comment: "The drape when walking is effortless. I now own them in both Espresso and Noir." },
    ],
  },
];

export function formatMaisonPrice(
  usd: number,
  dzd: number,
  currency: "USD" | "DZD",
  dzdSymbol = "DZD",
): string {
  if (currency === "DZD") {
    return formatAmount(dzd, "en-US") + " " + (dzdSymbol || "DZD");
  }
  return "$" + formatAmount(usd, "en-US");
}

export function loadMaisonStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window === "undefined") return fallback;
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveMaisonStorage<T>(key: string, value: T): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

export function cloneMaisonCatalog(): MaisonProductSpec[] {
  return MAISON_INITIAL_CATALOG.map((item) => ({
    ...item,
    reviews: item.reviews.map((r) => ({ ...r })),
  }));
}
