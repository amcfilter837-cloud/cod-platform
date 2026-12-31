import { formatAmount } from "@/theme/utils/money";
import type { CSSProperties } from "react";

export type FfSilhouette =
  | "tote"
  | "tote-monogram"
  | "mini-handle"
  | "quilted-flap"
  | "clutch-crystal"
  | "structured-shoulder"
  | "bowling"
  | "woven"
  | "backpack";

export type FfCurrency = "USD" | "DZD";
export type FfSortKey = "popular" | "newest" | "price-asc" | "price-desc" | "discount";
export type FfDeliveryMode = "domicile" | "stopdesk";
export type FfPaymentMode = "cod" | "card";

export type FfStyleKey =
  | "all"
  | "shoulder"
  | "tote"
  | "mini"
  | "backpack"
  | "clutch"
  | "crossbody"
  | "sale";

export type FfDeptKey = "women" | "men" | "kids";

export type FfSubCatKey =
  | "new"
  | "brands"
  | "bags"
  | "clothing"
  | "shoes"
  | "accessories"
  | "jewelry"
  | "sale";

export interface FfSwatch {
  id: string;
  name: string;
  body: string;
  trim: string;
  hardware: string;
}

export interface FfProductSpec {
  id: string;
  brand: string;
  styleKey: FfStyleKey;
  priceUSD: number;
  originalPriceUSD: number | null;
  discountPercent: number;
  isNewSeason: boolean;
  silhouette: FfSilhouette;
  swatches: FfSwatch[];
}

export interface FfCartItem {
  cartKey: string;
  id: string;
  brand: string;
  priceUSD: number;
  silhouette: FfSilhouette;
  swatch: FfSwatch;
  qty: number;
}

export const FF_WISHLIST_KEY = "farfetch_ar_wishlist_v1";
export const FF_CART_KEY = "farfetch_ar_cart_v1";

export const FF_USD_TO_DZD = 240;
export const FF_FREE_SHIPPING_USD = 500;
export const FF_DOMICILE_FEE_USD = 25;
export const FF_STOPDESK_FEE_USD = 15;
export const FF_DOMICILE_FEE_DZD = 600;
export const FF_STOPDESK_FEE_DZD = 400;

export const FF_DEPT_KEYS: FfDeptKey[] = ["women", "men", "kids"];

export const FF_SUB_CAT_KEYS: FfSubCatKey[] = [
  "new",
  "brands",
  "bags",
  "clothing",
  "shoes",
  "accessories",
  "jewelry",
  "sale",
];

export const FF_STYLE_KEYS: FfStyleKey[] = [
  "all",
  "shoulder",
  "tote",
  "mini",
  "backpack",
  "clutch",
  "crossbody",
  "sale",
];

export const FF_ALGERIA_WILAYAS = [
  "16 - الجزائر (Alger)",
  "31 - وهران (Oran)",
  "25 - قسنطينة (Constantine)",
  "19 - سطيف (Sétif)",
  "23 - عنابة (Annaba)",
  "09 - البليدة (Blida)",
  "05 - باتنة (Batna)",
  "15 - تيزي وزو (Tizi Ouzou)",
  "06 - بجاية (Béjaïa)",
  "13 - تلمسان (Tlemcen)",
  "07 - بسكرة (Biskra)",
  "35 - بومرداس (Boumerdès)",
  "42 - تيبازة (Tipaza)",
  "47 - غرداية (Ghardaïa)",
  "30 - ورقلة (Ouargla)",
] as const;

export const FF_PRODUCTS: FfProductSpec[] = [
  {
    id: "the-row-marlo-12",
    brand: "The Row",
    styleKey: "tote",
    priceUSD: 6135,
    originalPriceUSD: null,
    discountPercent: 0,
    isNewSeason: true,
    silhouette: "tote",
    swatches: [
      { id: "obsidian", name: "أسود أوبسيديان", body: "#1A1A1A", trim: "#0E0E0E", hardware: "#C5A059" },
      { id: "espresso", name: "إسبريسو داكن", body: "#3B2820", trim: "#281A14", hardware: "#C5A059" },
      { id: "ivory", name: "إيفوري دافئ", body: "#E8E2D5", trim: "#D6CEBF", hardware: "#B89B5E" },
    ],
  },
  {
    id: "gucci-gg-supreme",
    brand: "Gucci",
    styleKey: "tote",
    priceUSD: 2355,
    originalPriceUSD: null,
    discountPercent: 0,
    isNewSeason: false,
    silhouette: "tote-monogram",
    swatches: [
      { id: "beige-ebony", name: "بيج وإيبوني", body: "#BFA98A", trim: "#4A3222", hardware: "#D4AF37" },
      { id: "black-mono", name: "أسود مونوغرام", body: "#262626", trim: "#111111", hardware: "#A3A3A3" },
    ],
  },
  {
    id: "jacquemus-valerie-mini",
    brand: "Jacquemus",
    styleKey: "mini",
    priceUSD: 1487,
    originalPriceUSD: null,
    discountPercent: 0,
    isNewSeason: true,
    silhouette: "mini-handle",
    swatches: [
      { id: "classic-black", name: "أسود كلاسيكي", body: "#141414", trim: "#000000", hardware: "#D4AF37" },
      { id: "cream-ivory", name: "كريمي عاجي", body: "#F0EBE1", trim: "#DFD7C8", hardware: "#D4AF37" },
      { id: "crimson", name: "عنابي قرمزي", body: "#6D1D2C", trim: "#4F121D", hardware: "#D4AF37" },
    ],
  },
  {
    id: "mulberry-lily-clutch",
    brand: "Mulberry",
    styleKey: "clutch",
    priceUSD: 674,
    originalPriceUSD: 1114,
    discountPercent: 35,
    isNewSeason: false,
    silhouette: "quilted-flap",
    swatches: [
      { id: "oak-caramel", name: "كراميل بلوطي", body: "#9C6B43", trim: "#7A502F", hardware: "#C5A059" },
      { id: "night-black", name: "أسود ليلي", body: "#181818", trim: "#0A0A0A", hardware: "#D4AF37" },
      { id: "emerald", name: "أخضر زمردي", body: "#234235", trim: "#162C23", hardware: "#C5A059" },
    ],
  },
  {
    id: "coach-plaza-upcrafted",
    brand: "Coach",
    styleKey: "crossbody",
    priceUSD: 189,
    originalPriceUSD: null,
    discountPercent: 0,
    isNewSeason: true,
    silhouette: "structured-shoulder",
    swatches: [
      { id: "chocolate", name: "بني شوكولاتة", body: "#5C3A28", trim: "#3E2518", hardware: "#D4AF37" },
      { id: "matte-black", name: "أسود مطفي", body: "#1F1F1F", trim: "#111111", hardware: "#B5B5B5" },
    ],
  },
  {
    id: "longchamp-pliage-l",
    brand: "Longchamp",
    styleKey: "tote",
    priceUSD: 205,
    originalPriceUSD: null,
    discountPercent: 0,
    isNewSeason: true,
    silhouette: "tote",
    swatches: [
      { id: "navy", name: "كحلي كلاسيكي", body: "#1E2D45", trim: "#7A4B2A", hardware: "#D4AF37" },
      { id: "black", name: "أسود", body: "#1A1A1A", trim: "#7A4B2A", hardware: "#D4AF37" },
      { id: "turtledove", name: "تورتر رمادي", body: "#9B958C", trim: "#6B4226", hardware: "#D4AF37" },
    ],
  },
  {
    id: "furla-ava-l",
    brand: "Furla",
    styleKey: "tote",
    priceUSD: 250,
    originalPriceUSD: 443,
    discountPercent: 40,
    isNewSeason: false,
    silhouette: "structured-shoulder",
    swatches: [
      { id: "pearl-white", name: "أبيض لؤلؤي", body: "#ECEAE4", trim: "#D6D2C9", hardware: "#D4AF37" },
      { id: "sky-blue", name: "أزرق سماوي", body: "#6D8AA6", trim: "#4F6A85", hardware: "#C5A059" },
      { id: "black", name: "أسود", body: "#1C1C1C", trim: "#0F0F0F", hardware: "#D4AF37" },
    ],
  },
  {
    id: "attico-mini-top-handle",
    brand: "The Attico",
    styleKey: "mini",
    priceUSD: 955,
    originalPriceUSD: null,
    discountPercent: 0,
    isNewSeason: true,
    silhouette: "bowling",
    swatches: [
      { id: "gloss-black", name: "أسود لامع", body: "#121212", trim: "#000000", hardware: "#C0C0C0" },
      { id: "metallic-silver", name: "فضي معدني", body: "#C6C8CC", trim: "#9FA3A9", hardware: "#E5E7EB" },
    ],
  },
  {
    id: "dragon-diffusion-rosanna",
    brand: "DRAGON DIFFUSION",
    styleKey: "shoulder",
    priceUSD: 570,
    originalPriceUSD: null,
    discountPercent: 0,
    isNewSeason: true,
    silhouette: "woven",
    swatches: [
      { id: "honey-tan", name: "تان عسلي", body: "#A46438", trim: "#824C27", hardware: "#B89B5E" },
      { id: "espresso", name: "بني إسبريسو", body: "#472D1F", trim: "#2E1B11", hardware: "#B89B5E" },
      { id: "black", name: "أسود", body: "#1B1B1B", trim: "#111111", hardware: "#A0A0A0" },
    ],
  },
  {
    id: "sergio-moretti-twist",
    brand: "SERGIO MORETTI FIRENZE",
    styleKey: "shoulder",
    priceUSD: 237,
    originalPriceUSD: 325,
    discountPercent: 10,
    isNewSeason: false,
    silhouette: "quilted-flap",
    swatches: [
      { id: "soft-black", name: "أسود ناعم", body: "#171717", trim: "#0B0B0B", hardware: "#D4AF37" },
      { id: "stone-gray", name: "رمادي حجري", body: "#8C8881", trim: "#6B6761", hardware: "#D4AF37" },
    ],
  },
  {
    id: "sprayground-world-map",
    brand: "Sprayground",
    styleKey: "backpack",
    priceUSD: 151,
    originalPriceUSD: null,
    discountPercent: 0,
    isNewSeason: true,
    silhouette: "backpack",
    swatches: [
      { id: "brown-check", name: "بني كاروهات", body: "#6B4E37", trim: "#1F1F1F", hardware: "#D4AF37" },
      { id: "charcoal-black", name: "فحمي أسود", body: "#2B2B2B", trim: "#111111", hardware: "#C0C0C0" },
    ],
  },
  {
    id: "coach-plaza-crystal",
    brand: "Coach",
    styleKey: "clutch",
    priceUSD: 320,
    originalPriceUSD: null,
    discountPercent: 0,
    isNewSeason: true,
    silhouette: "clutch-crystal",
    swatches: [
      { id: "crystal-black", name: "أسود كريستال", body: "#1A1A1A", trim: "#090909", hardware: "#E5E7EB" },
      { id: "silver-evening", name: "فضي سهرة", body: "#BDBFC4", trim: "#8F939A", hardware: "#FFFFFF" },
    ],
  },
];

export const FF_UNIQUE_BRANDS: string[] = Array.from(new Set(FF_PRODUCTS.map((p) => p.brand))).sort();

export const FF_SVG_TOKENS = {
  ink: "#111111",
  white: "#FFFFFF",
};

export function ffFormatPrice(priceUSD: number, currency: FfCurrency): string {
  if (currency === "USD") return `$${formatAmount(Number(priceUSD), "en-US")}`;
  return `${formatAmount(Math.round(priceUSD * FF_USD_TO_DZD), "en-US")} د.ج`;
}

export function ffFormatDiscountPct(pct: number): string {
  return `-${pct}%`;
}

export function ffCurrencyToggleLabel(currency: FfCurrency): string {
  return currency === "USD" ? "USD $" : "DZD د.ج";
}

export function ffFeeText(feeAmount: number, currency: FfCurrency, freeLabel: string): string {
  if (feeAmount <= 0) return freeLabel;
  return currency === "USD" ? `$${feeAmount}` : `${formatAmount(feeAmount, "en-US")} د.ج`;
}

export function ffProgressStyle(percent: number): CSSProperties {
  return { width: `${percent}%` };
}

export function ffSwatchStyle(hex: string): CSSProperties {
  return { backgroundColor: hex };
}

export function ffGridClass(filterOpen: boolean): string {
  const base = "grid grid-cols-2 md:grid-cols-3 gap-x-4 sm:gap-x-6 gap-y-10";
  return filterOpen ? `${base} lg:grid-cols-3` : `${base} lg:grid-cols-4`;
}

export function generateFarfetchRef(): string {
  return `FF-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function loadFfWishlist(): string[] {
  if (typeof window === "undefined") return ["jacquemus-valerie-mini"];
  try {
    const raw = window.localStorage.getItem(FF_WISHLIST_KEY);
    if (!raw) return ["jacquemus-valerie-mini"];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : ["jacquemus-valerie-mini"];
  } catch {
    return ["jacquemus-valerie-mini"];
  }
}

export function saveFfWishlist(items: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(FF_WISHLIST_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export function loadFfCart(): FfCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(FF_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FfCartItem[]) : [];
  } catch {
    return [];
  }
}

export function saveFfCart(items: FfCartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(FF_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}
