import { formatAmount } from "@/theme/utils/money";
import type { CSSProperties } from "react";

export type WsLang = "ar" | "fr";
export type WsGenderFilter = "all" | "men" | "women";
export type WsSortBy = "popular" | "low-high" | "high-low";
export type WsDeliveryType = "domicile" | "stopdesk";
export type WsStrapType = "steel" | "mesh" | "leather" | "silicone";

export interface WsWatchSpecs {
  caseSize: string;
  movement: string;
  water: string;
  glass: string;
}

export interface WsWatch {
  id: string;
  brand: string;
  brandCode: string;
  ref: string;
  gender: "men" | "women";
  titleAr: string;
  titleFr: string;
  priceDA: number;
  originalPriceDA: number | null;
  bestSeller: boolean;
  isNew: boolean;
  shape: "round" | "rect";
  isChrono: boolean;
  hasCrystal: boolean;
  strapType: WsStrapType;
  dialColorHex: string;
  caseColorHex: string;
  bezelColorHex: string;
  strapColorHex: string;
  accentColorHex: string;
  handColorHex: string;
  specs: WsWatchSpecs;
}

export interface WsCartEntry {
  id: string;
  qty: number;
}

export interface WsOrderConfirmation {
  ref: string;
  name: string;
  phone: string;
  wilaya: string;
  delivery: string;
  total: string;
}

export interface WsI18nPack {
  announcement: string;
  logoSub: string;
  brandWordmark: string;
  brandNumber: string;
  navHome: string;
  navMen: string;
  navWomen: string;
  navBrands: string;
  navPromos: string;
  langToggleLabel: string;
  searchPlaceholder: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroDesc: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  catMen: string;
  catMenSub: string;
  catWomen: string;
  catWomenSub: string;
  catBest: string;
  catBestSub: string;
  catAll: string;
  catAllSub: string;
  allLabel: string;
  promoOnly: string;
  sortPopular: string;
  sortLowHigh: string;
  sortHighLow: string;
  productsCount: string;
  quickView: string;
  addToBag: string;
  buyNow: string;
  saleBadge: string;
  bestBadge: string;
  newBadge: string;
  noResults: string;
  resetFilters: string;
  specsTitle: string;
  specCase: string;
  specMovement: string;
  specWater: string;
  specGlass: string;
  specWarranty: string;
  specBox: string;
  specWarrantyVal: string;
  specBoxVal: string;
  wishlistTitle: string;
  wishlistEmpty: string;
  bagTitle: string;
  bagEmpty: string;
  freeShipReached: string;
  freeShipAway: string;
  freeShipSuffix: string;
  subtotal: string;
  deliveryFee: string;
  free: string;
  total: string;
  proceedCheckout: string;
  checkoutTitle: string;
  fullName: string;
  fullNamePlaceholder: string;
  phone: string;
  phonePlaceholder: string;
  phoneError: string;
  wilaya: string;
  deliveryMethod: string;
  domicile: string;
  stopDesk: string;
  domicileFeeText: string;
  stopDeskFeeText: string;
  address: string;
  confirmOrder: string;
  orderSuccessTitle: string;
  orderRefLabel: string;
  orderSuccessNote: string;
  backToStore: string;
  addedToast: string;
  pillars: Array<{ title: string; sub: string }>;
  aboutTitle: string;
  aboutText: string;
  hours: string;
  location: string;
  phones: string;
  footerCopy: string;
  switchLangAria: string;
  searchAria: string;
  wishlistAria: string;
  bagAria: string;
  closeAria: string;
}

export const WS_WISHLIST_KEY = "ws16_wishlist_v1";
export const WS_CART_KEY = "ws16_cart_v1";
export const WS_FREE_SHIPPING_DA = 40000;
export const WS_DOMICILE_FEE_DA = 600;
export const WS_STOPDESK_FEE_DA = 400;
export const WS_DEFAULT_WILAYA_INDEX = 15;

export const WS_SVG_SHADOW_HEX = "#111111";
export const WS_SVG_BLACK_HEX = "#000000";
export const WS_SVG_WHITE_HEX = "#FFFFFF";
export const WS_SVG_INDEX_DARK = "#2A2A2A";
export const WS_SVG_INDEX_LIGHT = "#F3F4F6";
export const WS_SVG_SUBDIAL_DARK = "#9CA3AF";
export const WS_SVG_SUBDIAL_LIGHT = "rgba(255,255,255,0.35)";
export const WS_SVG_STITCH_HEX = "#E5D5C5";
export const WS_SVG_FONT = "'Inter', sans-serif";

export const WS_RECT_TICKS: ReadonlyArray<[number, number, number, number]> = [
  [110, 86, 110, 94],
  [110, 162, 110, 170],
  [80, 128, 88, 128],
  [132, 128, 140, 128],
];

export const WS_MESH_LINES: readonly number[] = [
  22, 30, 38, 46, 54, 62, 190, 198, 206, 214, 222, 230,
];

export const WS_I18N: Record<WsLang, WsI18nPack> = {
  ar: {
    announcement:
      "توصيل سريع إلى جميع الولايات • الدفع عند الاستلام • ضمان لمدة سنتين على جميع الساعات الأصلية • مول المحمدية، الطابق الأول، الجزائر العاصمة",
    logoSub: "ساعات أصلية • مول المحمدية",
    brandWordmark: "WATCH STORE",
    brandNumber: "16",
    navHome: "الرئيسية",
    navMen: "رجالي",
    navWomen: "نسائي",
    navBrands: "الماركات",
    navPromos: "التخفيضات",
    langToggleLabel: "FR",
    searchPlaceholder: "ابحث بالماركة أو الموديل (مثال: F20755/1، Casio، Fossil)...",
    heroEyebrow: "مول المحمدية • الطابق الأول • الجزائر العاصمة",
    heroTitle: "ساعات أصلية 100%",
    heroSubtitle: "توقيع الأناقة والزمن على معصمك",
    heroDesc:
      "اكتشف أحدث تشكيلة من أرقى الساعات العالمية الأصلية مع ضمان رسمي لمدة سنتين وعلبة الوكالة الأصلية. توصيل سريع لـ 69 ولاية والدفع عند الاستلام.",
    heroCtaPrimary: "تصفح التشكيلة",
    heroCtaSecondary: "عروض التخفيضات",
    catMen: "رجالي",
    catMenSub: "Homme",
    catWomen: "نسائي",
    catWomenSub: "Femme",
    catBest: "الأكثر مبيعاً",
    catBestSub: "Meilleures Ventes",
    catAll: "عرض الكل",
    catAllSub: "Voir Tout",
    allLabel: "الكل",
    promoOnly: "التخفيضات فقط",
    sortPopular: "الأكثر مبيعاً",
    sortLowHigh: "السعر: من الأقل للأعلى",
    sortHighLow: "السعر: من الأعلى للأقل",
    productsCount: "ساعة متاحة",
    quickView: "عرض سريع",
    addToBag: "أضف للسلة",
    buyNow: "اشترِ الآن",
    saleBadge: "تخفيض",
    bestBadge: "الأكثر مبيعاً",
    newBadge: "جديد",
    noResults: "لم يتم العثور على ساعات مطابقة لبحثك.",
    resetFilters: "إعادة ضبط الفلاتر",
    specsTitle: "المواصفات التقنية",
    specCase: "مقاس العلبة",
    specMovement: "الحركة",
    specWater: "مقاومة الماء",
    specGlass: "الزجاج",
    specWarranty: "الضمان",
    specBox: "العلبة",
    specWarrantyVal: "ضمان رسمي لمدة سنتين",
    specBoxVal: "علبة أصلية فاخرة من الوكالة",
    wishlistTitle: "المفضلة",
    wishlistEmpty: "قائمة المفضلة فارغة حالياً.",
    bagTitle: "سلة التسوق",
    bagEmpty: "سلتك فارغة حالياً. أضف ساعة لإتمام الطلب.",
    freeShipReached: "مبروك! حصلت على توصيل مجاني لطلبك ✨",
    freeShipAway: "أضف بقيمة",
    freeShipSuffix: "للحصول على توصيل مجاني",
    subtotal: "المجموع الفرعي",
    deliveryFee: "تكلفة التوصيل",
    free: "مجاني",
    total: "الإجمالي عند الاستلام",
    proceedCheckout: "إتمام الطلب (الدفع عند الاستلام)",
    checkoutTitle: "إتمام الطلب — الدفع عند الاستلام",
    fullName: "الاسم الكامل",
    fullNamePlaceholder: "مثال: أمين بن علي",
    phone: "رقم الهاتف (05 / 06 / 07)",
    phonePlaceholder: "0550123456",
    phoneError: "يرجى إدخال رقم هاتف جزائري صحيح يبدأ بـ 05 أو 06 أو 07 (10 أرقام).",
    wilaya: "الولاية (69 ولاية)",
    deliveryMethod: "طريقة التوصيل",
    domicile: "توصيل للمنزل (Domicile)",
    stopDesk: "مكتب الاستلام (Stop-Desk)",
    domicileFeeText: "600 DA",
    stopDeskFeeText: "400 DA",
    address: "البلدية / العنوان أو ملاحظات التوصيل",
    confirmOrder: "تأكيد الطلب الآن",
    orderSuccessTitle: "تم استلام طلبك بنجاح!",
    orderRefLabel: "رقم مرجع الطلب",
    orderSuccessNote:
      "سيتصل بك فريق Watch Store 16 خلال ساعات العمل لتأكيد الطلب قبل الإرسال. الدفع نقداً عند الاستلام.",
    backToStore: "العودة إلى المتجر",
    addedToast: "تمت الإضافة إلى السلة",
    pillars: [
      { title: "توصيل سريع", sub: "Livraison Express • 69 ولاية" },
      { title: "الدفع عند الاستلام", sub: "Paiement à la livraison" },
      { title: "خدمة العملاء", sub: "Assistance Clientèle" },
      { title: "ضمان سنتين", sub: "Garantie de 2 ans" },
      { title: "خدمة ما بعد البيع", sub: "Service après-vente" },
    ],
    aboutTitle: "عن Watch Store 16",
    aboutText:
      "متجر ساعات أصلية 100% — مول المحمدية، الطابق الأول، الجزائر العاصمة. نوفر أحدث الموديلات العالمية مع ضمان رسمي لمدة سنتين وخدمة ما بعد البيع.",
    hours: "يومياً من 10:00 صباحاً إلى 20:00 مساءً",
    location: "مول المحمدية، الطابق الأول، الجزائر العاصمة",
    phones: "0555 16 16 16 / 0770 16 16 16",
    footerCopy: "© 2026 WATCH STORE 16 — Mohammadia Mall, Alger. Tous droits réservés.",
    switchLangAria: "Switch Language",
    searchAria: "بحث",
    wishlistAria: "المفضلة",
    bagAria: "سلة التسوق",
    closeAria: "إغلاق",
  },
  fr: {
    announcement:
      "Livraison rapide vers 69 wilayas • Paiement à la livraison • Garantie 2 ans sur toutes les montres originales • Mohammadia Mall, 1er étage, Alger",
    logoSub: "Montres Originales • Alger",
    brandWordmark: "WATCH STORE",
    brandNumber: "16",
    navHome: "Accueil",
    navMen: "Homme",
    navWomen: "Femme",
    navBrands: "Marques",
    navPromos: "Promotions",
    langToggleLabel: "AR",
    searchPlaceholder: "Rechercher par marque ou réf (ex: F20755/1, Casio, Fossil)...",
    heroEyebrow: "Mohammadia Mall • 1er Étage • Alger",
    heroTitle: "Montres 100% Originales",
    heroSubtitle: "La signature de l'élégance à votre poignet",
    heroDesc:
      "Découvrez notre collection de montres internationales authentiques livrées avec leur boîte d'origine et garantie officielle de 2 ans. Livraison express 69 wilayas & paiement à la livraison.",
    heroCtaPrimary: "Découvrir la collection",
    heroCtaSecondary: "Voir les promotions",
    catMen: "Homme",
    catMenSub: "رجالي",
    catWomen: "Femme",
    catWomenSub: "نسائي",
    catBest: "Meilleures Ventes",
    catBestSub: "الأكثر مبيعاً",
    catAll: "Voir Tout",
    catAllSub: "عرض الكل",
    allLabel: "Tout",
    promoOnly: "Promos uniquement",
    sortPopular: "Les plus populaires",
    sortLowHigh: "Prix : croissant",
    sortHighLow: "Prix : décroissant",
    productsCount: "montres disponibles",
    quickView: "Aperçu rapide",
    addToBag: "Ajouter au panier",
    buyNow: "Acheter maintenant",
    saleBadge: "PROMO",
    bestBadge: "BEST-SELLER",
    newBadge: "NOUVEAU",
    noResults: "Aucune montre ne correspond à votre recherche.",
    resetFilters: "Réinitialiser les filtres",
    specsTitle: "Spécifications Techniques",
    specCase: "Boîtier",
    specMovement: "Mouvement",
    specWater: "Étanchéité",
    specGlass: "Verre",
    specWarranty: "Garantie",
    specBox: "Coffret",
    specWarrantyVal: "Garantie officielle 2 ans",
    specBoxVal: "Boîte originale officielle",
    wishlistTitle: "Favoris",
    wishlistEmpty: "Votre liste de favoris est vide.",
    bagTitle: "Panier",
    bagEmpty: "Votre panier est vide. Ajoutez une montre pour commander.",
    freeShipReached: "Félicitations ! Livraison gratuite offerte ✨",
    freeShipAway: "Ajoutez",
    freeShipSuffix: "pour la livraison gratuite",
    subtotal: "Sous-total",
    deliveryFee: "Frais de livraison",
    free: "Gratuite",
    total: "Total à la livraison",
    proceedCheckout: "Commander (Paiement à la livraison)",
    checkoutTitle: "Finaliser la commande — COD",
    fullName: "Nom complet",
    fullNamePlaceholder: "Ex: Amine Benali",
    phone: "Téléphone (05 / 06 / 07)",
    phonePlaceholder: "0550123456",
    phoneError:
      "Veuillez saisir un numéro algérien valide commençant par 05, 06 ou 07 (10 chiffres).",
    wilaya: "Wilaya (69 wilayas)",
    deliveryMethod: "Mode de livraison",
    domicile: "Livraison à domicile (Domicile)",
    stopDesk: "Point relais (Stop-Desk)",
    domicileFeeText: "600 DA",
    stopDeskFeeText: "400 DA",
    address: "Commune / Adresse ou notes de livraison",
    confirmOrder: "Confirmer la commande",
    orderSuccessTitle: "Commande confirmée avec succès !",
    orderRefLabel: "Référence commande",
    orderSuccessNote:
      "L'équipe Watch Store 16 vous appellera pour confirmer votre commande avant l'expédition. Paiement à la livraison.",
    backToStore: "Retour à la boutique",
    addedToast: "Ajouté au panier",
    pillars: [
      { title: "Livraison Express", sub: "69 wilayas disponibles" },
      { title: "Paiement à la livraison", sub: "En espèces à réception" },
      { title: "Assistance Clientèle", sub: "Support dédié 7j/7" },
      { title: "Garantie de 2 ans", sub: "Sur toutes les montres" },
      { title: "Service après-vente", sub: "Atelier Watch Store 16" },
    ],
    aboutTitle: "À propos de Watch Store 16",
    aboutText:
      "Boutique de montres 100% originales — Mohammadia Mall, 1er étage, Alger. Modèles officiels avec garantie de 2 ans et service après-vente.",
    hours: "Ouvert tous les jours : 10h00 – 20h00",
    location: "Mohammadia Mall, 1er étage, Alger",
    phones: "0555 16 16 16 / 0770 16 16 16",
    footerCopy: "© 2026 WATCH STORE 16 — Mohammadia Mall, Alger. Tous droits réservés.",
    switchLangAria: "Changer la langue",
    searchAria: "Rechercher",
    wishlistAria: "Favoris",
    bagAria: "Panier",
    closeAria: "Fermer",
  },
};

export const WS_BRANDS: string[] = [
  "Festina",
  "Fossil",
  "Casio",
  "Guess",
  "Emporio Armani",
  "Armani Exchange",
  "Freelook",
];

export const WS_ALGERIA_WILAYAS: string[] = [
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

export const WS_PRODUCTS: WsWatch[] = [
  {
    id: "ws-01",
    brand: "Festina",
    brandCode: "FESTINA",
    ref: "F20755/1",
    gender: "men",
    titleAr: "ساعة فيستينا كرونوغراف ستانلس ستيل",
    titleFr: "Festina Chronographe Acier Inoxydable",
    priceDA: 42500,
    originalPriceDA: null,
    bestSeller: true,
    isNew: true,
    shape: "round",
    isChrono: true,
    hasCrystal: false,
    strapType: "steel",
    dialColorHex: "#EAECEF",
    caseColorHex: "#C9CDD3",
    bezelColorHex: "#1E293B",
    strapColorHex: "#B8BEC6",
    accentColorHex: "#B48E48",
    handColorHex: "#111111",
    specs: { caseSize: "44 mm", movement: "Quartz Chronographe", water: "10 ATM (100m)", glass: "Minéral trempé" },
  },
  {
    id: "ws-02",
    brand: "Festina",
    brandCode: "FESTINA",
    ref: "F20754/5",
    gender: "men",
    titleAr: "ساعة فيستينا مينا أزرق ملكي كرونوغراف",
    titleFr: "Festina Chronographe Cadran Bleu Royal",
    priceDA: 43500,
    originalPriceDA: null,
    bestSeller: true,
    isNew: false,
    shape: "round",
    isChrono: true,
    hasCrystal: false,
    strapType: "steel",
    dialColorHex: "#163560",
    caseColorHex: "#C9CDD3",
    bezelColorHex: "#0F2544",
    strapColorHex: "#B8BEC6",
    accentColorHex: "#D4AF6A",
    handColorHex: "#FFFFFF",
    specs: { caseSize: "44 mm", movement: "Quartz Chronographe", water: "10 ATM (100m)", glass: "Minéral trempé" },
  },
  {
    id: "ws-03",
    brand: "Festina",
    brandCode: "FESTINA",
    ref: "F20334/1",
    gender: "men",
    titleAr: "ساعة فيستينا كلاسيك جلد فاخر",
    titleFr: "Festina Classique Bracelet Cuir",
    priceDA: 16000,
    originalPriceDA: 19500,
    bestSeller: false,
    isNew: false,
    shape: "round",
    isChrono: false,
    hasCrystal: false,
    strapType: "leather",
    dialColorHex: "#F7F6F2",
    caseColorHex: "#D4D7DC",
    bezelColorHex: "#C2C7CF",
    strapColorHex: "#2B2523",
    accentColorHex: "#B48E48",
    handColorHex: "#111111",
    specs: { caseSize: "40 mm", movement: "Quartz Analogique", water: "5 ATM (50m)", glass: "Minéral" },
  },
  {
    id: "ws-04",
    brand: "Festina",
    brandCode: "FESTINA",
    ref: "F20758/1",
    gender: "men",
    titleAr: "ساعة فيستينا أوتوماتيك ذهبي وأسود فاخرة",
    titleFr: "Festina Luxe Noir & Or Style Automatique",
    priceDA: 61500,
    originalPriceDA: null,
    bestSeller: true,
    isNew: true,
    shape: "round",
    isChrono: true,
    hasCrystal: false,
    strapType: "steel",
    dialColorHex: "#141414",
    caseColorHex: "#C9A45C",
    bezelColorHex: "#1E1E1E",
    strapColorHex: "#B48E48",
    accentColorHex: "#E5C57F",
    handColorHex: "#E5C57F",
    specs: { caseSize: "44.5 mm", movement: "Automatique / Chronographe", water: "10 ATM (100m)", glass: "Saphir résistant aux rayures" },
  },
  {
    id: "ws-05",
    brand: "Fossil",
    brandCode: "FOSSIL",
    ref: "FS6222",
    gender: "men",
    titleAr: "ساعة فوسيل كلاسيك بسوار جلد بني",
    titleFr: "Fossil Classique Bracelet Cuir Marron",
    priceDA: 30500,
    originalPriceDA: null,
    bestSeller: true,
    isNew: false,
    shape: "round",
    isChrono: true,
    hasCrystal: false,
    strapType: "leather",
    dialColorHex: "#232830",
    caseColorHex: "#C9CDD3",
    bezelColorHex: "#A9B0B9",
    strapColorHex: "#6E472B",
    accentColorHex: "#D4AF6A",
    handColorHex: "#F5F5F5",
    specs: { caseSize: "42 mm", movement: "Quartz Chronographe", water: "5 ATM (50m)", glass: "Minéral" },
  },
  {
    id: "ws-06",
    brand: "Fossil",
    brandCode: "FOSSIL",
    ref: "ES5380",
    gender: "women",
    titleAr: "ساعة فوسيل نسائية بإطار روز جولد نحيف",
    titleFr: "Fossil Femme Lunette Or Rose Fine",
    priceDA: 29500,
    originalPriceDA: null,
    bestSeller: true,
    isNew: true,
    shape: "round",
    isChrono: false,
    hasCrystal: false,
    strapType: "steel",
    dialColorHex: "#FBF5F1",
    caseColorHex: "#D6A494",
    bezelColorHex: "#C99280",
    strapColorHex: "#D6A494",
    accentColorHex: "#B47967",
    handColorHex: "#9E6857",
    specs: { caseSize: "32 mm", movement: "Quartz Analogique", water: "5 ATM (50m)", glass: "Minéral" },
  },
  {
    id: "ws-07",
    brand: "Casio",
    brandCode: "CASIO",
    ref: "MTP-1375D-3AVDF",
    gender: "men",
    titleAr: "ساعة كاسيو مينا أخضر زمردي عرض التاريخ",
    titleFr: "Casio Cadran Vert Émeraude Jour/Date",
    priceDA: 16500,
    originalPriceDA: null,
    bestSeller: true,
    isNew: false,
    shape: "round",
    isChrono: true,
    hasCrystal: false,
    strapType: "steel",
    dialColorHex: "#0F4C3A",
    caseColorHex: "#CFD3D8",
    bezelColorHex: "#B8BEC6",
    strapColorHex: "#C0C6CE",
    accentColorHex: "#E5E7EB",
    handColorHex: "#FFFFFF",
    specs: { caseSize: "42 mm", movement: "Quartz Japonais (Jour/Date)", water: "5 ATM (50m)", glass: "Minéral" },
  },
  {
    id: "ws-08",
    brand: "Casio",
    brandCode: "CASIO",
    ref: "LTP-V009G-7EUDF",
    gender: "women",
    titleAr: "ساعة كاسيو نسائية مستطيلة ذهبي شامبانيا",
    titleFr: "Casio Femme Rectangulaire Or Champagne",
    priceDA: 12800,
    originalPriceDA: null,
    bestSeller: false,
    isNew: false,
    shape: "rect",
    isChrono: false,
    hasCrystal: false,
    strapType: "steel",
    dialColorHex: "#FAF7F0",
    caseColorHex: "#C9A45C",
    bezelColorHex: "#B48E48",
    strapColorHex: "#C4A05A",
    accentColorHex: "#8B6D32",
    handColorHex: "#222222",
    specs: { caseSize: "21.5 mm", movement: "Quartz Japonais", water: "3 ATM (30m)", glass: "Minéral" },
  },
  {
    id: "ws-09",
    brand: "Guess",
    brandCode: "GUESS",
    ref: "U1495L3M",
    gender: "women",
    titleAr: "ساعة جيس نسائية بإطار كريستال لامع",
    titleFr: "Guess Femme Lunette Cristaux Étincelants",
    priceDA: 35500,
    originalPriceDA: null,
    bestSeller: true,
    isNew: true,
    shape: "round",
    isChrono: true,
    hasCrystal: true,
    strapType: "steel",
    dialColorHex: "#F3E3DC",
    caseColorHex: "#D6A494",
    bezelColorHex: "#C99280",
    strapColorHex: "#D6A494",
    accentColorHex: "#FFFFFF",
    handColorHex: "#7E5042",
    specs: { caseSize: "36 mm", movement: "Quartz Multifonction", water: "5 ATM (50m)", glass: "Minéral" },
  },
  {
    id: "ws-10",
    brand: "Emporio Armani",
    brandCode: "ARMANI",
    ref: "AR11453",
    gender: "men",
    titleAr: "ساعة إمبوريو أرماني كرونوغراف أسود مطفي",
    titleFr: "Emporio Armani Chronographe Noir Mat",
    priceDA: 38000,
    originalPriceDA: 39500,
    bestSeller: true,
    isNew: false,
    shape: "round",
    isChrono: true,
    hasCrystal: false,
    strapType: "steel",
    dialColorHex: "#191919",
    caseColorHex: "#2A2A2A",
    bezelColorHex: "#1F1F1F",
    strapColorHex: "#232323",
    accentColorHex: "#B48E48",
    handColorHex: "#E5E7EB",
    specs: { caseSize: "43 mm", movement: "Quartz Chronographe", water: "5 ATM (50m)", glass: "Minéral" },
  },
  {
    id: "ws-11",
    brand: "Armani Exchange",
    brandCode: "AX",
    ref: "AX1343",
    gender: "men",
    titleAr: "ساعة أرماني إكستشينج رياضية بسوار سيليكون أسود",
    titleFr: "Armani Exchange Sport Silicone Noir",
    priceDA: 28500,
    originalPriceDA: null,
    bestSeller: false,
    isNew: false,
    shape: "round",
    isChrono: true,
    hasCrystal: false,
    strapType: "silicone",
    dialColorHex: "#141416",
    caseColorHex: "#2A2B2E",
    bezelColorHex: "#1F2022",
    strapColorHex: "#1A1B1D",
    accentColorHex: "#D4AF6A",
    handColorHex: "#FFFFFF",
    specs: { caseSize: "44 mm", movement: "Quartz Chronographe", water: "5 ATM (50m)", glass: "Minéral" },
  },
  {
    id: "ws-12",
    brand: "Freelook",
    brandCode: "FREELOOK",
    ref: "FL.4.10014-5",
    gender: "women",
    titleAr: "ساعة فريلوك باريسية بسوار شبكي ذهبي",
    titleFr: "Freelook Parisienne Maille Milanaise Dorée",
    priceDA: 26500,
    originalPriceDA: null,
    bestSeller: false,
    isNew: true,
    shape: "round",
    isChrono: false,
    hasCrystal: true,
    strapType: "mesh",
    dialColorHex: "#FAF7F0",
    caseColorHex: "#C9A45C",
    bezelColorHex: "#B48E48",
    strapColorHex: "#C4A05A",
    accentColorHex: "#FFFFFF",
    handColorHex: "#B48E48",
    specs: { caseSize: "34 mm", movement: "Quartz Japonais", water: "5 ATM (50m)", glass: "Minéral" },
  },
];

export function wsIsLightDial(hex: string): boolean {
  const upper = hex.toUpperCase();
  return (
    upper === "#EAECEF" ||
    upper === "#F7F6F2" ||
    upper === "#FBF5F1" ||
    upper === "#FAF7F0" ||
    upper === "#F3E3DC"
  );
}

export function wsFormatDA(value: number): string {
  return `${formatAmount(Math.round(value), "en-US")} DA`;
}

export function wsProgressStyle(percent: number): CSSProperties {
  return { width: `${Math.max(0, Math.min(100, percent))}%` };
}

export function wsJoinToast(prefix: string, brand: string, ref: string): string {
  return `${prefix}: ${brand} ${ref}`;
}

export function wsBrandRef(brand: string, ref: string): string {
  return `${brand} • ${ref}`;
}

export function wsDeliverySummary(label: string, feeText: string): string {
  return `${label} — ${feeText}`;
}

export function wsWatchAria(brand: string, ref: string): string {
  return `${brand} ${ref}`;
}

export function wsAlignClass(isRTL: boolean): string {
  return isRTL ? "text-right" : "text-left";
}

export function wsBadgeStartClass(isRTL: boolean): string {
  return isRTL ? "right-3" : "left-3";
}

export function wsBadgeEndClass(isRTL: boolean): string {
  return isRTL ? "left-3" : "right-3";
}

export function wsSearchIconPosClass(isRTL: boolean): string {
  return isRTL ? "right-3.5" : "left-3.5";
}

export function wsSearchClearPosClass(isRTL: boolean): string {
  return isRTL ? "left-3.5" : "right-3.5";
}

export function wsNavActiveClass(active: boolean): string {
  return active ? "ws-nav-active" : "";
}

export function wsPromoNavClass(active: boolean): string {
  return active ? "ws-text-crimson" : "ws-text-crimson-90";
}

export function wsDarkPillClass(active: boolean): string {
  return active ? "ws-pill-dark-active" : "ws-pill-idle";
}

export function wsGoldPillClass(active: boolean): string {
  return active ? "ws-pill-gold-active" : "ws-pill-idle";
}

export function wsPromoLabelClass(active: boolean): string {
  return active ? "ws-text-crimson" : "ws-text-mid";
}

export function wsPriceTextClass(isPromo: boolean): string {
  return isPromo ? "ws-text-crimson" : "ws-text-ink";
}

export function wsHeartClass(isFav: boolean): string {
  return isFav ? "fill-current ws-text-gold" : "ws-text-muted";
}

export function wsDeliveryBtnClass(active: boolean): string {
  return active ? "ws-delivery-active" : "ws-delivery-idle";
}

export function wsPhoneInputClass(hasError: boolean): string {
  return hasError ? "ws-input-error" : "ws-input";
}

export function wsIsValidDzPhone(phone: string): boolean {
  const cleaned = phone.replace(/\s+/g, "");
  return /^(05|06|07)\d{8}$/.test(cleaned);
}

export function wsGenerateOrderRef(): string {
  return `WS16-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function wsLoadWishlist(): string[] {
  try {
    const saved = localStorage.getItem(WS_WISHLIST_KEY);
    return saved ? (JSON.parse(saved) as string[]) : [];
  } catch {
    return [];
  }
}

export function wsSaveWishlist(ids: string[]): void {
  try {
    localStorage.setItem(WS_WISHLIST_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

export function wsLoadCart(): WsCartEntry[] {
  try {
    const saved = localStorage.getItem(WS_CART_KEY);
    return saved ? (JSON.parse(saved) as WsCartEntry[]) : [];
  } catch {
    return [];
  }
}

export function wsSaveCart(items: WsCartEntry[]): void {
  try {
    localStorage.setItem(WS_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}
