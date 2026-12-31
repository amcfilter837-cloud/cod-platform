import { formatAmount } from "@/theme/utils/money";
import type { Locale } from "@/theme/showcases/checkout-types";

export interface OrbitCatalogItem {
  id: string;
  sku: string;
  name: string;
  collection: string;
  priceDzd: number;
  tint: string;
  sole: string;
  accent: string;
}

export interface OrbitBagItem {
  id: string;
  sku: string;
  name: string;
  collection: string;
  priceDzd: number;
  sizeEu: number;
  qty: number;
}

export interface OrbitCopyPack {
  dir: "ltr" | "rtl";
  reelPrefix: string;
  hideVideo: string;
  playVideo: string;
  currencyUnit: string;
  sizeLabel: string;
  addPrefix: string;
  addSuffix: string;
  bagPrefix: string;
  emptyPrompt: string;
  confirmedPrefix: string;
  shippingLabel: string;
  totalLabel: string;
  newOrderLabel: string;
  previewBadge: string;
  heroTitle: string;
}

export const ORB_BAG_STORAGE_KEY = "partix_orbit_bag_dzd_v1";
export const ORB_SIZES: number[] = [40, 41, 42, 43, 44, 45, 46];

export const ORB_CATALOG: OrbitCatalogItem[] = [
  { id: "aj12-retro", sku: "NK-AJ12-01", name: "AIR JORDAN 12 RETRO", collection: "Hard Ball Pro", priceDzd: 35760, tint: "#111111", sole: "#FFFFFF", accent: "#EA580C" },
  { id: "luka-5", sku: "NK-LK05-02", name: "LUKA 5", collection: "New Orbit", priceDzd: 40560, tint: "#1D4ED8", sole: "#F8FAFC", accent: "#38BDF8" },
  { id: "aj12-noir", sku: "NK-AJ12-03", name: "AIR JORDAN 12 NOIR", collection: "Runway", priceDzd: 42960, tint: "#27272A", sole: "#18181B", accent: "#A1A1AA" },
  { id: "luka-royal", sku: "NK-LK05-04", name: "LUKA 5 ROYAL", collection: "New Orbit", priceDzd: 38160, tint: "#0F172A", sole: "#E2E8F0", accent: "#F59E0B" },
];

export const ORB_COPY: Record<Locale, OrbitCopyPack> = {
  en: {
    dir: "ltr",
    reelPrefix: "Campaign Reel",
    hideVideo: "Hide Video",
    playVideo: "Play Hero Video",
    currencyUnit: "DA",
    sizeLabel: "EU Size",
    addPrefix: "Add EU",
    addSuffix: "& Checkout",
    bagPrefix: "Bag",
    emptyPrompt: "Select a pair and size to open the 69-Wilaya COD checkout panel.",
    confirmedPrefix: "COD Order Confirmed",
    shippingLabel: "Shipping",
    totalLabel: "Total",
    newOrderLabel: "New Order",
    previewBadge: "ORBITAL SERIES · 69-WILAYA COD",
    heroTitle: "Signature Orbital Drops",
  },
  fr: {
    dir: "ltr",
    reelPrefix: "Campagne Vidéo",
    hideVideo: "Masquer la vidéo",
    playVideo: "Lire la vidéo",
    currencyUnit: "DA",
    sizeLabel: "Pointure EU",
    addPrefix: "Ajouter EU",
    addSuffix: "& Commander",
    bagPrefix: "Panier",
    emptyPrompt: "Sélectionnez une paire et une pointure pour ouvrir le paiement COD 69 wilayas.",
    confirmedPrefix: "Commande COD confirmée",
    shippingLabel: "Livraison",
    totalLabel: "Total",
    newOrderLabel: "Nouvelle commande",
    previewBadge: "SÉRIE ORBITAL · COD 69 WILAYAS",
    heroTitle: "Drops Orbital Signatures",
  },
  ar: {
    dir: "rtl",
    reelPrefix: "فيديو الحملة",
    hideVideo: "إخفاء الفيديو",
    playVideo: "تشغيل الفيديو",
    currencyUnit: "DA",
    sizeLabel: "المقاس EU",
    addPrefix: "أضف مقاس",
    addSuffix: "وأتمم الطلب",
    bagPrefix: "السلة",
    emptyPrompt: "اختر الحذاء والمقاس لفتح لوحة الدفع عند الاستلام (69 ولاية).",
    confirmedPrefix: "تم تأكيد طلب COD",
    shippingLabel: "التوصيل",
    totalLabel: "الإجمالي",
    newOrderLabel: "طلب جديد",
    previewBadge: "سلسلة أوربيتال · الدفع عند الاستلام 69 ولاية",
    heroTitle: "إصدارات أوربيتال المميزة",
  },
};

export function orbFormatDa(amount: number, unit: string = "DA"): string {
  return `${formatAmount(Math.round(amount), "fr-DZ")} ${unit}`;
}

export function orbReelLabel(prefix: string, collection: string): string {
  return `${prefix} · ${collection}`;
}

export function orbAddBtnLabel(prefix: string, size: number, suffix: string): string {
  return `${prefix} ${size} ${suffix}`;
}

export function orbBagBtnLabel(prefix: string, count: number): string {
  return `${prefix} (${count})`;
}

export function orbConfirmedTitle(prefix: string, orderId: string): string {
  return `${prefix} · ${orderId}`;
}

export function orbVariantLabel(sizeEu: number): string {
  return `EU ${sizeEu}`;
}

export function orbSummaryLine(label: string, valueText: string): string {
  return `${label}: ${valueText}`;
}

export function orbGenerateOrderId(): string {
  return `PTX-${Date.now().toString().slice(-6)}`;
}

export function orbLoadBag(): OrbitBagItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ORB_BAG_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as OrbitBagItem[]) : [];
  } catch {
    return [];
  }
}

export function orbSaveBag(bag: OrbitBagItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ORB_BAG_STORAGE_KEY, JSON.stringify(bag));
  } catch {
    // ignore storage quota errors
  }
}

export function orbShoeBtnClass(active: boolean): string {
  return active ? "orb-shoe-active" : "orb-shoe-idle";
}

export function orbSizeBtnClass(active: boolean): string {
  return active ? "orb-size-active" : "orb-size-idle";
}
