import { formatAmount } from "@/theme/utils/money";
import type { CSSProperties } from "react";

export type CyCurrency = "DZD" | "EGP";
export type CyCategory = "all" | "sunglasses" | "eyeglasses" | "lenses" | "watches" | "sale";
export type CyShape = "square" | "aviator" | "cateye" | "round" | "lens" | "watch";
export type CyDeliveryType = "domicile" | "stopdesk";
export type CyPaymentMethod = "cod" | "card";
export type CyLocale = "ar" | "en" | "fr";

export interface CySwatch {
  name: string;
  frame?: string;
  lens?: string;
  accent?: string;
  iris?: string;
  outer?: string;
  inner?: string;
}

export interface CyProduct {
  id: string;
  brand: string;
  title: string;
  category: Exclude<CyCategory, "all" | "sale">;
  lensSubtype?: "colored" | "clear";
  shape: CyShape;
  priceEGP: number;
  oldPriceEGP: number | null;
  priceDZD: number;
  oldPriceDZD: number | null;
  rating: number;
  reviewsCount: number;
  inStock: boolean;
  typeLabel: string;
  description: string;
  swatches: CySwatch[];
}

export interface CyCartItem {
  key: string;
  id: string;
  swatchIdx: number;
  swatchName: string;
  option: string;
  qty: number;
}

export interface CyHeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  cta: string;
  targetCategory: Exclude<CyCategory, "all" | "sale">;
  productIndex: number;
}

export interface CyQuickFilter {
  id: string;
  label: string;
  filterType: "shape" | "category" | "lensSubtype";
  value: string;
}

export interface CyChatMessage {
  from: "bot" | "user";
  text: string;
}

export interface CyOrderConfirmation {
  ref: string;
  name: string;
  phone: string;
  location: string;
  total: string;
}

export const CY_WISHLIST_KEY = "cocyta_wishlist_v1";
export const CY_CART_KEY = "cocyta_cart_v1";
export const CY_PROMO_CODE = "COCYTA10";
export const CY_DEFAULT_WILAYA_INDEX = 15;
export const CY_FREE_SHIPPING_DZD = 10000;
export const CY_FREE_SHIPPING_EGP = 1500;
export const CY_DOMICILE_FEE_DZD = 600;
export const CY_STOPDESK_FEE_DZD = 400;
export const CY_EGP_DELIVERY_FEE = 75;

export const CY_SVG_SHADOW_HEX = "#111111";
export const CY_SVG_BLACK_HEX = "#000000";
export const CY_SVG_WHITE_HEX = "#FFFFFF";
export const CY_SVG_RIM_BORDER = "#E5E5E5";
export const CY_SVG_DEFAULT_IRIS = "#4A7DA8";
export const CY_SVG_DEFAULT_OUTER = "#1E3A5F";
export const CY_SVG_DEFAULT_INNER = "#93C5FD";
export const CY_SVG_DEFAULT_METAL = "#C0C5CE";
export const CY_SVG_DEFAULT_DIAL = "#141414";
export const CY_SVG_DEFAULT_ACCENT = "#C5A059";
export const CY_SVG_DEFAULT_LENS = "#27272A";
export const CY_SVG_FONT = "'Inter', sans-serif";
export const CY_SVG_WATCH_BRAND = "COCYTA";

export const CY_LENS_POWERS = ["0.00 (تجميلية)", "-1.00", "-1.50", "-2.00", "-2.50", "-3.00"];
export const CY_FRAME_SIZES = ["52-18-140 (صغير)", "55-18-145 (متوسط)", "58-17-145 (كبير)"];

export const CY_ALGERIA_WILAYAS: string[] = [
  "01 - Adrar / أدرار", "02 - Chlef / الشلف", "03 - Laghouat / الأغواط",
  "04 - Oum El Bouaghi / أم البواقي", "05 - Batna / باتنة", "06 - Béjaïa / بجاية",
  "07 - Biskra / بسكرة", "08 - Béchar / بشار", "09 - Blida / البليدة",
  "10 - Bouira / البويرة", "11 - Tamanrasset / تمنراست", "12 - Tébessa / تبسة",
  "13 - Tlemcen / تلمسان", "14 - Tiaret / تيارت", "15 - Tizi Ouzou / تيزي وزو",
  "16 - Alger / الجزائر العاصمة", "17 - Djelfa / الجلفة", "18 - Jijel / جيجل",
  "19 - Sétif / سطيف", "20 - Saïda / سعيدة", "21 - Skikda / سكيكدة",
  "22 - Sidi Bel Abbès / سيدي بلعباس", "23 - Annaba / عنابة", "24 - Guelma / قالمة",
  "25 - Constantine / قسنطينة", "26 - Médéa / المدية", "27 - Mostaganem / مستغانم",
  "28 - M'Sila / المسيلة", "29 - Mascara / معسكر", "30 - Ouargla / ورقلة",
  "31 - Oran / وهران", "32 - El Bayadh / البيض", "33 - Illizi / إليزي",
  "34 - Bordj Bou Arréridj / برج بوعريريج", "35 - Boumerdès / بومرداس",
  "36 - El Tarf / الطارف", "37 - Tindouf / تندوف", "38 - Tissemsilt / تيسمسيلت",
  "39 - El Oued / الوادي", "40 - Khenchela / خنشلة", "41 - Souk Ahras / سوق أهراس",
  "42 - Tipaza / تيبازة", "43 - Mila / ميلة", "44 - Aïn Defla / عين الدفلى",
  "45 - Naâma / النعامة", "46 - Aïn Témouchent / عين تموشنت", "47 - Ghardaïa / غرداية",
  "48 - Relizane / غليزان", "49 - Timimoun / تيميمون", "50 - Bordj Badji Mokhtar / برج باجي مختار",
  "51 - Ouled Djellal / أولاد جلال", "52 - Béni Abbès / بني عباس",
  "53 - In Salah / عين صالح", "54 - In Guezzam / عين قزام", "55 - Touggourt / توقرت",
  "56 - Djanet / جانت", "57 - El M'Ghair / المغير", "58 - El Meniaa / المنيعة",
  "59 - Aflou / أفلو", "60 - Barika / بريكة", "61 - El Kantara / القنطرة",
  "62 - Bir El Ater / بئر العاتر", "63 - El Aricha / العريشة", "64 - Ksar Chellala / قصر الشلالة",
  "65 - Aïn Oussera / عين وسارة", "66 - Messaad / مسعد", "67 - Ksar El Boukhari / قصر البخاري",
  "68 - Bou Saâda / بوسعادة", "69 - El Abiodh Sidi Cheikh / الأبيض سيدي الشيخ",
];

export const CY_NAV_ITEMS: Array<{ id: CyCategory; label: string }> = [
  { id: "all", label: "الرئيسية" },
  { id: "sunglasses", label: "نظارات شمس" },
  { id: "eyeglasses", label: "نظارات نظر" },
  { id: "lenses", label: "عدسات لاصقة" },
  { id: "watches", label: "ساعات" },
  { id: "sale", label: "عروض وتخفيضات" },
];

export const CY_QUICK_CATEGORIES: CyQuickFilter[] = [
  { id: "aviator", label: "أفياتور", filterType: "shape", value: "aviator" },
  { id: "square", label: "مربعة", filterType: "shape", value: "square" },
  { id: "cateye", label: "كات آي", filterType: "shape", value: "cateye" },
  { id: "round", label: "دائرية", filterType: "shape", value: "round" },
  { id: "eyeglasses", label: "نظارات طبية", filterType: "category", value: "eyeglasses" },
  { id: "colored", label: "عدسات ملونة", filterType: "lensSubtype", value: "colored" },
  { id: "clear", label: "عدسات شفافة", filterType: "lensSubtype", value: "clear" },
  { id: "watches", label: "ساعات", filterType: "category", value: "watches" },
];

export const CY_HERO_SLIDES: CyHeroSlide[] = [
  {
    id: "slide-1",
    eyebrow: "تخفيضات الموسم الكبرى • حتى 70%",
    title: "أناقة النظارات الفاخرة",
    subtitle: "تشكيلة حصرية من Tom Ford، Cartier، Dior و Swarovski بضمان الأصالة 100%.",
    cta: "تسوق النظارات الآن",
    targetCategory: "sunglasses",
    productIndex: 0,
  },
  {
    id: "slide-2",
    eyebrow: "الأكثر مبيعاً • عرض خاص",
    title: "راي بان 5 في 1 Clip-On",
    subtitle: "إطار طبي + 5 عدسات شمسية مغناطيسية مستقطبة لحماية متكاملة في كل الأوقات.",
    cta: "اطلب العرض الآن",
    targetCategory: "sunglasses",
    productIndex: 1,
  },
  {
    id: "slide-3",
    eyebrow: "إيطاليا • Desio Attitude",
    title: "عدسات ملونة بجاذبية طبيعية",
    subtitle: "درجات Romantic Blue و Delicious Honey و Precious Grey براحة وترطيب طوال اليوم.",
    cta: "اكتشفي الألوان",
    targetCategory: "lenses",
    productIndex: 7,
  },
];

export const CY_PRODUCTS: CyProduct[] = [
  {
    id: "cy-01",
    brand: "TOM FORD",
    title: "نظارة شمس توم فورد TF0321 الفاخرة",
    category: "sunglasses",
    shape: "square",
    priceEGP: 3750,
    oldPriceEGP: 5500,
    priceDZD: 18500,
    oldPriceDZD: 26500,
    rating: 4.9,
    reviewsCount: 124,
    inStock: true,
    typeLabel: "عدسات مستقطبة UV400",
    description: "تصميم مربع أيقوني من توم فورد بحماية كاملة من الأشعة فوق البنفسجية ومفصلات ذهبية مصقولة.",
    swatches: [
      { name: "أسود / رمادي", frame: "#141414", lens: "#27272A", accent: "#C5A059" },
      { name: "هافانا / بني", frame: "#5C3A21", lens: "#4A311D", accent: "#C5A059" },
      { name: "ذهبي / أخضر", frame: "#C5A059", lens: "#1B4332", accent: "#E5C57F" },
    ],
  },
  {
    id: "cy-02",
    brand: "RAY-BAN",
    title: "نظارة راي بان 5 في 1 Clip-On TR2337 مستقطبة",
    category: "sunglasses",
    shape: "square",
    priceEGP: 1575,
    oldPriceEGP: 2800,
    priceDZD: 7900,
    oldPriceDZD: 13500,
    rating: 4.8,
    reviewsCount: 286,
    inStock: true,
    typeLabel: "5 عدسات مغناطيسية مستقطبة",
    description: "إطار طبي عملي مع 5 عدسات شمسية مغناطيسية قابلة للتبديل السريع تشمل عدسة الرؤية الليلية الصفراء.",
    swatches: [
      { name: "أسود مطفي", frame: "#1C1C1E", lens: "#2C2C2E", accent: "#9CA3AF" },
      { name: "رمادي شفاف", frame: "#52525B", lens: "#1D4ED8", accent: "#D4D4D8" },
      { name: "أزرق ليلي", frame: "#1E293B", lens: "#B45309", accent: "#C5A059" },
    ],
  },
  {
    id: "cy-03",
    brand: "CARTIER",
    title: "نظارة شمس كارتييه CT0426 إطار ذهبي فاخر",
    category: "sunglasses",
    shape: "aviator",
    priceEGP: 1760,
    oldPriceEGP: 4200,
    priceDZD: 14500,
    oldPriceDZD: 24000,
    rating: 5.0,
    reviewsCount: 94,
    inStock: true,
    typeLabel: "أفياتور معدني مطلي بالذهب",
    description: "فخامة باريسية خالدة بإطار معدني خفيف الوزن مطلي بلون الذهب الفاخر وعدسات متدرجة عالية الوضوح.",
    swatches: [
      { name: "ذهبي / بني متدرج", frame: "#C5A059", lens: "#6B4423", accent: "#E5C57F" },
      { name: "فضي / رمادي", frame: "#A1A1AA", lens: "#3F3F46", accent: "#E4E4E7" },
      { name: "ذهبي / أزرق", frame: "#C5A059", lens: "#1E3A8A", accent: "#E5C57F" },
    ],
  },
  {
    id: "cy-04",
    brand: "SWAROVSKI",
    title: "نظارة شمس سواروفسكي SK0095 كات آي",
    category: "sunglasses",
    shape: "cateye",
    priceEGP: 3100,
    oldPriceEGP: 4900,
    priceDZD: 16200,
    oldPriceDZD: 25000,
    rating: 4.9,
    reviewsCount: 78,
    inStock: true,
    typeLabel: "كات آي مرصّعة بالكريستال",
    description: "تصميم أنثوي راقٍ على شكل عين القطة مع لمسات كريستال متلألئة على الذراعين وحماية كاملة من الشمس.",
    swatches: [
      { name: "أسود لامع", frame: "#111111", lens: "#27272A", accent: "#E5E7EB" },
      { name: "عنابي ملكي", frame: "#6B1D2F", lens: "#4A1523", accent: "#C5A059" },
      { name: "روز جولد", frame: "#B76E79", lens: "#5A3D31", accent: "#F3D1C6" },
    ],
  },
  {
    id: "cy-05",
    brand: "DIOR",
    title: "إطار نظارة نظر ديور OLD6085 الطبي",
    category: "eyeglasses",
    shape: "round",
    priceEGP: 1250,
    oldPriceEGP: 2200,
    priceDZD: 8900,
    oldPriceDZD: 14500,
    rating: 4.7,
    reviewsCount: 65,
    inStock: true,
    typeLabel: "إطار طبي خفيف أسيتات",
    description: "إطار دائري عصري مناسب لعدسات النظر والحماية من الضوء الأزرق، يتميز بخفة فائقة وراحة طوال اليوم.",
    swatches: [
      { name: "أسود / ذهبي", frame: "#18181B", lens: "#E0F2FE", accent: "#C5A059" },
      { name: "هافانا دافئ", frame: "#78350F", lens: "#E0F2FE", accent: "#C5A059" },
      { name: "شفاف كريستال", frame: "#CBD5E1", lens: "#E0F2FE", accent: "#94A3B8" },
    ],
  },
  {
    id: "cy-06",
    brand: "DIOR",
    title: "إطار نظارة نظر ديور OLD2016 كات آي",
    category: "eyeglasses",
    shape: "cateye",
    priceEGP: 1250,
    oldPriceEGP: 2400,
    priceDZD: 8500,
    oldPriceDZD: 14000,
    rating: 4.8,
    reviewsCount: 52,
    inStock: true,
    typeLabel: "إطار طبي أنيق كات آي",
    description: "تصميم أنيق يبرز ملامح الوجه مع إمكانية تركيب عدسات طبية أو عدسات Blue-Cut لحماية العين من الشاشات.",
    swatches: [
      { name: "ذهبي ناعم", frame: "#C5A059", lens: "#E0F2FE", accent: "#E5C57F" },
      { name: "أسود كلاسيكي", frame: "#111111", lens: "#E0F2FE", accent: "#C5A059" },
      { name: "وردي شفاف", frame: "#D69CA6", lens: "#E0F2FE", accent: "#C5A059" },
    ],
  },
  {
    id: "cy-07",
    brand: "DESIO",
    title: "عدسات ديزيو أتيتيود لونين - Romantic Blue",
    category: "lenses",
    lensSubtype: "colored",
    shape: "lens",
    priceEGP: 850,
    oldPriceEGP: 1200,
    priceDZD: 5200,
    oldPriceDZD: 7200,
    rating: 4.9,
    reviewsCount: 318,
    inStock: true,
    typeLabel: "عدسات ملونة إيطالية ربع سنوية",
    description: "عدسات إيطالية فاخرة تمنحك لون أزرق رومانسي طبيعي بحدقة مزدوجة التدرج ونفاذية أكسجين عالية.",
    swatches: [
      { name: "Romantic Blue", iris: "#4A7DA8", outer: "#1E3A5F", inner: "#93C5FD" },
      { name: "Ice Blue", iris: "#7AB3D4", outer: "#2B5B84", inner: "#E0F2FE" },
      { name: "Ocean Deep", iris: "#2E5B7C", outer: "#0F2A44", inner: "#7DD3FC" },
    ],
  },
  {
    id: "cy-08",
    brand: "DESIO",
    title: "عدسات ديزيو أتيتيود لونين - Delicious Honey",
    category: "lenses",
    lensSubtype: "colored",
    shape: "lens",
    priceEGP: 850,
    oldPriceEGP: 1200,
    priceDZD: 5200,
    oldPriceDZD: 7200,
    rating: 4.9,
    reviewsCount: 412,
    inStock: true,
    typeLabel: "عدسات ملونة إيطالية ربع سنوية",
    description: "الدرجة الأكثر مبيعاً من ديزيو؛ عسلي دافئ ينسجم بسلاسة مع العيون الداكنة لإطلالة طبيعية ساحرة.",
    swatches: [
      { name: "Delicious Honey", iris: "#B58442", outer: "#5C3D1A", inner: "#FDE68A" },
      { name: "Warm Hazel", iris: "#9A6B37", outer: "#4A311D", inner: "#FCD34D" },
      { name: "Golden Amber", iris: "#C89232", outer: "#6B4423", inner: "#FEF08A" },
    ],
  },
  {
    id: "cy-09",
    brand: "DESIO",
    title: "عدسات ديزيو أتيتيود 3 ألوان - Precious Grey",
    category: "lenses",
    lensSubtype: "colored",
    shape: "lens",
    priceEGP: 850,
    oldPriceEGP: 1250,
    priceDZD: 5200,
    oldPriceDZD: 7500,
    rating: 4.8,
    reviewsCount: 195,
    inStock: true,
    typeLabel: "عدسات ملونة ثلاثية الأبعاد",
    description: "مزيج ثلاثي الألوان يجمع بين الرمادي اللؤلؤي ولمسة عسلية ناعمة في المركز لإشراقة طبيعية جذابة.",
    swatches: [
      { name: "Precious Grey", iris: "#7E8790", outer: "#374151", inner: "#D6B88D" },
      { name: "Misty Grey", iris: "#9CA3AF", outer: "#4B5563", inner: "#E5E7EB" },
      { name: "Platinum", iris: "#6B7280", outer: "#1F2937", inner: "#CBD5E1" },
    ],
  },
  {
    id: "cy-10",
    brand: "BELLA",
    title: "عدسات بيلا ديلي اليومية - Rosewood",
    category: "lenses",
    lensSubtype: "colored",
    shape: "lens",
    priceEGP: 850,
    oldPriceEGP: 1100,
    priceDZD: 4800,
    oldPriceDZD: 6500,
    rating: 4.8,
    reviewsCount: 147,
    inStock: true,
    typeLabel: "عدسات يومية مرطبة (عبوة 10 عدسات)",
    description: "درجة روز وود الدافئة بتقنية ترطيب فائق طوال اليوم مع حماية ضد الأشعة فوق البنفسجية.",
    swatches: [
      { name: "Rosewood", iris: "#8C6255", outer: "#4A2C24", inner: "#D8B4A0" },
      { name: "Sandy Brown", iris: "#9C7A5B", outer: "#523A24", inner: "#E5CBB0" },
      { name: "Silky Green", iris: "#6D8572", outer: "#2E4032", inner: "#B8D4BC" },
    ],
  },
  {
    id: "cy-11",
    brand: "BAUSCH & LOMB",
    title: "عدسات بوش أند لومب سوفت لينز توريك طبية شفافة",
    category: "lenses",
    lensSubtype: "clear",
    shape: "lens",
    priceEGP: 1550,
    oldPriceEGP: 1950,
    priceDZD: 7500,
    oldPriceDZD: 9800,
    rating: 4.9,
    reviewsCount: 230,
    inStock: true,
    typeLabel: "عدسات طبية شفافة للاستجماتيزم",
    description: "رؤية حادة وثابتة بفضل تصميم الاستقرار المزدوج، مصممة خصيصاً للعيون الحساسة والاستخدام اليومي.",
    swatches: [
      { name: "شفاف مائي", iris: "#BAE6FD", outer: "#0284C7", inner: "#F0F9FF" },
    ],
  },
  {
    id: "cy-12",
    brand: "COCYTA SIGNATURE",
    title: "ساعة كرونوغراف ستانلس ستيل فاخرة",
    category: "watches",
    shape: "watch",
    priceEGP: 2450,
    oldPriceEGP: 4500,
    priceDZD: 19500,
    oldPriceDZD: 29000,
    rating: 4.9,
    reviewsCount: 89,
    inStock: true,
    typeLabel: "ساعة كرونوغراف مقاومة للماء 5 ATM",
    description: "ساعة كرونوغراف أنيقة بسوار ستانلس ستيل مصقول ومينا عالي التباين، تأتي بعلبة فاخرة وضمان لمدة عامين.",
    swatches: [
      { name: "فضي / أسود", frame: "#C0C5CE", lens: "#141414", accent: "#C5A059" },
      { name: "ذهبي / أخضر", frame: "#C5A059", lens: "#0F4C3A", accent: "#E5C57F" },
      { name: "فضي / أزرق", frame: "#C0C5CE", lens: "#163560", accent: "#E5E7EB" },
    ],
  },
];

export const CY_REVIEWS = [
  {
    name: "سارة بن عمارة",
    city: "الجزائر العاصمة",
    text: "عدسات ديزيو Delicious Honey أكثر من رائعة! طبيعية جداً ومريحة للعين طوال اليوم، والتوصيل كان سريع.",
    rating: 5,
  },
  {
    name: "كريم منصوري",
    city: "وهران",
    text: "طلبت نظارة Ray-Ban 5 في 1 Clip-On، الجودة ممتازة والتغليف فاخر جداً. سأطلب مجدداً بالتأكيد.",
    rating: 5,
  },
  {
    name: "نور الهدى",
    city: "قسنطينة",
    text: "إطار Dior الطبي خفيف وأنيق جداً وخدمة العملاء عبر الشات سريعة ومتعاونة للغاية.",
    rating: 5,
  },
];

export const CY_STRINGS = {
  brandEn: "COCYTA",
  brandAr: "كوكيتا",
  announcementPre: "شحن مجاني للطلبات فوق",
  announcementPost: " • دعم عملاء 24/7 • سياسة استبدال واسترجاع سهلة خلال 14 يوماً",
  searchPlaceholder: "ابحث بالماركة أو نوع النظارة أو العدسة (مثال: Tom Ford، Desio، Ray-Ban)...",
  searchAria: "بحث",
  compareAria: "المقارنة",
  wishlistAria: "المفضلة",
  bagAria: "سلة التسوق",
  closeAria: "إغلاق",
  sendAria: "إرسال",
  prevSlideAria: "الشريحة السابقة",
  nextSlideAria: "الشريحة التالية",
  heroSecondaryCta: "عروض حتى 70%",
  showAll: "عرض الكل",
  headingLatest: "أحدث التشكيلات الفاخرة",
  headingSale: "عروض وتخفيضات كوكيتا",
  headingSun: "نظارات شمس",
  headingEye: "نظارات نظر طبية",
  headingLenses: "عدسات لاصقة",
  headingWatches: "ساعات فاخرة",
  productUnit: "منتج",
  quickView: "معاينة سريعة",
  addToCart: "أضف للسلة",
  addToCartFull: "أضف إلى سلة التسوق",
  lensesEyebrow: "COLORED CONTACT LENSES",
  lensesTitle: "درجات العدسات الملونة الأكثر طلباً",
  lensesCta: "عرض جميع العدسات",
  trust1Title: "شحن سريع ومجاني",
  trust1Pre: "مجاني للطلبات فوق",
  trust2Title: "دعم عملاء 24/7",
  trust2Sub: "استشارة مجانية لاختيار المقاس والدرجة",
  trust3Title: "استبدال واسترجاع سهل",
  trust3Sub: "خلال 14 يوماً بكل مرونة وضمان الأصالة",
  reviewsTitle: "آراء عملاء كوكيتا",
  footerDesc:
    "وجهتك الأولى لأرقى النظارات الشمسية والطبية والعدسات الملونة الإيطالية والساعات الفاخرة بضمان الأصالة 100%.",
  footerContactTitle: "معلومات التواصل",
  footerPhone: "+213 550 00 11 22",
  footerEmail: "support@cocyta.com",
  footerHours: "يومياً: 9:00 AM - 9:00 PM",
  footerLocation: "توصيل لجميع الولايات الـ 69",
  footerCatsTitle: "الأقسام",
  footerNewsTitle: "اشترك واحصل على خصم 10%",
  footerNewsDonePre: "شكراً لاشتراكك! استخدم الكود",
  footerNewsPlaceholder: "بريدك الإلكتروني",
  footerNewsBtn: "اشترك",
  footerCopy: "© 2026 COCYTA | كوكيتا. جميع الحقوق محفوظة.",
  qvColorLabel: "اللون / الدرجة:",
  qvPowerLabel: "مقاس النظر:",
  qvSizeLabel: "المقاس:",
  cmpTitle: "مقارنة المنتجات",
  cmpEmpty: "اضغط على أيقونة المقارنة على أي منتج لإضافته هنا (حتى 3 منتجات).",
  cmpPrice: "السعر:",
  cmpType: "النوع:",
  cmpRating: "التقييم:",
  cmpStatus: "الحالة:",
  cmpAvailable: "متوفر",
  cmpMaxToast: "يمكنك مقارنة 3 منتجات كحد أقصى",
  cmpAddedToast: "تمت الإضافة إلى المقارنة",
  wishlistTitle: "المفضلة",
  wishlistEmpty: "قائمة المفضلة فارغة حالياً.",
  bagTitle: "سلة التسوق",
  bagEmpty: "سلة التسوق فارغة حالياً.",
  freeUnlocked: "مبروك! حصلت على شحن مجاني لطلبك",
  freeAwayPre: "أضف بقيمة",
  freeAwayPost: "للحصول على شحن مجاني",
  promoPlaceholder: "كود الخصم (COCYTA10)",
  promoApply: "تطبيق",
  promoSuccess: "تم تطبيق كود الخصم COCYTA10 (خصم 10%)",
  promoError: "كود الخصم غير صحيح. جرب COCYTA10",
  promoDiscountLabel: "خصم (COCYTA10 - 10%)",
  subtotal: "المجموع الفرعي",
  deliveryFee: "تكلفة التوصيل",
  free: "مجاني",
  total: "الإجمالي",
  checkoutBtn: "إتمام الطلب",
  checkoutTitleDz: "إتمام الطلب — الدفع عند الاستلام (الجزائر)",
  checkoutTitleEg: "إتمام الطلب",
  fullName: "الاسم الكامل",
  phone: "رقم الهاتف",
  phonePlaceholderDz: "0550123456",
  phonePlaceholderEg: "01001234567",
  wilaya: "الولاية (69 ولاية)",
  domicile: "توصيل للمنزل",
  stopDesk: "مكتب الاستلام (Stop-Desk)",
  payCod: "الدفع عند الاستلام",
  payCard: "بطاقة بنكية",
  address: "العنوان التفصيلي",
  confirmOrder: "تأكيد الطلب الآن",
  orderSuccessTitle: "تم تأكيد طلبك بنجاح!",
  orderRefLabel: "رقم الطلب:",
  orderNameLabel: "الاسم:",
  orderPhoneLabel: "الهاتف:",
  orderLocLabel: "الوجهة:",
  backToStore: "العودة إلى المتجر",
  addedToastPre: "تمت الإضافة للسلة:",
  chatTitle: "دعم كوكيتا 24/7",
  chatStatus: "متصل الآن للمساعدة",
  chatPlaceholder: "اكتب سؤالك هنا...",
  chatFabLabel: "دعم 24/7",
  chatWelcome:
    "مرحباً بك في كوكيتا! 👓 أنا مستشارتك للأناقة. كيف يمكنني مساعدتك اليوم في اختيار نظارتك أو عدساتك اللاصقة؟",
  chatReplyDefault:
    "يمكنك استخدام كود الخصم COCYTA10 للحصول على خصم 10% إضافي على طلبك! هل تفضل نظارات شمس أم عدسات ملونة؟",
  chatReplyLenses:
    "لدينا عدسات Desio الإيطالية بدرجات Romantic Blue و Delicious Honey و Precious Grey بسعر مميز، ومتوفرة بمقاسات نظر وتجميلية.",
  chatReplyShippingPre: "الشحن مجاني للطلبات فوق",
  chatReplyShippingPost: "! وفي الجزائر نوفر توصيل للمنزل أو مكتب الاستلام مع الدفع عند الاستلام.",
  chatReplyWatch:
    "ساعة كوكيتا كرونوغراف ستانلس ستيل مقاومة للماء 5 ATM وتأتي مع ضمان سنتين وعلبة هدايا فاخرة.",
};

export function cyGetPrice(p: CyProduct, currency: CyCurrency): number {
  return currency === "DZD" ? p.priceDZD : p.priceEGP;
}

export function cyGetOldPrice(p: CyProduct, currency: CyCurrency): number | null {
  return currency === "DZD" ? p.oldPriceDZD : p.oldPriceEGP;
}

export function cyFormatPrice(val: number, currency: CyCurrency): string {
  return currency === "DZD"
    ? `${formatAmount(Math.round(val), "en-US")} د.ج`
    : `${formatAmount(Math.round(val), "en-US")} ج.م`;
}

export function cyFormatNegPrice(val: number, currency: CyCurrency): string {
  return `-${cyFormatPrice(val, currency)}`;
}

export function cyFormatSalePct(pct: number): string {
  return `-${pct}%`;
}

export function cyCurrencyToggleLabel(currency: CyCurrency): string {
  return currency === "DZD" ? "DZD د.ج" : "EGP ج.م";
}

export function cyCountTag(count: number): string {
  return `(${count})`;
}

export function cyCompareCountTag(count: number): string {
  return `(${count}/3)`;
}

export function cyJoinToast(pre: string, brand: string): string {
  return `${pre} ${brand}`;
}

export function cySwatchOptionMeta(swatchName: string, option: string): string {
  return option ? `${swatchName} • ${option}` : swatchName;
}

export function cyQuote(text: string): string {
  return `"${text}"`;
}

export function cyProgressStyle(percent: number): CSSProperties {
  return { width: `${Math.max(0, Math.min(100, percent))}%` };
}

export function cySwatchStyle(hex: string): CSSProperties {
  return { backgroundColor: hex };
}

export function cyNavItemClass(active: boolean, isSale: boolean): string {
  if (isSale) return active ? "cy-text-sale" : "cy-text-sale-90";
  return active ? "cy-text-gold" : "cy-text-ink";
}

export function cyDotClass(active: boolean): string {
  return active ? "w-7 cy-dot-active" : "w-2 cy-dot-idle";
}

export function cyDarkPillClass(active: boolean): string {
  return active ? "cy-pill-dark-active" : "cy-pill-idle";
}

export function cyQuickPillClass(active: boolean): string {
  return active ? "cy-pill-gold-active" : "cy-pill-studio";
}

export function cyCompareBtnClass(active: boolean): string {
  return active ? "cy-card-action-active" : "cy-card-action";
}

export function cySwatchBtnClass(active: boolean): string {
  return active ? "cy-swatch-active" : "cy-swatch-idle";
}

export function cyHeartClass(isFav: boolean): string {
  return isFav ? "fill-current cy-text-gold" : "cy-text-muted";
}

export function cyDeliveryBtnClass(active: boolean): string {
  return active ? "cy-delivery-active" : "cy-delivery-idle";
}

export function cyChatRowClass(from: "bot" | "user"): string {
  return from === "user" ? "justify-start" : "justify-end";
}

export function cyChatBubbleClass(from: "bot" | "user"): string {
  return from === "user" ? "cy-chat-user rounded-br-sm" : "cy-chat-bot rounded-bl-sm";
}

export function cyGenerateOrderRef(): string {
  return `CY-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function cyLoadWishlist(): string[] {
  try {
    const saved = localStorage.getItem(CY_WISHLIST_KEY);
    return saved ? (JSON.parse(saved) as string[]) : [];
  } catch {
    return [];
  }
}

export function cySaveWishlist(ids: string[]): void {
  try {
    localStorage.setItem(CY_WISHLIST_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

export function cyLoadCart(): CyCartItem[] {
  try {
    const saved = localStorage.getItem(CY_CART_KEY);
    return saved ? (JSON.parse(saved) as CyCartItem[]) : [];
  } catch {
    return [];
  }
}

export function cySaveCart(items: CyCartItem[]): void {
  try {
    localStorage.setItem(CY_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export function cyBuildChatReply(txt: string, freeThresholdText: string): string {
  if (txt.includes("عدس") || txt.includes("ديزيو") || txt.includes("لون")) {
    return CY_STRINGS.chatReplyLenses;
  }
  if (txt.includes("توصيل") || txt.includes("شحن")) {
    return `${CY_STRINGS.chatReplyShippingPre} ${freeThresholdText}${CY_STRINGS.chatReplyShippingPost}`;
  }
  if (txt.includes("ساع")) {
    return CY_STRINGS.chatReplyWatch;
  }
  return CY_STRINGS.chatReplyDefault;
}

export function cySectionHeading(
  activeCategory: CyCategory,
  activeQuickLabel: string | null,
): string {
  if (activeQuickLabel) return activeQuickLabel;
  if (activeCategory === "sale") return CY_STRINGS.headingSale;
  if (activeCategory === "sunglasses") return CY_STRINGS.headingSun;
  if (activeCategory === "eyeglasses") return CY_STRINGS.headingEye;
  if (activeCategory === "lenses") return CY_STRINGS.headingLenses;
  if (activeCategory === "watches") return CY_STRINGS.headingWatches;
  return CY_STRINGS.headingLatest;
}
