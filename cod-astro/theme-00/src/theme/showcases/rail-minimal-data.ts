import type { CSSProperties } from "react";
import { toLocalAlgerianMobile } from "@wocart/storefront";
import { formatAmount } from "@/theme/utils/money";
import {
  buildWilayaOptions,
  type Locale,
  type WilayaOption,
} from "@/theme/showcases/checkout-types";

export type RmCurrency = "DZD" | "USD";
export type RmView = "rail" | "detail" | "shop";
export type RmSide = "front" | "back";
export type RmGroup = "Hoodies" | "Sweatshirts" | "Outerwear";
export type RmFilter = "All" | RmGroup;
export type RmDeliveryMode = "domicile" | "stop_desk";
export type RmGarmentType =
  | "hoodie"
  | "ziphoodie"
  | "crewneck"
  | "blazer"
  | "overshirt";

export interface RmGarment {
  id: string;
  sku: string;
  title: string;
  category: string;
  group: RmGroup;
  priceUsd: number;
  type: RmGarmentType;
  tint: string;
  shade: string;
  accent: string;
  graphic: "starburst" | "essentials" | "weirdo" | null;
  tagPrice: string;
}

export interface RmCartItem {
  id: string;
  title: string;
  category: string;
  priceUsd: number;
  size: string;
  qty: number;
}

export interface RmConfirmedOrder {
  ref: string;
  customerName: string;
  phone: string;
  wilaya: string;
  commune: string;
  deliveryMode: RmDeliveryMode;
  shippingFeeDzd: number;
  totalDzd: number;
}

export interface RmCopyPack {
  brand: string;
  navShop: string;
  navHome: string;
  navAccount: string;
  navCart: string;
  eyebrow: string;
  tagline: string;
  ctaShopCollection: string;
  front: string;
  back: string;
  size: string;
  addToCart: string;
  addedToCart: string;
  viewCart: string;
  viewInShop: string;
  backToRail: string;
  filterAll: string;
  filterHoodies: string;
  filterSweatshirts: string;
  filterOuterwear: string;
  quickAdd: string;
  details: string;
  itemsSuffix: string;
  bagTitle: string;
  bagEmpty: string;
  subtotal: string;
  checkoutBtn: string;
  codTitle: string;
  codSubtitle: string;
  fullName: string;
  phone: string;
  phonePlaceholder: string;
  wilaya: string;
  commune: string;
  domicile: string;
  stopDesk: string;
  address: string;
  notes: string;
  shipping: string;
  total: string;
  confirmOrder: string;
  orderConfirmed: string;
  orderRef: string;
  continueShopping: string;
  phoneError: string;
  nameError: string;
  addressError: string;
  closeAria: string;
}

export const RM_USD_TO_DZD = 240;
export const RM_CART_KEY = "rail_minimal_cart_v1";
export const RM_SIZES: string[] = ["S", "M", "L", "XL"];
export const RM_LANGS: Locale[] = ["en", "fr", "ar"];
export const RM_FILTER_KEYS: RmFilter[] = ["All", "Hoodies", "Sweatshirts", "Outerwear"];
export const RM_SIDES: RmSide[] = ["front", "back"];
export const RM_BUTTON_YS: number[] = [100, 128, 156, 184, 212];

export const RM_SVG_HOOK = "#4B5563";
export const RM_SVG_WOOD = "#6B4F35";
export const RM_SVG_WOOD_DARK = "#4D3724";
export const RM_SVG_STRING = "#71717A";
export const RM_SVG_TAG_BG = "#FAF9F6";
export const RM_SVG_TAG_BORDER = "#D4D4D8";
export const RM_SVG_INK = "#18181B";
export const RM_SVG_BLACK = "#000000";
export const RM_SVG_WHITE = "#FFFFFF";
export const RM_SVG_LIGHT = "#E5E7EB";
export const RM_SVG_LAPEL = "#232D3D";
export const RM_SVG_LAPEL_STROKE = "#0B0F17";
export const RM_SVG_NAVY_DARK = "#0F172A";
export const RM_SVG_FONT = "Inter, IBM Plex Sans Arabic, system-ui, sans-serif";
export const RM_SVG_SERIF = "Georgia, serif";
export const RM_SVG_TF_TAG = "translate(132, 34) rotate(12)";
export const RM_SVG_TF_STAR = "translate(110, 128)";
export const RM_SVG_ROTATE_L = "rotate(18 42 191)";
export const RM_SVG_ROTATE_R = "rotate(-18 177 191)";
export const RM_SVG_ROTATE_CL = "rotate(18 40 191)";
export const RM_SVG_ROTATE_CR = "rotate(-18 179 191)";

export const RM_TRANSLATIONS: Record<Locale, RmCopyPack> = {
  en: {
    brand: "Rail",
    navShop: "Shop",
    navHome: "Home",
    navAccount: "My account",
    navCart: "Cart",
    eyebrow: "NEW COLLECTION · PREMIUM STREETWEAR",
    tagline: "Crafted in heavyweight fleece. Cut oversized. Made to last.",
    ctaShopCollection: "Shop the Collection",
    front: "Front",
    back: "Back",
    size: "Size",
    addToCart: "Add to cart",
    addedToCart: "Added to cart",
    viewCart: "View cart →",
    viewInShop: "View in the shop",
    backToRail: "Back to Rail",
    filterAll: "All",
    filterHoodies: "Hoodies",
    filterSweatshirts: "Sweatshirts",
    filterOuterwear: "Outerwear",
    quickAdd: "Quick Add",
    details: "Details",
    itemsSuffix: "items",
    bagTitle: "Your Bag",
    bagEmpty: "Your bag is empty.",
    subtotal: "Subtotal",
    checkoutBtn: "Proceed to Checkout",
    codTitle: "Algeria COD Checkout",
    codSubtitle: "69-Wilaya Cash on Delivery · Single Delivery Fee",
    fullName: "Full Name",
    phone: "Phone (05 / 06 / 07)",
    phonePlaceholder: "05 / 06 / 07XXXXXXXX",
    wilaya: "Wilaya",
    commune: "Commune",
    domicile: "Domicile (Home)",
    stopDesk: "Stop-Desk (Office)",
    address: "Street Address",
    notes: "Order Notes (optional)",
    shipping: "Delivery",
    total: "Total",
    confirmOrder: "Confirm COD Order",
    orderConfirmed: "Order Confirmed",
    orderRef: "Order Reference",
    continueShopping: "Continue Shopping",
    phoneError: "Enter a valid Algerian mobile number (05, 06, or 07 — 10 digits).",
    nameError: "Please enter your full name.",
    addressError: "Street address is required for Domicile delivery.",
    closeAria: "Close",
  },
  fr: {
    brand: "Rail",
    navShop: "Boutique",
    navHome: "Accueil",
    navAccount: "Mon compte",
    navCart: "Panier",
    eyebrow: "NOUVELLE COLLECTION · STREETWEAR PREMIUM",
    tagline: "Confectionné en molleton lourd. Coupe oversize. Fait pour durer.",
    ctaShopCollection: "Découvrir la Collection",
    front: "Avant",
    back: "Dos",
    size: "Taille",
    addToCart: "Ajouter au panier",
    addedToCart: "Ajouté au panier",
    viewCart: "Voir le panier →",
    viewInShop: "Voir en boutique",
    backToRail: "Retour au Rail",
    filterAll: "Tout",
    filterHoodies: "Hoodies",
    filterSweatshirts: "Sweatshirts",
    filterOuterwear: "Vestes",
    quickAdd: "Ajout rapide",
    details: "Détails",
    itemsSuffix: "articles",
    bagTitle: "Votre Panier",
    bagEmpty: "Votre panier est vide.",
    subtotal: "Sous-total",
    checkoutBtn: "Passer la commande",
    codTitle: "Paiement à la livraison (Algérie)",
    codSubtitle: "69 Wilayas · Frais de livraison unique",
    fullName: "Nom complet",
    phone: "Téléphone (05 / 06 / 07)",
    phonePlaceholder: "05 / 06 / 07XXXXXXXX",
    wilaya: "Wilaya",
    commune: "Commune",
    domicile: "Domicile",
    stopDesk: "Stop-Desk (Bureau)",
    address: "Adresse complète",
    notes: "Notes (optionnel)",
    shipping: "Livraison",
    total: "Total",
    confirmOrder: "Confirmer la commande",
    orderConfirmed: "Commande confirmée",
    orderRef: "Référence",
    continueShopping: "Continuer les achats",
    phoneError: "Numéro invalide (05, 06 ou 07 — 10 chiffres).",
    nameError: "Veuillez saisir votre nom complet.",
    addressError: "L'adresse est requise pour la livraison à domicile.",
    closeAria: "Fermer",
  },
  ar: {
    brand: "Rail",
    navShop: "المتجر",
    navHome: "الرئيسية",
    navAccount: "حسابي",
    navCart: "السلة",
    eyebrow: "تشكيلة جديدة · ستريت وير فاخر",
    tagline: "مصنوع من قطن ثقيل فاخر. قصة واسعة. يدوم طويلاً.",
    ctaShopCollection: "تسوق التشكيلة",
    front: "الأمام",
    back: "الخلف",
    size: "المقاس",
    addToCart: "أضف إلى السلة",
    addedToCart: "تمت الإضافة للسلة",
    viewCart: "عرض السلة ←",
    viewInShop: "عرض في المتجر",
    backToRail: "العودة إلى العلاقة",
    filterAll: "الكل",
    filterHoodies: "هوديز",
    filterSweatshirts: "سويت شيرت",
    filterOuterwear: "سترات",
    quickAdd: "إضافة سريعة",
    details: "التفاصيل",
    itemsSuffix: "قطع",
    bagTitle: "سلة التسوق",
    bagEmpty: "سلتك فارغة حالياً.",
    subtotal: "المجموع الفرعي",
    checkoutBtn: "إتمام الطلب",
    codTitle: "الدفع عند الاستلام (الجزائر)",
    codSubtitle: "توصيل لـ 69 ولاية · رسوم توصيل واحدة",
    fullName: "الاسم الكامل",
    phone: "رقم الهاتف (05 / 06 / 07)",
    phonePlaceholder: "05 / 06 / 07XXXXXXXX",
    wilaya: "الولاية",
    commune: "البلدية",
    domicile: "توصيل للمنزل",
    stopDesk: "مكتب التوصيل (Stop-Desk)",
    address: "العنوان بالتفصيل",
    notes: "ملاحظات (اختياري)",
    shipping: "التوصيل",
    total: "الإجمالي",
    confirmOrder: "تأكيد الطلب",
    orderConfirmed: "تم تأكيد طلبك",
    orderRef: "رقم الطلب",
    continueShopping: "مواصلة التسوق",
    phoneError: "رقم الهاتف يجب أن يبدأ بـ 05 أو 06 أو 07 ويتكون من 10 أرقام.",
    nameError: "يرجى إدخال الاسم الكامل.",
    addressError: "العنوان مطلوب للتوصيل إلى المنزل.",
    closeAria: "إغلاق",
  },
};

export const RM_GARMENTS: RmGarment[] = [
  { id: "cream-hoodie", sku: "01 / 09", title: "Cream Hoodie", category: "Hoodie", group: "Hoodies", priceUsd: 89, type: "hoodie", tint: "#EAE5D9", shade: "#D5CEBE", accent: "#2B2A28", graphic: null, tagPrice: "$89" },
  { id: "forest-hoodie", sku: "02 / 09", title: "Forest Green Hoodie", category: "Hoodie", group: "Hoodies", priceUsd: 95, type: "hoodie", tint: "#1A3B2D", shade: "#11291F", accent: "#E8E4DA", graphic: null, tagPrice: "$95" },
  { id: "navy-blazer", sku: "03 / 09", title: "Blazer", category: "Blazer", group: "Outerwear", priceUsd: 100, type: "blazer", tint: "#18202C", shade: "#10161F", accent: "#D4AF37", graphic: null, tagPrice: "$100" },
  { id: "grey-hoodie", sku: "04 / 09", title: "Heather Grey Hoodie", category: "Hoodie", group: "Hoodies", priceUsd: 85, type: "hoodie", tint: "#9CA0A6", shade: "#82878E", accent: "#18181B", graphic: null, tagPrice: "$85" },
  { id: "starburst-hoodie", sku: "05 / 09", title: "Starburst Hoodie", category: "Hoodie", group: "Hoodies", priceUsd: 110, type: "hoodie", tint: "#171718", shade: "#0D0D0E", accent: "#E5E7EB", graphic: "starburst", tagPrice: "$110" },
  { id: "sand-sweatshirt", sku: "06 / 09", title: "Essentials Sweatshirt", category: "Sweatshirt", group: "Sweatshirts", priceUsd: 78, type: "crewneck", tint: "#D7CAB6", shade: "#BFA98E", accent: "#23201C", graphic: "essentials", tagPrice: "$78" },
  { id: "navy-overshirt", sku: "07 / 09", title: "Navy Overshirt", category: "Overshirt", group: "Outerwear", priceUsd: 92, type: "overshirt", tint: "#1D293B", shade: "#121A26", accent: "#94A3B8", graphic: null, tagPrice: "$92" },
  { id: "weirdo-crewneck", sku: "08 / 09", title: "Weirdo Crewneck", category: "Sweatshirt", group: "Sweatshirts", priceUsd: 88, type: "crewneck", tint: "#163D2A", shade: "#0F2B1D", accent: "#F0ECE1", graphic: "weirdo", tagPrice: "$88" },
  { id: "cream-zip", sku: "09 / 09", title: "Cream Zip Hoodie", category: "Hoodie", group: "Hoodies", priceUsd: 96, type: "ziphoodie", tint: "#EDE7DC", shade: "#D6CEC0", accent: "#52525B", graphic: null, tagPrice: "$96" },
];

export function rmGetWilayas(locale: Locale): WilayaOption[] {
  return buildWilayaOptions(undefined, locale);
}

export function rmWilayaLabel(w: WilayaOption, isRtl: boolean): string {
  return `${w.code} - ${isRtl ? w.nameAr : w.nameFr}`;
}

export function rmFormatPrice(priceUsd: number, currency: RmCurrency): string {
  if (currency === "DZD") {
    return `${formatAmount(priceUsd * RM_USD_TO_DZD, "en-US")} د.ج`;
  }
  return `$${priceUsd}`;
}

export function rmFormatDzd(dzd: number): string {
  return `${formatAmount(Math.round(dzd), "en-US")} د.ج`;
}

export function rmIsValidDzPhone(raw: string): boolean {
  const local = toLocalAlgerianMobile(raw);
  return Boolean(local && /^0[567]\d{8}$/.test(local));
}

export function rmOrderRef(): string {
  return `RAIL-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function rmLoadCart(): RmCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const saved = window.localStorage.getItem(RM_CART_KEY);
    return saved ? (JSON.parse(saved) as RmCartItem[]) : [];
  } catch {
    return [];
  }
}

export function rmSaveCart(cart: RmCartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(RM_CART_KEY, JSON.stringify(cart));
  } catch {
    // ignore storage errors
  }
}

export function rmRackItemStyle(idx: number, activeIndex: number): CSSProperties {
  const isActive = idx === activeIndex;
  const distance = Math.abs(idx - activeIndex);
  return {
    width: isActive ? "210px" : distance === 1 ? "106px" : "82px",
    transform: isActive
      ? "scale(1.06) translateY(0px)"
      : `scale(${Math.max(0.86, 0.96 - distance * 0.03)}) translateY(4px)`,
    zIndex: isActive ? 20 : 10 - distance,
    opacity: isActive ? 1 : Math.max(0.76, 0.96 - distance * 0.05),
  };
}

export function rmRackInnerStyle(idx: number, activeIndex: number): CSSProperties {
  const isActive = idx === activeIndex;
  return {
    transform: isActive
      ? "perspective(600px) rotateY(0deg)"
      : `perspective(600px) rotateY(${idx < activeIndex ? "24deg" : "-24deg"}) scaleX(0.62)`,
  };
}

export function rmFilterLabel(key: RmFilter, t: RmCopyPack): string {
  if (key === "All") return t.filterAll;
  if (key === "Hoodies") return t.filterHoodies;
  if (key === "Sweatshirts") return t.filterSweatshirts;
  return t.filterOuterwear;
}

export function rmNavClass(active: boolean): string {
  return active ? "rm-nav-active transition-colors" : "rm-nav-idle transition-colors";
}

export function rmLangClass(active: boolean): string {
  return active
    ? "rm-lang-active px-2 py-0.5 rounded-full uppercase transition-colors"
    : "rm-lang-idle px-2 py-0.5 rounded-full uppercase transition-colors";
}

export function rmTabClass(active: boolean): string {
  return active ? "rm-tab-active pb-1 transition-colors" : "rm-tab-idle pb-1 transition-colors";
}

export function rmSizeClass(active: boolean): string {
  return active ? "rm-size-active" : "rm-size-idle";
}

export function rmAddBtnClass(flashed: boolean): string {
  return flashed
    ? "rm-btn-accent w-full h-12 rounded-full text-xs font-semibold tracking-wide transition-all duration-300 shadow-sm"
    : "rm-btn-primary w-full h-12 rounded-full text-xs font-semibold tracking-wide transition-all duration-300 shadow-sm";
}

export function rmModeClass(active: boolean): string {
  return active ? "rm-mode-active" : "rm-mode-idle";
}

export function rmFlyClass(isRtl: boolean): string {
  return isRtl
    ? "pointer-events-none absolute w-28 h-36 rm-fly-rtl z-50"
    : "pointer-events-none absolute w-28 h-36 rm-fly-ltr z-50";
}

export function rmCountLabel(count: number, suffix: string): string {
  return `${count} ${suffix}`;
}

export function rmBagHeading(label: string, count: number): string {
  return `${label} (${count})`;
}

export function rmRefLine(label: string, ref: string): string {
  return `${label}: ${ref}`;
}

export function rmWilayaLine(wilaya: string, commune: string): string {
  return `${wilaya} — ${commune}`;
}

export function rmShippingReceipt(feeText: string, modeText: string): string {
  return `${feeText} (${modeText})`;
}
