import { formatAmount } from "@/theme/utils/money";
import type { CSSProperties } from "react";

export type NoCurrency = "SAR" | "DZD";
export type NoCategoryId = "all" | "face" | "sunscreen" | "body" | "serum" | "sets" | "flash";
export type NoSortBy = "bestseller" | "discount" | "price_asc" | "price_desc" | "rating";
export type NoShape = "pump" | "tube" | "sunserum" | "dropper" | "oil" | "patch" | "jar";
export type NoDeliveryType = "domicile" | "stopdesk";
export type NoSarPayMethod = "apple" | "card" | "tabby";

export interface NoPalette {
  body: string;
  accent: string;
  cap: string;
  labelBg: string;
  text: string;
}

export interface NoProduct {
  id: string;
  brand: string;
  brandAr: string;
  name: string;
  category: Exclude<NoCategoryId, "all" | "flash">;
  skinTypes: string[];
  originalSAR: number;
  priceSAR: number;
  discount: number;
  rating: number;
  reviews: number;
  bestSeller: boolean;
  flashSale: boolean;
  shape: NoShape;
  palette: NoPalette;
  size: string;
  benefits: string[];
  ingredients: string[];
}

export interface NoCartEntry {
  id: string;
  qty: number;
}

export interface NoOrderConfirmation {
  ref: string;
  name: string;
  phone: string;
  location: string;
  total: string;
}

export const NO_SAR_TO_DZD = 36;
export const NO_WISHLIST_KEY = "niceone_wishlist_v1";
export const NO_CART_KEY = "niceone_cart_v1";
export const NO_PROMO_CODE = "NICE10";
export const NO_DEFAULT_WILAYA_INDEX = 15;
export const NO_INITIAL_SECONDS = 5 * 3600 + 42 * 60 + 18;
export const NO_RESET_SECONDS = 5 * 3600;
export const NO_FREE_SHIPPING_SAR = 200;
export const NO_FREE_SHIPPING_DZD = 10000;
export const NO_SAR_DELIVERY_FEE = 19;
export const NO_DZD_DOMICILE_FEE = 600;
export const NO_DZD_STOPDESK_FEE = 400;

export const NO_SVG_SHADOW_HEX = "#1A1A1A";
export const NO_SVG_WHITE_HEX = "#FFFFFF";
export const NO_SVG_STROKE_LIGHT = "#E2E8F0";
export const NO_SVG_STROKE_MED = "#CBD5E1";
export const NO_SVG_STROKE_SUB = "#E5E7EB";
export const NO_SVG_MUTED_TEXT = "#64748B";
export const NO_SVG_GRAY_TEXT = "#6B7280";
export const NO_SVG_PATCH_FILL = "#E6FFFA";
export const NO_SVG_FONT = "'Inter', sans-serif";
export const NO_SVG_SPF_LABEL = "SPF50+";
export const NO_SVG_HYALU_LABEL = "HYALU-CICA";
export const NO_SVG_SKIN1004_LABEL = "SKIN1004";
export const NO_SVG_LIGHT_OIL_LABEL = "LIGHT OIL";
export const NO_SVG_SOMEBYMI_LABEL = "SOME BY MI";
export const NO_SVG_VASELINE_LABEL = "Vaseline";
export const NO_SVG_ROSY_LABEL = "ROSY LIPS • 20g";
export const NO_SVG_TXA_LABEL = "TXA 4%";
export const NO_SVG_NIACIN_LABEL = "10% + 1%";

export const NO_PATCH_YS = [98, 121, 144] as const;
export const NO_PATCH_XS = [66, 90, 114] as const;

export const NO_ALGERIA_WILAYAS: string[] = [
  "01 - أدرار / Adrar", "02 - الشلف / Chlef", "03 - الأغواط / Laghouat",
  "04 - أم البواقي / Oum El Bouaghi", "05 - باتنة / Batna", "06 - بجاية / Béjaïa",
  "07 - بسكرة / Biskra", "08 - بشار / Béchar", "09 - البليدة / Blida",
  "10 - البويرة / Bouira", "11 - تمنراست / Tamanrasset", "12 - تبسة / Tébessa",
  "13 - تلمسان / Tlemcen", "14 - تيارت / Tiaret", "15 - تيزي وزو / Tizi Ouzou",
  "16 - الجزائر العاصمة / Alger", "17 - الجلفة / Djelfa", "18 - جيجل / Jijel",
  "19 - سطيف / Sétif", "20 - سعيدة / Saïda", "21 - سكيكدة / Skikda",
  "22 - سيدي بلعباس / Sidi Bel Abbès", "23 - عنابة / Annaba", "24 - قالمة / Guelma",
  "25 - قسنطينة / Constantine", "26 - المدية / Médéa", "27 - مستغانم / Mostaganem",
  "28 - المسيلة / M'Sila", "29 - معسكر / Mascara", "30 - ورقلة / Ouargla",
  "31 - وهران / Oran", "32 - البيض / El Bayadh", "33 - إليزي / Illizi",
  "34 - برج بوعريريج / Bordj Bou Arréridj", "35 - بومرداس / Boumerdès",
  "36 - الطارف / El Tarf", "37 - تندوف / Tindouf", "38 - تيسمسيلت / Tissemsilt",
  "39 - الوادي / El Oued", "40 - خنشلة / Khenchela", "41 - سوق أهراس / Souk Ahras",
  "42 - تيبازة / Tipaza", "43 - ميلة / Mila", "44 - عين الدفلى / Aïn Defla",
  "45 - النعامة / Naâma", "46 - عين تموشنت / Aïn Témouchent", "47 - غرداية / Ghardaïa",
  "48 - غليزان / Relizane", "49 - تيميمون / Timimoun", "50 - برج باجي مختار / Bordj Badji Mokhtar",
  "51 - أولاد جلال / Ouled Djellal", "52 - بني عباس / Béni Abbès",
  "53 - عين صالح / In Salah", "54 - عين قزام / In Guezzam", "55 - توقرت / Touggourt",
  "56 - جانت / Djanet", "57 - المغير / El M'Ghair", "58 - المنيعة / El Meniaa",
  "59 - أفلو / Aflou", "60 - بريكة / Barika", "61 - القنطرة / El Kantara",
  "62 - بئر العاتر / Bir El Ater", "63 - العريشة / El Aricha", "64 - قصر الشلالة / Ksar Chellala",
  "65 - عين وسارة / Aïn Oussera", "66 - مسعد / Messaad", "67 - قصر البخاري / Ksar El Boukhari",
  "68 - بوسعادة / Bou Saâda", "69 - الأبيض سيدي الشيخ / El Abiodh Sidi Cheikh",
];

export const NO_CATEGORIES: Array<{ id: NoCategoryId; label: string }> = [
  { id: "all", label: "الكل" },
  { id: "face", label: "العناية بالوجه" },
  { id: "sunscreen", label: "واقي الشمس" },
  { id: "body", label: "العناية بالجسم" },
  { id: "serum", label: "السيرومات والامبولات" },
  { id: "sets", label: "المجموعات" },
  { id: "flash", label: "العروض السريعة" },
];

export const NO_SKIN_TYPES: string[] = [
  "الكل",
  "جافة",
  "دهنية",
  "مختلطة",
  "حساسة",
  "جميع أنواع البشرة",
];

export const NO_PRODUCTS: NoProduct[] = [
  {
    id: "no-01",
    brand: "QV",
    brandAr: "كيوفي",
    name: "كريم مرطب ومغذٍ للبشرة الجافة والحساسة خالٍ من العطور – 500 جم",
    category: "body",
    skinTypes: ["جافة", "حساسة", "جميع أنواع البشرة"],
    originalSAR: 184,
    priceSAR: 90.15,
    discount: 51,
    rating: 5.0,
    reviews: 2809,
    bestSeller: true,
    flashSale: false,
    shape: "pump",
    palette: { body: "#FFFFFF", accent: "#1D63B8", cap: "#1D63B8", labelBg: "#EFF6FF", text: "#1E3A8A" },
    size: "500 جم",
    benefits: ["ترطيب عميق يدوم 24 ساعة", "خالٍ من العطور واللانولين", "مناسب للبشرة الحساسة والأكزيما"],
    ingredients: ["سكوالين طبيعي", "جلسرين مرطب", "بارافين طبي نقي"],
  },
  {
    id: "no-02",
    brand: "BEAUTY OF JOSEON",
    brandAr: "بيوتي أوف جوسون",
    name: "واقي شمس بخلاصة الأرز وبروبيوتيك SPF50+ - 50 مل",
    category: "sunscreen",
    skinTypes: ["جافة", "مختلطة", "حساسة", "جميع أنواع البشرة"],
    originalSAR: 69,
    priceSAR: 37,
    discount: 46,
    rating: 4.9,
    reviews: 3757,
    bestSeller: true,
    flashSale: false,
    shape: "tube",
    palette: { body: "#FAF6EE", accent: "#C8B99B", cap: "#EFE9DD", labelBg: "#FAF6EE", text: "#4A4031" },
    size: "50 مل",
    benefits: ["حماية عالية SPF50+ PA++++", "لا يترك طبقة بيضاء نهائياً", "قوام كريمي خفيف سريع الامتصاص"],
    ingredients: ["30% خلاصة الأرز الكوري", "بروبيوتيك الحبوب المخمرة", "نياسيناميد"],
  },
  {
    id: "no-03",
    brand: "Eucerin",
    brandAr: "يوسيرين",
    name: "لوشن تخفيف خشونة البشرة - 500 مل",
    category: "body",
    skinTypes: ["جافة", "حساسة"],
    originalSAR: 100,
    priceSAR: 60,
    discount: 40,
    rating: 5.0,
    reviews: 1238,
    bestSeller: false,
    flashSale: false,
    shape: "pump",
    palette: { body: "#FFFFFF", accent: "#D11F3E", cap: "#1A365D", labelBg: "#F8FAFC", text: "#1A365D" },
    size: "500 مل",
    benefits: ["ينعم البشرة الخشنة والمتقشرة", "غني باليوريا لترطيب مكثف", "خالٍ من العطور والأصباغ"],
    ingredients: ["اليوريا الطبية", "سيراميدات داعمة للحاجز", "عوامل ترطيب طبيعية (NMF)"],
  },
  {
    id: "no-04",
    brand: "SKIN1004",
    brandAr: "سكين1004",
    name: "سيروم واقي شمس مدغشقر سينتيلا هيالو-سيكا SPF50+ - 50 مل",
    category: "sunscreen",
    skinTypes: ["دهنية", "مختلطة", "حساسة", "جميع أنواع البشرة"],
    originalSAR: 105,
    priceSAR: 61,
    discount: 42,
    rating: 5.0,
    reviews: 205,
    bestSeller: false,
    flashSale: true,
    shape: "sunserum",
    palette: { body: "#E8F4FA", accent: "#4FA3D1", cap: "#FFFFFF", labelBg: "#FFFFFF", text: "#1E5B7B" },
    size: "50 مل",
    benefits: ["قوام سيروم مائي منعش", "يهدئ الاحمرار ويرطب البشرة", "مثالي قبل المكياج بدون تكتل"],
    ingredients: ["مستخلص سنتيلا مدغشقر", "هيالورونيك أسيد متعدد الأوزان", "فلاتر شمسية حديثة"],
  },
  {
    id: "no-05",
    brand: "The Ordinary",
    brandAr: "ذا اورديناري",
    name: "نياسيناميد 10% + زنك 1% - 60 مل",
    category: "serum",
    skinTypes: ["دهنية", "مختلطة"],
    originalSAR: 91,
    priceSAR: 53,
    discount: 42,
    rating: 5.0,
    reviews: 86,
    bestSeller: false,
    flashSale: true,
    shape: "dropper",
    palette: { body: "#F4F4F5", accent: "#3F3F46", cap: "#FFFFFF", labelBg: "#FFFFFF", text: "#18181B" },
    size: "60 مل",
    benefits: ["يقلل مظهر المسام الواسعة", "ينظم إفراز الدهون الزائدة", "يوحد لون البشرة ويقلل الشوائب"],
    ingredients: ["نياسيناميد 10% (فيتامين B3)", "زنك PCA 1%"],
  },
  {
    id: "no-06",
    brand: "Medicube",
    brandAr: "ميديكيوب",
    name: "قناع الكولاجين الليلي - 75 مل",
    category: "face",
    skinTypes: ["جافة", "مختلطة", "جميع أنواع البشرة"],
    originalSAR: 98,
    priceSAR: 72,
    discount: 27,
    rating: 5.0,
    reviews: 146,
    bestSeller: false,
    flashSale: true,
    shape: "tube",
    palette: { body: "#F7E1EA", accent: "#9D174D", cap: "#FDF2F8", labelBg: "#FDF2F8", text: "#831843" },
    size: "75 مل",
    benefits: ["يمنح إشراقة الزجاج الكورية صباحاً", "يشد البشرة ويعزز مرونتها", "يحبس الرطوبة طوال الليل"],
    ingredients: ["كولاجين متحلل", "نياسيناميد", "سيراميد NP"],
  },
  {
    id: "no-07",
    brand: "Anua",
    brandAr: "أنوا",
    name: "سيروم نياسيناميد 10% + TXA 4% - 30 مل",
    category: "serum",
    skinTypes: ["دهنية", "مختلطة", "جميع أنواع البشرة"],
    originalSAR: 125,
    priceSAR: 69,
    discount: 45,
    rating: 5.0,
    reviews: 228,
    bestSeller: false,
    flashSale: false,
    shape: "dropper",
    palette: { body: "#F9E4E8", accent: "#B91C3C", cap: "#FFFFFF", labelBg: "#FFFFFF", text: "#9F1239" },
    size: "30 مل",
    benefits: ["يستهدف التصبغات وآثار الحبوب", "يفتح البشرة بلطف وفعالية", "يدعم حاجز البشرة بالسيراميد"],
    ingredients: ["نياسيناميد 10%", "حمض الترانيكساميك 4%", "أربوتين 2%"],
  },
  {
    id: "no-08",
    brand: "Axis-Y",
    brandAr: "أكسيس واي",
    name: "سيروم التوهج لتصحيح البقع الداكنة - 50 مل",
    category: "serum",
    skinTypes: ["دهنية", "مختلطة", "حساسة", "جميع أنواع البشرة"],
    originalSAR: 89,
    priceSAR: 36,
    discount: 60,
    rating: 4.9,
    reviews: 639,
    bestSeller: false,
    flashSale: true,
    shape: "tube",
    palette: { body: "#F3F7F2", accent: "#5D8563", cap: "#FFFFFF", labelBg: "#FFFFFF", text: "#2F5233" },
    size: "50 مل",
    benefits: ["يصحح البقع الداكنة والتفاوت اللوني", "يمنح توهجاً طبيعياً صحياً", "تركيبة نباتية لطيفة على البشرة"],
    ingredients: ["نياسيناميد 5%", "سكوالين نباتي", "خلاصة البابايا ونبق البحر"],
  },
  {
    id: "no-09",
    brand: "Dr.Althea",
    brandAr: "دكتور الثيا",
    name: "كريم 345 للإصلاح المكثف للبشرة - 50 مل",
    category: "face",
    skinTypes: ["حساسة", "مختلطة", "جميع أنواع البشرة"],
    originalSAR: 105,
    priceSAR: 65,
    discount: 38,
    rating: 5.0,
    reviews: 395,
    bestSeller: false,
    flashSale: false,
    shape: "tube",
    palette: { body: "#FFFFFF", accent: "#7C3AED", cap: "#F5F3FF", labelBg: "#F5F3FF", text: "#4C1D95" },
    size: "50 مل",
    benefits: ["يهدئ البشرة المتهيجة سريعاً", "يرمم آثار الحبوب بفعالية", "قوام جل-كريم خفيف غير دهني"],
    ingredients: ["ريسفيراترول", "بانثينول", "مستخلص سنتيلا أسياتيكا"],
  },
  {
    id: "no-10",
    brand: "SKIN1004",
    brandAr: "سكين1004",
    name: "منظف زيتي لايت مدغشقر سينتيلا - 200 مل",
    category: "face",
    skinTypes: ["دهنية", "مختلطة", "حساسة", "جميع أنواع البشرة"],
    originalSAR: 135,
    priceSAR: 61,
    discount: 55,
    rating: 5.0,
    reviews: 158,
    bestSeller: false,
    flashSale: false,
    shape: "oil",
    palette: { body: "#F6E7C8", accent: "#B4832E", cap: "#FFFFFF", labelBg: "#FFFBF2", text: "#7C5613" },
    size: "200 مل",
    benefits: ["يزيل المكياج وواقي الشمس بلطف", "لا يسبب انسداد المسام", "يترك البشرة ناعمة ومنتعشة"],
    ingredients: ["زيت سنتيلا مدغشقر", "6 زيوت نباتية طبيعية"],
  },
  {
    id: "no-11",
    brand: "Some By MI",
    brandAr: "سوم باي مي",
    name: "لصقات المعجزة 30 يوماً لعلاج الحبوب - 18 قطعة",
    category: "sets",
    skinTypes: ["دهنية", "مختلطة", "حساسة"],
    originalSAR: 25,
    priceSAR: 12.08,
    discount: 52,
    rating: 4.9,
    reviews: 1706,
    bestSeller: false,
    flashSale: true,
    shape: "patch",
    palette: { body: "#E8F7F2", accent: "#0F766E", cap: "#0F766E", labelBg: "#FFFFFF", text: "#115E59" },
    size: "18 قطعة",
    benefits: ["تمتص الشوائب وتقلل حجم الحبة", "شفافة ومثالية تحت المكياج", "تحمي الحبوب من البكتيريا واللمس"],
    ingredients: ["هيدروكولويد طبي عالي الجودة"],
  },
  {
    id: "no-12",
    brand: "Vaseline",
    brandAr: "فازلين",
    name: "مرطب ومورد للشفاه - 20 جم",
    category: "body",
    skinTypes: ["جافة", "حساسة", "جميع أنواع البشرة"],
    originalSAR: 31,
    priceSAR: 7,
    discount: 77,
    rating: 4.9,
    reviews: 3527,
    bestSeller: true,
    flashSale: false,
    shape: "jar",
    palette: { body: "#FDE8EE", accent: "#DB2777", cap: "#F472B6", labelBg: "#FFFFFF", text: "#9D174D" },
    size: "20 جم",
    benefits: ["ترطيب فوري للشفاه المتشققة", "يمنح لون وردي طبيعي جذاب", "غني بفيتامين E ومستخلص الورد"],
    ingredients: ["فازلين نقي 100%", "مستخلص بتلات الورد", "زيت اللوز الحلو"],
  },
];

export const NO_STRINGS = {
  allLabel: "الكل",
  promoStripPre: "شحن مجاني للطلبات فوق",
  promoStripMid: " • كود خصم إضافي 10%:",
  brandAr: "نايس ون",
  brandEn: "Nice One",
  searchDesktopPlaceholder: "ابحث عن منتج أو ماركة مثل: سينتيلا، كيوفي، يوسيرين...",
  searchMobilePlaceholder: "ابحث عن منتج أو ماركة مثل: سينتيلا، كيوفي...",
  currencyTitle: "تبديل العملة",
  wishlistAria: "المفضلة",
  bagAria: "سلة التسوق",
  bagLabel: "السلة",
  closeAria: "إغلاق",
  heroBadge: "خصومات تصل حتى 77% على أشهر الماركات العالمية والكورية",
  heroTitle: "العناية | عروض على منتجات العناية بالبشرة والجسم",
  heroSub: "منتجات أصلية 100% من QV و Beauty of Joseon و Eucerin و SKIN1004 و The Ordinary بأسعار استثنائية.",
  timerLabel: "ينتهي العرض خلال",
  filterHeading: "تصفية النتائج",
  filterMobileHeading: "تصفية المنتجات",
  filterBtn: "تصفية",
  offersHeading: "عروض مميزة",
  bestSellerOnly: "الأكثر مبيعاً فقط",
  flashOnly: "عروض فلاش فقط",
  brandHeading: "الماركة",
  skinTypeHeading: "نوع البشرة",
  resetFilters: "إعادة ضبط الفلاتر",
  showingPre: "عرض",
  showingPost: "منتج",
  sortLabel: "ترتيب حسب:",
  sortBest: "الأكثر مبيعاً",
  sortDiscount: "الأعلى خصماً",
  sortPriceAsc: "السعر: من الأقل للأعلى",
  sortPriceDesc: "السعر: من الأعلى للأقل",
  sortRating: "الأعلى تقييماً",
  noMatches: "لا توجد منتجات مطابقة لخيارات البحث الحالية",
  showAllProducts: "عرض جميع المنتجات",
  badgeBest: "الأكثر مبيعاً",
  badgeFlash: "فلاش",
  quickView: "معاينة سريعة",
  quickAddAria: "إضافة سريعة للسلة",
  addToCart: "أضف للسلة",
  trust1Title: "منتجات أصلية 100%",
  trust1Sub: "مضمونة ومستوردة مباشرة من الوكلاء المعتمدين",
  trust2Title: "شحن سريع ومجاني",
  trust2Pre: "مجاني للطلبات فوق",
  trust3Title: "خيارات دفع مرنة",
  trust3Sub: "بطاقة بنكية، Apple Pay، تابي أو الدفع عند الاستلام",
  footerTag: "وجهتك الأولى للعناية بالبشرة والجسم والجمال الأصلي.",
  footerCopy: "© 2026 نايس ون | Nice One. جميع الحقوق محفوظة.",
  qvReviewsSuffix: "تقييم",
  qvBenefitsTitle: "أبرز الفوائد:",
  qvIngredientsTitle: "أهم المكونات:",
  wishlistTitle: "المفضلة",
  wishlistEmpty: "قائمة المفضلة فارغة حالياً.",
  bagTitle: "سلة التسوق",
  bagEmpty: "سلة التسوق فارغة حالياً.",
  freeUnlocked: "مبروك! حصلت على شحن مجاني لطلبك",
  freeAwayPre: "أضف بقيمة",
  freeAwayPost: "للحصول على شحن مجاني",
  promoPlaceholder: "كود الخصم (NICE10)",
  promoApply: "تطبيق",
  promoAppliedToast: "تم تطبيق كود NICE10 (خصم 10%)",
  promoErrorToast: "كود الخصم غير صحيح. استخدم NICE10",
  promoDiscountLabel: "خصم (NICE10 - 10%)",
  subtotal: "المجموع الفرعي",
  deliveryFee: "تكلفة التوصيل",
  free: "مجاني",
  finalTotal: "الإجمالي النهائي",
  checkoutBtn: "إتمام الطلب",
  checkoutTitleDz: "إتمام الطلب — الدفع عند الاستلام (الجزائر)",
  checkoutTitleSar: "إتمام الطلب والدفع",
  fullName: "الاسم الكامل",
  fullNamePlaceholder: "مثال: سارة بن علي",
  phone: "رقم الهاتف",
  phonePlaceholderDz: "0550123456",
  phonePlaceholderSar: "0501234567",
  phoneErrorDz: "يرجى إدخال رقم هاتف جزائري صحيح يبدأ بـ 05 أو 06 أو 07 (10 أرقام).",
  wilaya: "الولاية (69 ولاية)",
  domicile: "توصيل للمنزل",
  stopDesk: "مكتب الاستلام (Stop-Desk)",
  payMethodLabel: "طريقة الدفع",
  payApple: "Apple Pay",
  payCard: "بطاقة بنكية",
  payTabby: "تابي 4 دفعات",
  address: "العنوان التفصيلي",
  addressPlaceholder: "الحي، الشارع، رقم المبنى...",
  confirmOrder: "تأكيد الطلب الآن",
  orderSuccessTitle: "تم تأكيد طلبك بنجاح!",
  orderRefLabel: "رقم الطلب:",
  orderNameLabel: "الاسم:",
  orderPhoneLabel: "الهاتف:",
  orderLocLabel: "الوجهة:",
  orderTotalLabel: "الإجمالي:",
  backToStore: "العودة إلى المتجر",
  toastFavRemoved: "تمت الإزالة من المفضلة",
  toastFavAdded: "تمت الإضافة إلى المفضلة",
  toastCartAddedPre: "أُضيف للسلة:",
};

export function noGetPrice(sar: number, currency: NoCurrency): number {
  return currency === "SAR" ? sar : Math.round(sar * NO_SAR_TO_DZD);
}

export function noFormatPrice(val: number, currency: NoCurrency): string {
  if (currency === "SAR") {
    return `${Number(val).toFixed(val % 1 === 0 ? 0 : 2)} ر.س`;
  }
  return `${formatAmount(Math.round(val), "en-US")} د.ج`;
}

export function noFormatNegPrice(val: number, currency: NoCurrency): string {
  return `-${noFormatPrice(val, currency)}`;
}

export function noFormatDiscount(pct: number): string {
  return `-${pct}%`;
}

export function noCurrencyToggleLabel(currency: NoCurrency): string {
  return currency === "SAR" ? "SAR ر.س" : "DZD د.ج";
}

export function noCountTag(count: number): string {
  return `(${count})`;
}

export function noReviewsTag(reviews: number, suffix: string): string {
  return `(${formatAmount(reviews, "en-US")} ${suffix})`;
}

export function noReviewsParen(reviews: number): string {
  return `(${formatAmount(reviews, "en-US")})`;
}

export function noBrandPair(brand: string, brandAr: string): string {
  return `${brand} • ${brandAr}`;
}

export function noToastAdded(pre: string, brandAr: string): string {
  return `${pre} ${brandAr}`;
}

export function noProgressStyle(percent: number): CSSProperties {
  return { width: `${Math.max(0, Math.min(100, percent))}%` };
}

export function noCatBtnClass(active: boolean, isFlash: boolean): string {
  if (active) return isFlash ? "no-cat-flash-active" : "no-cat-active";
  return isFlash ? "no-cat-flash-idle" : "no-cat-idle";
}

export function noDarkPillClass(active: boolean): string {
  return active ? "no-pill-dark-active" : "no-pill-idle";
}

export function noPurplePillClass(active: boolean): string {
  return active ? "no-pill-purple-active" : "no-pill-idle";
}

export function noOptionBtnClass(active: boolean): string {
  return active ? "no-option-active" : "no-option-idle";
}

export function noHeartClass(isFav: boolean): string {
  return isFav ? "fill-current no-text-crimson" : "no-text-muted";
}

export function noIsValidDzPhone(phone: string): boolean {
  const cleaned = phone.replace(/\s+/g, "");
  return /^(05|06|07)\d{8}$/.test(cleaned);
}

export function noGenerateOrderRef(): string {
  return `NO-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function noLoadWishlist(): string[] {
  try {
    const saved = localStorage.getItem(NO_WISHLIST_KEY);
    return saved ? (JSON.parse(saved) as string[]) : [];
  } catch {
    return [];
  }
}

export function noSaveWishlist(ids: string[]): void {
  try {
    localStorage.setItem(NO_WISHLIST_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

export function noLoadCart(): NoCartEntry[] {
  try {
    const saved = localStorage.getItem(NO_CART_KEY);
    return saved ? (JSON.parse(saved) as NoCartEntry[]) : [];
  } catch {
    return [];
  }
}

export function noSaveCart(items: NoCartEntry[]): void {
  try {
    localStorage.setItem(NO_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}
