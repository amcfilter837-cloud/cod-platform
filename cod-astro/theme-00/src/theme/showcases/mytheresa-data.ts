import { formatAmount } from "@/theme/utils/money";
import type { CSSProperties } from "react";

export type MtDepartment = "Women" | "Men" | "Kids" | "Life";
export type MtCurrencyCode = "GBP" | "USD" | "DZD";
export type MtArtType = "dress" | "bag" | "pump" | "jacket" | "loafer" | "object";
export type MtSortKey = "curated" | "price-asc" | "price-desc";
export type MtDeliveryMode = "Domicile" | "Stop-Desk";

export interface MtCurrencyConfig {
  symbol: string;
  rate: number;
  label: string;
  freeThreshold: number;
  shippingFee: number;
}

export interface MtProductSpec {
  id: string;
  department: MtDepartment;
  category: string;
  badgeKey: "newSeason" | "new";
  designer: string;
  title: string;
  baseGbp: number;
  compareGbp?: number;
  isNew: boolean;
  onSale: boolean;
  artType: MtArtType;
  primaryHex: string;
  secondaryHex: string;
  sizes: string[];
}

export interface MtBagItem {
  key: string;
  id: string;
  designer: string;
  title: string;
  baseGbp: number;
  artType: MtArtType;
  primaryHex: string;
  secondaryHex: string;
  size: string;
  qty: number;
}

export const MT_WISHLIST_KEY = "mytheresa_wishlist_v1";
export const MT_BAG_KEY = "mytheresa_bag_v1";

export const MT_DEPARTMENTS: MtDepartment[] = ["Women", "Men", "Kids", "Life"];

export const MT_SECONDARY_LINKS = [
  "New Arrivals",
  "Designers",
  "Clothing",
  "Shoes",
  "Bags",
  "Accessories",
  "Jewelry",
  "Sale",
] as const;

export const MT_CURRENCIES: Record<MtCurrencyCode, MtCurrencyConfig> = {
  GBP: { symbol: "£", rate: 1, label: "UK / GBP (£)", freeThreshold: 300, shippingFee: 18 },
  USD: { symbol: "$", rate: 1.27, label: "Global / USD ($)", freeThreshold: 380, shippingFee: 24 },
  DZD: { symbol: "DZD", rate: 172, label: "Algérie / DZD", freeThreshold: 55000, shippingFee: 850 },
};

export const MT_ALGERIA_WILAYAS = [
  "16 - Alger",
  "25 - Constantine",
  "31 - Oran",
  "19 - Sétif",
  "09 - Blida",
  "23 - Annaba",
  "06 - Béjaïa",
  "15 - Tizi Ouzou",
] as const;

export const MT_HERO_PALETTES: Record<MtDepartment, [string, string, string]> = {
  Women: ["#111111", "#8A6D3B", "#EFECE6"],
  Men: ["#1A1C20", "#5A626A", "#E6E7E5"],
  Kids: ["#2C363F", "#8A6D3B", "#F3F0EA"],
  Life: ["#1C1B19", "#8A6D3B", "#EAE6DF"],
};

export const MT_EDITORIAL_EDITS: Array<{
  id: string;
  department: MtDepartment;
}> = [
  { id: "edit-evening", department: "Women" },
  { id: "edit-bags", department: "Women" },
  { id: "edit-mens-tailoring", department: "Men" },
  { id: "edit-life-table", department: "Life" },
];

export const MT_PRODUCTS: MtProductSpec[] = [
  {
    id: "w-dress-01",
    department: "Women",
    category: "Clothing",
    badgeKey: "newSeason",
    designer: "SAINT LAURENT",
    title: "Draped Silk-Blend Midi Dress",
    baseGbp: 1890,
    isNew: true,
    onSale: false,
    artType: "dress",
    primaryHex: "#171717",
    secondaryHex: "#8A6D3B",
    sizes: ["FR 34", "FR 36", "FR 38", "FR 40", "FR 42", "FR 44"],
  },
  {
    id: "w-bag-01",
    department: "Women",
    category: "Bags",
    badgeKey: "new",
    designer: "BOTTEGA VENETA",
    title: "Andiamo Small Intrecciato Bag",
    baseGbp: 3150,
    isNew: true,
    onSale: false,
    artType: "bag",
    primaryHex: "#5C3A28",
    secondaryHex: "#C5A059",
    sizes: ["One Size"],
  },
  {
    id: "w-shoe-01",
    department: "Women",
    category: "Shoes",
    badgeKey: "newSeason",
    designer: "AQUAZZURA",
    title: "Bow Tie 85 Satin Slingback Pumps",
    baseGbp: 695,
    isNew: true,
    onSale: false,
    artType: "pump",
    primaryHex: "#8A6D3B",
    secondaryHex: "#1E1E1E",
    sizes: ["IT 36", "IT 37", "IT 38", "IT 39", "IT 40", "IT 41"],
  },
  {
    id: "w-acc-01",
    department: "Women",
    category: "Jewelry",
    badgeKey: "new",
    designer: "JACQUEMUS",
    title: "Les Créoles Sculptural Hoops",
    baseGbp: 260,
    isNew: true,
    onSale: true,
    compareGbp: 320,
    artType: "object",
    primaryHex: "#B89446",
    secondaryHex: "#E7DEC8",
    sizes: ["One Size"],
  },
  {
    id: "m-coat-01",
    department: "Men",
    category: "Clothing",
    badgeKey: "newSeason",
    designer: "LORO PIANA",
    title: "Storm System Cashmere Field Jacket",
    baseGbp: 2450,
    isNew: true,
    onSale: false,
    artType: "jacket",
    primaryHex: "#2A333C",
    secondaryHex: "#8A6D3B",
    sizes: ["IT 46", "IT 48", "IT 50", "IT 52", "IT 54"],
  },
  {
    id: "m-shoe-01",
    department: "Men",
    category: "Shoes",
    badgeKey: "new",
    designer: "TOM FORD",
    title: "Buckingham Suede Penny Loafers",
    baseGbp: 840,
    isNew: true,
    onSale: false,
    artType: "loafer",
    primaryHex: "#4B3629",
    secondaryHex: "#191919",
    sizes: ["EU 40", "EU 41", "EU 42", "EU 43", "EU 44", "EU 45"],
  },
  {
    id: "m-bag-01",
    department: "Men",
    category: "Bags",
    badgeKey: "newSeason",
    designer: "ZEGNA",
    title: "Triple Stitch Pelle Tessuta Tote",
    baseGbp: 1980,
    isNew: true,
    onSale: true,
    compareGbp: 2350,
    artType: "bag",
    primaryHex: "#1E2226",
    secondaryHex: "#6E6E6E",
    sizes: ["One Size"],
  },
  {
    id: "m-acc-01",
    department: "Men",
    category: "Accessories",
    badgeKey: "new",
    designer: "BRUNELLO CUCINELLI",
    title: "Monili-Trimmed Ribbed Beanie",
    baseGbp: 390,
    isNew: true,
    onSale: false,
    artType: "jacket",
    primaryHex: "#6C6862",
    secondaryHex: "#B89446",
    sizes: ["One Size"],
  },
  {
    id: "k-knit-01",
    department: "Kids",
    category: "Clothing",
    badgeKey: "newSeason",
    designer: "MONCLER ENFANT",
    title: "Hooded Merino Cardigan",
    baseGbp: 340,
    isNew: true,
    onSale: false,
    artType: "jacket",
    primaryHex: "#2B3A4A",
    secondaryHex: "#D6C7A9",
    sizes: ["4Y", "6Y", "8Y", "10Y", "12Y"],
  },
  {
    id: "k-shoe-01",
    department: "Kids",
    category: "Shoes",
    badgeKey: "new",
    designer: "GOLDEN GOOSE KIDS",
    title: "Super-Star Leather Sneakers",
    baseGbp: 235,
    isNew: true,
    onSale: true,
    compareGbp: 280,
    artType: "loafer",
    primaryHex: "#E8E6E1",
    secondaryHex: "#8A6D3B",
    sizes: ["EU 28", "EU 30", "EU 32", "EU 34", "EU 36"],
  },
  {
    id: "l-obj-01",
    department: "Life",
    category: "Accessories",
    badgeKey: "newSeason",
    designer: "GINORI 1735",
    title: "Oriente Italiano Centerpiece Bowl",
    baseGbp: 520,
    isNew: true,
    onSale: false,
    artType: "object",
    primaryHex: "#F5F3EE",
    secondaryHex: "#8A6D3B",
    sizes: ["One Size"],
  },
  {
    id: "l-obj-02",
    department: "Life",
    category: "Jewelry",
    badgeKey: "new",
    designer: "TOM DIXON",
    title: "Tank Highball Glasses (Set of 4)",
    baseGbp: 165,
    isNew: true,
    onSale: false,
    artType: "object",
    primaryHex: "#8FA3AD",
    secondaryHex: "#8A6D3B",
    sizes: ["One Size"],
  },
];

export const MT_SVG_TOKENS = {
  ink: "#111111",
  white: "#FFFFFF",
};

export function mtConvertPrice(gbpAmount: number, currencyCode: MtCurrencyCode): number {
  const cfg = MT_CURRENCIES[currencyCode] ?? MT_CURRENCIES.GBP;
  const raw = gbpAmount * cfg.rate;
  return currencyCode === "DZD" ? Math.round(raw / 100) * 100 : Math.round(raw);
}

export function mtFormatMoney(gbpAmount: number, currencyCode: MtCurrencyCode): string {
  const cfg = MT_CURRENCIES[currencyCode] ?? MT_CURRENCIES.GBP;
  const val = mtConvertPrice(gbpAmount, currencyCode);
  return currencyCode === "DZD"
    ? `${formatAmount(val, "en-US")} DZD`
    : `${cfg.symbol}${formatAmount(val, "en-US")}`;
}

export function mtFormatRaw(amount: number, currencyCode: MtCurrencyCode): string {
  const cfg = MT_CURRENCIES[currencyCode] ?? MT_CURRENCIES.GBP;
  const val = Math.round(amount);
  return currencyCode === "DZD"
    ? `${formatAmount(val, "en-US")} DZD`
    : `${cfg.symbol}${formatAmount(val, "en-US")}`;
}

export function mtProgressStyle(percent: number): CSSProperties {
  return { width: `${percent}%` };
}

export function loadMtWishlist(): string[] {
  if (typeof window === "undefined") return ["w-bag-01"];
  try {
    const raw = window.localStorage.getItem(MT_WISHLIST_KEY);
    if (!raw) return ["w-bag-01"];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : ["w-bag-01"];
  } catch {
    return ["w-bag-01"];
  }
}

export function saveMtWishlist(items: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MT_WISHLIST_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export function loadMtBag(): MtBagItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(MT_BAG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MtBagItem[]) : [];
  } catch {
    return [];
  }
}

export function saveMtBag(items: MtBagItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MT_BAG_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}
