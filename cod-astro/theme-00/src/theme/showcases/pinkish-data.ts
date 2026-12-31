import { formatAmount } from "@/theme/utils/money";
import type { CSSProperties } from "react";

export type PkArtType =
  | "shower"
  | "rollon"
  | "balm"
  | "sunscreen"
  | "toner"
  | "dropper"
  | "serum"
  | "lipstick"
  | "blush"
  | "perfume"
  | "perfume-triangle";

export type PkCategoryKey = "all" | "skincare" | "makeup" | "perfumes" | "sets" | "sale";
export type PkConcernKey =
  | "all"
  | "wrinkles"
  | "acne"
  | "hairloss"
  | "dryness"
  | "pores"
  | "darkcircles"
  | "pigment"
  | "sensitive";
export type PkBadgeKey = "sale" | "new" | "bestseller";
export type PkSortKey = "featured" | "price-asc" | "price-desc" | "rating";
export type PkDeliveryMode = "domicile" | "stopdesk";

export interface PkProductSpec {
  id: string;
  brand: string;
  price: number;
  comparePrice?: number;
  categoryKey: PkCategoryKey;
  badgeKey: PkBadgeKey;
  concernKeys: PkConcernKey[];
  rating: number;
  reviewsCount: number;
  artType: PkArtType;
  primaryHex: string;
  accentHex: string;
  size: string;
}

export interface PkCartItem {
  id: string;
  brand: string;
  price: number;
  artType: PkArtType;
  primaryHex: string;
  accentHex: string;
  size: string;
  qty: number;
}

export const PK_WISHLIST_KEY = "pinkish_wishlist_v1";
export const PK_CART_KEY = "pinkish_cart_v1";
export const PK_FREE_SHIPPING_THRESHOLD = 15000;
export const PK_DOMICILE_FEE = 600;
export const PK_STOPDESK_FEE = 400;

export const PK_CATEGORY_KEYS: PkCategoryKey[] = [
  "all",
  "skincare",
  "makeup",
  "perfumes",
  "sets",
  "sale",
];

export const PK_CONCERN_KEYS: PkConcernKey[] = [
  "all",
  "wrinkles",
  "acne",
  "hairloss",
  "dryness",
  "pores",
  "darkcircles",
  "pigment",
  "sensitive",
];

export const PK_ALGERIA_WILAYAS = [
  "16 - الجزائر (Alger)",
  "31 - وهران (Oran)",
  "25 - قسنطينة (Constantine)",
  "04 - أم البواقي (Oum El Bouaghi)",
  "19 - سطيف (Sétif)",
  "23 - عنابة (Annaba)",
  "09 - البليدة (Blida)",
  "05 - باتنة (Batna)",
  "15 - تيزي وزو (Tizi Ouzou)",
  "06 - بجاية (Béjaïa)",
  "13 - تلمسان (Tlemcen)",
  "07 - بسكرة (Biskra)",
  "26 - المدية (Médéa)",
  "35 - بومرداس (Boumerdès)",
  "42 - تيبازة (Tipaza)",
  "30 - ورقلة (Ouargla)",
  "47 - غرداية (Ghardaïa)",
  "02 - الشلف (Chlef)",
] as const;

export const PK_PRODUCTS: PkProductSpec[] = [
  {
    id: "nivea-frangipani",
    brand: "Nivea",
    price: 1200,
    comparePrice: 1450,
    categoryKey: "skincare",
    badgeKey: "sale",
    concernKeys: ["dryness", "sensitive"],
    rating: 4.8,
    reviewsCount: 94,
    artType: "shower",
    primaryHex: "#F4A6B8",
    accentHex: "#0032A0",
    size: "250 ml",
  },
  {
    id: "nivea-hyaluronic-sens",
    brand: "Nivea",
    price: 1200,
    categoryKey: "skincare",
    badgeKey: "new",
    concernKeys: ["sensitive", "dryness"],
    rating: 4.7,
    reviewsCount: 62,
    artType: "shower",
    primaryHex: "#D6ECFA",
    accentHex: "#0032A0",
    size: "250 ml",
  },
  {
    id: "etiaxil-normal",
    brand: "Etiaxil",
    price: 2950,
    categoryKey: "skincare",
    badgeKey: "bestseller",
    concernKeys: ["pores", "sensitive"],
    rating: 4.9,
    reviewsCount: 318,
    artType: "rollon",
    primaryHex: "#FFFFFF",
    accentHex: "#DC2626",
    size: "15 ml",
  },
  {
    id: "lrp-cicaplast-b5",
    brand: "La Roche-Posay",
    price: 3350,
    categoryKey: "skincare",
    badgeKey: "bestseller",
    concernKeys: ["sensitive", "dryness", "acne"],
    rating: 4.95,
    reviewsCount: 412,
    artType: "balm",
    primaryHex: "#FFFFFF",
    accentHex: "#009EE3",
    size: "40 ml",
  },
  {
    id: "ordinary-glycolic-7",
    brand: "The Ordinary",
    price: 5500,
    categoryKey: "skincare",
    badgeKey: "new",
    concernKeys: ["pigment", "pores", "wrinkles"],
    rating: 4.85,
    reviewsCount: 274,
    artType: "toner",
    primaryHex: "#F3EFEA",
    accentHex: "#1A1A1A",
    size: "240 ml",
  },
  {
    id: "lrp-anthelios-oil",
    brand: "La Roche-Posay",
    price: 4150,
    categoryKey: "skincare",
    badgeKey: "bestseller",
    concernKeys: ["acne", "pores", "pigment"],
    rating: 4.9,
    reviewsCount: 289,
    artType: "sunscreen",
    primaryHex: "#FFF7ED",
    accentHex: "#F97316",
    size: "50 ml",
  },
  {
    id: "eucerin-antipigment",
    brand: "Eucerin",
    price: 10500,
    comparePrice: 12000,
    categoryKey: "skincare",
    badgeKey: "sale",
    concernKeys: ["pigment", "wrinkles", "darkcircles"],
    rating: 4.92,
    reviewsCount: 156,
    artType: "serum",
    primaryHex: "#FCE7F3",
    accentHex: "#BE123C",
    size: "30 ml",
  },
  {
    id: "ordinary-niacinamide",
    brand: "The Ordinary",
    price: 3100,
    categoryKey: "skincare",
    badgeKey: "bestseller",
    concernKeys: ["acne", "pores", "pigment"],
    rating: 4.88,
    reviewsCount: 510,
    artType: "dropper",
    primaryHex: "#FAFAFA",
    accentHex: "#1A1A1A",
    size: "30 ml",
  },
  {
    id: "kiko-matte-lipstick",
    brand: "Kiko Milano",
    price: 2500,
    categoryKey: "makeup",
    badgeKey: "bestseller",
    concernKeys: ["dryness"],
    rating: 4.8,
    reviewsCount: 205,
    artType: "lipstick",
    primaryHex: "#C81E4A",
    accentHex: "#1A1A1A",
    size: "4 ml",
  },
  {
    id: "kiko-liquid-blush",
    brand: "Kiko Milano",
    price: 2500,
    categoryKey: "makeup",
    badgeKey: "new",
    concernKeys: ["sensitive", "darkcircles"],
    rating: 4.75,
    reviewsCount: 138,
    artType: "blush",
    primaryHex: "#F472B6",
    accentHex: "#831843",
    size: "8 ml",
  },
  {
    id: "jpg-divine-edp",
    brand: "Jean Paul Gaultier",
    price: 32900,
    categoryKey: "perfumes",
    badgeKey: "new",
    concernKeys: ["wrinkles"],
    rating: 4.95,
    reviewsCount: 84,
    artType: "perfume",
    primaryHex: "#EAB308",
    accentHex: "#713F12",
    size: "50 ml",
  },
  {
    id: "ysl-libre-berry",
    brand: "YSL Beauty",
    price: 37800,
    comparePrice: 41000,
    categoryKey: "perfumes",
    badgeKey: "sale",
    concernKeys: [],
    rating: 4.97,
    reviewsCount: 112,
    artType: "perfume",
    primaryHex: "#BE123C",
    accentHex: "#D4AF37",
    size: "50 ml",
  },
  {
    id: "prada-paradoxe",
    brand: "Prada",
    price: 40600,
    categoryKey: "perfumes",
    badgeKey: "new",
    concernKeys: [],
    rating: 4.94,
    reviewsCount: 73,
    artType: "perfume-triangle",
    primaryHex: "#FBCFE8",
    accentHex: "#111111",
    size: "50 ml",
  },
  {
    id: "dg-k-edt",
    brand: "Dolce & Gabbana",
    price: 20300,
    categoryKey: "perfumes",
    badgeKey: "bestseller",
    concernKeys: [],
    rating: 4.86,
    reviewsCount: 145,
    artType: "perfume",
    primaryHex: "#1D4ED8",
    accentHex: "#D4AF37",
    size: "100 ml",
  },
];

export const PK_HERO_ART = {
  dropper: { primaryHex: "#FFF7F9", accentHex: "#E11D48" },
  perfume: { primaryHex: "#FBCFE8", accentHex: "#1A1A1A" },
  lipstick: { primaryHex: "#BE123C", accentHex: "#1A1A1A" },
};

export const PK_SVG_TOKENS = {
  shadow: "#E11D48",
  ink: "#1A1A1A",
  white: "#FFFFFF",
  border: "#E5E7EB",
  borderMid: "#D1D5DB",
  mutedLine: "#9CA3AF",
  rose: "#E11D48",
};

export function pkFormatDA(amount: number): string {
  return `${formatAmount(Number(amount), "en-US")} DA`;
}

export function pkFeeLabel(fee: number): string {
  return fee === 0 ? "0 DA" : pkFormatDA(fee);
}

export function pkProgressStyle(percent: number): CSSProperties {
  return { width: `${percent}%` };
}

export function pkMsgBubbleClass(role: "assistant" | "user"): string {
  const base = "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed";
  return role === "user" ? `${base} pk-msg-user` : `${base} pk-msg-bot`;
}

export function generatePinkishOrderCode(): string {
  return `PK-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function loadPkWishlist(): string[] {
  if (typeof window === "undefined") return ["eucerin-antipigment"];
  try {
    const raw = window.localStorage.getItem(PK_WISHLIST_KEY);
    if (!raw) return ["eucerin-antipigment"];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : ["eucerin-antipigment"];
  } catch {
    return ["eucerin-antipigment"];
  }
}

export function savePkWishlist(items: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PK_WISHLIST_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export function loadPkCart(): PkCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PK_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PkCartItem[]) : [];
  } catch {
    return [];
  }
}

export function savePkCart(items: PkCartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PK_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}
