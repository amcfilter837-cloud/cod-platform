import type { CSSProperties } from "react";
import { toLocalAlgerianMobile } from "@wocart/storefront";
import { formatAmount } from "@/theme/utils/money";
import {
  buildWilayaOptions,
  type WilayaOption,
} from "@/theme/showcases/checkout-types";

export type DmbCurrency = "USD" | "DZD";
export type DmbDeliveryMode = "domicile" | "stop_desk";
export type DmbIllustration =
  | "blender"
  | "brush"
  | "gloss"
  | "mask"
  | "serum"
  | "foundation";

export interface DmbProduct {
  id: string;
  title: string;
  priceUsd: number;
  compareUsd: number;
  badge: string;
  illustration: DmbIllustration;
}

export interface DmbBoxCartItem {
  id: string;
  title: string;
  summary: string;
  discountPct: number;
  giftWrap: boolean;
  giftMessage: string;
  unitPriceUsd: number;
  qty: number;
}

export interface DmbConfirmedOrder {
  ref: string;
  customerName: string;
  phone: string;
  wilaya: string;
  commune: string;
  deliveryMode: DmbDeliveryMode;
  shippingFeeDzd: number;
  totalDzd: number;
}

export const DMB_USD_TO_DZD = 240;
export const DMB_CART_STORAGE_KEY = "domiye_build_your_box_cart_v1";
export const DMB_GIFT_WRAP_USD = 7.0;
export const DMB_SLOTS = [0, 1, 2, 3, 4, 5];
export const DMB_NAV_LINKS = ["Shop All", "Best Sellers", "New Arrivals", "About"];
export const DMB_MASK_LAYERS = [
  { x: 42, y: 42, opacity: 0.85 },
  { x: 74, y: 38, opacity: 0.92 },
  { x: 106, y: 34, opacity: 1 },
];

export const DMB_SVG_INK = "#111111";
export const DMB_SVG_WHITE = "#FFFFFF";
export const DMB_SVG_CREAM = "#FAF7F4";
export const DMB_SVG_CREAM_BORDER = "#E8DFE2";
export const DMB_SVG_CREAM_TOP = "#F2E7EA";
export const DMB_SVG_ROSE_DARK = "#D46B87";
export const DMB_SVG_BLUSH = "#E88EA4";
export const DMB_SVG_BLUSH_DEEP = "#D9738D";
export const DMB_SVG_HIGHLIGHT = "#F9CDD8";
export const DMB_SVG_SEAL = "#6D7FE8";
export const DMB_SVG_SEAL_SUB = "#E0E7FF";
export const DMB_SVG_BRISTLE = "#F4EDE2";
export const DMB_SVG_BRISTLE_STROKE = "#E5DAC8";
export const DMB_SVG_FERRULE = "#F0B0C0";
export const DMB_SVG_SHEEN = "#F7C2CF";
export const DMB_SVG_BORDER = "#E5E5E5";
export const DMB_SVG_PINK_SOFT = "#F9E3E9";
export const DMB_SVG_GRAY_SOFT = "#F3F4F6";
export const DMB_SVG_STONE = "#F5F5F4";
export const DMB_SVG_WAND = "#D4D4D8";
export const DMB_SVG_MASK = "#F2AFC0";
export const DMB_SVG_MASK_STROKE = "#E296A9";
export const DMB_SVG_CAP = "#E5E7EB";
export const DMB_SVG_CAP_STROKE = "#D1D5DB";
export const DMB_SVG_BERRY_CAP = "#BE185D";
export const DMB_SVG_BERRY_BODY = "#9D174D";
export const DMB_SVG_BERRY_SHEEN = "#F472B6";
export const DMB_SVG_FONT = "Inter, IBM Plex Sans Arabic, system-ui, sans-serif";
export const DMB_SVG_TF_BLENDER_BOX = "translate(36, 48)";
export const DMB_SVG_TF_BLENDER_SPONGE = "translate(114, 34)";
export const DMB_SVG_TF_SEAL = "translate(158, 38)";
export const DMB_SVG_TF_GLOSS_TUBE = "translate(86, 62)";
export const DMB_SVG_TF_GLOSS_WAND = "translate(132, 34)";
export const DMB_SVG_TF_FOUNDATION = "translate(80, 26)";
export const DMB_SVG_ROT_SMOOCHIE = "rotate(-90 33 62)";
export const DMB_SVG_ROT_ELLIPSE = "rotate(-14 46 70)";
export const DMB_SVG_ROT_DOMIYE = "rotate(-90 111 122)";
export const DMB_SVG_ROT_PEPTIDE = "rotate(-90 110 102)";
export const DMB_SVG_ROT_FOUND = "rotate(-90 30 76)";

export const DMB_PRODUCTS: DmbProduct[] = [
  { id: "smoochie-blender", title: "Smoochie Blender", priceUsd: 12.0, compareUsd: 18.0, badge: "Best Seller", illustration: "blender" },
  { id: "liquid-blender-brush", title: "Liquid Blender Brush", priceUsd: 19.0, compareUsd: 24.0, badge: "Top Rated", illustration: "brush" },
  { id: "volume-lip-gloss", title: "Volume Lip Gloss", priceUsd: 18.0, compareUsd: 24.0, badge: "New", illustration: "gloss" },
  { id: "milk-peptide-mask", title: "Milk Peptide & Collagen Lifting Mask", priceUsd: 28.0, compareUsd: 36.0, badge: "Hydrating", illustration: "mask" },
  { id: "reverse-time-serum", title: "Reverse-time Peptide Serum", priceUsd: 39.0, compareUsd: 50.0, badge: "Clinical", illustration: "serum" },
  { id: "color-changing-foundation", title: "Color Changing Foundation", priceUsd: 39.0, compareUsd: 50.0, badge: "Viral", illustration: "foundation" },
];

export const DMB_LABELS = {
  brand: "Domiye",
  searchPlaceholder: "Search beauty...",
  searchAria: "Search",
  accountAria: "Account & COD Checkout",
  bagAria: "Open shopping bag",
  addBtn: "ADD",
  yourBoxTitle: "Your box",
  milestone10: "10%",
  milestone15: "15%",
  completeForMe: "COMPLETE IT FOR ME",
  roundBox: "ROUND BOX",
  clear: "CLEAR",
  giftWrap: "Gift wrap",
  addGiftMsg: "Add a gift message",
  giftMsgPlaceholder: "Write your message...",
  subtotal: "Subtotal",
  giftWrapRow: "Gift wrap",
  total: "Total",
  savingsNote: "Savings apply automatically at checkout.",
  emailTitle: "Join our email list",
  emailSub: "Get exclusive deals and early access to new beauty drops.",
  emailPlaceholder: "Email address",
  emailDone: "You are on the list!",
  subscribeAria: "Subscribe",
  copyright: "© 2026 Domiye · Powered by Partix",
  terms: "Terms & Policies",
  privacy: "Privacy Policy",
  bagEmpty: "Your shopping bag is currently empty.",
  giftWrapIncluded: "Gift Wrap Included",
  proceedCheckout: "Proceed to Checkout",
  codTitle: "Algeria COD Checkout (69 Wilayas)",
  codSubtitle: "Cash on Delivery · Single delivery fee per order",
  orderConfirmed: "Order Confirmed",
  customerLabel: "Customer",
  destinationLabel: "Destination",
  continueShopping: "Continue Shopping",
  fullNamePlaceholder: "Full name",
  phonePlaceholder: "05 / 06 / 07XXXXXXXX",
  domicile: "Domicile",
  stopDesk: "Stop-Desk",
  addressPlaceholder: "Street address",
  itemsSubtotal: "Items Subtotal",
  deliverySingleFee: "Delivery (single fee)",
  totalCod: "Total COD",
  confirmCod: "Confirm COD Order",
  closeAria: "Close",
  errName: "Please enter your full name.",
  errPhone: "Enter a valid Algerian mobile number (05, 06, or 07 — 10 digits).",
  errAddress: "Street address is required for Domicile delivery.",
};

export function dmbGetWilayas(): WilayaOption[] {
  return buildWilayaOptions(undefined, "en");
}

export function dmbWilayaLabel(w: WilayaOption): string {
  return `${w.code} - ${w.nameFr}`;
}

export function dmbFormatMoney(usd: number, currency: DmbCurrency): string {
  if (currency === "DZD") {
    return `${formatAmount(Math.round(usd * DMB_USD_TO_DZD), "en-US")} د.ج`;
  }
  return `$${usd.toFixed(2)}`;
}

export function dmbFormatDzd(dzd: number): string {
  return `${formatAmount(Math.round(dzd), "en-US")} د.ج`;
}

export function dmbIsValidDzPhone(raw: string): boolean {
  const local = toLocalAlgerianMobile(raw);
  return Boolean(local && /^0[567]\d{8}$/.test(local));
}

export function dmbOrderRef(): string {
  return `DMY-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function dmbLoadCart(): DmbBoxCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DMB_CART_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as DmbBoxCartItem[]) : [];
  } catch {
    return [];
  }
}

export function dmbSaveCart(cart: DmbBoxCartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DMB_CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // ignore storage errors
  }
}

export function dmbBoxStatusText(boxCount: number): string {
  if (boxCount >= 4) return "Best saving unlocked · 15% off";
  if (boxCount === 3) return "10% off unlocked · Add 1 more to get 15% off";
  return `Add ${3 - boxCount} more to unlock 10% off`;
}

export function dmbBoxCountLabel(count: number): string {
  return `${count} of 6`;
}

export function dmbInBoxText(qty: number): string {
  return `${qty} in box`;
}

export function dmbSavingRowLabel(pct: number): string {
  return `Box saving (${pct}% off)`;
}

export function dmbMinusText(formatted: string): string {
  return `−${formatted}`;
}

export function dmbGiftWrapCostText(formatted: string): string {
  return `(+${formatted})`;
}

export function dmbCtaIncomplete(missing: number): string {
  return `ADD ${missing} MORE TO COMPLETE`;
}

export function dmbCtaReady(formatted: string): string {
  return `ADD BOX TO BAG · ${formatted}`;
}

export function dmbCustomBoxTitle(count: number): string {
  return `Custom Beauty Box (${count} items)`;
}

export function dmbBagHeading(count: number): string {
  return `Your Bag (${count})`;
}

export function dmbBoxSavingBadge(pct: number): string {
  return `${pct}% Box Saving`;
}

export function dmbQuotedMessage(msg: string): string {
  return `"${msg}"`;
}

export function dmbRefText(ref: string): string {
  return `Reference: ${ref}`;
}

export function dmbCustomerLine(name: string, phone: string): string {
  return `${name} (${phone})`;
}

export function dmbDestLine(wilaya: string, commune: string): string {
  return `${wilaya} — ${commune}`;
}

export function dmbDeliveryLabel(mode: DmbDeliveryMode): string {
  return `Delivery (${mode === "domicile" ? "Domicile" : "Stop-Desk"}):`;
}

export function dmbNavClass(active: boolean): string {
  return active ? "dmb-nav-active transition-colors" : "dmb-nav-idle transition-colors";
}

export function dmbDotClass(active: boolean): string {
  return active ? "dmb-dot-active w-3 h-3 rounded-full" : "dmb-dot-idle w-3 h-3 rounded-full";
}

export function dmbModeClass(active: boolean): string {
  return active ? "dmb-mode-active" : "dmb-mode-idle";
}

export function dmbProgressStyle(pct: number): CSSProperties {
  return { width: `${pct}%` };
}

export function dmbLayerTransform(x: number, y: number): string {
  return `translate(${x}, ${y})`;
}
