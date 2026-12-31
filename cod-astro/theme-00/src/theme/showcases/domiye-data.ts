import type { CSSProperties } from "react";
import { toLocalAlgerianMobile } from "@wocart/storefront";
import { formatAmount } from "@/theme/utils/money";
import {
  buildWilayaOptions,
  type Locale,
  type WilayaOption,
} from "@/theme/showcases/checkout-types";

export type DmView = "home" | "about" | "contact";
export type DmCurrency = "USD" | "DZD";
export type DmProductType = "bottle" | "brush" | "gloss";
export type DmPaymentMode = "cod" | "card";
export type DmDeliveryType = "domicile" | "stopdesk";
export type DmBundleTier = 1 | 2 | 3;

export interface DmProduct {
  id: string;
  name: string;
  subtitle: string;
  priceUSD: number;
  rating: number;
  reviews: number;
  badge: string;
  category: string;
  type: DmProductType;
  description: string;
  award: string;
}

export interface DmCartItem {
  id: string;
  name: string;
  priceUSD: number;
  type: DmProductType;
  qty: number;
  tierLabel: string;
}

export interface DmHotspot {
  id: string;
  productId: string;
  x: number;
  y: number;
  label: string;
}

export interface DmTestimonial {
  type: "video" | "review";
  tag?: string;
  title?: string;
  caption?: string;
  stars?: number;
  headline?: string;
  body?: string;
  author?: string;
}

export interface DmFaq {
  q: string;
  a: string;
}

export interface DmConfirmedOrder {
  ref: string;
  name: string;
  phone: string;
  destination: string;
  total: string;
}

export const DM_USD_TO_DZD = 240;
export const DM_DOMICILE_FEE_DZD = 600;
export const DM_STOPDESK_FEE_DZD = 400;
export const DM_CART_KEY = "domiye_cart_v1";
export const DM_BRAND = "Domiye";
export const DM_EMAIL = "concierge@domiye-beauty.com";
export const DM_PHONE = "+213 550 69 90 16";

export const DM_SVG_SHADOW = "#111111";
export const DM_SVG_BRISTLE = "#F5EDE0";
export const DM_SVG_BRISTLE_STROKE = "#E5D5C0";
export const DM_SVG_FERRULE = "#F0A6B8";
export const DM_SVG_BLUSH = "#E88EA4";
export const DM_SVG_BLUSH_DARK = "#D9738D";
export const DM_SVG_GLOSS = "#F4C2CE";
export const DM_SVG_WHITE = "#FFFFFF";
export const DM_SVG_FONT = "Inter, IBM Plex Sans Arabic, system-ui, sans-serif";
export const DM_SVG_ROTATE_BRUSH = "rotate(-90 60 128)";
export const DM_SVG_ROTATE_BOTTLE = "rotate(-90 70 120)";

export const DM_ANNOUNCEMENTS: string[] = [
  "FREE SHIPPING ON ORDERS OVER $35 • 100% CRUELTY-FREE & VEGAN",
  "SAVE 20% WITH CODE GLOW AT CHECKOUT",
  "NOW DELIVERING TO ALL 69 WILAYAS IN ALGERIA (COD AVAILABLE)",
];

export const DM_TRUST_ITEMS: string[] = [
  "Cruelty-Free & Vegan",
  "Free Shipping Over $35",
  "30-Day Money-Back Guarantee",
  "Certified Organic Ingredients",
  "3rd Party Lab Tested",
  "Made in the USA",
];

export const DM_PRODUCTS: DmProduct[] = [
  {
    id: "foundation",
    name: "Color-Changing Foundation",
    subtitle: "SPF 15 • Self-Adjusting Serum",
    priceUSD: 32,
    rating: 4.9,
    reviews: 1240,
    badge: "Best Seller",
    category: "best-sellers",
    type: "bottle",
    description:
      "Say goodbye to shade-matching struggles. This color-changing foundation adapts flawlessly to your unique skin tone, leaving a breathable, radiant skin-like finish in seconds.",
    award: "Cosmopolitan Beauty Award",
  },
  {
    id: "brush",
    name: "Liquid Blusher Brush",
    subtitle: "Ultra-Soft Vegan Bristles",
    priceUSD: 19,
    rating: 4.8,
    reviews: 890,
    badge: "Best Seller",
    category: "best-sellers",
    type: "brush",
    description:
      "Sculpted for effortless airbrushed blending. Dense, cruelty-free tapered bristles distribute cream and liquid formulas smoothly without streaking or absorbing excess product.",
    award: "Cosmopolitan Winner",
  },
  {
    id: "gloss",
    name: "Velvet Lip Gloss",
    subtitle: "Hyaluronic Plumping Tint",
    priceUSD: 24,
    rating: 4.9,
    reviews: 640,
    badge: "New Arrival",
    category: "new-arrivals",
    type: "gloss",
    description:
      "A non-sticky, cushiony gloss infused with botanical peptides and hyaluronic acid for mirror-like shine and subtle adaptive rose tint.",
    award: "Clean Beauty Pick",
  },
  {
    id: "serum",
    name: "Rose Petal Dew Serum",
    subtitle: "All-in-One Hydrating Primer",
    priceUSD: 29,
    rating: 4.9,
    reviews: 412,
    badge: "New Arrival",
    category: "new-arrivals",
    type: "bottle",
    description:
      "Prep and illuminate skin in one step. Sinks in fast without stickiness so foundation glides smoothly over texture.",
    award: "Editor's Choice",
  },
];

export const DM_HOTSPOTS: DmHotspot[] = [
  { id: "hs-1", productId: "foundation", x: 38, y: 58, label: "Color-Changing Foundation" },
  { id: "hs-2", productId: "brush", x: 64, y: 42, label: "Liquid Blusher Brush" },
  { id: "hs-3", productId: "gloss", x: 54, y: 74, label: "Velvet Lip Gloss" },
];

export const DM_TESTIMONIALS: DmTestimonial[] = [
  { type: "video", tag: "DAY 14", title: "Kelly T.", caption: "Real morning glow routine" },
  {
    type: "review",
    stars: 5,
    headline: "Amazing results, flatter finish!",
    body: "I started using it about a month ago and I can honestly say I have noticed a huge difference. My skin looks smooth and luminous all day.",
    author: "Kelly T.",
  },
  { type: "video", tag: "BEFORE & AFTER", title: "Brooke R.", caption: "Sensitive skin approved" },
  {
    type: "review",
    stars: 5,
    headline: "Best base for sensitive skin!",
    body: "As someone with sensitive skin, every foundation used to cake or oxidize. This adapts in seconds and feels completely weightless.",
    author: "Brooke R.",
  },
];

export const DM_FAQS: DmFaq[] = [
  {
    q: "When will my order ship?",
    a: "Orders are processed within 24 business hours. International express arrives in 3–5 days, and Algerian COD orders arrive within 24–72 hours across all 69 wilayas.",
  },
  {
    q: "How does the color-changing formula work?",
    a: "Micro-encapsulated pigments burst gently as you blend, self-adjusting to your natural undertone for a seamless match without oxidizing.",
  },
  {
    q: "What is your return & guarantee policy?",
    a: "We offer a 30-day money-back guarantee. If you do not love your glow, reach out to our concierge for a hassle-free exchange or refund.",
  },
];

export const DM_TOPICS: string[] = [
  "Order Help",
  "Product Question",
  "Returns",
  "Wholesale",
  "Other",
];

export const DM_BUNDLE_TIERS: Array<{
  tier: DmBundleTier;
  title: string;
  badge: string | null;
  note: string;
}> = [
  { tier: 1, title: "BUY 1", badge: null, note: "Standard price" },
  { tier: 2, title: "BUY 2", badge: "Most Popular", note: "Save 15%" },
  { tier: 3, title: "BUY 3", badge: "Best Value", note: "Save 25%" },
];

export const DM_LABELS = {
  prevAnnouncement: "Previous announcement",
  nextAnnouncement: "Next announcement",
  shopAll: "Shop All",
  bestSellers: "Best Sellers",
  newArrivals: "New Arrivals",
  about: "About",
  contact: "Contact",
  search: "Search",
  searchPlaceholder: "Search...",
  myAccount: "My Account",
  cart: "Cart",
  heroRating: "4.9",
  heroReviews: "(12,400+ Reviews)",
  heroTitle: "Foundation That Adapts to You",
  heroSubtitle:
    "The first skincare-infused formula that seamlessly adapts to your skin's natural undertone. Weightless, breathable, and glowing.",
  heroCta: "Get the Glow",
  heroSecondary: "Build Your Kit",
  verified: "Verified",
  heroQuote: "“Finally, my exact match.”",
  heroQuoteBody:
    "It blends into my skin in seconds and looks like nothing at all. Light, dewy, and it lasts the whole day.",
  heroQuoteAuthor: "Amanda K. — Shade 04",
  save15: "Save 15%",
  bundleEyebrow: "Bundle & Save",
  kitTitle: "Build your glow kit",
  kitSubtitle: "Select 2 or more essentials and your 15% discount applies automatically.",
  kitApplied: "15% OFF APPLIED TO YOUR KIT",
  kitLocked: "Add 1 more to unlock 15% OFF",
  totalLabel: "Total",
  addKitCta: "Add Kit to Cart",
  shopLookEyebrow: "Shop the Look",
  glowTitle: "Get the glow",
  glowSubtitle:
    "Click any hotspot on our signature trio to inspect shades, view awards, and add directly to your cart.",
  addToCartArrow: "Add to Cart →",
  details: "Details",
  resultsTitle: "Real Women. Real Results.",
  resultsAvg: "4.9 / 5.0 average rating",
  aboutEyebrow: "About Domiye",
  aboutTitle: "Beauty that adapts to you",
  aboutBody:
    "We make beauty feel effortless, look natural, and stay breathable all day. Our clean, skincare-infused formulas are dermatologist tested, 100% vegan, and designed to work with your skin — never against it.",
  shopBestsellers: "Shop Bestsellers",
  contactUs: "Contact Us",
  contactEyebrow: "Contact",
  contactTitle: "We'd love to hear from you",
  contactSubtitle:
    "Questions about an order, a product, or finding your exact shade? Send us a message.",
  emailUs: "Email Us",
  callUs: "Call Us",
  hoursLabel: "Support Hours",
  hoursVal: "Mon to Fri, 9am to 6pm CET",
  sendMessageTitle: "Send a message",
  messageSent: "Message received!",
  messageSentSub: "Our concierge team will reply within 24 business hours.",
  fullNamePlaceholder: "Full Name",
  emailPlaceholder: "Email Address",
  messagePlaceholder: "How can we help you?",
  sendBtn: "Send Message",
  helpEyebrow: "Help",
  faqTitle: "Frequently asked questions",
  featAdjust: "Self-Adjusts",
  featBlend: "Blends in Seconds",
  featClean: "No Chemical",
  featCruelty: "Cruelty-free",
  addToCart: "Add to Cart",
  etaNote: "Estimated Delivery: 24–72h across 69 Wilayas in Algeria",
  emptyBag: "Your bag is empty.",
  subtotal: "Subtotal",
  proceedCheckout: "Proceed to Checkout",
  orderConfirmed: "Order Confirmed",
  referenceLabel: "Reference",
  customerLabel: "Customer",
  phoneLabel: "Phone",
  destinationLabel: "Destination",
  doneLabel: "Done",
  checkoutTitle: "Checkout",
  codLabel: "Algeria COD (69)",
  cardLabel: "Card Payment",
  phonePlaceholderCod: "Algerian Mobile (05/06/07XXXXXXXX)",
  phonePlaceholderCard: "Phone number",
  shippingPlaceholder: "Shipping Address",
  domicile: "Domicile",
  stopDesk: "Stop-Desk",
  feeDomicileNote: "600 DA (single fee)",
  feeStopDeskNote: "400 DA (single fee)",
  confirmCod: "Confirm COD Order",
  payCard: "Pay & Place Order",
  phoneErr: "Please enter a valid Algerian mobile number (05, 06, or 07 — 10 digits).",
  closeAria: "Close",
  singleLabel: "Single",
  kitTierLabel: "Kit (-15%)",
  reviewsSuffix: "reviews",
  deliveryLabel: "Delivery",
};

export function dmGetWilayas(locale: Locale = "en"): WilayaOption[] {
  return buildWilayaOptions(undefined, locale);
}

export function dmWilayaLabel(w: WilayaOption): string {
  return `${w.code} - ${w.nameFr}`;
}

export function dmFormatMoney(usd: number, currency: DmCurrency): string {
  if (currency === "USD") return `$${usd.toFixed(2)}`;
  return `${formatAmount(Math.round(usd * DM_USD_TO_DZD), "en-US")} د.ج`;
}

export function dmFormatDzd(dzd: number): string {
  return `${formatAmount(Math.round(dzd), "en-US")} د.ج`;
}

export function dmTierPriceUsd(product: DmProduct, tier: DmBundleTier): number {
  if (tier === 1) return product.priceUSD;
  if (tier === 2) return Number((product.priceUSD * 2 * 0.85).toFixed(2));
  return Number((product.priceUSD * 3 * 0.75).toFixed(2));
}

export function dmIsValidDzPhone(raw: string): boolean {
  const local = toLocalAlgerianMobile(raw);
  return Boolean(local && /^0[567]\d{8}$/.test(local));
}

export function dmOrderRef(): string {
  return `DMY-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function dmLoadCart(): DmCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const saved = window.localStorage.getItem(DM_CART_KEY);
    return saved
      ? (JSON.parse(saved) as DmCartItem[])
      : [
          {
            id: "foundation",
            name: "Color-Changing Foundation",
            priceUSD: 32,
            type: "bottle",
            qty: 1,
            tierLabel: "Single",
          },
        ];
  } catch {
    return [];
  }
}

export function dmSaveCart(cart: DmCartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DM_CART_KEY, JSON.stringify(cart));
  } catch {
    // ignore storage errors
  }
}

export function dmNavClass(active: boolean): string {
  return active
    ? "dm-nav-active text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors"
    : "dm-nav-idle text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors";
}

export function dmKitRowClass(checked: boolean): string {
  return checked
    ? "dm-kit-row-active w-full p-3.5 rounded-xl flex items-center justify-between gap-4 text-start transition-all"
    : "dm-kit-row-idle w-full p-3.5 rounded-xl flex items-center justify-between gap-4 text-start transition-all";
}

export function dmCheckClass(checked: boolean): string {
  return checked
    ? "dm-check-active w-5 h-5 rounded flex items-center justify-center shrink-0"
    : "dm-check-idle w-5 h-5 rounded flex items-center justify-center shrink-0";
}

export function dmHotspotClass(active: boolean): string {
  return active
    ? "dm-hs-active absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-md transition-all scale-110"
    : "dm-hs-idle absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-md transition-all hover:scale-105";
}

export function dmHotspotStyle(x: number, y: number): CSSProperties {
  return { left: `${x}%`, top: `${y}%` };
}

export function dmProgressStyle(count: number): CSSProperties {
  return { width: `${Math.min(100, (count / 2) * 100)}%` };
}

export function dmModeClass(active: boolean): string {
  return active ? "dm-mode-active" : "dm-mode-idle";
}

export function dmPillClass(active: boolean): string {
  return active ? "dm-pill-active" : "dm-pill-idle";
}

export function dmFaqChevronClass(open: boolean): string {
  return open ? "w-4 h-4 transition-transform rotate-180" : "w-4 h-4 transition-transform";
}

export function dmKitHeading(count: number): string {
  return `Your Kit (${count}/3)`;
}

export function dmKitSub(priceText: string, subtitle: string): string {
  return `${priceText} • ${subtitle}`;
}

export function dmKitCtaText(prefix: string, priceText: string): string {
  return `${prefix} — ${priceText}`;
}

export function dmCartHeading(label: string, count: number): string {
  return `${label} (${count})`;
}

export function dmRatingText(rating: number): string {
  return `★ ${rating}`;
}

export function dmReviewCountText(count: number, suffix: string): string {
  return `(${count} ${suffix})`;
}

export function dmBundleTierLabel(tier: DmBundleTier): string {
  return tier === 1 ? "Single" : `Bundle x${tier}`;
}

export function dmDeliveryRow(label: string, modeText: string): string {
  return `${label} (${modeText})`;
}

export function dmDestination(wilaya: string, commune: string, modeText: string): string {
  return `${wilaya} — ${commune} (${modeText})`;
}
