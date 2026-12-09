import {
  DEFAULT_PAGE_DESIGN,
  createDefaultBlock,
  type BuilderBlock,
  type PageDesign,
} from "../landing-pages/builder";
import {
  FRAMER_MOTION_BADGE,
  type MotionBadgeLabel,
  type MotionShowcaseComponentName,
} from "./showcase-resolver";

export const SECTOR_KEYS = [
  "apparel_kids_workwear",
  "beauty_perfumes_salons",
  "audio_gaming",
  "networking_telecom",
  "smart_devices_photo",
  "home_electronics",
  "auto_accessories_obd",
  "trucks_moto_parts",
  "home_textiles_lighting",
  "storage_cleaning_garden",
  "large_home_appliances",
  "agriculture_irrigation",
  "corporate_services_brokerage",
  "horeca_supplies",
  "clinic_medical_supplies",
  "industrial_marine_enterprise",
  "kids_baby",
  "robe_blanche",
  "trousseau_lingerie",
  "gifts_boxes",
  "cosmetics_makeup",
  "appliances_electronics",
  "skincare",
  "press_on_nails",
  "fitness",
] as const;

export type SectorKey = (typeof SECTOR_KEYS)[number];

export const STOCK_SYNC_POLICIES = [
  "realtime_variant",
] as const;

export type StockSyncPolicy = (typeof STOCK_SYNC_POLICIES)[number];

export const SELLING_MODES = [
  "direct_cod",
] as const;

export type SectorSellingMode = (typeof SELLING_MODES)[number];

export interface SectorThemeMeta {
  number: number;
  key: SectorKey;
  nameAr: string;
  nameFr: string;
  nameEn: string;
  descAr: string;
  descFr: string;
  descEn: string;
  defaultSellingMode: SectorSellingMode;
  defaultStockSyncPolicy: StockSyncPolicy;
  minOrderQtyDefault: number;
  pageDesign: PageDesign;
  blocks: () => BuilderBlock[];
  motionEnabled: true;
  motionComponent: MotionShowcaseComponentName;
  motionBadge: MotionBadgeLabel;
}

type RawSectorThemeMeta = Omit<
  SectorThemeMeta,
  "motionEnabled" | "motionComponent" | "motionBadge"
>;

function resolveSectorMotionComponent(key: SectorKey): MotionShowcaseComponentName {
  switch (key) {
    case "apparel_kids_workwear":
      return "ApparelRailMotion";
    case "beauty_perfumes_salons":
      return "PerfumeAtelierMotion";
    case "kids_baby":
      return "KidsPlayfulStageMotion";
    case "robe_blanche":
      return "BridalRunwayMotion";
    case "trousseau_lingerie":
      return "TrousseauSilkAtelierMotion";
    case "gifts_boxes":
      return "GiftBoxUnveilMotion";
    case "cosmetics_makeup":
      return "CosmeticsSwatchStudioMotion";
    case "skincare":
      return "SkincareRitualMotion";
    case "press_on_nails":
      return "PressOnNailsStudioMotion";
    case "fitness":
      return "FitnessMotion";
    case "appliances_electronics":
    case "home_electronics":
    case "large_home_appliances":
    case "smart_devices_photo":
    case "audio_gaming":
    case "networking_telecom":
      return "AppliancesTechAtelierMotion";
    default:
      return "EditorialShowcaseMotion";
  }
}

function makeDesign(
  primaryButton: string,
  accentBadge: string,
  background = "#FFFFFF",
  surface = "#F8FAFC",
  textPrimary = "#0F172A",
  textSecondary = "#475569",
  primaryButtonText = "#FFFFFF",
): PageDesign {
  return {
    ...DEFAULT_PAGE_DESIGN,
    fontFamilyAr: "Cairo",
    colors: {
      background,
      surface,
      textPrimary,
      textSecondary,
      primaryButton,
      primaryButtonText,
      accentBadge,
    },
  };
}

const RAW_SECTORS_16: readonly RawSectorThemeMeta[] = [
  {
    number: 1,
    key: "apparel_kids_workwear",
    nameAr: "الملابس والأزياء: رجال، نساء، أطفال",
    nameFr: "Mode & Vêtements : Homme, Femme, Enfant",
    nameEn: "Apparel & Fashion: Men, Women, Kids",
    descAr: "ملابس رجال ونساء وأطفال ورضع، أحذية وإكسسوارات بمزامنة اللون × المقاس.",
    descFr: "Vêtements homme, femme, enfant & bébé, chaussures et accessoires avec synchro Couleur × Taille.",
    descEn: "Men's, women's, kids' & baby clothing, footwear & accessories with Color × Size sync.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#059669", "#0F172A"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("CodOrderForm"), createDefaultBlock("FeaturesGrid"), createDefaultBlock("TrustBadges")],
  },
  {
    number: 2,
    key: "beauty_perfumes_salons",
    nameAr: "الجمال، العطور، والصالونات",
    nameFr: "Beauté, Parfums & Salons",
    nameEn: "Beauty, Perfumes & Salons",
    descAr: "عطور، مكياج، عناية بالشعر ومستلزمات الصالونات مع باقات وخصم فوري.",
    descFr: "Parfums, maquillage, soins et fournitures de salons avec packs.",
    descEn: "Perfumes, cosmetics, haircare & salon supplies with multi-packs.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#9F1239", "#D97706", "#FFFBF7", "#FFFFFF", "#292524", "#78716C"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("OfferTiers"), createDefaultBlock("CodOrderForm"), createDefaultBlock("ReviewsVoiceNotes")],
  },
  {
    number: 3,
    key: "audio_gaming",
    nameAr: "الصوتيات والألعاب الإلكترونية",
    nameFr: "Audio & Gaming",
    nameEn: "Audio & Gaming",
    descAr: "سماعات، ميكروفونات، أجهزة تحكم وكراسي ألعاب مع جدول مواصفات.",
    descFr: "Casques, micros, manettes et chaises gaming avec fiche technique.",
    descEn: "Headsets, microphones, controllers & gaming chairs with specs.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#7C3AED", "#10B981", "#09090B", "#18181B", "#F9FAFB", "#9CA3AF"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("FeaturesGrid"), createDefaultBlock("CodOrderForm"), createDefaultBlock("FaqAccordion")],
  },
  {
    number: 4,
    key: "networking_telecom",
    nameAr: "الشبكات والاتصالات الذكية",
    nameFr: "Réseaux & Télécoms",
    nameEn: "Networking & Telecom",
    descAr: "راوترات، سويتشات، كاميرات IP ومعدات Wi-Fi مع عرض الرصيد المباشر.",
    descFr: "Routeurs, switches, caméras IP et Wi-Fi avec stock en direct.",
    descEn: "Routers, switches, IP cameras & Wi-Fi gear with live stock indicator.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#0284C7", "#0F172A"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("FeaturesGrid"), createDefaultBlock("TrustBadges"), createDefaultBlock("CodOrderForm")],
  },
  {
    number: 5,
    key: "smart_devices_photo",
    nameAr: "الأجهزة الذكية والتصوير",
    nameFr: "Objets Connectés & Photo",
    nameEn: "Smart Devices & Photo",
    descAr: "ساعات ذكية، منزل ذكي، كاميرات وعدسات مع إضافات Upsell وتحديث CUMP.",
    descFr: "Montres connectées, domotique, caméras et objectifs avec upsell.",
    descEn: "Smartwatches, smart home, cameras & lenses with upsell bundles.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#2563EB", "#F59E0B"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("OfferTiers"), createDefaultBlock("CodOrderForm"), createDefaultBlock("TrustBadges")],
  },
  {
    number: 6,
    key: "home_electronics",
    nameAr: "الإلكترونيات المنزلية",
    nameFr: "Électronique Grand Public",
    nameEn: "Home Electronics",
    descAr: "تلفزيونات، أجهزة استقبال وأجهزة عرض مع شهادة ضمان مسجلة.",
    descFr: "TV, démodulateurs et projecteurs avec certificat de garantie.",
    descEn: "TVs, receivers & projectors with warranty certificate.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#1E293B", "#3B82F6"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("TrustBadges"), createDefaultBlock("FeaturesGrid"), createDefaultBlock("CodOrderForm")],
  },
  {
    number: 7,
    key: "auto_accessories_obd",
    nameAr: "إكسسوارات السيارات والتشخيص",
    nameFr: "Accessoires Auto & OBD",
    nameEn: "Auto Accessories & OBD",
    descAr: "كاميرات Dashcam، أجهزة فحص OBD ومعدات الورش مع جدول التوافق.",
    descFr: "Dashcams, valises OBD et outillage avec tableau de compatibilité.",
    descEn: "Dashcams, OBD scanners & workshop gear with compatibility guide.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#DC2626", "#111827", "#111827", "#1F2937", "#F9FAFB", "#9CA3AF"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("FeaturesGrid"), createDefaultBlock("CodOrderForm"), createDefaultBlock("FaqAccordion")],
  },
  {
    number: 8,
    key: "trucks_moto_parts",
    nameAr: "قطع الشاحنات والدراجات النارية",
    nameFr: "Pièces Poids Lourds & Moto",
    nameEn: "Trucks & Motorcycle Parts",
    descAr: "فلاتر، فرامل، وقطع غيار الشاحنات والدراجات النارية بالدفع عند الاستلام.",
    descFr: "Filtres, freins et pièces poids lourds & moto en paiement à la livraison.",
    descEn: "Filters, brakes & truck/motorcycle parts with Direct COD.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#EA580C", "#1E293B"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("OfferTiers"), createDefaultBlock("FeaturesGrid"), createDefaultBlock("CodOrderForm")],
  },
  {
    number: 9,
    key: "home_textiles_lighting",
    nameAr: "المفروشات، الديكور، والإنارة",
    nameFr: "Textile Maison & Éclairage",
    nameEn: "Home Textiles & Lighting",
    descAr: "أغطية، ستائر، سجاد وإنارة شمسية وLED بمزامنة الأبعاد والألوان.",
    descFr: "Linge, rideaux, tapis et éclairage solaire/LED par dimension.",
    descEn: "Bedding, curtains, rugs & LED/solar lighting with dimension sync.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#B45309", "#059669", "#FEFCE8", "#FFFFFF", "#1C1917", "#78716C"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("ImageStack"), createDefaultBlock("CodOrderForm"), createDefaultBlock("TrustBadges")],
  },
  {
    number: 10,
    key: "storage_cleaning_garden",
    nameAr: "التخزين، التنظيف، والحدائق",
    nameFr: "Rangement, Entretien & Jardin",
    nameEn: "Storage, Cleaning & Garden",
    descAr: "منظمات، أدوات تنظيف، أقفال ومستلزمات الحدائق مع باقات التوفير.",
    descFr: "Rangements, nettoyage, quincaillerie et jardinage en packs.",
    descEn: "Organizers, cleaning tools, hardware & garden multi-packs.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#16A34A", "#F59E0B"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("OfferTiers"), createDefaultBlock("CodOrderForm"), createDefaultBlock("TrustBadges")],
  },
  {
    number: 11,
    key: "large_home_appliances",
    nameAr: "الأجهزة الكهرومنزلية الكبيرة",
    nameFr: "Gros Électroménager",
    nameEn: "Large Home Appliances",
    descAr: "ثلاجات، غسالات، أفران ومكيفات مع حساب النقل الثقيل والضمان.",
    descFr: "Réfrigérateurs, lave-linges, fours et clims avec fret lourd.",
    descEn: "Refrigerators, washers, ovens & ACs with heavy freight & warranty.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#0F766E", "#0284C7"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("FeaturesGrid"), createDefaultBlock("TrustBadges"), createDefaultBlock("CodOrderForm")],
  },
  {
    number: 12,
    key: "agriculture_irrigation",
    nameAr: "الفلاحة ومعدات السقي",
    nameFr: "Agriculture & Irrigation",
    nameEn: "Agriculture & Irrigation",
    descAr: "مضخات وأنظمة سقي بالتقطير ومعدات فلاحية بالدفع عند الاستلام.",
    descFr: "Pompes et goutte-à-goutte agricoles en paiement à la livraison.",
    descEn: "Irrigation pumps & drip kits with Direct COD.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#15803D", "#CA8A04"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("OfferTiers"), createDefaultBlock("TrustBadges"), createDefaultBlock("CodOrderForm")],
  },
  {
    number: 13,
    key: "corporate_services_brokerage",
    nameAr: "معدات وتجهيزات المكاتب والشركات",
    nameFr: "Équipement Bureaux & Entreprises",
    nameEn: "Office & Business Equipment",
    descAr: "لوازم مكتبية، أجهزة أرشفة وتجهيزات الشركات بالدفع عند الاستلام.",
    descFr: "Fournitures de bureau, archivage et équipements pro en COD.",
    descEn: "Office supplies, archiving & business gear with Direct COD.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#1D4ED8", "#0F172A"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("FeaturesGrid"), createDefaultBlock("FaqAccordion"), createDefaultBlock("CodOrderForm")],
  },
  {
    number: 14,
    key: "horeca_supplies",
    nameAr: "مستلزمات الفنادق والمطاعم (HORECA)",
    nameFr: "Fournitures Hôtels & Restos",
    nameEn: "HORECA Supplies",
    descAr: "أغطية، أدوات تقديم ومعدات مطابخ احترافية بالدفع عند الاستلام.",
    descFr: "Linge, arts de table et équipements pro en paiement à la livraison.",
    descEn: "Linens, tableware & pro kitchen gear with Direct COD.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#78350F", "#D97706"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("FeaturesGrid"), createDefaultBlock("CodOrderForm"), createDefaultBlock("TrustBadges")],
  },
  {
    number: 15,
    key: "clinic_medical_supplies",
    nameAr: "مستلزمات العيادات والتجهيز الطبي",
    nameFr: "Équipement Cliniques & Médical",
    nameEn: "Clinic & Medical Supplies",
    descAr: "أثاث وتجهيزات العيادات والمستلزمات الطبية بالدفع عند الاستلام.",
    descFr: "Mobilier et équipements médicaux en paiement à la livraison.",
    descEn: "Clinic furniture & medical gear with Direct COD.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#0369A1", "#0D9488"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("TrustBadges"), createDefaultBlock("FeaturesGrid"), createDefaultBlock("CodOrderForm")],
  },
  {
    number: 16,
    key: "industrial_marine_enterprise",
    nameAr: "المعدات الصناعية والبحرية والورشات",
    nameFr: "Équipement Industriel & Marine",
    nameEn: "Industrial & Marine Equipment",
    descAr: "حساسات صناعية، قطع بحرية ومعدات الورشات بالدفع عند الاستلام.",
    descFr: "Capteurs industriels, pièces marines et outillage pro en COD.",
    descEn: "Industrial sensors, marine parts & workshop gear with Direct COD.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#334155", "#F59E0B"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("FeaturesGrid"), createDefaultBlock("TrustBadges"), createDefaultBlock("CodOrderForm")],
  },
  {
    number: 17,
    key: "kids_baby",
    nameAr: "منتجات الأطفال",
    nameFr: "Produits Enfants & Bébé",
    nameEn: "Kids & Baby Products",
    descAr: "ملابس، ألعاب، وعناية بالأطفال مع دليل مقاسات حسب العمر والطول.",
    descFr: "Vêtements, jouets et soins pour enfants avec guide des tailles par âge/taille.",
    descEn: "Children's clothing, toys & care with height/age size guide.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#0284C7", "#F97316", "#F0F9FF", "#FFFFFF", "#0F172A", "#475569"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("OfferTiers"), createDefaultBlock("CodOrderForm"), createDefaultBlock("TrustBadges")],
  },
  {
    number: 18,
    key: "robe_blanche",
    nameAr: "فساتين الأعراس · Robe Blanche",
    nameFr: "Robes de Mariée · Robe Blanche",
    nameEn: "Bridal Gowns · Robe Blanche",
    descAr: "فساتين أعراس فاخرة مع عرض التفاصيل، الذيل، واختيار القصة (أميرة، حورية، تفصيل).",
    descFr: "Robes de mariée premium avec détails, traîne et choix de silhouette (Princesse, Sirène, Sur-Mesure).",
    descEn: "Premium bridal gowns with train/back detail zoom and silhouette selector (Princesse, Sirène, Sur-Mesure).",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#C5A059", "#9F1239", "#FDFBF7", "#F7F1E5", "#292524", "#78716C"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("ImageStack"), createDefaultBlock("CodOrderForm"), createDefaultBlock("ReviewsVoiceNotes")],
  },
  {
    number: 19,
    key: "gifts_boxes",
    nameAr: "الهدايا وصناديق الإهداء",
    nameFr: "Cadeaux & Coffrets Cadeaux",
    nameEn: "Gifts & Gift Boxes",
    descAr: "صناديق هدايا تفاعلية تفتح لتكشف محتوياتها مع بطاقة إهداء ولون شريط قابل للتخصيص.",
    descFr: "Coffrets cadeaux interactifs dévoilant leur contenu, avec carte de vœux et ruban personnalisable.",
    descEn: "Interactive gift boxes revealing contents, with customizable gift message & ribbon color.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#BE185D", "#F59E0B", "#FFF9F8", "#FDF2F4", "#450A0A", "#9F1239"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("OfferTiers"), createDefaultBlock("CodOrderForm"), createDefaultBlock("TrustBadges")],
  },
  {
    number: 20,
    key: "cosmetics_makeup",
    nameAr: "مستحضرات التجميل والمكياج",
    nameFr: "Cosmétiques & Maquillage",
    nameEn: "Cosmetics & Makeup",
    descAr: "أحمر شفاه، فاونديشن، باليتات مع معاينة الدرجة على 3 درجات بشرة ونوع اللمسة (مطفي/لامع/مخمل).",
    descFr: "Rouges à lèvres, fonds de teint, palettes avec aperçu sur 3 carnations et finis (Matte/Glossy/Satin).",
    descEn: "Lipsticks, foundations, palettes with live swatch on 3 skin tones & finish preview (Matte/Glossy/Satin).",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#DB2777", "#F472B6", "#FFFDFC", "#FBF5F3", "#1F1F1F", "#6B7280"),
    blocks: () => [createDefaultBlock("HeroBanner"), createDefaultBlock("ImageStack"), createDefaultBlock("CodOrderForm"), createDefaultBlock("ComparisonTable")],
  },
  {
    number: 21,
    key: "trousseau_lingerie",
    nameAr: "تجهيزات العروس، البيجامات واللانجري",
    nameFr: "Trousseau de Mariée, Pyjamas & Lingerie",
    nameEn: "Bridal Trousseau, Loungewear & Lingerie",
    descAr: "تجهيزات العروس، روب ساتان، بيجامات ولانجري فاخر مع تغليف سري، دليل مقاسات S–XXL وباقات الجهاز.",
    descFr: "Trousseau de mariée, peignoirs en satin, pyjamas et lingerie fine avec emballage discret, guide des tailles S–XXL et packs.",
    descEn: "Bridal trousseau, satin robes, loungewear & lingerie with discreet packaging, S–XXL size guide and bundle tiers.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#B76E79", "#D4A373", "#FDF9F6", "#F5EBE6", "#2D1E22", "#6E575D"),
    blocks: () => [
      createDefaultBlock("HeroBanner"),
      createDefaultBlock("OfferTiers"),
      createDefaultBlock("TrustBadges"),
      createDefaultBlock("CodOrderForm"),
      createDefaultBlock("ReviewsVoiceNotes"),
    ],
  },
  {
    number: 22,
    key: "appliances_electronics",
    nameAr: "الأجهزة الكهرومنزلية والإلكترونيات",
    nameFr: "Électroménager & Électronique",
    nameEn: "Appliances & Electronics",
    descAr: "أجهزة المطبخ الذكية، الإلكترونيات والهواتف بجدول مواصفات تقنية، مقارنة الأداء، ضمان 12 شهراً وتغليف مضاد للصدمات لـ 69 ولاية.",
    descFr: "Électroménager intelligent et électronique haute performance avec fiche technique 4 colonnes, comparatif, garantie 12 mois et emballage antichoc 69 wilayas.",
    descEn: "Smart home appliances & high-performance electronics with 4-column tech specs, comparison table, 12-month warranty & shockproof 69-Wilaya COD.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#2563EB", "#0F172A", "#F8FAFC", "#FFFFFF", "#0F172A", "#475569"),
    blocks: () => [
      createDefaultBlock("HeroBanner"),
      createDefaultBlock("TrustBadges"),
      createDefaultBlock("FeaturesGrid"),
      createDefaultBlock("ComparisonTable"),
      createDefaultBlock("CodOrderForm"),
      createDefaultBlock("ReviewsVoiceNotes"),
    ],
  },
  {
    number: 23,
    key: "skincare",
    nameAr: "العناية بالبشرة",
    nameFr: "Soins du Visage & Skincare",
    nameEn: "Skincare & Facial Rituals",
    descAr: "سيرومات، غسولات، مرطبات وواقيات شمس مع جدول مقارنة النتائج، باقات الروتين اليومي وتوصيل لـ 69 ولاية.",
    descFr: "Sérums, nettoyants, hydratants et écrans solaires avec tableau comparatif, packs routine et paiement à la livraison 69 wilayas.",
    descEn: "Serums, cleansers, moisturizers & sunscreens with results comparison, routine bundles & 69-Wilaya COD.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#1B6B52", "#D97706", "#FAFBF8", "#F1F5F0", "#111827", "#4B5563"),
    blocks: () => [
      createDefaultBlock("HeroBanner"),
      createDefaultBlock("TrustBadges"),
      createDefaultBlock("OfferTiers"),
      createDefaultBlock("ComparisonTable"),
      createDefaultBlock("CodOrderForm"),
      createDefaultBlock("ReviewsVoiceNotes"),
    ],
  },
  {
    number: 24,
    key: "press_on_nails",
    nameAr: "الأظافر المركبة والعناية بالأظافر",
    nameFr: "Faux Ongles & Manucure",
    nameEn: "Press-On Nails & Nail Care",
    descAr: "أظافر مركبة جاهزة بلمسة الصالون قابلة لإعادة الاستخدام مع علبة 24 قطعة، أدوات التثبيت، باقات التوفير وتوصيل لـ 69 ولاية.",
    descFr: "Faux ongles press-on réutilisables qualité salon, coffret 24 pièces, kit de pose, packs économie et paiement à la livraison 69 wilayas.",
    descEn: "Salon-grade reusable press-on nails with 24-piece kit, application tools, bundle tiers & 69-Wilaya COD.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#BE185D", "#F472B6", "#FFFDFC", "#FDF2F8", "#1F1218", "#6B4F5B"),
    blocks: () => [
      createDefaultBlock("HeroBanner"),
      createDefaultBlock("TrustBadges"),
      createDefaultBlock("OfferTiers"),
      createDefaultBlock("ComparisonTable"),
      createDefaultBlock("CodOrderForm"),
      createDefaultBlock("ReviewsVoiceNotes"),
    ],
  },
  {
    number: 25,
    key: "fitness",
    nameAr: "اللياقة البدنية والمكملات الغذائية",
    nameFr: "Fitness & Nutrition Sportive",
    nameEn: "Fitness & Sports Nutrition",
    descAr: "مكملات البروتين، الكرياتين، الطاقة ومعدات التدريب مع اختيار الوزن والهدف الرياضي وتوصيل لـ 69 ولاية.",
    descFr: "Protéines whey, créatine, pré-workout et équipement fitness avec sélection format/saveur et paiement à la livraison 69 wilayas.",
    descEn: "Whey protein, creatine, pre-workout & training gear with serving/weight selector & 69-Wilaya COD.",
    defaultSellingMode: "direct_cod",
    defaultStockSyncPolicy: "realtime_variant",
    minOrderQtyDefault: 1,
    pageDesign: makeDesign("#10B981", "#34D399", "#0A0D12", "#11161F", "#F8FAFC", "#CBD5E1", "#052E16"),
    blocks: () => [
      createDefaultBlock("HeroBanner"),
      createDefaultBlock("TrustBadges"),
      createDefaultBlock("OfferTiers"),
      createDefaultBlock("ComparisonTable"),
      createDefaultBlock("CodOrderForm"),
      createDefaultBlock("ReviewsVoiceNotes"),
    ],
  },
];

export const SECTORS_16: readonly SectorThemeMeta[] = RAW_SECTORS_16.map((sector) => ({
  ...sector,
  motionEnabled: true as const,
  motionComponent: resolveSectorMotionComponent(sector.key),
  motionBadge: FRAMER_MOTION_BADGE,
}));

export function getSectorTheme(key?: string | null): SectorThemeMeta {
  return SECTORS_16.find((s) => s.key === key) ?? SECTORS_16[0]!;
}
