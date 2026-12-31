import { formatAmount } from "@/theme/utils/money";
import type { CSSProperties } from "react";

export type CpCurrency = "DZD" | "USD";
export type CpDeliveryMethod = "domicile" | "stopdesk";
export type CpPaymentMethod = "cod" | "card";
export type CpLocale = "ar" | "en" | "fr";

export type CpDeptKey =
  | "all"
  | "new"
  | "boys"
  | "girls"
  | "baby"
  | "shoes"
  | "occasions"
  | "gifts";

export type CpAgeKey =
  | "all"
  | "0-18m"
  | "2-4y"
  | "4-6y"
  | "6-8y"
  | "8-12y"
  | "12-16y";

export type CpSilhouette =
  | "puffer"
  | "dress-plaid"
  | "dress-floral"
  | "tulle-dress"
  | "romper"
  | "tracksuit"
  | "sneaker"
  | "coat"
  | "polo"
  | "hoodie"
  | "boot"
  | "backpack";

export interface CpSwatch {
  id: string;
  label: Record<CpLocale, string>;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
}

export interface CpProduct {
  id: string;
  brand: string;
  dept: CpDeptKey;
  ages: Exclude<CpAgeKey, "all">[];
  priceUSD: number;
  originalPriceUSD: number | null;
  discountPercent: number;
  isNew: boolean;
  silhouette: CpSilhouette;
  swatches: CpSwatch[];
}

export interface CpCartItem {
  cartKey: string;
  id: string;
  brand: string;
  title: string;
  priceUSD: number;
  isFullPrice: boolean;
  silhouette: CpSilhouette;
  swatch: CpSwatch;
  sizeKey: Exclude<CpAgeKey, "all">;
  qty: number;
}

export interface CpOrderConfirmation {
  ref: string;
  customer: string;
  wilaya: string;
  deliveryMethod: CpDeliveryMethod;
  paymentMethod: CpPaymentMethod;
  totalText: string;
}

export const CP_USD_TO_DZD = 240;
export const CP_FREE_SHIPPING_USD = 250;
export const CP_DOMICILE_FEE_DZD = 600;
export const CP_STOPDESK_FEE_DZD = 400;
export const CP_DOMICILE_FEE_USD = 18;
export const CP_STOPDESK_FEE_USD = 12;
export const CP_PROMO_CODE = "EXTRA20";
export const CP_WISHLIST_KEY = "childsplay_ar_wishlist_v1";
export const CP_CART_KEY = "childsplay_ar_cart_v1";

export const CP_DEPT_KEYS: CpDeptKey[] = [
  "all",
  "new",
  "boys",
  "girls",
  "baby",
  "shoes",
  "occasions",
  "gifts",
];

export const CP_DESIGNER_BRANDS: string[] = [
  "Burberry Kids",
  "Moncler Enfant",
  "Gucci Kids",
  "Boss Kids",
  "Dolce & Gabbana",
  "Fendi Kids",
  "New Balance Kids",
  "Ralph Lauren",
];

export const CP_AGE_KEYS: CpAgeKey[] = [
  "all",
  "0-18m",
  "2-4y",
  "4-6y",
  "6-8y",
  "8-12y",
  "12-16y",
];

export const CP_ALGERIA_WILAYAS: string[] = [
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
];

export const CP_HERO_TILES: Array<{
  id: string;
  silhouette: CpSilhouette;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
}> = [
  { id: "hero-puffer", silhouette: "puffer", primaryHex: "#1E2D45", secondaryHex: "#111B2B", accentHex: "#B91C1C" },
  { id: "hero-dress", silhouette: "dress-plaid", primaryHex: "#C8B08F", secondaryHex: "#111111", accentHex: "#B91C1C" },
  { id: "hero-romper", silhouette: "romper", primaryHex: "#F3EFE6", secondaryHex: "#1E4D3B", accentHex: "#B91C1C" },
  { id: "hero-sneaker", silhouette: "sneaker", primaryHex: "#9E9E9E", secondaryHex: "#D1D5DB", accentHex: "#111111" },
];

export const CP_SVG_SHADOW_HEX = "#111111";
export const CP_SVG_WHITE_HEX = "#FFFFFF";
export const CP_SVG_SOLE_BORDER_HEX = "#D1D5DB";
export const CP_SVG_SOLE_BOTTOM_HEX = "#222222";

export const CP_PRODUCTS: CpProduct[] = [
  {
    id: "moncler-puffer-boys",
    brand: "Moncler Enfant",
    dept: "boys",
    ages: ["4-6y", "6-8y", "8-12y", "12-16y"],
    priceUSD: 620,
    originalPriceUSD: null,
    discountPercent: 0,
    isNew: true,
    silhouette: "puffer",
    swatches: [
      { id: "night-navy", label: { ar: "كحلي ليلي", en: "Night Navy", fr: "Bleu Nuit" }, primaryHex: "#1E2D45", secondaryHex: "#111B2B", accentHex: "#B91C1C" },
      { id: "gloss-black", label: { ar: "أسود لامع", en: "Gloss Black", fr: "Noir Brillant" }, primaryHex: "#181818", secondaryHex: "#0A0A0A", accentHex: "#B89B6A" },
      { id: "sand-beige", label: { ar: "بيج رملي", en: "Sand Beige", fr: "Beige Sable" }, primaryHex: "#C8B9A6", secondaryHex: "#A89782", accentHex: "#1E2D45" },
    ],
  },
  {
    id: "burberry-plaid-dress",
    brand: "Burberry Kids",
    dept: "girls",
    ages: ["2-4y", "4-6y", "6-8y", "8-12y"],
    priceUSD: 440,
    originalPriceUSD: 550,
    discountPercent: 20,
    isNew: false,
    silhouette: "dress-plaid",
    swatches: [
      { id: "archive-beige", label: { ar: "بيج أرشيف", en: "Archive Beige", fr: "Beige Archive" }, primaryHex: "#C8B08F", secondaryHex: "#111111", accentHex: "#B91C1C" },
      { id: "classic-burgundy", label: { ar: "عنابي كلاسيكي", en: "Classic Burgundy", fr: "Bordeaux Classique" }, primaryHex: "#6E2630", secondaryHex: "#1C1415", accentHex: "#E6DEC8" },
    ],
  },
  {
    id: "gucci-baby-romper",
    brand: "Gucci Kids",
    dept: "baby",
    ages: ["0-18m"],
    priceUSD: 365,
    originalPriceUSD: null,
    discountPercent: 0,
    isNew: true,
    silhouette: "romper",
    swatches: [
      { id: "ivory-emb", label: { ar: "عاجي مطرز", en: "Embroidered Ivory", fr: "Ivoire Brodé" }, primaryHex: "#F3EFE6", secondaryHex: "#1E4D3B", accentHex: "#B91C1C" },
      { id: "pastel-pink", label: { ar: "وردي باستيل", en: "Pastel Pink", fr: "Rose Pastel" }, primaryHex: "#F0D9DC", secondaryHex: "#B89B6A", accentHex: "#FFFFFF" },
      { id: "sky-blue", label: { ar: "أزرق سماوي", en: "Sky Blue", fr: "Bleu Ciel" }, primaryHex: "#DCE7F0", secondaryHex: "#1E2D45", accentHex: "#B91C1C" },
    ],
  },
  {
    id: "boss-tracksuit-boys",
    brand: "Boss Kids",
    dept: "boys",
    ages: ["4-6y", "6-8y", "8-12y", "12-16y"],
    priceUSD: 195,
    originalPriceUSD: 260,
    discountPercent: 25,
    isNew: false,
    silhouette: "tracksuit",
    swatches: [
      { id: "black-gold", label: { ar: "أسود ذهبي", en: "Black Gold", fr: "Noir Or" }, primaryHex: "#1A1A1A", secondaryHex: "#B89B6A", accentHex: "#FFFFFF" },
      { id: "heather-grey", label: { ar: "رمادي هيذر", en: "Heather Grey", fr: "Gris Chiné" }, primaryHex: "#9EA1A6", secondaryHex: "#111111", accentHex: "#FFFFFF" },
      { id: "sport-navy", label: { ar: "كحلي رياضي", en: "Sport Navy", fr: "Marine Sport" }, primaryHex: "#1F2C40", secondaryHex: "#E5E7EB", accentHex: "#B89B6A" },
    ],
  },
  {
    id: "dg-floral-dress",
    brand: "Dolce & Gabbana",
    dept: "girls",
    ages: ["4-6y", "6-8y", "8-12y"],
    priceUSD: 580,
    originalPriceUSD: null,
    discountPercent: 0,
    isNew: true,
    silhouette: "dress-floral",
    swatches: [
      { id: "floral-white", label: { ar: "أبيض مزهر", en: "Floral White", fr: "Blanc Fleuri" }, primaryHex: "#FBF9F4", secondaryHex: "#B91C1C", accentHex: "#3F6B48" },
      { id: "spring-pink", label: { ar: "وردي ربيعي", en: "Spring Pink", fr: "Rose Printemps" }, primaryHex: "#F5DCE0", secondaryHex: "#9E2A47", accentHex: "#3F6B48" },
    ],
  },
  {
    id: "nb-990v6-sneaker",
    brand: "New Balance Kids",
    dept: "shoes",
    ages: ["4-6y", "6-8y", "8-12y", "12-16y"],
    priceUSD: 145,
    originalPriceUSD: null,
    discountPercent: 0,
    isNew: true,
    silhouette: "sneaker",
    swatches: [
      { id: "core-grey", label: { ar: "رمادي أصلي", en: "Core Grey", fr: "Gris Original" }, primaryHex: "#9E9E9E", secondaryHex: "#D1D5DB", accentHex: "#111111" },
      { id: "obsidian-black", label: { ar: "أسود أوبسيديان", en: "Obsidian Black", fr: "Noir Obsidienne" }, primaryHex: "#222222", secondaryHex: "#525252", accentHex: "#FFFFFF" },
      { id: "navy-night", label: { ar: "كحلي ليلي", en: "Night Navy", fr: "Bleu Nuit" }, primaryHex: "#1E2D45", secondaryHex: "#94A3B8", accentHex: "#FFFFFF" },
    ],
  },
  {
    id: "fendi-wool-coat",
    brand: "Fendi Kids",
    dept: "girls",
    ages: ["4-6y", "6-8y", "8-12y"],
    priceUSD: 710,
    originalPriceUSD: 890,
    discountPercent: 20,
    isNew: false,
    silhouette: "coat",
    swatches: [
      { id: "warm-camel", label: { ar: "كاميل دافئ", en: "Warm Camel", fr: "Camel Chaud" }, primaryHex: "#B38E68", secondaryHex: "#5C4028", accentHex: "#B89B6A" },
      { id: "classic-black", label: { ar: "أسود كلاسيكي", en: "Classic Black", fr: "Noir Classique" }, primaryHex: "#181818", secondaryHex: "#090909", accentHex: "#B89B6A" },
    ],
  },
  {
    id: "ralph-knit-polo",
    brand: "Ralph Lauren",
    dept: "boys",
    ages: ["2-4y", "4-6y", "6-8y", "8-12y", "12-16y"],
    priceUSD: 118,
    originalPriceUSD: null,
    discountPercent: 0,
    isNew: true,
    silhouette: "polo",
    swatches: [
      { id: "classic-navy", label: { ar: "كحلي كلاسيكي", en: "Classic Navy", fr: "Marine Classique" }, primaryHex: "#1D2B44", secondaryHex: "#FFFFFF", accentHex: "#B91C1C" },
      { id: "forest-green", label: { ar: "أخضر غابات", en: "Forest Green", fr: "Vert Forêt" }, primaryHex: "#1F3F32", secondaryHex: "#B89B6A", accentHex: "#FFFFFF" },
      { id: "cream", label: { ar: "كريمي", en: "Cream", fr: "Crème" }, primaryHex: "#EFECE3", secondaryHex: "#1D2B44", accentHex: "#B91C1C" },
    ],
  },
  {
    id: "stone-island-hoodie",
    brand: "Stone Island Junior",
    dept: "boys",
    ages: ["6-8y", "8-12y", "12-16y"],
    priceUSD: 255,
    originalPriceUSD: null,
    discountPercent: 0,
    isNew: true,
    silhouette: "hoodie",
    swatches: [
      { id: "matte-olive", label: { ar: "زيتوني مطفي", en: "Matte Olive", fr: "Olive Mat" }, primaryHex: "#4B5343", secondaryHex: "#111111", accentHex: "#EAB308" },
      { id: "charcoal-black", label: { ar: "أسود فحمي", en: "Charcoal Black", fr: "Noir Charbon" }, primaryHex: "#1C1C1C", secondaryHex: "#090909", accentHex: "#EAB308" },
      { id: "stone-grey", label: { ar: "رمادي حجري", en: "Stone Grey", fr: "Gris Pierre" }, primaryHex: "#8C8984", secondaryHex: "#111111", accentHex: "#EAB308" },
    ],
  },
  {
    id: "ugg-shearling-boot",
    brand: "UGG Kids",
    dept: "shoes",
    ages: ["2-4y", "4-6y", "6-8y", "8-12y"],
    priceUSD: 135,
    originalPriceUSD: 170,
    discountPercent: 20,
    isNew: false,
    silhouette: "boot",
    swatches: [
      { id: "warm-chestnut", label: { ar: "كستنائي دافئ", en: "Warm Chestnut", fr: "Châtaigne Chaud" }, primaryHex: "#9B6B43", secondaryHex: "#E8DEC8", accentHex: "#5A3A20" },
      { id: "sand-grey", label: { ar: "رمادي رملي", en: "Sand Grey", fr: "Gris Sable" }, primaryHex: "#B8B0A6", secondaryHex: "#F2EFEA", accentHex: "#6B6660" },
      { id: "black", label: { ar: "أسود", en: "Black", fr: "Noir" }, primaryHex: "#1E1E1E", secondaryHex: "#404040", accentHex: "#111111" },
    ],
  },
  {
    id: "monnalisa-tulle-dress",
    brand: "Monnalisa",
    dept: "occasions",
    ages: ["2-4y", "4-6y", "6-8y", "8-12y"],
    priceUSD: 390,
    originalPriceUSD: null,
    discountPercent: 0,
    isNew: true,
    silhouette: "tulle-dress",
    swatches: [
      { id: "festive-ivory", label: { ar: "عاجي احتفالي", en: "Festive Ivory", fr: "Ivoire Festif" }, primaryHex: "#F7F3EA", secondaryHex: "#B89B6A", accentHex: "#E5DCC5" },
      { id: "soft-pink", label: { ar: "وردي ناعم", en: "Soft Pink", fr: "Rose Doux" }, primaryHex: "#F2D7DC", secondaryHex: "#D4A5B0", accentHex: "#FFFFFF" },
    ],
  },
  {
    id: "sprayground-backpack",
    brand: "Sprayground",
    dept: "gifts",
    ages: ["6-8y", "8-12y", "12-16y"],
    priceUSD: 110,
    originalPriceUSD: null,
    discountPercent: 0,
    isNew: true,
    silhouette: "backpack",
    swatches: [
      { id: "brown-check", label: { ar: "بني كاروهات", en: "Brown Check", fr: "Carreaux Marron" }, primaryHex: "#6E4E37", secondaryHex: "#111111", accentHex: "#B89B6A" },
      { id: "charcoal-check", label: { ar: "فحمي أسود", en: "Charcoal Black", fr: "Noir Anthracite" }, primaryHex: "#262626", secondaryHex: "#111111", accentHex: "#B91C1C" },
    ],
  },
];

export function cpFormatPrice(priceUSD: number, currency: CpCurrency): string {
  if (currency === "USD") {
    return `$${formatAmount(Number(priceUSD), "en-US")}`;
  }
  return `${formatAmount(Math.round(priceUSD * CP_USD_TO_DZD), "en-US")} د.ج`;
}

export function cpFormatNegPrice(priceUSD: number, currency: CpCurrency): string {
  return `-${cpFormatPrice(priceUSD, currency)}`;
}

export function cpFormatDiscountPct(percent: number): string {
  return `-${percent}%`;
}

export function cpCurrencyToggleLabel(currency: CpCurrency): string {
  return currency === "DZD" ? "DZD د.ج" : "USD $";
}

export function cpFeeText(
  method: CpDeliveryMethod,
  currency: CpCurrency,
  freeLabel: string,
  isFree: boolean,
): string {
  if (isFree) return freeLabel;
  if (currency === "USD") {
    return `$${method === "domicile" ? CP_DOMICILE_FEE_USD : CP_STOPDESK_FEE_USD}`;
  }
  const dzd = method === "domicile" ? CP_DOMICILE_FEE_DZD : CP_STOPDESK_FEE_DZD;
  return `${formatAmount(dzd, "en-US")} د.ج`;
}

export function cpSwatchStyle(hex: string): CSSProperties {
  return { backgroundColor: hex };
}

export function cpProgressStyle(percent: number): CSSProperties {
  return { width: `${Math.max(0, Math.min(100, percent))}%` };
}

export function cpDeptBtnClass(active: boolean): string {
  return active ? "cp-dept-active" : "cp-dept-idle";
}

export function cpBrandBtnClass(active: boolean): string {
  return active ? "cp-brand-active" : "cp-brand-idle";
}

export function cpAgeBtnClass(active: boolean): string {
  return active ? "cp-age-active" : "cp-age-idle";
}

export function cpSwatchBtnClass(active: boolean): string {
  return active ? "cp-swatch-active" : "cp-swatch-idle";
}

export function cpOptionBtnClass(active: boolean): string {
  return active ? "cp-option-active" : "cp-option-idle";
}

export function cpPriceClass(hasDiscount: boolean): string {
  return hasDiscount ? "cp-text-sale" : "cp-text-ink";
}

export function cpHeartClass(isFav: boolean): string {
  return isFav ? "fill-current cp-text-ink" : "cp-text-ink";
}

export function cpDrawerSideClass(isRTL: boolean): string {
  return isRTL ? "justify-start" : "justify-end";
}

export function cpDrawerBorderClass(isRTL: boolean): string {
  return isRTL ? "border-l cp-border" : "border-r cp-border";
}

export function cpHeroMediaBorderClass(isRTL: boolean): string {
  return isRTL
    ? "border-t lg:border-t-0 lg:border-r cp-border"
    : "border-t lg:border-t-0 lg:border-l cp-border";
}

export function cpCloseBtnPosClass(isRTL: boolean): string {
  return isRTL ? "left-3" : "right-3";
}

export function cpBadgeStartPosClass(isRTL: boolean): string {
  return isRTL ? "right-3" : "left-3";
}

export function cpBadgeEndPosClass(isRTL: boolean): string {
  return isRTL ? "left-2.5" : "right-2.5";
}

export function cpCountBadgePosClass(isRTL: boolean): string {
  return isRTL ? "left-1" : "right-1";
}

export function cpTextAlignClass(isRTL: boolean): string {
  return isRTL ? "text-right" : "text-left";
}

export function cpInputIconPosClass(isRTL: boolean): string {
  return isRTL ? "right-3" : "left-3";
}

export function cpInputPadClass(isRTL: boolean): string {
  return isRTL ? "pr-9 pl-3" : "pl-9 pr-3";
}

export function cpLabelMarginEndClass(isRTL: boolean): string {
  return isRTL ? "ml-2" : "mr-2";
}

export function cpGenerateOrderRef(): string {
  return `CP-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function cpJoinToast(pre: string, brand: string, post: string): string {
  return `${pre} ${brand} ${post}`;
}

export function cpLoadWishlist(): string[] {
  try {
    const saved = localStorage.getItem(CP_WISHLIST_KEY);
    return saved ? (JSON.parse(saved) as string[]) : ["moncler-puffer-boys"];
  } catch {
    return ["moncler-puffer-boys"];
  }
}

export function cpSaveWishlist(ids: string[]): void {
  try {
    localStorage.setItem(CP_WISHLIST_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage quota errors
  }
}

export function cpLoadCart(): CpCartItem[] {
  try {
    const saved = localStorage.getItem(CP_CART_KEY);
    return saved ? (JSON.parse(saved) as CpCartItem[]) : [];
  } catch {
    return [];
  }
}

export function cpSaveCart(items: CpCartItem[]): void {
  try {
    localStorage.setItem(CP_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}
