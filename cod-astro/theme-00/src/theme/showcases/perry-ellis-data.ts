import { formatAmount } from "@/theme/utils/money";
import type { CSSProperties } from "react";

export type PeGarmentType =
  | "blazer"
  | "trench"
  | "shirt"
  | "resort-shirt"
  | "polo"
  | "sweater"
  | "trouser"
  | "short"
  | "derby"
  | "sneaker"
  | "tie-set";

export type PeCurrency = "USD" | "DZD";
export type PeSortKey = "featured" | "newest" | "price-asc" | "price-desc";
export type PePaymentMethod = "card" | "cod";

export interface PeColorOption {
  id: string;
  name: string;
  hex: string;
}

export interface PeProductSpec {
  id: string;
  name: string;
  category: string;
  navGroups: string[];
  collection: string;
  badges: Array<"NEW" | "TOTAL STRETCH" | "SALE">;
  isNew: boolean;
  onSale: boolean;
  priceUsd: number;
  compareUsd: number | null;
  priceDzd: number;
  compareDzd: number | null;
  garmentType: PeGarmentType;
  sizes: string[];
  colors: PeColorOption[];
}

export interface PeStoreLocation {
  id: string;
  name: string;
  address: string;
  hours: string;
  type: string;
}

export interface PeCartItem {
  key: string;
  id: string;
  size: string;
  colorIdx: number;
  colorName: string;
  qty: number;
}

export const PE_FAVS_KEY = "pe_favs";
export const PE_CART_KEY = "pe_cart";
export const PE_PROMO_CODE = "PERRY10";

export const PE_NAV_CATEGORIES = [
  "New Arrivals",
  "Suits",
  "Clothing",
  "Polos",
  "Shoes",
  "Accessories",
  "Sale",
] as const;

export const PE_HERO_PILLS = [
  "All",
  "Suits",
  "Shirts",
  "Polos",
  "Pants",
  "Shoes",
  "Accessories",
] as const;

export const PE_FIT_COLLECTIONS = [
  "All",
  "Total Stretch",
  "Tech Knit",
  "Resort",
  "Slim Fit",
] as const;

export const PE_ALL_SIZES = [
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "30",
  "32",
  "34",
  "36",
  "40",
  "41",
  "42",
  "43",
  "44",
  "OS",
] as const;

export const PE_STORES: PeStoreLocation[] = [
  {
    id: "nyc-soho",
    name: "Perry Ellis SoHo Flagship",
    address: "462 Broadway, New York, NY 10013",
    hours: "Mon–Sat 10am–8pm · Sun 11am–7pm",
    type: "Flagship Store",
  },
  {
    id: "miami-dadeland",
    name: "Perry Ellis Dadeland Mall",
    address: "7535 N Kendall Dr, Miami, FL 33156",
    hours: "Mon–Sat 10am–9pm · Sun 11am–7pm",
    type: "Retail Store",
  },
  {
    id: "chicago-magmile",
    name: "Perry Ellis Michigan Avenue",
    address: "625 N Michigan Ave, Chicago, IL 60611",
    hours: "Mon–Sat 10am–8pm · Sun 11am–6pm",
    type: "Retail Store",
  },
  {
    id: "algiers-garden",
    name: "Perry Ellis Partner Boutique — Alger",
    address: "Garden City, Chéraga, Alger, Algeria",
    hours: "Daily 10am–10pm",
    type: "Authorized Retailer",
  },
];

export const PE_PRODUCTS: PeProductSpec[] = [
  {
    id: "louis-suit-jacket",
    name: "The Louis Slim Fit Suit Jacket",
    category: "Suits",
    navGroups: ["New Arrivals", "Suits", "Clothing"],
    collection: "Total Stretch",
    badges: ["NEW", "TOTAL STRETCH"],
    isNew: true,
    onSale: false,
    priceUsd: 195,
    compareUsd: null,
    priceDzd: 26500,
    compareDzd: null,
    garmentType: "blazer",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { id: "slate-navy", name: "Slate Navy", hex: "#1B2A4A" },
      { id: "charcoal", name: "Charcoal", hex: "#2D3035" },
      { id: "sandstone", name: "Sandstone", hex: "#B8AD9E" },
    ],
  },
  {
    id: "linen-resort-shirt",
    name: "Linen Blend Resort Shirt",
    category: "Shirts",
    navGroups: ["New Arrivals", "Clothing"],
    collection: "Resort",
    badges: ["NEW"],
    isNew: true,
    onSale: false,
    priceUsd: 79,
    compareUsd: null,
    priceDzd: 10800,
    compareDzd: null,
    garmentType: "resort-shirt",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { id: "ivory-white", name: "Ivory White", hex: "#EAE7E1" },
      { id: "coastal-sage", name: "Coastal Sage", hex: "#8A9A86" },
      { id: "navy", name: "Navy", hex: "#1B2A4A" },
    ],
  },
  {
    id: "tech-knit-polo",
    name: "Tech Knit Performance Polo",
    category: "Polos",
    navGroups: ["New Arrivals", "Polos", "Clothing", "Sale"],
    collection: "Tech Knit",
    badges: ["SALE"],
    isNew: true,
    onSale: true,
    priceUsd: 69,
    compareUsd: 95,
    priceDzd: 9400,
    compareDzd: 12900,
    garmentType: "polo",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { id: "jet-black", name: "Jet Black", hex: "#1A1A1A" },
      { id: "steel-blue", name: "Steel Blue", hex: "#4A647F" },
      { id: "heather-gray", name: "Heather Gray", hex: "#9A9EA3" },
      { id: "burgundy", name: "Burgundy", hex: "#5D232A" },
    ],
  },
  {
    id: "total-stretch-pant",
    name: "Total Stretch Slim Dress Pant",
    category: "Pants",
    navGroups: ["New Arrivals", "Clothing", "Suits"],
    collection: "Total Stretch",
    badges: ["TOTAL STRETCH"],
    isNew: false,
    onSale: false,
    priceUsd: 89,
    compareUsd: null,
    priceDzd: 12100,
    compareDzd: null,
    garmentType: "trouser",
    sizes: ["30", "32", "34", "36"],
    colors: [
      { id: "graphite", name: "Graphite", hex: "#3D4045" },
      { id: "midnight-navy", name: "Midnight Navy", hex: "#1B2A4A" },
      { id: "stone-khaki", name: "Stone Khaki", hex: "#B5A895" },
    ],
  },
  {
    id: "oxford-button-down",
    name: "Oxford Tailored Button-Down",
    category: "Shirts",
    navGroups: ["New Arrivals", "Clothing"],
    collection: "Slim Fit",
    badges: ["NEW"],
    isNew: true,
    onSale: false,
    priceUsd: 85,
    compareUsd: null,
    priceDzd: 11500,
    compareDzd: null,
    garmentType: "shirt",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { id: "sky-blue", name: "Sky Blue", hex: "#88A7C7" },
      { id: "crisp-white", name: "Crisp White", hex: "#F0F0EE" },
      { id: "slate-gray", name: "Slate Gray", hex: "#636870" },
    ],
  },
  {
    id: "modern-leather-derby",
    name: "Modern Leather Derby Shoe",
    category: "Shoes",
    navGroups: ["New Arrivals", "Shoes"],
    collection: "Slim Fit",
    badges: ["NEW"],
    isNew: true,
    onSale: false,
    priceUsd: 129,
    compareUsd: null,
    priceDzd: 17500,
    compareDzd: null,
    garmentType: "derby",
    sizes: ["40", "41", "42", "43", "44"],
    colors: [
      { id: "cognac", name: "Cognac", hex: "#7D4827" },
      { id: "obsidian", name: "Obsidian", hex: "#191919" },
    ],
  },
  {
    id: "classic-trench-jacket",
    name: "Refined Classic Trench Jacket",
    category: "Outerwear",
    navGroups: ["New Arrivals", "Clothing", "Sale"],
    collection: "Resort",
    badges: ["SALE"],
    isNew: false,
    onSale: true,
    priceUsd: 165,
    compareUsd: 240,
    priceDzd: 22400,
    compareDzd: 32600,
    garmentType: "trench",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { id: "camel", name: "Camel", hex: "#A58C6F" },
      { id: "navy", name: "Navy", hex: "#1B2A4A" },
      { id: "black", name: "Black", hex: "#1E1E1E" },
    ],
  },
  {
    id: "merino-crewneck-sweater",
    name: "Lightweight Merino Crewneck Sweater",
    category: "Clothing",
    navGroups: ["New Arrivals", "Clothing"],
    collection: "Tech Knit",
    badges: ["NEW"],
    isNew: true,
    onSale: false,
    priceUsd: 95,
    compareUsd: null,
    priceDzd: 12900,
    compareDzd: null,
    garmentType: "sweater",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { id: "charcoal-marl", name: "Charcoal Marl", hex: "#4A4D52" },
      { id: "navy", name: "Navy", hex: "#1B2A4A" },
      { id: "oatmeal", name: "Oatmeal", hex: "#CFC5B4" },
    ],
  },
  {
    id: "stretch-chino-short",
    name: "Stretch Chino Short",
    category: "Pants",
    navGroups: ["New Arrivals", "Clothing", "Sale"],
    collection: "Resort",
    badges: ["SALE"],
    isNew: false,
    onSale: true,
    priceUsd: 59,
    compareUsd: 78,
    priceDzd: 8000,
    compareDzd: 10600,
    garmentType: "short",
    sizes: ["30", "32", "34", "36"],
    colors: [
      { id: "khaki", name: "Khaki", hex: "#B4A28A" },
      { id: "olive", name: "Olive", hex: "#555E4B" },
      { id: "slate-navy", name: "Slate Navy", hex: "#1B2A4A" },
    ],
  },
  {
    id: "silk-tie-set",
    name: "Woven Silk Tie & Pocket Square Set",
    category: "Accessories",
    navGroups: ["New Arrivals", "Accessories"],
    collection: "Slim Fit",
    badges: ["NEW"],
    isNew: true,
    onSale: false,
    priceUsd: 49,
    compareUsd: null,
    priceDzd: 6600,
    compareDzd: null,
    garmentType: "tie-set",
    sizes: ["OS"],
    colors: [
      { id: "slate-navy", name: "Slate Navy", hex: "#1B2A4A" },
      { id: "crimson", name: "Crimson", hex: "#8A2226" },
      { id: "silver-gray", name: "Silver Gray", hex: "#8E9299" },
    ],
  },
  {
    id: "court-dress-sneaker",
    name: "Court Leather Dress Sneaker",
    category: "Shoes",
    navGroups: ["New Arrivals", "Shoes", "Sale"],
    collection: "Total Stretch",
    badges: ["TOTAL STRETCH", "SALE"],
    isNew: false,
    onSale: true,
    priceUsd: 110,
    compareUsd: 145,
    priceDzd: 14900,
    compareDzd: 19700,
    garmentType: "sneaker",
    sizes: ["40", "41", "42", "43", "44"],
    colors: [
      { id: "triple-white", name: "Triple White", hex: "#EDEDEB" },
      { id: "navy-suede", name: "Navy Suede", hex: "#1B2A4A" },
      { id: "black-leather", name: "Black Leather", hex: "#1C1C1C" },
    ],
  },
  {
    id: "louis-suit-trouser",
    name: "The Louis Suit Trouser",
    category: "Suits",
    navGroups: ["New Arrivals", "Suits", "Clothing"],
    collection: "Total Stretch",
    badges: ["NEW", "TOTAL STRETCH"],
    isNew: true,
    onSale: false,
    priceUsd: 98,
    compareUsd: null,
    priceDzd: 13300,
    compareDzd: null,
    garmentType: "trouser",
    sizes: ["30", "32", "34", "36"],
    colors: [
      { id: "slate-navy", name: "Slate Navy", hex: "#1B2A4A" },
      { id: "charcoal", name: "Charcoal", hex: "#2D3035" },
      { id: "sandstone", name: "Sandstone", hex: "#B8AD9E" },
    ],
  },
];

export const PE_HERO_VISUAL = {
  blazerHex: "#1B2A4A",
  shirtHex: "#EAE7E1",
};

export const PE_LIGHT_HEXES = new Set(["#EAE7E1", "#F0F0EE", "#EDEDEB", "#CFC5B4"]);

export const PE_SVG_TOKENS = {
  shadowInk: "#111111",
  white: "#FFFFFF",
  shirtStroke: "#E0E0E0",
  lightStroke: "#C9C6BE",
  darkStroke: "rgba(0,0,0,0.22)",
  lightDetail: "#B5B1A8",
  darkDetail: "rgba(255,255,255,0.22)",
  lightBtn: "#9E9A92",
  poloBtn: "#888888",
  sneakerSole: "#F7F7F5",
  derbySole: "#26201C",
  soleStroke: "#CCCCCC",
  shirtButtonYs: [108, 134, 160, 186] as const,
};

export function peGarmentPalette(hex: string) {
  const isLight = PE_LIGHT_HEXES.has(hex.toUpperCase());
  return {
    isLight,
    stroke: isLight ? PE_SVG_TOKENS.lightStroke : PE_SVG_TOKENS.darkStroke,
    detailStroke: isLight ? PE_SVG_TOKENS.lightDetail : PE_SVG_TOKENS.darkDetail,
    buttonFill: isLight ? PE_SVG_TOKENS.lightBtn : PE_SVG_TOKENS.white,
    poloBtnFill: isLight ? PE_SVG_TOKENS.poloBtn : PE_SVG_TOKENS.white,
  };
}

export function peSwatchStyle(hex: string): CSSProperties {
  return { backgroundColor: hex };
}

export function peProgressStyle(percent: number): CSSProperties {
  return { width: `${percent}%` };
}

export function formatPeMoney(usdVal: number, dzdVal: number, currency: PeCurrency): string {
  if (currency === "USD") return `$${formatAmount(Math.round(usdVal), "en-US")}`;
  return `${formatAmount(Math.round(dzdVal), "en-US")} DZD`;
}

export function formatPeSingle(val: number, currency: PeCurrency): string {
  if (currency === "USD") return `$${formatAmount(Math.round(val), "en-US")}`;
  return `${formatAmount(Math.round(val), "en-US")} DZD`;
}

export function formatPeDiscount(val: number, currency: PeCurrency): string {
  return `-${formatPeSingle(val, currency)}`;
}

export function loadPeFavs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PE_FAVS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export function savePeFavs(items: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PE_FAVS_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export function loadPeCart(): PeCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PE_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PeCartItem[]) : [];
  } catch {
    return [];
  }
}

export function savePeCart(items: PeCartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PE_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}
