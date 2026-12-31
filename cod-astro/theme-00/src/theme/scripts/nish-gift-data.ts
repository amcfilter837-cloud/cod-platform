import type { CSSProperties } from "react";

export type NgLocale = "ar" | "en" | "fr";

export type NgCategoryKey =
  | "all"
  | "boxes"
  | "engraving"
  | "baby"
  | "occasions"
  | "candles"
  | "cards";

export type NgSilhouette =
  | "box"
  | "mug"
  | "candle"
  | "plaque"
  | "prayer"
  | "baby"
  | "card";

export type NgDeliveryType = "domicile" | "stopdesk";

export interface NgBuilderBox {
  id: string;
  label: Record<NgLocale, string>;
  priceDA: number;
  colorHex: string;
  ribbonHex: string;
}

export interface NgRibbonColor {
  id: string;
  label: Record<NgLocale, string>;
  hex: string;
}

export interface NgBuilderItem {
  id: string;
  label: Record<NgLocale, string>;
  priceDA: number;
  silhouette: NgSilhouette;
}

export interface NgCardTheme {
  id: string;
  name: Record<NgLocale, string>;
  defaultMsg: Record<NgLocale, string>;
}

export interface NgShortcut {
  id: string;
  title: Record<NgLocale, string>;
  sub: Record<NgLocale, string>;
  priceDA: number;
  silhouette: NgSilhouette;
}

export interface NgProduct {
  id: string;
  title: Record<NgLocale, string>;
  category: Exclude<NgCategoryKey, "all">;
  priceDA: number;
  originalPriceDA: number | null;
  badge: Record<NgLocale, string> | null;
  silhouette: NgSilhouette;
  swatches: string[];
  ribbonColorHex: string;
  description: Record<NgLocale, string>;
  allowsEngraving: boolean;
}

export interface NgReview {
  id: number;
  name: Record<NgLocale, string>;
  wilaya: Record<NgLocale, string>;
  text: Record<NgLocale, string>;
  rating: number;
}

export interface NgCartItem {
  cartKey: string;
  title: string;
  category: string;
  priceDA: number;
  silhouette: NgSilhouette;
  primaryColorHex: string;
  ribbonColorHex: string;
  engraving?: string;
  cardNote?: string;
  qty: number;
}

export interface NgOrderConfirmation {
  ref: string;
  name: string;
  phone: string;
  wilaya: string;
  deliveryFeeDA: number;
  deliveryType: NgDeliveryType;
  isGift: boolean;
  recipientName: string;
  total: string;
}

export const NG_WISHLIST_KEY = "nish_gift_wishlist_v1";
export const NG_CART_KEY = "nish_gift_cart_v1";
export const NG_FREE_SHIPPING_DA = 12000;
export const NG_DOMICILE_FEE_DA = 600;
export const NG_STOPDESK_FEE_DA = 400;
export const NG_PROMO_CODE = "NISH10";
export const NG_DEFAULT_WILAYA_INDEX = 15;
export const NG_CONTACT_PHONE = "0555 123 456";
export const NG_WHATSAPP_URL = "https://wa.me/213555123456";

export const NG_SVG_CREAM = "#F3ECE4";
export const NG_SVG_DARK = "#231F1D";
export const NG_SVG_GOLD = "#A67C52";
export const NG_SVG_GOLD_LIGHT = "#C9A96E";
export const NG_SVG_IVORY = "#FCFBF8";
export const NG_SVG_SURFACE = "#F4EFEA";
export const NG_SVG_BORDER = "#D9D0C7";
export const NG_SVG_ENVELOPE = "#E8E0D5";
export const NG_SVG_ENVELOPE_BORDER = "#D1C7BC";
export const NG_SVG_COFFEE_DARK = "#3A322E";
export const NG_SVG_COFFEE_LIGHT = "#EAE2D9";
export const NG_SVG_FLAME = "#E6A15C";
export const NG_SVG_FLAME_INNER = "#FFF3D6";
export const NG_SVG_WOOD_BASE = "#6F4E37";
export const NG_SVG_WOOD_DARK = "#4A3222";
export const NG_SVG_WOOD_LIGHT = "#E8D5B5";
export const NG_SVG_WOOD_MID = "#C8A988";
export const NG_SVG_WOOD_GOLD = "#D4B483";
export const NG_SVG_WOOD_TEXT = "#3A2618";
export const NG_SVG_OLIVE = "#6B705C";
export const NG_SVG_WHITE = "#FCFBF8";
export const NG_SVG_FONT_AR = "'IBM Plex Sans Arabic', sans-serif";
export const NG_SVG_FONT_DISPLAY = "'Playfair Display', serif";

export const NG_SVG_DEFAULTS: Record<
  NgLocale,
  {
    heroBoxText: string;
    heroMugText: string;
    mug: string;
    candle: string;
    candleSub: string;
    plaque: string;
    plaqueYear: string;
    baby: string;
    card: string;
  }
> = {
  ar: {
    heroBoxText: "إهداء خاص",
    heroMugText: "سارة",
    mug: "NISH GIFT",
    candle: "OUD & VANILLA",
    candleSub: "NISH CANDLE",
    plaque: "اسمك هنا",
    plaqueYear: "2026",
    baby: "أهلاً بالصغير",
    card: "إهداء خاص",
  },
  en: {
    heroBoxText: "Special Gift",
    heroMugText: "Sara",
    mug: "NISH GIFT",
    candle: "OUD & VANILLA",
    candleSub: "NISH CANDLE",
    plaque: "Your Name",
    plaqueYear: "2026",
    baby: "Welcome Baby",
    card: "Special Gift",
  },
  fr: {
    heroBoxText: "Cadeau Spécial",
    heroMugText: "Sara",
    mug: "NISH GIFT",
    candle: "OUD & VANILLA",
    candleSub: "NISH CANDLE",
    plaque: "Votre Nom",
    plaqueYear: "2026",
    baby: "Bienvenue Bébé",
    card: "Cadeau Spécial",
  },
};

export const NG_CATEGORIES: NgCategoryKey[] = [
  "all",
  "boxes",
  "engraving",
  "baby",
  "occasions",
  "candles",
  "cards",
];

export const NG_ALGERIA_WILAYAS: string[] = [
  "01 - أدرار", "02 - الشلف", "03 - الأغواط", "04 - أم البواقي", "05 - باتنة",
  "06 - بجاية", "07 - بسكرة", "08 - بشار", "09 - البليدة", "10 - البويرة",
  "11 - تمنراست", "12 - تبسة", "13 - تلمسان", "14 - تيارت", "15 - تيزي وزو",
  "16 - الجزائر", "17 - الجلفة", "18 - جيجل", "19 - سطيف", "20 - سعيدة",
  "21 - سكيكدة", "22 - سيدي بلعباس", "23 - عنابة", "24 - قالمة", "25 - قسنطينة",
  "26 - المدية", "27 - مستغانم", "28 - المسيلة", "29 - معسكر", "30 - ورقلة",
  "31 - وهران", "32 - البيض", "33 - إليزي", "34 - برج بوعريريج", "35 - بومرداس",
  "36 - الطارف", "37 - تندوف", "38 - تيسمسيلت", "39 - الوادي", "40 - خنشلة",
  "41 - سوق أهراس", "42 - تيبازة", "43 - ميلة", "44 - عين الدفلى", "45 - النعامة",
  "46 - عين تموشنت", "47 - غرداية", "48 - غليزان", "49 - تيميمون", "50 - برج باجي مختار",
  "51 - أولاد جلال", "52 - بني عباس", "53 - عين صالح", "54 - عين قزام", "55 - توقرت",
  "56 - جانت", "57 - المغير", "58 - المنيعة", "59 - أفلو", "60 - بريكة",
  "61 - القنطرة", "62 - بئر العاتر", "63 - العريشة", "64 - قصر الشلالة", "65 - عين وسارة",
  "66 - مسعد", "67 - قصر البخاري", "68 - بوسعادة", "69 - الأبيض سيدي الشيخ",
];

export const NG_BUILDER_BOXES: NgBuilderBox[] = [
  { id: "box-cream", label: { ar: "صندوق مخملي كريمي", en: "Cream Velvet Box", fr: "Coffret Velours Crème" }, priceDA: 2400, colorHex: "#F3ECE4", ribbonHex: "#A67C52" },
  { id: "box-black", label: { ar: "صندوق أسود ملكي", en: "Royal Black Box", fr: "Coffret Noir Royal" }, priceDA: 2800, colorHex: "#231F1D", ribbonHex: "#C9A96E" },
  { id: "box-blush", label: { ar: "صندوق وردي ناعم", en: "Soft Blush Box", fr: "Coffret Rose Poudré" }, priceDA: 2600, colorHex: "#F7E1E1", ribbonHex: "#A67C52" },
];

export const NG_RIBBON_COLORS: NgRibbonColor[] = [
  { id: "rib-gold", label: { ar: "ذهبي دافئ", en: "Warm Gold", fr: "Or Chaud" }, hex: "#A67C52" },
  { id: "rib-black", label: { ar: "أسود مخملي", en: "Velvet Black", fr: "Noir Velours" }, hex: "#231F1D" },
  { id: "rib-blush", label: { ar: "وردي باستيل", en: "Pastel Blush", fr: "Rose Pastel" }, hex: "#D4A5A5" },
  { id: "rib-ivory", label: { ar: "عاجي حريري", en: "Silk Ivory", fr: "Ivoire Soie" }, hex: "#E8E0D5" },
  { id: "rib-olive", label: { ar: "زيتوني هادئ", en: "Soft Olive", fr: "Olive Doux" }, hex: "#6B705C" },
];

export const NG_BUILDER_ITEMS: NgBuilderItem[] = [
  { id: "item-mug", label: { ar: "كوب سيراميك محفور بالاسم", en: "Engraved Ceramic Mug", fr: "Mug Céramique Gravé" }, priceDA: 2900, silhouette: "mug" },
  { id: "item-candle", label: { ar: "شمعة معطرة بالعود والفانيلا", en: "Oud & Vanilla Candle", fr: "Bougie Oud & Vanille" }, priceDA: 3400, silhouette: "candle" },
  { id: "item-prayer", label: { ar: "طقم صلاة فاخر مطرز", en: "Embroidered Prayer Mat Set", fr: "Coffret Prière Brodé" }, priceDA: 6500, silhouette: "prayer" },
  { id: "item-baby", label: { ar: "طقم مواليد قطني فاخر", en: "Luxury Cotton Baby Set", fr: "Coffret Bébé Coton" }, priceDA: 5900, silhouette: "baby" },
  { id: "item-plaque", label: { ar: "لوحة خشبية محفورة بالليزر", en: "Laser-Engraved Wood Plaque", fr: "Plaque Bois Gravée Laser" }, priceDA: 3800, silhouette: "plaque" },
];

export const NG_CARD_THEMES: NgCardTheme[] = [
  {
    id: "card-general",
    name: { ar: "تهنئة عامة", en: "Warm Wishes", fr: "Vœux Chaleureux" },
    defaultMsg: {
      ar: "كل عام وأنت بخير، أتمنى لك أياماً جميلة تشبه قلبك.",
      en: "Wishing you bright, joyful days as wonderful as your heart.",
      fr: "Je vous souhaite des journées aussi douces et lumineuses que votre cœur.",
    },
  },
  {
    id: "card-baby",
    name: { ar: "مواليد جدد", en: "New Baby", fr: "Naissance" },
    defaultMsg: {
      ar: "مبارك المولود الجديد، جعله الله من الصالحين وقرة عين لكم.",
      en: "Congratulations on your little one, wishing them a lifetime of joy.",
      fr: "Félicitations pour la naissance de votre petit ange.",
    },
  },
  {
    id: "card-grad",
    name: { ar: "تخرج ونجاح", en: "Graduation", fr: "Diplôme" },
    defaultMsg: {
      ar: "ألف مبروك التخرج، فخورون بإنجازك ونتمنى لك مستقبلاً مشرقاً.",
      en: "Congratulations on graduating! So proud of your bright future ahead.",
      fr: "Félicitations pour votre diplôme et ce magnifique accomplissement.",
    },
  },
  {
    id: "card-bday",
    name: { ar: "عيد ميلاد", en: "Birthday", fr: "Anniversaire" },
    defaultMsg: {
      ar: "عيد ميلاد سعيد، سنة جديدة مليئة بالحب والسعادة والنجاح.",
      en: "Happy Birthday! May your new year be filled with love and success.",
      fr: "Joyeux anniversaire, plein d'amour, de bonheur et de réussite.",
    },
  },
];

export const NG_ENGRAVING_SHORTCUTS: NgShortcut[] = [
  {
    id: "eng-mug",
    title: { ar: "حفر على كوب سيراميك", en: "Ceramic Mug Engraving", fr: "Gravure sur Mug" },
    sub: { ar: "اسم أو عبارة قصيرة دائمة", en: "Permanent name or short quote", fr: "Nom ou citation permanente" },
    priceDA: 2900,
    silhouette: "mug",
  },
  {
    id: "eng-wood",
    title: { ar: "حفر على منتجات خشبية", en: "Wooden Gift Engraving", fr: "Gravure sur Bois" },
    sub: { ar: "لوحات، صناديق، ومباخر", en: "Plaques, boxes & keepsakes", fr: "Plaques, coffrets & objets" },
    priceDA: 3800,
    silhouette: "plaque",
  },
  {
    id: "eng-photo",
    title: { ar: "طباعة صورة تذكارية", en: "Memory Card Print", fr: "Impression Souvenir" },
    sub: { ar: "إطار فاخر بجودة طباعة عالية", en: "Thick cotton card & wax seal", fr: "Papier coton & sceau de cire" },
    priceDA: 3200,
    silhouette: "card",
  },
  {
    id: "eng-name",
    title: { ar: "طباعة اسم على التغليف", en: "Box Name Foiling", fr: "Prénom sur Coffret" },
    sub: { ar: "رقائق ذهبية أو فضية على الصندوق", en: "Gold or silver foil on lid", fr: "Dorure or ou argent sur le couvercle" },
    priceDA: 1200,
    silhouette: "box",
  },
];

export const NG_PRODUCTS: NgProduct[] = [
  {
    id: "ng-01",
    title: {
      ar: "بوكس الذكرى الملكي — كوب محفور وشمعة عود",
      en: "Royal Keepsake Box — Engraved Mug & Oud Candle",
      fr: "Coffret Souvenir Royal — Mug Gravé & Bougie Oud",
    },
    category: "boxes",
    priceDA: 7900,
    originalPriceDA: 8900,
    badge: { ar: "الأكثر مبيعاً", en: "Bestseller", fr: "Best-seller" },
    silhouette: "box",
    swatches: ["#F3ECE4", "#231F1D", "#F7E1E1"],
    ribbonColorHex: "#A67C52",
    description: {
      ar: "صندوق مخملي فاخر يحتوي على كوب سيراميك محفور بالاسم وشمعة معطرة برائحة العود والفانيلا مع بطاقة إهداء مخصصة.",
      en: "Velvet gift box with a custom-engraved ceramic mug, oud & vanilla candle, and personalized card.",
      fr: "Coffret velours avec mug céramique gravé, bougie oud & vanille et carte personnalisée.",
    },
    allowsEngraving: true,
  },
  {
    id: "ng-02",
    title: {
      ar: "كوب سيراميك مات محفور بالليزر",
      en: "Laser-Engraved Matte Ceramic Mug",
      fr: "Mug Céramique Mat Gravé Laser",
    },
    category: "engraving",
    priceDA: 2900,
    originalPriceDA: null,
    badge: { ar: "تخصيص", en: "Custom", fr: "Personnalisé" },
    silhouette: "mug",
    swatches: ["#FFFFFF", "#231F1D", "#E8E0D5", "#D4A5A5"],
    ribbonColorHex: "#A67C52",
    description: {
      ar: "كوب سيراميك ناعم الملمس مقاوم للخدش مع حفر ليزر دقيق للاسم أو التاريخ بالخط العربي أو اللاتيني.",
      en: "Scratch-resistant matte ceramic mug with precision laser engraving in Arabic or Latin script.",
      fr: "Mug en céramique mate avec gravure laser de précision en arabe ou latin.",
    },
    allowsEngraving: true,
  },
  {
    id: "ng-03",
    title: {
      ar: "شمعة العود والفانيلا الفاخرة",
      en: "Oud & Vanilla Luxury Candle",
      fr: "Bougie Luxe Oud & Vanille",
    },
    category: "candles",
    priceDA: 3400,
    originalPriceDA: 3900,
    badge: { ar: "عرض", en: "Offer", fr: "Offre" },
    silhouette: "candle",
    swatches: ["#F4EFEA", "#231F1D", "#C9B29B"],
    ribbonColorHex: "#A67C52",
    description: {
      ar: "شمع صويا طبيعي 100% يدوم حتى 45 ساعة برائحة العود الأبيض والفانيلا الدافئة داخل إناء زجاجي أنيق.",
      en: "100% natural soy wax burning up to 45 hours with warm white oud and vanilla notes.",
      fr: "Cire de soja 100% naturelle, 45h de combustion aux notes d'oud blanc et vanille.",
    },
    allowsEngraving: true,
  },
  {
    id: "ng-04",
    title: {
      ar: "طقم مواليد قطني ناعم مع خشخيشة خشب",
      en: "Organic Baby Set with Wooden Rattle",
      fr: "Coffret Bébé Coton & Hochet Bois",
    },
    category: "baby",
    priceDA: 6800,
    originalPriceDA: null,
    badge: { ar: "جديد", en: "New", fr: "Nouveau" },
    silhouette: "baby",
    swatches: ["#F7E1E1", "#E2ECE9", "#F4EFEA"],
    ribbonColorHex: "#A67C52",
    description: {
      ar: "طقم استقبال مواليد مكون من بطانية قطن عضوي، مريلة مطرزة بالاسم، وخشخيشة خشبية آمنة داخل صندوق إهداء.",
      en: "Organic cotton baby blanket, embroidered bib, and safe wooden rattle in a keepsake box.",
      fr: "Couverture en coton bio, bavoir brodé et hochet en bois dans un coffret cadeau.",
    },
    allowsEngraving: true,
  },
  {
    id: "ng-05",
    title: {
      ar: "لوحة خشبية محفورة بتصميم خاص",
      en: "Custom Engraved Walnut Wood Plaque",
      fr: "Plaque en Bois de Noyer Gravée",
    },
    category: "engraving",
    priceDA: 3800,
    originalPriceDA: null,
    badge: { ar: "حفر ليزر", en: "Laser", fr: "Gravure" },
    silhouette: "plaque",
    swatches: ["#C8A988", "#8C6239", "#4A3222"],
    ribbonColorHex: "#A67C52",
    description: {
      ar: "لوحة من خشب الجوز الطبيعي مع قاعدة مكتبية أنيقة، مثالية لحفر الأسماء والتواريخ الخاصة أو عبارات الإهداء.",
      en: "Natural walnut plaque with desk stand, perfect for engraved names, dates, and quotes.",
      fr: "Plaque en noyer naturel avec socle, idéale pour noms, dates et dédicaces.",
    },
    allowsEngraving: true,
  },
  {
    id: "ng-06",
    title: {
      ar: "طقم صلاة فاخر مطرز بالاسم",
      en: "Luxury Embroidered Prayer Mat Set",
      fr: "Coffret Tapis de Prière Brodé",
    },
    category: "occasions",
    priceDA: 7500,
    originalPriceDA: 8400,
    badge: { ar: "مميز", en: "Featured", fr: "Sélection" },
    silhouette: "prayer",
    swatches: ["#F4EFEA", "#D4A5A5", "#6B705C", "#231F1D"],
    ribbonColorHex: "#A67C52",
    description: {
      ar: "سجادة صلاة مخملية مبطنة مع سبحة كريستال وتطريز ذهبي للاسم، مقدمة في صندوق إهداء فاخر مناسب لرمضان والأعياد.",
      en: "Padded velvet prayer mat with crystal tasbih and gold name embroidery in a gift box.",
      fr: "Tapis en velours rembourré avec tasbih cristal et broderie dorée en coffret.",
    },
    allowsEngraving: true,
  },
  {
    id: "ng-07",
    title: {
      ar: "بطاقة إهداء فاخرة بختم الشمع الذهبي",
      en: "Wax-Sealed Cotton Gift Card",
      fr: "Carte Cadeau Sceau de Cire Doré",
    },
    category: "cards",
    priceDA: 850,
    originalPriceDA: null,
    badge: null,
    silhouette: "card",
    swatches: ["#FCFBF8", "#F7E1E1", "#231F1D"],
    ribbonColorHex: "#A67C52",
    description: {
      ar: "ورق قطني سميك 350gsm مع ظرف مبطن وختم شمع ذهبي، نكتب فيها رسالتك الخاصة بخط أنيق ومرتب.",
      en: "350gsm cotton paper with lined envelope and gold wax seal, hand-inscribed with your note.",
      fr: "Papier coton 350g, enveloppe doublée et sceau de cire doré avec votre message.",
    },
    allowsEngraving: true,
  },
  {
    id: "ng-08",
    title: {
      ar: "بوكس التخرج الفاخر — إصدار خاص",
      en: "Graduation Luxury Box — Special Edition",
      fr: "Coffret Diplôme Luxe — Édition Spéciale",
    },
    category: "occasions",
    priceDA: 9200,
    originalPriceDA: null,
    badge: { ar: "الأكثر طلباً", en: "Popular", fr: "Populaire" },
    silhouette: "box",
    swatches: ["#231F1D", "#F3ECE4"],
    ribbonColorHex: "#C9A96E",
    description: {
      ar: "تشكيلة احتفالية للخريجين تشمل كوب سيراميك محفور، لوحة تذكارية بالاسم والتاريخ، شمعة معطرة، وبطاقة تهنئة.",
      en: "Celebration set with engraved mug, keepsake plaque, scented candle, and greeting card.",
      fr: "Coffret célébration : mug gravé, plaque souvenir, bougie parfumée et carte.",
    },
    allowsEngraving: true,
  },
  {
    id: "ng-09",
    title: {
      ar: "معطر جو ومنزل برائحة العنبر والورد",
      en: "Amber & Rose Home Fragrance Mist",
      fr: "Brume d'Intérieur Ambre & Rose",
    },
    category: "candles",
    priceDA: 3900,
    originalPriceDA: null,
    badge: { ar: "جديد", en: "New", fr: "Nouveau" },
    silhouette: "candle",
    swatches: ["#E8E0D5", "#D4A5A5"],
    ribbonColorHex: "#231F1D",
    description: {
      ar: "تركيبة عطرية فاخرة تمنح المنزل أجواء دافئة وراقية تدوم طويلاً، مع تغليف أنيق جاهز للإهداء.",
      en: "Long-lasting warm amber & rose fragrance mist wrapped ready for gifting.",
      fr: "Brume raffinée ambre & rose longue tenue dans un emballage prêt à offrir.",
    },
    allowsEngraving: false,
  },
  {
    id: "ng-10",
    title: {
      ar: "صندوق إهداء وردي مع شريطة ساتان",
      en: "Blush Gift Box with Satin Ribbon",
      fr: "Coffret Cadeau Rose & Ruban Satin",
    },
    category: "boxes",
    priceDA: 2600,
    originalPriceDA: null,
    badge: null,
    silhouette: "box",
    swatches: ["#F7E1E1", "#F3ECE4", "#231F1D"],
    ribbonColorHex: "#A67C52",
    description: {
      ar: "صندوق هدايا مقوى مبطن بورق الحرير الفاخر مع شريطة ساتان قابلة للتخصيص بالاسم.",
      en: "Rigid keepsake box lined with silk tissue paper and customizable satin ribbon.",
      fr: "Coffret rigide doublé de papier de soie avec ruban satin personnalisable.",
    },
    allowsEngraving: true,
  },
  {
    id: "ng-11",
    title: {
      ar: "بطانية مواليد مطرزة بالاسم",
      en: "Embroidered Baby Swaddle Blanket",
      fr: "Couverture Bébé Brodée au Prénom",
    },
    category: "baby",
    priceDA: 4500,
    originalPriceDA: 5200,
    badge: { ar: "تخفيض", en: "Sale", fr: "Promo" },
    silhouette: "baby",
    swatches: ["#E2ECE9", "#F7E1E1", "#F4EFEA"],
    ribbonColorHex: "#A67C52",
    description: {
      ar: "بطانية فائقة النعومة مناسبة لبشرة المواليد الحساسة، مع إمكانية تطريز اسم المولود باللون الذهبي أو الأبيض.",
      en: "Ultra-soft swaddle gentle on newborn skin with optional gold or white name embroidery.",
      fr: "Couverture ultra-douce pour peau sensible avec broderie prénom or ou blanc.",
    },
    allowsEngraving: true,
  },
  {
    id: "ng-12",
    title: {
      ar: "مجموعة بطاقات المناسبات (4 قطع)",
      en: "Occasion Cards Set (4 Pieces)",
      fr: "Lot de 4 Cartes d'Occasion",
    },
    category: "cards",
    priceDA: 2100,
    originalPriceDA: null,
    badge: null,
    silhouette: "card",
    swatches: ["#F4EFEA", "#F7E1E1"],
    ribbonColorHex: "#A67C52",
    description: {
      ar: "أربع بطاقات إهداء بتصاميم فاخرة لمختلف المناسبات (عيد ميلاد، تخرج، مولود، تهنئة عامة) مع أظرف فاخرة.",
      en: "Four luxury occasion cards (birthday, graduation, baby, wishes) with lined envelopes.",
      fr: "Quatre cartes raffinées (anniversaire, diplôme, naissance, vœux) avec enveloppes.",
    },
    allowsEngraving: false,
  },
];

export const NG_REVIEWS: NgReview[] = [
  {
    id: 1,
    name: { ar: "سارة ب.", en: "Sara B.", fr: "Sara B." },
    wilaya: { ar: "الجزائر العاصمة", en: "Algiers", fr: "Alger" },
    text: {
      ar: "التغليف كان يفوق الوصف! طلبت بوكس تخرج لأختي مع حفر الاسم على الكوب، وصل في نفس اليوم وكان شكله جداً راقي.",
      en: "The packaging exceeded expectations! Ordered a graduation box with engraved mug — delivered same day and stunning.",
      fr: "L'emballage est magnifique ! Coffret diplôme avec mug gravé livré le jour même.",
    },
    rating: 5,
  },
  {
    id: 2,
    name: { ar: "أمين م.", en: "Amine M.", fr: "Amine M." },
    wilaya: { ar: "قسنطينة", en: "Constantine", fr: "Constantine" },
    text: {
      ar: "أفضل متجر هدايا تعاملت معه في الجزائر. دقة الحفر على اللوحة الخشبية ممتازة وخدمة الدفع عند الاستلام مريحة جداً.",
      en: "Best gift boutique in Algeria. Laser wood engraving precision is amazing and COD is effortless.",
      fr: "Meilleure boutique cadeau en Algérie. Gravure bois précise et paiement à la livraison très pratique.",
    },
    rating: 5,
  },
  {
    id: 3,
    name: { ar: "نور الهدى خ.", en: "Nour K.", fr: "Nour K." },
    wilaya: { ar: "وهران", en: "Oran", fr: "Oran" },
    text: {
      ar: "طلبت طقم مواليد هدية لصديقتي مع ميزة إرسال كهدية بدون إظهار السعر. الفكرة رائعة ووصلت البوكس بعطر ناعم يفتح النفس.",
      en: "Sent a baby set with the price-free gift mode. Beautiful presentation and lovely subtle fragrance.",
      fr: "Coffret bébé envoyé en mode cadeau sans prix. Présentation superbe et parfum délicat.",
    },
    rating: 5,
  },
];

export const NG_BUILDER_STEPS = [1, 2, 3, 4] as const;

export function ngFormatDA(value: number): string {
  return `${Math.round(value).toLocaleString("en-US")} DA`;
}

export function ngFormatNegDA(value: number): string {
  return `- ${ngFormatDA(value)}`;
}

export function ngIsDarkColor(hex: string): boolean {
  const upper = hex.toUpperCase();
  return upper === "#231F1D" || upper === "#4A3222" || upper === "#6B705C";
}

export function ngSwatchStyle(hex: string): CSSProperties {
  return { backgroundColor: hex };
}

export function ngProgressStyle(percent: number): CSSProperties {
  return { width: `${Math.max(0, Math.min(100, percent))}%` };
}

export function ngJoinToast(pre: string, title: string, post: string): string {
  return `${pre} "${title}" ${post}`;
}

export function ngCardNote(themeName: string, msg: string): string {
  return `${themeName} — ${msg.slice(0, 60)}`;
}

export function ngCustomBoxTitle(prefix: string, itemName: string): string {
  return `${prefix}: ${itemName}`;
}

export function ngPriceTag(name: string, priceDA: number): string {
  return `${name} (${ngFormatDA(priceDA)})`;
}

export function ngStepLabel(stepNum: number, label: string): string {
  return `${stepNum}. ${label}`;
}

export function ngEngravingPlaceholder(label: string, val: string): string {
  return `${label}: ${val}`;
}

export function ngCatBtnClass(active: boolean): string {
  return active ? "ng-cat-active" : "ng-cat-idle";
}

export function ngSwatchBtnClass(active: boolean): string {
  return active ? "ng-swatch-active" : "ng-swatch-idle";
}

export function ngRibbonBtnClass(active: boolean): string {
  return active ? "ng-ribbon-active" : "ng-ribbon-idle";
}

export function ngStepBtnClass(current: number, step: number): string {
  if (current === step) return "ng-step-active";
  return current > step ? "ng-step-done" : "ng-step-idle";
}

export function ngOptionBtnClass(active: boolean): string {
  return active ? "ng-option-active" : "ng-option-idle";
}

export function ngDeliveryBtnClass(active: boolean): string {
  return active ? "ng-delivery-active" : "ng-delivery-idle";
}

export function ngHeartClass(isFav: boolean): string {
  return isFav ? "fill-current ng-text-gold" : "ng-text-mid";
}

export function ngAlignClass(isRTL: boolean): string {
  return isRTL ? "text-right" : "text-left";
}

export function ngDrawerSideClass(isRTL: boolean): string {
  return isRTL ? "justify-end" : "justify-end";
}

export function ngBadgeStartPosClass(isRTL: boolean): string {
  return isRTL ? "right-3" : "left-3";
}

export function ngBadgeEndPosClass(isRTL: boolean): string {
  return isRTL ? "left-3" : "right-3";
}

export function ngInputIconPosClass(isRTL: boolean): string {
  return isRTL ? "right-3.5" : "left-3.5";
}

export function ngInputClearPosClass(isRTL: boolean): string {
  return isRTL ? "left-3.5" : "right-3.5";
}

export function ngGenerateOrderRef(): string {
  return `NG-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function ngLoadWishlist(): string[] {
  try {
    const saved = localStorage.getItem(NG_WISHLIST_KEY);
    return saved ? (JSON.parse(saved) as string[]) : [];
  } catch {
    return [];
  }
}

export function ngSaveWishlist(ids: string[]): void {
  try {
    localStorage.setItem(NG_WISHLIST_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

export function ngLoadCart(): NgCartItem[] {
  try {
    const saved = localStorage.getItem(NG_CART_KEY);
    return saved ? (JSON.parse(saved) as NgCartItem[]) : [];
  } catch {
    return [];
  }
}

export function ngSaveCart(items: NgCartItem[]): void {
  try {
    localStorage.setItem(NG_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}
