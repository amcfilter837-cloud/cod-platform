import type { CSSProperties } from "react";
import { formatAmount } from "@/theme/utils/money";
import type { Locale } from "@/theme/showcases/checkout-types";

export interface OrbitSneaker {
  id: string;
  sku: string;
  code: string;
  name: string;
  collection: string;
  priceUsd: number;
  upper: string;
  overlay: string;
  swoosh: string;
  sole: string;
  accent: string;
  angles: string[];
}

export interface OrbitBagItem {
  id: string;
  sku: string;
  name: string;
  priceUsd: number;
  size: number;
  qty: number;
  shoe: OrbitSneaker;
}

export interface OrbitToastState {
  name: string;
  size: number;
  shoe: OrbitSneaker;
}

export interface OrbitCopyPack {
  dir: "ltr" | "rtl";
  navHome: string;
  navOrbit: string;
  navHardBall: string;
  navRunway: string;
  searchPlaceholder: string;
  backOrbit: string;
  viewDetails: string;
  dragWheel: string;
  sizeTitle: string;
  codReady: string;
  addToBag: string;
  addedToBag: string;
  viewBag: string;
  codCheckout: string;
  bagTitle: string;
  emptyBag: string;
  subtotal: string;
  proceedCheckout: string;
  addedToastSuffix: string;
  addedMiniSuffix: string;
  reelPrefix: string;
  hideVideo: string;
  playVideo: string;
  confirmedPrefix: string;
  shippingLabel: string;
  totalLabel: string;
  newOrderLabel: string;
  closeAria: string;
  bagAria: string;
  accountAria: string;
  prevAria: string;
  nextAria: string;
}

export const ORB_USD_TO_DZD = 240;
export const ORB_BAG_STORAGE_KEY = "partix_nike_orbit_bag";
export const ORB_SIZES: number[] = [40, 41, 42, 43, 44, 45, 46];
export const ORB_NAV_KEYS: Array<"Home" | "New Orbit" | "Hard Ball Pro" | "Runway"> = [
  "Home",
  "New Orbit",
  "Hard Ball Pro",
  "Runway",
];
export const ORB_WHEEL_TICKS = Array.from({ length: 21 }, (_, i) => i);

export const ORB_LOGO_PATH =
  "M20.6 21.8c-4.7 1.4-9.5 1.5-13.2.2-3.3-1.2-5.3-3.6-5.8-7-.4-2.8.4-6.4 2.4-10.3C5.2 2.4 6.5.9 7.2.4c-.3.9-.6 2.1-.6 3.4 0 2.7 1.3 4.8 3.9 5.8 2.2.9 5.5 1 10.3.1L67.6.2 20.6 21.8z";
export const ORB_SVG_SHADOW = "#0F172A";
export const ORB_SVG_STROKE = "#18181B";
export const ORB_SVG_WHITE = "#FFFFFF";
export const ORB_GUIDE_ARC_PATH = "M120 420 C 310 90, 760 40, 1085 215";

export const ORB_SNEAKERS: OrbitSneaker[] = [
  {
    id: "aj12-retro",
    sku: "NK-AJ12-01",
    code: "01/05",
    name: "AIR JORDAN 12 RETRO",
    collection: "Hard Ball Pro",
    priceUsd: 149,
    upper: "#F4F2EE",
    overlay: "#3F332B",
    swoosh: "#141414",
    sole: "#D92B2B",
    accent: "#C9B9A6",
    angles: ["#F4F2EE", "#3F332B", "#18181B", "#E5E7EB", "#27272A"],
  },
  {
    id: "luka-5",
    sku: "NK-LK05-02",
    code: "02/05",
    name: "LUKA 5",
    collection: "New Orbit",
    priceUsd: 169,
    upper: "#242426",
    overlay: "#52525B",
    swoosh: "#E4E4E7",
    sole: "#18181B",
    accent: "#A1A1AA",
    angles: ["#242426", "#F4F4F5", "#1E3A8A", "#71717A", "#09090B"],
  },
  {
    id: "aj12-obsidian",
    sku: "NK-AJ12-03",
    code: "03/05",
    name: "AIR JORDAN 12 NOIR",
    collection: "Runway",
    priceUsd: 179,
    upper: "#141416",
    overlay: "#27272A",
    swoosh: "#FFFFFF",
    sole: "#111111",
    accent: "#52525B",
    angles: ["#141416", "#27272A", "#3F3F46", "#F4F4F5", "#18181B"],
  },
  {
    id: "orbit-royal",
    sku: "NK-LK05-04",
    code: "04/05",
    name: "LUKA 5 ROYAL",
    collection: "New Orbit",
    priceUsd: 159,
    upper: "#1D4ED8",
    overlay: "#0F172A",
    swoosh: "#FFFFFF",
    sole: "#F8FAFC",
    accent: "#60A5FA",
    angles: ["#1D4ED8", "#0F172A", "#E2E8F0", "#1E293B", "#3B82F6"],
  },
  {
    id: "runway-stone",
    sku: "NK-RN05-05",
    code: "05/05",
    name: "ORBIT RUNNER STONE",
    collection: "Runway",
    priceUsd: 139,
    upper: "#B8AEA2",
    overlay: "#6E655C",
    swoosh: "#1C1917",
    sole: "#E7E5E4",
    accent: "#D6D3D1",
    angles: ["#B8AEA2", "#6E655C", "#F5F5F4", "#44403C", "#A8A29E"],
  },
];

export const ORB_COPY: Record<Locale, OrbitCopyPack> = {
  en: {
    dir: "ltr",
    navHome: "Home",
    navOrbit: "New Orbit",
    navHardBall: "Hard Ball Pro",
    navRunway: "Runway",
    searchPlaceholder: "Search",
    backOrbit: "← Orbit",
    viewDetails: "View details",
    dragWheel: "Drag the wheel",
    sizeTitle: "SHOE SIZE EU",
    codReady: "69-Wilaya COD ready",
    addToBag: "Add to bag",
    addedToBag: "Added to bag",
    viewBag: "View bag →",
    codCheckout: "Algeria COD checkout →",
    bagTitle: "Shopping Bag",
    emptyBag: "Your bag is empty.",
    subtotal: "Subtotal",
    proceedCheckout: "Proceed to Checkout",
    addedToastSuffix: "added to bag.",
    addedMiniSuffix: "added",
    reelPrefix: "Campaign Reel",
    hideVideo: "Hide Video",
    playVideo: "Play Hero Video",
    confirmedPrefix: "Order Confirmed",
    shippingLabel: "Shipping",
    totalLabel: "Total COD",
    newOrderLabel: "New Order",
    closeAria: "Close",
    bagAria: "Open bag",
    accountAria: "Algeria COD Checkout",
    prevAria: "Previous angle",
    nextAria: "Next angle",
  },
  fr: {
    dir: "ltr",
    navHome: "Accueil",
    navOrbit: "New Orbit",
    navHardBall: "Hard Ball Pro",
    navRunway: "Runway",
    searchPlaceholder: "Rechercher",
    backOrbit: "← Orbit",
    viewDetails: "Voir les détails",
    dragWheel: "Faites glisser la roue",
    sizeTitle: "POINTURE EU",
    codReady: "COD 69 wilayas disponible",
    addToBag: "Ajouter au panier",
    addedToBag: "Ajouté au panier",
    viewBag: "Voir le panier →",
    codCheckout: "Paiement COD Algérie →",
    bagTitle: "Panier",
    emptyBag: "Votre panier est vide.",
    subtotal: "Sous-total",
    proceedCheckout: "Passer à la commande",
    addedToastSuffix: "ajouté au panier.",
    addedMiniSuffix: "ajouté",
    reelPrefix: "Campagne Vidéo",
    hideVideo: "Masquer la vidéo",
    playVideo: "Lire la vidéo",
    confirmedPrefix: "Commande confirmée",
    shippingLabel: "Livraison",
    totalLabel: "Total COD",
    newOrderLabel: "Nouvelle commande",
    closeAria: "Fermer",
    bagAria: "Ouvrir le panier",
    accountAria: "Paiement COD Algérie",
    prevAria: "Vue précédente",
    nextAria: "Vue suivante",
  },
  ar: {
    dir: "rtl",
    navHome: "الرئيسية",
    navOrbit: "New Orbit",
    navHardBall: "Hard Ball Pro",
    navRunway: "Runway",
    searchPlaceholder: "بحث",
    backOrbit: "← المدار",
    viewDetails: "عرض التفاصيل",
    dragWheel: "اسحب العجلة للتنقل",
    sizeTitle: "المقاس EU",
    codReady: "متاح للدفع عند الاستلام (69 ولاية)",
    addToBag: "أضف إلى السلة",
    addedToBag: "تمت الإضافة للسلة",
    viewBag: "عرض السلة ←",
    codCheckout: "الدفع عند الاستلام ←",
    bagTitle: "سلة التسوق",
    emptyBag: "سلة التسوق فارغة حالياً.",
    subtotal: "المجموع الفرعي",
    proceedCheckout: "إتمام الطلب",
    addedToastSuffix: "تمت إضافته للسلة.",
    addedMiniSuffix: "تمت الإضافة",
    reelPrefix: "فيديو الحملة",
    hideVideo: "إخفاء الفيديو",
    playVideo: "تشغيل الفيديو",
    confirmedPrefix: "تم تأكيد الطلب",
    shippingLabel: "التوصيل",
    totalLabel: "الإجمالي COD",
    newOrderLabel: "طلب جديد",
    closeAria: "إغلاق",
    bagAria: "فتح السلة",
    accountAria: "الدفع عند الاستلام",
    prevAria: "الزاوية السابقة",
    nextAria: "الزاوية التالية",
  },
};

const ORB_POSITIONS: Record<
  string,
  { left: string; top: string; scale: number; opacity: number; rotate: number; z: number }
> = {
  "-2": { left: "6%", top: "76%", scale: 0.42, opacity: 0.72, rotate: -14, z: 1 },
  "-1": { left: "22%", top: "54%", scale: 0.64, opacity: 0.9, rotate: -8, z: 2 },
  "0": { left: "52%", top: "34%", scale: 1.08, opacity: 1, rotate: -3, z: 5 },
  "1": { left: "78%", top: "18%", scale: 0.68, opacity: 0.92, rotate: 2, z: 3 },
  "2": { left: "93%", top: "8%", scale: 0.44, opacity: 0.7, rotate: 5, z: 1 },
};

export function orbArcStyle(idx: number, activeIndex: number, total: number): CSSProperties {
  const rel = (idx - activeIndex + total) % total;
  const normalized = rel > total / 2 ? rel - total : rel;
  const pos = ORB_POSITIONS[String(normalized)] ?? ORB_POSITIONS["2"];
  return {
    left: pos.left,
    top: pos.top,
    zIndex: pos.z,
    opacity: pos.opacity,
    transform: `translate(-50%, -50%) scale(${pos.scale}) rotate(${pos.rotate}deg)`,
  };
}

export function orbFormatPrice(usd: number, currency: "USD" | "DZD"): string {
  if (currency === "DZD") {
    return `${formatAmount(Math.round(usd * ORB_USD_TO_DZD), "fr-DZ")} DA`;
  }
  return `$${usd.toFixed(2)}`;
}

export function orbFormatDa(dzd: number): string {
  return `${formatAmount(Math.round(dzd), "fr-DZ")} DA`;
}

export function orbNavLabel(
  key: "Home" | "New Orbit" | "Hard Ball Pro" | "Runway",
  copy: OrbitCopyPack,
): string {
  if (key === "Home") return copy.navHome;
  if (key === "New Orbit") return copy.navOrbit;
  if (key === "Hard Ball Pro") return copy.navHardBall;
  return copy.navRunway;
}

export function orbNavClass(active: boolean): string {
  return active ? "orb-nav-active text-xs transition-colors" : "orb-nav-idle text-xs font-medium transition-colors";
}

export function orbSizeClass(active: boolean): string {
  return active ? "orb-size-active" : "orb-size-idle";
}

export function orbThumbClass(active: boolean): string {
  return active ? "orb-thumb-active" : "orb-thumb-idle";
}

export function orbTickClass(isMajor: boolean): string {
  return isMajor ? "w-[2px] h-3.5 rounded-full orb-tick-major" : "w-[2px] h-2 rounded-full orb-tick-minor";
}

export function orbAddBtnClass(flashed: boolean): string {
  return flashed
    ? "orb-btn-added w-full h-12 rounded-full text-sm font-semibold transition-colors"
    : "orb-btn-add w-full h-12 rounded-full text-sm font-semibold transition-colors";
}

export function orbAngleCounter(angleIdx: number): string {
  return `0${(angleIdx % 7) + 1} / 07`;
}

export function orbBagTitle(label: string, count: number): string {
  return `${label} (${count})`;
}

export function orbToastMiniText(size: number, suffix: string): string {
  return `EU ${size} ${suffix}`;
}

export function orbToastOrbitText(name: string, size: number, suffix: string): string {
  return `${name}, ${size} ${suffix}`;
}

export function orbVariantLabel(size: number): string {
  return `EU ${size}`;
}

export function orbReelText(prefix: string, collection: string): string {
  return `${prefix} · ${collection}`;
}

export function orbConfirmedTitle(prefix: string, ref: string): string {
  return `${prefix} — ${ref}`;
}

export function orbSummaryLine(label: string, val: string): string {
  return `${label}: ${val}`;
}

export function orbGenerateRef(): string {
  return `PTX-${Math.floor(100000 + Math.random() * 900000)}`;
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
    // ignore storage errors
  }
}
