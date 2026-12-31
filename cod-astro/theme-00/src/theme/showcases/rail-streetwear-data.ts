import { toLocalAlgerianMobile } from "@wocart/storefront";
import { formatAmount } from "@/theme/utils/money";
import {
  buildWilayaOptions,
  type WilayaOption,
} from "@/theme/showcases/checkout-types";

export type RwLocale = "en" | "fr" | "ar";
export type RwCurrency = "USD" | "DZD";
export type RwView = "home" | "detail" | "catalog" | "contact";
export type RwSide = "front" | "back";
export type RwCategoryKey = "hoodie" | "overshirt" | "sweatshirt" | "tshirt";
export type RwFilterKey = "all" | RwCategoryKey;
export type RwCheckoutMode = "cod" | "card";
export type RwDeliveryType = "domicile" | "stopdesk";
export type RwAddState = "idle" | "adding" | "added";

export interface RwCopyPack {
  dir: "ltr" | "rtl";
  navHome: string;
  navCatalog: string;
  navContact: string;
  searchPlaceholder: string;
  eyebrow: string;
  tagline: string;
  shopCollection: string;
  inspect: string;
  front: string;
  back: string;
  size: string;
  addToCart: string;
  adding: string;
  addedToCart: string;
  viewCart: string;
  viewInShop: string;
  bag: string;
  emptyBag: string;
  subtotal: string;
  delivery: string;
  total: string;
  checkout: string;
  catalogTitle: string;
  catalogSubtitle: string;
  allCategories: string;
  contactTitle: string;
  contactSubtitle: string;
  emailLabel: string;
  orderDeskLabel: string;
  codMode: string;
  cardMode: string;
  domicile: string;
  stopDesk: string;
  confirmCod: string;
  payCard: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  phoneLabel: string;
  phonePlaceholderCod: string;
  phonePlaceholderCard: string;
  wilayaLabel: string;
  communeLabel: string;
  shippingAddressLabel: string;
  shippingAddressPlaceholder: string;
  orderConfirmedTitle: string;
  referenceLabel: string;
  customerLabel: string;
  destinationLabel: string;
  doneLabel: string;
  invalidPhoneErr: string;
  prevAria: string;
  nextAria: string;
  closeAria: string;
  accountAria: string;
  bagAria: string;
  langAria: string;
  singleFeeNote: string;
}

export interface RwGarment {
  id: string;
  name: string;
  categoryLabel: string;
  categoryKey: RwCategoryKey;
  priceUSD: number;
  tint: string;
  shade: string;
  accent: string;
  hanger: "wood" | "metal";
  graphic: "none" | "collar" | "minimal" | "weirdo" | "reign" | "atheist";
  gsm: string;
  sizes: string[];
}

export interface RwCartItem extends RwGarment {
  size: string;
  qty: number;
}

export interface RwConfirmedOrder {
  ref: string;
  name: string;
  phone: string;
  mode: string;
  destination: string;
  total: string;
}

export const RW_USD_TO_DZD = 240;
export const RW_DOMICILE_FEE_DZD = 600;
export const RW_STOPDESK_FEE_DZD = 400;
export const RW_CART_STORAGE_KEY = "rail_streetwear_cart_v1";
export const RW_CONTACT_EMAIL = "concierge@partix-street.dz";
export const RW_CONTACT_PHONE = "+213 550 69 90 16";

export const RW_SVG_HOOK_STROKE = "#52525B";
export const RW_SVG_WOOD = "#6B4E35";
export const RW_SVG_METAL = "#71717A";
export const RW_SVG_STRING = "#A1A1AA";
export const RW_SVG_TAG_BG = "#FFFFFF";
export const RW_SVG_TAG_INK = "#111111";
export const RW_SVG_TAG_STROKE = "#18181B";
export const RW_SVG_SHADOW_FILL = "#111111";
export const RW_SVG_FONT_SANS = "Inter, IBM Plex Sans Arabic, system-ui, sans-serif";
export const RW_SVG_FONT_SERIF = "Georgia, serif";
export const RW_SVG_TF_CENTER = "translate(120, 178)";
export const RW_SVG_TF_BACK = "translate(120, 184)";

export const RW_LOGO_PATH =
  "M13.6 22.8C6.8 22.8 1.6 19.3 1.1 13.7C0.8 10.1 2.7 5.6 7.5 1.3C4.8 6.4 4.1 11.4 6.6 14.3C9 17 14 16.5 21.8 14.1L63 1.2L22.9 20.5C19.3 22.1 16.2 22.8 13.6 22.8Z";

export const RW_CATEGORIES: RwFilterKey[] = [
  "all",
  "hoodie",
  "sweatshirt",
  "tshirt",
  "overshirt",
];

export const RW_COPY: Record<RwLocale, RwCopyPack> = {
  en: {
    dir: "ltr",
    navHome: "Home",
    navCatalog: "Catalog",
    navContact: "Contact",
    searchPlaceholder: "Search",
    eyebrow: "NEW COLLECTION · PREMIUM STREETWEAR",
    tagline: "Crafted in heavyweight fleece. Cut oversized. Made to last.",
    shopCollection: "Shop the Collection",
    inspect: "Inspect",
    front: "Front",
    back: "Back",
    size: "SIZE",
    addToCart: "Add to cart",
    adding: "Adding...",
    addedToCart: "Added to cart",
    viewCart: "View cart",
    viewInShop: "View in the shop",
    bag: "Bag",
    emptyBag: "Your shopping bag is empty.",
    subtotal: "Subtotal",
    delivery: "Delivery",
    total: "Total",
    checkout: "Checkout",
    catalogTitle: "Full Streetwear Archive",
    catalogSubtitle: "Heavyweight fleece, structured tees, and oversized silhouettes.",
    allCategories: "All",
    contactTitle: "Studio & Concierge",
    contactSubtitle: "Questions about sizing, drops, or Algerian COD orders?",
    emailLabel: "Email",
    orderDeskLabel: "Algeria Order Desk",
    codMode: "Algeria COD (69 Wilayas)",
    cardMode: "International Card",
    domicile: "Domicile",
    stopDesk: "Stop-Desk",
    confirmCod: "Confirm COD Order",
    payCard: "Pay & Place Order",
    fullNameLabel: "Full Name",
    fullNamePlaceholder: "Yacine Mansouri",
    phoneLabel: "Phone",
    phonePlaceholderCod: "0661234567",
    phonePlaceholderCard: "+33 6 12 34 56 78",
    wilayaLabel: "Wilaya (69)",
    communeLabel: "Commune",
    shippingAddressLabel: "Shipping Address",
    shippingAddressPlaceholder: "14 Rue de Rivoli, Paris",
    orderConfirmedTitle: "Order Confirmed",
    referenceLabel: "Reference",
    customerLabel: "Customer",
    destinationLabel: "Destination",
    doneLabel: "Done",
    invalidPhoneErr: "Enter a valid Algerian mobile number (05, 06, or 07 — 10 digits).",
    prevAria: "Previous garment",
    nextAria: "Next garment",
    closeAria: "Close",
    accountAria: "Account",
    bagAria: "Shopping Bag",
    langAria: "Language",
    singleFeeNote: "Single delivery fee per order regardless of quantity.",
  },
  fr: {
    dir: "ltr",
    navHome: "Accueil",
    navCatalog: "Catalogue",
    navContact: "Contact",
    searchPlaceholder: "Rechercher",
    eyebrow: "NOUVELLE COLLECTION · STREETWEAR PREMIUM",
    tagline: "Molleton lourd. Coupe oversize. Conçu pour durer.",
    shopCollection: "Découvrir la collection",
    inspect: "Explorer",
    front: "Face",
    back: "Dos",
    size: "TAILLE",
    addToCart: "Ajouter au panier",
    adding: "Ajout...",
    addedToCart: "Ajouté au panier",
    viewCart: "Voir le panier",
    viewInShop: "Retour à la tringle",
    bag: "Panier",
    emptyBag: "Votre panier est vide.",
    subtotal: "Sous-total",
    delivery: "Livraison",
    total: "Total",
    checkout: "Commander",
    catalogTitle: "Archive Streetwear Complète",
    catalogSubtitle: "Molleton épais, t-shirts structurés et coupes amples.",
    allCategories: "Tout",
    contactTitle: "Studio & Conciergerie",
    contactSubtitle: "Une question sur les tailles, drops ou livraison COD ?",
    emailLabel: "E-mail",
    orderDeskLabel: "Service Commandes Algérie",
    codMode: "COD Algérie (69 Wilayas)",
    cardMode: "Carte Internationale",
    domicile: "Domicile",
    stopDesk: "Stop-Desk",
    confirmCod: "Confirmer la commande COD",
    payCard: "Payer et commander",
    fullNameLabel: "Nom complet",
    fullNamePlaceholder: "Yacine Mansouri",
    phoneLabel: "Téléphone",
    phonePlaceholderCod: "0661234567",
    phonePlaceholderCard: "+33 6 12 34 56 78",
    wilayaLabel: "Wilaya (69)",
    communeLabel: "Commune",
    shippingAddressLabel: "Adresse de livraison",
    shippingAddressPlaceholder: "14 Rue de Rivoli, Paris",
    orderConfirmedTitle: "Commande confirmée",
    referenceLabel: "Référence",
    customerLabel: "Client",
    destinationLabel: "Destination",
    doneLabel: "Terminer",
    invalidPhoneErr: "Numéro algérien invalide (05, 06 ou 07 — 10 chiffres).",
    prevAria: "Article précédent",
    nextAria: "Article suivant",
    closeAria: "Fermer",
    accountAria: "Compte",
    bagAria: "Panier",
    langAria: "Langue",
    singleFeeNote: "Un seul frais de livraison quel que soit le nombre d'articles.",
  },
  ar: {
    dir: "rtl",
    navHome: "الرئيسية",
    navCatalog: "الكتالوج",
    navContact: "تواصل معنا",
    searchPlaceholder: "بحث",
    eyebrow: "تشكيلة جديدة · ستريتوير فاخر",
    tagline: "قطن ثقيل عالي الجودة. قصة واسعة. صُمم ليدوم.",
    shopCollection: "تسوّق التشكيلة",
    inspect: "استكشاف",
    front: "الأمام",
    back: "الخلف",
    size: "المقاس",
    addToCart: "أضف إلى السلة",
    adding: "جاري الإضافة...",
    addedToCart: "تمت الإضافة للسلة",
    viewCart: "عرض السلة",
    viewInShop: "العودة إلى المتجر",
    bag: "السلة",
    emptyBag: "سلة التسوق فارغة حالياً.",
    subtotal: "المجموع الفرعي",
    delivery: "التوصيل",
    total: "الإجمالي",
    checkout: "إتمام الطلب",
    catalogTitle: "أرشيف الستريتوير الكامل",
    catalogSubtitle: "قطع فليس ثقيلة، تيشيرتات منظمة، وقصات عصرية.",
    allCategories: "الكل",
    contactTitle: "الاستوديو وخدمة العملاء",
    contactSubtitle: "استفسار حول المقاسات، الإصدارات، أو الدفع عند الاستلام؟",
    emailLabel: "البريد الإلكتروني",
    orderDeskLabel: "مكتب طلبات الجزائر",
    codMode: "الدفع عند الاستلام (69 ولاية)",
    cardMode: "بطاقة دولية",
    domicile: "توصيل للمنزل",
    stopDesk: "نقطة استلام",
    confirmCod: "تأكيد الطلب (COD)",
    payCard: "الدفع وتأكيد الطلب",
    fullNameLabel: "الاسم الكامل",
    fullNamePlaceholder: "ياسين منصوري",
    phoneLabel: "رقم الهاتف",
    phonePlaceholderCod: "0661234567",
    phonePlaceholderCard: "+33 6 12 34 56 78",
    wilayaLabel: "الولاية (69)",
    communeLabel: "البلدية",
    shippingAddressLabel: "عنوان التوصيل",
    shippingAddressPlaceholder: "الحي، الشارع، رقم العمارة...",
    orderConfirmedTitle: "تم تأكيد الطلب",
    referenceLabel: "المرجع",
    customerLabel: "الزبون",
    destinationLabel: "الوجهة",
    doneLabel: "تم",
    invalidPhoneErr: "أدخل رقم هاتف جزائري صحيح (05 أو 06 أو 07 — 10 أرقام).",
    prevAria: "القطعة السابقة",
    nextAria: "القطعة التالية",
    closeAria: "إغلاق",
    accountAria: "الحساب",
    bagAria: "سلة التسوق",
    langAria: "اللغة",
    singleFeeNote: "رسوم توصيل واحدة فقط مهما كان عدد القطع.",
  },
};

export const RW_GARMENTS: RwGarment[] = [
  { id: "g-01", name: "Hoodie", categoryLabel: "Hoodie", categoryKey: "hoodie", priceUSD: 189, tint: "#141416", shade: "#09090B", accent: "#E5E7EB", hanger: "wood", graphic: "none", gsm: "520 GSM French Terry", sizes: ["S", "M", "L", "XL"] },
  { id: "g-02", name: "Overshirt", categoryLabel: "Overshirt", categoryKey: "overshirt", priceUSD: 219, tint: "#111827", shade: "#030712", accent: "#9CA3AF", hanger: "metal", graphic: "collar", gsm: "460 GSM Brushed Twill", sizes: ["S", "M", "L", "XL"] },
  { id: "g-03", name: "Hoodie", categoryLabel: "Hoodie", categoryKey: "hoodie", priceUSD: 189, tint: "#C7C9CE", shade: "#9CA3AF", accent: "#18181B", hanger: "wood", graphic: "none", gsm: "520 GSM Heather Fleece", sizes: ["S", "M", "L", "XL"] },
  { id: "g-04", name: "Sweatshirt", categoryLabel: "Sweatshirt", categoryKey: "sweatshirt", priceUSD: 149, tint: "#DFD5C3", shade: "#B8AB96", accent: "#27272A", hanger: "wood", graphic: "minimal", gsm: "480 GSM Oat Loopback", sizes: ["S", "M", "L", "XL"] },
  { id: "g-05", name: "Sweatshirt Plus", categoryLabel: "Sweatshirt Plus", categoryKey: "sweatshirt", priceUSD: 199, tint: "#18422B", shade: "#0E291A", accent: "#F3F4F6", hanger: "wood", graphic: "weirdo", gsm: "550 GSM Heavyweight Fleece", sizes: ["S", "M", "L", "XL"] },
  { id: "g-06", name: "Tshirt", categoryLabel: "T-shirt", categoryKey: "tshirt", priceUSD: 129, tint: "#161618", shade: "#09090B", accent: "#FFFFFF", hanger: "metal", graphic: "reign", gsm: "320 GSM Boxy Jersey", sizes: ["S", "M", "L", "XL"] },
  { id: "g-07", name: "Hoodie", categoryLabel: "Hoodie", categoryKey: "hoodie", priceUSD: 199, tint: "#121214", shade: "#050506", accent: "#D4D4D8", hanger: "wood", graphic: "none", gsm: "520 GSM Obsidian Fleece", sizes: ["S", "M", "L", "XL"] },
  { id: "g-08", name: "Hoodie", categoryLabel: "Hoodie", categoryKey: "hoodie", priceUSD: 189, tint: "#C2C4C9", shade: "#9498A0", accent: "#111111", hanger: "wood", graphic: "atheist", gsm: "520 GSM Ash Fleece", sizes: ["S", "M", "L", "XL"] },
  { id: "g-09", name: "Hoodie", categoryLabel: "Hoodie", categoryKey: "hoodie", priceUSD: 189, tint: "#D8CEBC", shade: "#B0A38D", accent: "#27272A", hanger: "wood", graphic: "none", gsm: "500 GSM Sand Fleece", sizes: ["S", "M", "L", "XL"] },
  { id: "g-10", name: "Sweatshirt", categoryLabel: "Sweatshirt", categoryKey: "sweatshirt", priceUSD: 159, tint: "#173E29", shade: "#0C2417", accent: "#E5E7EB", hanger: "wood", graphic: "minimal", gsm: "490 GSM Forest Fleece", sizes: ["S", "M", "L", "XL"] },
  { id: "g-11", name: "Overshirt", categoryLabel: "Overshirt", categoryKey: "overshirt", priceUSD: 209, tint: "#1C1D21", shade: "#0D0E10", accent: "#A1A1AA", hanger: "metal", graphic: "collar", gsm: "460 GSM Charcoal Twill", sizes: ["S", "M", "L", "XL"] },
];

export function rwGetWilayas(locale: RwLocale): WilayaOption[] {
  return buildWilayaOptions(undefined, locale);
}

export function rwWilayaLabel(w: WilayaOption, dir: "rtl" | "ltr"): string {
  return `${w.code} - ${dir === "rtl" ? w.nameAr : w.nameFr}`;
}

export function rwFormatMoney(usd: number, currency: RwCurrency): string {
  if (currency === "USD") return `$${usd.toFixed(2)}`;
  return `${formatAmount(Math.round(usd * RW_USD_TO_DZD), "en-US")} د.ج`;
}

export function rwFormatDzd(dzd: number): string {
  return `${formatAmount(Math.round(dzd), "en-US")} د.ج`;
}

export function rwTagLabel(priceUSD: number, currency: RwCurrency): string {
  if (currency === "USD") return `$${priceUSD}`;
  return `${formatAmount(Math.round((priceUSD * RW_USD_TO_DZD) / 100) * 100, "en-US")} د.ج`;
}

export function rwMetaLine(priceText: string, gsm: string): string {
  return `${priceText} · ${gsm}`;
}

export function rwCategorySub(cat: string, gsm: string): string {
  return `${cat} · ${gsm}`;
}

export function rwBagTitle(label: string, count: number): string {
  return `${label} (${count})`;
}

export function rwDeliveryRowLabel(label: string, modeText: string): string {
  return `${label} (${modeText})`;
}

export function rwFormatDestination(
  wilayaLabel: string,
  commune: string,
  modeText: string,
): string {
  return `${wilayaLabel} — ${commune} (${modeText})`;
}

export function rwIsValidDzPhone(raw: string): boolean {
  const local = toLocalAlgerianMobile(raw);
  return Boolean(local && /^0[567]\d{8}$/.test(local));
}

export function rwOrderRef(): string {
  return `RK-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function rwLoadCart(): RwCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const saved = window.localStorage.getItem(RW_CART_STORAGE_KEY);
    return saved ? (JSON.parse(saved) as RwCartItem[]) : [];
  } catch {
    return [];
  }
}

export function rwSaveCart(cart: RwCartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(RW_CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // ignore quota errors
  }
}

export function rwNavClass(active: boolean): string {
  return active ? "rw-nav-active text-xs sm:text-sm" : "rw-nav-idle text-xs sm:text-sm";
}

export function rwPillClass(active: boolean): string {
  return active ? "rw-pill-active" : "rw-pill-idle";
}

export function rwModeClass(active: boolean): string {
  return active ? "rw-mode-active" : "rw-mode-idle";
}

export function rwGarmentFrameClass(isCentered: boolean): string {
  return isCentered
    ? "group relative shrink-0 w-[138px] sm:w-[156px] transition-all duration-300 focus:outline-none scale-[1.09] z-20 -translate-y-0.5"
    : "group relative shrink-0 w-[138px] sm:w-[156px] transition-all duration-300 focus:outline-none opacity-90 hover:opacity-100 hover:-translate-y-1";
}
