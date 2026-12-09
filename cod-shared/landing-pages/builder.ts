/**
 * Shared Visual Landing Page Builder schema, design tokens, block types,
 * and ready-made COD templates.
 */
import {
  DEFAULT_SOLENE_LOOKBOOK,
  type SoleneLookbookConfig,
} from "../templates/solene-3d-ring";
import {
  DEFAULT_VELVETICA_LOOKBOOK,
  VELVETICA_DESIGN_TOKENS,
  type VelveticaLookbookConfig,
} from "../templates/velvetica-dark-lookbook";
import {
  DEFAULT_DROPSO_EDITORIAL_CONFIG,
  DROPSO_DESIGN_TOKENS,
  type DropsoEditorialConfig,
} from "../templates/dropso-editorial-dtc";
import {
  FRAMER_MOTION_BADGE,
  type MotionBadgeLabel,
  type MotionShowcaseComponentName,
} from "../templates/showcase-resolver";

export const ARABIC_FONTS = [
  "IBM Plex Sans Arabic",
  "Cairo",
  "Readex Pro",
  "Tajawal",
  "Almarai",
] as const;
export type ArabicFontFamily = (typeof ARABIC_FONTS)[number];

export const LATIN_FONTS = ["Inter", "Poppins", "Playfair Display"] as const;
export type LatinFontFamily = (typeof LATIN_FONTS)[number];

export const BASE_FONT_SIZES = ["15px", "16px", "18px"] as const;
export type BaseFontSize = (typeof BASE_FONT_SIZES)[number];

export const BORDER_RADII = ["0px", "8px", "16px", "24px"] as const;
export type BuilderBorderRadius = (typeof BORDER_RADII)[number];

export const BUTTON_STYLES = ["solid", "gradient", "outline", "pill"] as const;
export type BuilderButtonStyle = (typeof BUTTON_STYLES)[number];

export const BUTTON_ANIMATIONS = ["none", "pulse", "shine"] as const;
export type BuilderButtonAnimation = (typeof BUTTON_ANIMATIONS)[number];

export const CARD_SHADOWS = ["none", "soft", "elevated"] as const;
export type BuilderCardShadow = (typeof CARD_SHADOWS)[number];

export const DESIGN_ARCHETYPES = ["shopify", "amazon", "etsy"] as const;
export type DesignArchetype = (typeof DESIGN_ARCHETYPES)[number];

export interface PageDesign {
  archetype?: DesignArchetype;
  fontFamilyAr: ArabicFontFamily;
  fontFamilyLatin: LatinFontFamily;
  baseFontSize: BaseFontSize;
  colors: {
    background: string;
    surface: string;
    textPrimary: string;
    textSecondary: string;
    primaryButton: string;
    primaryButtonText: string;
    accentBadge: string;
  };
  shape: {
    borderRadius: BuilderBorderRadius;
    buttonStyle: BuilderButtonStyle;
    buttonAnimation: BuilderButtonAnimation;
    cardShadow: BuilderCardShadow;
  };
}

export const BUILDER_BLOCK_TYPES = [
  "HeroBanner",
  "ImageStack",
  "VideoEmbed",
  "ProblemSolution",
  "FeaturesGrid",
  "OfferTiers",
  "CountdownTimer",
  "ReviewsVoiceNotes",
  "FaqAccordion",
  "TrustBadges",
  "ComparisonTable",
  "StoryShowcase",
  "CodOrderForm",
  "StoreProductsGrid",
  "angled_rail",
  "virtual_tryon",
  "mosaic_hero",
  "lookbook_story",
  "masked_wordmark",
  "editorial_carousel",
  "numbered_guarantees",
] as const;
export type BuilderBlockType = (typeof BUILDER_BLOCK_TYPES)[number];

export interface BlockStyleOverride {
  backgroundColor?: string;
  textColor?: string;
  paddingY?: "sm" | "md" | "lg";
  borderRadius?: string;
  borderColor?: string;
  textAlign?: "start" | "center" | "end";
}

export interface BuilderBlock {
  id: string;
  type: BuilderBlockType;
  visible: boolean;
  content: Record<string, unknown>;
  style?: BlockStyleOverride;
}

export type LandingTemplateId =
  | "blank"
  | "direct-cod"
  | "storytelling"
  | "multi-pack"
  | "luxury-dark"
  | "tech-specs"
  | "express-mobile"
  | "men_apparel"
  | "women_apparel"
  | "kids_baby_apparel"
  | "footwear_accessories"
  | "perfumes-luxury-elixir"
  | "kids_baby_playful"
  | "kids_baby_essentials"
  | "kids-organic-set"
  | "kids-ortho-sneaker"
  | "kids-maternity-bag"
  | "robe_blanche_princesse"
  | "robe_blanche_sirene"
  | "bridal-princesse-lace"
  | "bridal-sirene-modern"
  | "bridal-complete-pack"
  | "gifts_boxes_curated"
  | "gifts_boxes_diy"
  | "gift-men-luxury-box"
  | "gift-women-royal-box"
  | "gift-graduation-celebration"
  | "cosmetics_makeup_swatches"
  | "cosmetics_makeup_bundles"
  | "cosmetics-matte-lip-kit"
  | "cosmetics-glow-serum"
  | "cosmetics-full-glam-set"
  | "hale-editorial-tryon"
  | "vitrine-360-showroom"
  | "vitrine_360_showroom"
  | "solene-3d-ring-lookbook"
  | "solene_3d_ring"
  | "urban-studio-editorial"
  | "urban_studio_editorial"
  | "velvetica-dark-lookbook"
  | "velvetica_dark_lookbook"
  | "dropso-editorial-dtc"
  | "dropso_editorial_dtc"
  | "luxury-watch-velvet-box"
  | "trousseau-bridal-pack"
  | "luxury-satin-pajamas"
  | "boutique-lingerie-set"
  | "appliance-smart-airfryer"
  | "appliance-espresso-barista"
  | "electronics-anc-smartwatch"
  | "electronics-pro-device"
  | "skincare-glow-serum"
  | "skincare-clear-routine"
  | "skincare-spf-shield"
  | "nails-classic-french"
  | "nails-glossy-almond"
  | "nails-3box-bundle";

export interface ExpressFunnelOptions {
  showStickyMiniHeader?: boolean;
  showOrderSummary?: boolean;
  showFloatingWhatsapp?: boolean;
  offerPillText?: string;
  ctaText?: string;
}

export interface ConversionOptions {
  showBundleTiers?: boolean;
  showScarcityMeter?: boolean;
  remainingStock?: number;
  showComparisonTable?: boolean;
  showBoxSpecs?: boolean;
  showRatingHistogram?: boolean;
  productShowcaseStyle?:
    | "grid"
    | "clothing_rail"
    | "cinematic_aura"
    | "lookbook_hotspots"
    | "diagonal_staircase"
    | "auto_motion";
  clothingRailTitle?: string;
}

export const PRODUCT_BUNDLE_MODES = ["inherit", "custom", "disabled"] as const;
export type ProductBundleMode = (typeof PRODUCT_BUNDLE_MODES)[number];

export function normalizeProductBundleMode(value: unknown): ProductBundleMode {
  return value === "custom" || value === "disabled" ? value : "inherit";
}

export const QUANTITY_BUNDLE_DISCOUNT_TYPES = ["percent", "fixed", "price"] as const;
export type QuantityBundleDiscountType = (typeof QUANTITY_BUNDLE_DISCOUNT_TYPES)[number];

export interface QuantityBundleTier {
  qty: number;
  label?: string;
  badge?: string;
  discountType?: QuantityBundleDiscountType;
  discountValue?: number;
  freeShipping?: boolean;
}

export interface QuantityBundlesConfig {
  enabled: boolean;
  tiers: QuantityBundleTier[];
}

export interface ScarcityOfferConfig {
  enabled: boolean;
  stockLeft?: number;
  countdownMinutes?: number;
  label?: string;
}

export interface LandingBuilderDocument {
  templateId: LandingTemplateId;
  mode?: LandingPageMode;
  customHtml?: CustomHtmlTemplatePayload;
  expressOptions?: ExpressFunnelOptions;
  conversionOptions?: ConversionOptions;
  quantityBundles?: QuantityBundlesConfig | null;
  scarcityOffer?: ScarcityOfferConfig | null;
  soleneLookbook?: SoleneLookbookConfig;
  velveticaLookbook?: VelveticaLookbookConfig;
  dropsoEditorial?: DropsoEditorialConfig;
  showStoreHeader?: boolean;
  showMoreProducts?: boolean;
  pageDesign: PageDesign;
  blocks: BuilderBlock[];
}

export const DEFAULT_PAGE_DESIGN: PageDesign = {
  archetype: "shopify",
  fontFamilyAr: "IBM Plex Sans Arabic",
  fontFamilyLatin: "Inter",
  baseFontSize: "16px",
  colors: {
    background: "#F8F8F6",
    surface: "#FFFFFF",
    textPrimary: "#0F172A",
    textSecondary: "#64748B",
    primaryButton: "#1B4332",
    primaryButtonText: "#FFFFFF",
    accentBadge: "#1D4ED8",
  },
  shape: {
    borderRadius: "16px",
    buttonStyle: "pill",
    buttonAnimation: "pulse",
    cardShadow: "soft",
  },
};

export interface ArchetypePreset {
  id: DesignArchetype;
  labelAr: string;
  labelFr: string;
  labelEn: string;
  descAr: string;
  descFr: string;
  descEn: string;
  pageDesign: PageDesign;
}

export const ARCHETYPE_PRESETS: Record<DesignArchetype, ArchetypePreset> = {
  shopify: {
    id: "shopify",
    labelAr: "Shopify التحريري الاحترافي",
    labelFr: "Shopify Éditorial Pro",
    labelEn: "Shopify Editorial Pro",
    descAr: "تصميم نظيف وعالي الثقة مع أزرار دائرية وعرض باقات الكمية.",
    descFr: "Design épuré et fiable avec boutons pilule et paliers de quantité.",
    descEn: "Crisp white & warm stone surfaces with pill CTAs and bundle tiers.",
    pageDesign: { ...DEFAULT_PAGE_DESIGN, archetype: "shopify" },
  },
  amazon: {
    id: "amazon",
    labelAr: "Amazon قوة الإقناع المباشر",
    labelFr: "Amazon Puissance Direct-Response",
    labelEn: "Amazon Direct-Response Power",
    descAr: "بطاقات تحويل عالية التباين، شريط ندرة المخزون، وجدول مقارنة.",
    descFr: "Cartes haute conversion, jauge de stock et tableau comparatif.",
    descEn: "High-contrast conversion cards, stock meter, ratings & comparison.",
    pageDesign: {
      archetype: "amazon",
      fontFamilyAr: "Cairo",
      fontFamilyLatin: "Inter",
      baseFontSize: "16px",
      colors: {
        background: "#F3F4F6",
        surface: "#FFFFFF",
        textPrimary: "#111827",
        textSecondary: "#4B5563",
        primaryButton: "#111827",
        primaryButtonText: "#FFFFFF",
        accentBadge: "#DC2626",
      },
      shape: {
        borderRadius: "8px",
        buttonStyle: "solid",
        buttonAnimation: "pulse",
        cardShadow: "elevated",
      },
    },
  },
  etsy: {
    id: "etsy",
    labelAr: "Etsy الحرفي والفاخر",
    labelFr: "Etsy Artisanal & Luxe",
    labelEn: "Etsy Artisan & Luxury Showcase",
    descAr: "خلفية عاجية دافئة، معارض صور ناعمة، وقصص مصورة للعملاء.",
    descFr: "Fond ivoire chaleureux, galeries douces et avis photo vérifiés.",
    descEn: "Warm ivory canvas, rounded gallery frames & verified photo stories.",
    pageDesign: {
      archetype: "etsy",
      fontFamilyAr: "Tajawal",
      fontFamilyLatin: "Playfair Display",
      baseFontSize: "16px",
      colors: {
        background: "#FAF9F6",
        surface: "#FFFFFF",
        textPrimary: "#292524",
        textSecondary: "#78716C",
        primaryButton: "#9F1239",
        primaryButtonText: "#FFFFFF",
        accentBadge: "#D97706",
      },
      shape: {
        borderRadius: "24px",
        buttonStyle: "pill",
        buttonAnimation: "none",
        cardShadow: "soft",
      },
    },
  },
};

export interface LandingTemplateMeta {
  id: LandingTemplateId;
  sector?: "apparel_men_women_kids" | "general" | "kids_baby" | "robe_blanche" | "trousseau_lingerie" | "gifts_boxes" | "cosmetics_makeup" | "jewelry_accessories" | "beauty_perfumes_salons" | "appliances_electronics" | "skincare" | "press_on_nails";
  subSector?: "men" | "women" | "kids" | "footwear";
  nameAr: string;
  nameFr: string;
  nameEn: string;
  descAr: string;
  descFr: string;
  descEn: string;
  document: LandingBuilderDocument;
  motionEnabled: true;
  motionComponent: MotionShowcaseComponentName;
  motionBadge: MotionBadgeLabel;
}

type RawLandingTemplateMeta = Omit<
  LandingTemplateMeta,
  "motionEnabled" | "motionComponent" | "motionBadge"
>;

function resolveLandingTemplateMotionComponent(
  template: RawLandingTemplateMeta,
): MotionShowcaseComponentName {
  switch (template.id) {
    case "hale-editorial-tryon":
      return "HaleEditorialTryOnMotion";
    case "velvetica-dark-lookbook":
      return "VelveticaDarkLookbookMotion";
    case "dropso-editorial-dtc":
      return "DropsoEditorialDtcMotion";
    case "vitrine-360-showroom":
      return "Vitrine360ShowroomMotion";
    case "solene-3d-ring-lookbook":
      return "Solene3DRingLookbookMotion";
    case "urban-studio-editorial":
      return "UrbanStudioStorefrontMotion";
    case "luxury-watch-velvet-box":
      return "LuxuryPedestalMotion";
    case "perfumes-luxury-elixir":
      return "PerfumeAtelierMotion";
    case "tech-specs":
    case "electronics-anc-smartwatch":
    case "electronics-pro-device":
      return "TechShowcaseMotion";
  }
  if (template.subSector === "footwear") return "DiagonalStaircaseMotion";
  if (template.subSector === "kids" || template.sector === "kids_baby") return "KidsPlayfulStageMotion";
  if (template.sector === "apparel_men_women_kids") return "ApparelRailMotion";
  if (template.sector === "robe_blanche") return "BridalRunwayMotion";
  if (template.sector === "trousseau_lingerie") return "TrousseauSilkAtelierMotion";
  if (template.sector === "gifts_boxes") return "GiftBoxUnveilMotion";
  if (template.sector === "cosmetics_makeup") return "CosmeticsSwatchStudioMotion";
  if (template.sector === "skincare") return "SkincareRitualMotion";
  if (template.sector === "press_on_nails") return "PressOnNailsStudioMotion";
  if (template.sector === "jewelry_accessories") return "LuxuryPedestalMotion";
  if (template.sector === "beauty_perfumes_salons") return "PerfumeAtelierMotion";
  if (template.sector === "appliances_electronics") return "AppliancesTechAtelierMotion";
  return "EditorialShowcaseMotion";
}

function makeBlock(type: BuilderBlockType, content: Record<string, unknown>, style?: BlockStyleOverride): BuilderBlock {
  return {
    id: `blk_${type.toLowerCase()}_${Math.random().toString(36).slice(2, 7)}`,
    type,
    visible: true,
    content,
    style,
  };
}

export function createDefaultBlock(type: BuilderBlockType): BuilderBlock {
  switch (type) {
    case "HeroBanner":
      return makeBlock(type, {
        badge: "عرض خاص لفترة محدودة",
        title: "الحل المثالي لراحتك اليومية",
        subtitle: "جودة عالية مضمونة مع الدفع عند الاستلام عبر 58/69 ولاية.",
        ctaText: "اطلب الآن — الدفع عند الاستلام",
        imageUrl: "",
      });
    case "ImageStack":
      return makeBlock(type, { gap: 0 });
    case "VideoEmbed":
      return makeBlock(type, {
        title: "شاهد المنتج على أرض الواقع",
        videoUrl: "",
      });
    case "ProblemSolution":
      return makeBlock(type, {
        problemTitle: "المشكلة اليومية",
        problemPoints: ["تعاني من المنتجات التقليدية سريعة التلف", "إهدار الوقت والمال دون نتيجة مرضية"],
        solutionTitle: "الحل مع منتجنا",
        solutionPoints: ["خامات أصلية متينة تدوم طويلاً", "تصميم عملي ونتائج فورية من اليوم الأول"],
      });
    case "FeaturesGrid":
      return makeBlock(type, {
        title: "لماذا يختارنا الآلاف في الجزائر؟",
        items: [
          { title: "جودة أصلية 100%", description: "مصنوع وفق أعلى معايير المتانة والراحة." },
          { title: "توصيل سريع", description: "شحن لباب المنزل أو المكتب في جميع الولايات." },
          { title: "معاينة قبل الدفع", description: "افتح الطرد وتأكد من طلبك قبل التسليم." },
        ],
      });
    case "OfferTiers":
      return makeBlock(type, {
        title: "اختر العرض المناسب لك ووفّر أكثر",
        highlightLabel: "الأكثر طلباً",
      });
    case "CountdownTimer":
      return makeBlock(type, {
        title: "ينتهي العرض الترويجي خلال:",
        minutes: 45,
      });
    case "ReviewsVoiceNotes":
      return makeBlock(type, {
        title: "آراء وتجارب زبائننا الحقيقية",
        items: [
          { author: "أمين — الجزائر العاصمة", rating: 5, text: "وصلني الطلب في 24 ساعة، نفس الجودة في الصور تماماً!" },
          { author: "سارة — وهران", rating: 5, text: "تعامل راقٍ وإمكانية المعاينة قبل الدفع تعطيك ثقة كبيرة." },
        ],
      });
    case "FaqAccordion":
      return makeBlock(type, {
        title: "الأسئلة الشائعة",
        items: [
          { q: "كم يستغرق التوصيل؟", a: "من 24 إلى 48 ساعة للولايات الوسطى و2-4 أيام لباقي الولايات." },
          { q: "هل يمكنني فتح الطرد قبل الدفع؟", a: "نعم بالتأكيد، المعاينة مضمونة مع شركة التوصيل." },
        ],
      });
    case "TrustBadges":
      return makeBlock(type, {
        items: ["الدفع عند الاستلام", "توصيل 58/69 ولاية", "ضمان الاستبدال السهل"],
      });
    case "ComparisonTable":
      return makeBlock(type, {
        title: "لماذا تختار منتجنا الأصلي؟",
        usLabel: "منتجنا الأصلي",
        othersLabel: "المنتجات المقلدة",
        rows: [
          { feature: "جودة الخامات والتشطيب", us: "خامات أصلية مضمونة 100%", others: "خامات رديئة سريعة التلف" },
          { feature: "الضمان والاستبدال", us: "فحص قبل الدفع + استبدال فوري", others: "بدون ضمان أو خدمة ما بعد البيع" },
          { feature: "التوصيل والدفع", us: "توصيل سريع لـ 69 ولاية — الدفع عند الاستلام", others: "تأخير ورسوم غير واضحة" },
        ],
      });
    case "StoryShowcase":
      return makeBlock(type, {
        title: "مصمم بعناية ليمنحك أفضل تجربة يومية",
        stories: [
          { heading: "تفاصيل متقنة وجودة عالية", copy: "كل قطعة تمر بفحص جودة صارم قبل الشحن لضمان رضاك التام عند فتح الطرد.", imageUrl: "" },
          { heading: "راحة وعملية تدوم طويلاً", copy: "توازن مثالي بين الأناقة والمتانة للاستخدام اليومي في كل الظروف.", imageUrl: "" },
        ],
      });
    case "CodOrderForm":
      return makeBlock(type, {
        title: "املأ الاستمارة للطلب الآن",
        ctaText: "تأكيد الطلب — الدفع عند الاستلام",
      });
    case "StoreProductsGrid":
      return makeBlock(type, {
        title: "تصفح باقي منتجات المتجر",
        categoryFilter: "",
        limit: 8,
      });
    case "angled_rail":
      return makeBlock(type, {
        title: "خطوط واضحة، حضور يومي",
        copy: {
          ar: "اكتشف القطعة من كل زاوية بتفاصيل مصممة للحركة.",
          fr: "Découvrez la pièce sous chaque angle, pensée pour le mouvement.",
          en: "See the piece from every angle, designed for movement.",
        },
        productImageUrl: "",
        overlayImageUrl: "",
      });
    case "virtual_tryon":
      return makeBlock(type, {
        title: "جرّب الإطلالة قبل الطلب",
        copy: {
          ar: "صورة المنتج القياسية تبقى متاحة عندما لا توجد صورة إطلالة.",
          fr: "La photo produit reste disponible lorsqu'aucun look n'est assigné.",
          en: "The standard product cutout remains available when no look is assigned.",
        },
        productImageUrl: "",
        overlayImageUrl: "",
      });
    case "mosaic_hero":
      return makeBlock(type, {
        eyebrow: "THE NEW EVERYDAY",
        title: "مصمم ليُرى ويُعاش",
        copy: {
          ar: "قصة بصرية هادئة تبدأ من أول نظرة.",
          fr: "Une histoire visuelle calme, dès le premier regard.",
          en: "A quiet visual story from the first glance.",
        },
        productImageUrl: "",
        overlayImageUrl: "",
      });
    case "lookbook_story":
      return makeBlock(type, {
        title: "من الاستوديو إلى يومك",
        copy: {
          ar: "تفاصيل صادقة، خامات مريحة، وإطلالة تتكرر بثقة.",
          fr: "Des détails sincères, des matières confortables, un look qui dure.",
          en: "Honest details, comfortable materials, a look you return to.",
        },
        productImageUrl: "",
        overlayImageUrl: "",
      });
    case "masked_wordmark":
      return makeBlock(type, {
        wordmark: "YOUR EVERYDAY ICON",
        copy: {
          ar: "قطعة واحدة. طرق لا نهائية لارتدائها.",
          fr: "Une pièce. Une infinité de façons de la porter.",
          en: "One piece. Infinite ways to wear it.",
        },
      });
    case "editorial_carousel":
      return makeBlock(type, {
        title: "اختيارات المحرر",
        copy: {
          ar: "نسّقها بطريقتك.",
          fr: "Composez votre silhouette.",
          en: "Make it your own.",
        },
        productImageUrl: "",
        overlayImageUrl: "",
      });
    case "numbered_guarantees":
      return makeBlock(type, {
        title: "الاختيار الواضح",
        items: [
          { number: "01", ar: "معاينة قبل الدفع", fr: "Vérification avant paiement", en: "Inspect before payment" },
          { number: "02", ar: "توصيل إلى بابك", fr: "Livraison à votre porte", en: "Delivered to your door" },
          { number: "03", ar: "استبدال سهل", fr: "Échange simple", en: "Easy exchange" },
        ],
      });
  }
}

const RAW_LANDING_TEMPLATES: readonly RawLandingTemplateMeta[] = [
  {
    id: "blank",
    nameAr: "ابدأ من الصفر",
    nameFr: "Page vierge",
    nameEn: "Start from Scratch",
    descAr: "مساحة عمل فارغة لتصميم صفحتك بكتل مخصصة بالكامل.",
    descFr: "Toile vierge pour concevoir votre page bloc par bloc.",
    descEn: "Empty builder canvas for 100% custom page composition.",
    document: {
      templateId: "blank",
      pageDesign: { ...DEFAULT_PAGE_DESIGN },
      blocks: [createDefaultBlock("CodOrderForm")],
    },
  },
  {
    id: "direct-cod",
    nameAr: "قالب البيع المباشر السريع",
    nameFr: "Tunnel COD Direct",
    nameEn: "Direct-Response COD Funnel",
    descAr: "بطل رئيسي واضح + عدّاد استعجال + استمارة طلب مباشر.",
    descFr: "Hero percutant + compte à rebours + formulaire COD immédiat.",
    descEn: "High-converting hero + urgency timer + instant COD form.",
    document: {
      templateId: "direct-cod",
      pageDesign: { ...DEFAULT_PAGE_DESIGN },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("CountdownTimer"),
        createDefaultBlock("TrustBadges"),
        createDefaultBlock("ImageStack"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "storytelling",
    nameAr: "قالب السرد الإقناعي الطويل",
    nameFr: "Storytelling Problème/Solution",
    nameEn: "Storytelling & Problem/Solution",
    descAr: "عرض المشكلة والحل + المزايا + التقييمات + الأسئلة الشائعة.",
    descFr: "Problème/Solution + avantages + avis + FAQ.",
    descEn: "Problem hook, solution showcase, reviews, FAQ, and COD checkout.",
    document: {
      templateId: "storytelling",
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Cairo",
        colors: { ...DEFAULT_PAGE_DESIGN.colors, primaryButton: "#0F766E", accentBadge: "#F59E0B" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("ProblemSolution"),
        createDefaultBlock("FeaturesGrid"),
        createDefaultBlock("ReviewsVoiceNotes"),
        createDefaultBlock("FaqAccordion"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "multi-pack",
    nameAr: "قالب العروض والباقات",
    nameFr: "Offres Multi-Packs",
    nameEn: "Multi-Pack Bundle Offer",
    descAr: "مصمم لرفع سلة الشراء عبر باقات الكميات والتوصيل المجاني.",
    descFr: "Optimisé pour les packs de quantités et la livraison offerte.",
    descEn: "Focused on quantity tiers and free shipping bundles.",
    document: {
      templateId: "multi-pack",
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Tajawal",
        colors: { ...DEFAULT_PAGE_DESIGN.colors, primaryButton: "#DC2626", accentBadge: "#16A34A" },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, buttonStyle: "pill", buttonAnimation: "shine" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("OfferTiers"),
        createDefaultBlock("CountdownTimer"),
        createDefaultBlock("TrustBadges"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "luxury-dark",
    nameAr: "قالب الفخامة والعطور",
    nameFr: "Luxe & Éditorial Sombre",
    nameEn: "Luxury Dark & Gold Editorial",
    descAr: "خلفية داكنة فاخرة ولمسات ذهبية مع خطوط أنيقة.",
    descFr: "Fond noir profond, accents dorés et typographie éditoriale.",
    descEn: "Deep charcoal canvas with gold accents and editorial typography.",
    document: {
      templateId: "luxury-dark",
      pageDesign: {
        fontFamilyAr: "Readex Pro",
        fontFamilyLatin: "Playfair Display",
        baseFontSize: "16px",
        colors: {
          background: "#0B0B0C",
          surface: "#161618",
          textPrimary: "#F9FAFB",
          textSecondary: "#9CA3AF",
          primaryButton: "#D4AF37",
          primaryButtonText: "#0B0B0C",
          accentBadge: "#D4AF37",
        },
        shape: {
          borderRadius: "8px",
          buttonStyle: "solid",
          buttonAnimation: "shine",
          cardShadow: "elevated",
        },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("ImageStack"),
        createDefaultBlock("FeaturesGrid"),
        createDefaultBlock("ReviewsVoiceNotes"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "tech-specs",
    nameAr: "قالب الأجهزة والتقنية",
    nameFr: "Tech & Caractéristiques",
    nameEn: "Tech & Specs Showcase",
    descAr: "بطاقات مواصفات عصرية مع فيديو توضيحي وضمانات موثوقة.",
    descFr: "Cartes techniques modernes, vidéo de démonstration et garanties.",
    descEn: "Clean bento specs cards, video embed, and warranty trust badges.",
    document: {
      templateId: "tech-specs",
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Almarai",
        colors: {
          background: "#F8FAFC",
          surface: "#FFFFFF",
          textPrimary: "#0F172A",
          textSecondary: "#475569",
          primaryButton: "#2563EB",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#0EA5E9",
        },
        shape: {
          borderRadius: "16px",
          buttonStyle: "gradient",
          buttonAnimation: "pulse",
          cardShadow: "soft",
        },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("VideoEmbed"),
        createDefaultBlock("FeaturesGrid"),
        createDefaultBlock("TrustBadges"),
        createDefaultBlock("FaqAccordion"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "express-mobile",
    nameAr: "قالب البيع السريع للموبايل",
    nameEn: "Mobile COD Express Funnel",
    nameFr: "Tunnel Express Mobile COD",
    descAr: "نموذج Foorweb/YouCan السريع للموبايل: شريط علوي عائم، استمارة مباشرة بالمقاسات والألوان، وملخص طلبية",
    descEn: "High-converting mobile COD funnel with sticky mini-header, inline variant swatches & bottom CTA bar",
    descFr: "Tunnel mobile haute conversion avec barre sticky, variantes visuelles et formulaire COD direct",
    document: {
      templateId: "express-mobile",
      mode: "builder",
      expressOptions: {
        showStickyMiniHeader: true,
        showOrderSummary: true,
        showFloatingWhatsapp: true,
        offerPillText: "عرض للصيف !",
        ctaText: "يلزم تضغط هنا ليسجل طلبك !",
      },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        colors: {
          background: "#FFFFFF",
          surface: "#F8FAFC",
          textPrimary: "#111827",
          textSecondary: "#4B5563",
          primaryButton: "#16A34A",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#FACC15",
        },
        shape: {
          borderRadius: "16px",
          buttonStyle: "solid",
          buttonAnimation: "pulse",
          cardShadow: "soft",
        },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("CodOrderForm"),
        createDefaultBlock("FeaturesGrid"),
        createDefaultBlock("ImageStack"),
      ],
    },
  },
  {
    id: "men_apparel",
    sector: "apparel_men_women_kids",
    subSector: "men",
    nameAr: "ثيم ملابس الرجال",
    nameFr: "Mode Homme Direct COD",
    nameEn: "Men's Apparel Direct COD",
    descAr: "أطقم رياضية، قمصان، سراويل ومعاطف مع تبديل الألوان وجدول المقاسات.",
    descFr: "Ensembles, chemises, pantalons et manteaux avec guide des tailles homme.",
    descEn: "Tracksuits, shirts, pants, and coats with color swatches & men's size guide.",
    document: {
      templateId: "men_apparel",
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Cairo",
        colors: {
          background: "#F8FAFC",
          surface: "#FFFFFF",
          textPrimary: "#0F172A",
          textSecondary: "#475569",
          primaryButton: "#059669",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#0F172A",
        },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("CodOrderForm"),
        createDefaultBlock("FeaturesGrid"),
        createDefaultBlock("TrustBadges"),
      ],
    },
  },
  {
    id: "women_apparel",
    sector: "apparel_men_women_kids",
    subSector: "women",
    nameAr: "ثيم ملابس النساء والعباءات",
    nameFr: "Mode Femme & Abayas",
    nameEn: "Women's Apparel & Abayas",
    descAr: "تصميم بوتيك دافئ للعباءات والفساتين وأطقم المحجبات مع دليل المقاسات.",
    descFr: "Boutique élégante pour abayas, robes et ensembles avec guide des tailles.",
    descEn: "Warm boutique layout for abayas, dresses, and modest sets with size guide.",
    document: {
      templateId: "women_apparel",
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "IBM Plex Sans Arabic",
        colors: {
          background: "#FFFBF7",
          surface: "#FFFFFF",
          textPrimary: "#292524",
          textSecondary: "#78716C",
          primaryButton: "#9F1239",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#D97706",
        },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("ImageStack"),
        createDefaultBlock("CodOrderForm"),
        createDefaultBlock("ReviewsVoiceNotes"),
      ],
    },
  },
  {
    id: "kids_baby_apparel",
    sector: "apparel_men_women_kids",
    subSector: "kids",
    nameAr: "ثيم ملابس الأطفال والرضع",
    nameFr: "Mode Enfant & Bébé",
    nameEn: "Kids & Baby Apparel",
    descAr: "اختيار سريع بالعمر (0–24M و 2–14 سنة) مع عرض باقة قطعتين بسعر مخفّض.",
    descFr: "Sélection rapide par âge (0–24M & 2–14 ans) avec offre pack 2 pièces.",
    descEn: "Fast age/month sizing (0–24M & 2–14 yrs) with 2-piece bundle offer.",
    document: {
      templateId: "kids_baby_apparel",
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Tajawal",
        colors: {
          background: "#F0F9FF",
          surface: "#FFFFFF",
          textPrimary: "#0F172A",
          textSecondary: "#475569",
          primaryButton: "#0284C7",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#F97316",
        },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("OfferTiers"),
        createDefaultBlock("CodOrderForm"),
        createDefaultBlock("TrustBadges"),
      ],
    },
  },
  {
    id: "footwear_accessories",
    sector: "apparel_men_women_kids",
    subSector: "footwear",
    nameAr: "ثيم الأحذية والإكسسوارات",
    nameFr: "Chaussures & Accessoires",
    nameEn: "Footwear & Accessories",
    descAr: "عرض تفاعلي للأحذية (36–45) والحقائب والساعات مع تبديل صورة اللون.",
    descFr: "Vitrine chaussures (36–45), sacs et montres avec changement d'image par couleur.",
    descEn: "Interactive sneaker & accessory showcase (36–45) with color image sync.",
    document: {
      templateId: "footwear_accessories",
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Cairo",
        colors: {
          background: "#FFFFFF",
          surface: "#F8FAFC",
          textPrimary: "#111827",
          textSecondary: "#4B5563",
          primaryButton: "#111827",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#10B981",
        },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("CodOrderForm"),
        createDefaultBlock("FeaturesGrid"),
        createDefaultBlock("FaqAccordion"),
      ],
    },
  },
  // Kids & Baby — 2 templates
  {
    id: "kids_baby_playful",
    sector: "kids_baby",
    nameAr: "ملابس الأطفال المرحة",
    nameFr: "Mode Enfant Ludique",
    nameEn: "Playful Kids Fashion",
    descAr: "تصميم بألوان باستيل هادئة مع فلترة حسب العمر (0-12م، 1-3س، 4-7س، 8-12س) ودليل مقاسات الطول/العمر.",
    descFr: "Design pastel doux avec filtre par âge (0-12M, 1-3A, 4-7A, 8-12A) et guide taille taille/âge.",
    descEn: "Soft pastel design with age-range filter (0-12M, 1-3Y, 4-7Y, 8-12Y) and height/age size guide.",
    document: {
      templateId: "kids_baby_playful",
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Tajawal",
        colors: {
          background: "#F0F9FF",
          surface: "#FFFFFF",
          textPrimary: "#0F172A",
          textSecondary: "#475569",
          primaryButton: "#0284C7",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#F97316",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, buttonStyle: "pill", buttonAnimation: "pulse" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("OfferTiers"),
        createDefaultBlock("CodOrderForm"),
        createDefaultBlock("TrustBadges"),
      ],
    },
  },
  {
    id: "kids_baby_essentials",
    sector: "kids_baby",
    nameAr: "أساسيات الأطفال والرضع",
    nameFr: "Essentiels Bébé & Enfant",
    nameEn: "Kids & Baby Essentials",
    descAr: "باقات توفير (قطعتين/ثلاث قطع)، منتجات عناية، وألعاب مع عرض سريع للمقاسات.",
    descFr: "Packs économie (2/3 pièces), soins & jouets avec aperçu rapide des tailles.",
    descEn: "Value bundles (2/3 pcs), care products & toys with quick size preview.",
    document: {
      templateId: "kids_baby_essentials",
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Cairo",
        colors: {
          background: "#FEFCE8",
          surface: "#FFFFFF",
          textPrimary: "#1C1917",
          textSecondary: "#78716C",
          primaryButton: "#16A34A",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#FACC15",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, buttonStyle: "solid", buttonAnimation: "shine" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("OfferTiers"),
        createDefaultBlock("CodOrderForm"),
        createDefaultBlock("FeaturesGrid"),
      ],
    },
  },
  // Robe Blanche — 2 templates
  {
    id: "robe_blanche_princesse",
    sector: "robe_blanche",
    nameAr: "فستان عروس قصة أميرة",
    nameFr: "Robe Mariée Princesse",
    nameEn: "Princesse Bridal Gown",
    descAr: "فستان بتنانير واسعة، عرض تفصيلي للدانتيل، اختيار القصة (أميرة، حورية، تفصيل)، وحقل موعد القياس.",
    descFr: "Robe à jupe ample, zoom dentelle, choix silhouette (Princesse, Sirène, Sur-Mesure), champ date essayage.",
    descEn: "Full-skirted gown, lace detail zoom, silhouette selector (Princesse, Sirène, Sur-Mesure), fitting date field.",
    document: {
      templateId: "robe_blanche_princesse",
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Readex Pro",
        fontFamilyLatin: "Playfair Display",
        colors: {
          background: "#FDFBF7",
          surface: "#F7F1E5",
          textPrimary: "#292524",
          textSecondary: "#78716C",
          primaryButton: "#C5A059",
          primaryButtonText: "#292524",
          accentBadge: "#9F1239",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "24px", buttonStyle: "pill", buttonAnimation: "none" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("ImageStack"),
        createDefaultBlock("CodOrderForm"),
        createDefaultBlock("ReviewsVoiceNotes"),
      ],
    },
  },
  {
    id: "robe_blanche_sirene",
    sector: "robe_blanche",
    nameAr: "فستان عروس قصة حورية",
    nameFr: "Robe Mariée Sirène",
    nameEn: "Sirène Bridal Gown",
    descAr: "فستان بقصة حورية ضيقة، عرض الظهر والذيل، تفاصيل التطريز، وحقل ملاحظات المقاسات الخاصة.",
    descFr: "Robe sirène ajustée, vue dos/traîne, détails broderie, champ notes mesures personnalisées.",
    descEn: "Fitted mermaid silhouette, back/train view, embroidery details, custom measurements notes field.",
    document: {
      templateId: "robe_blanche_sirene",
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Playfair Display",
        colors: {
          background: "#FAF9F6",
          surface: "#FFFFFF",
          textPrimary: "#1C1917",
          textSecondary: "#78716C",
          primaryButton: "#BE185D",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#C5A059",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "16px", buttonStyle: "gradient", buttonAnimation: "shine" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("ImageStack"),
        createDefaultBlock("CodOrderForm"),
        createDefaultBlock("FaqAccordion"),
      ],
    },
  },
  // Gifts & Boxes — 2 templates
  {
    id: "gifts_boxes_curated",
    sector: "gifts_boxes",
    nameAr: "صناديق هدايا جاهزة",
    nameFr: "Coffrets Cadeaux Prêts",
    nameEn: "Curated Gift Boxes",
    descAr: "صناديق هدايا تفاعلية تفتح لتكشف محتوياتها، اختيار لون الشريط (ذهبي/أحمر/أبيض)، وبطاقة إهداء.",
    descFr: "Coffrets interactifs dévoilant contenu, choix ruban (Or/Rouge/Perle), carte vœux intégrée.",
    descEn: "Interactive boxes revealing contents, ribbon color picker (Gold/Red/Pearl), gift message card.",
    document: {
      templateId: "gifts_boxes_curated",
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Tajawal",
        colors: {
          background: "#FFF9F8",
          surface: "#FDF2F4",
          textPrimary: "#450A0A",
          textSecondary: "#9F1239",
          primaryButton: "#BE185D",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#F59E0B",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, buttonStyle: "pill", buttonAnimation: "pulse" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("OfferTiers"),
        createDefaultBlock("CodOrderForm"),
        createDefaultBlock("TrustBadges"),
      ],
    },
  },
  {
    id: "gifts_boxes_diy",
    sector: "gifts_boxes",
    nameAr: "صندوق هدايا خاص (اصنعه بنفسك)",
    nameFr: "Coffret Cadeau Sur-Mesure",
    nameEn: "Build-Your-Own Gift Box",
    descAr: "اختر المنتجات، لون التغليف، وأضف رسالة إهداء شخصية — يُجمّع ويرسل كهدية جاهزة.",
    descFr: "Sélectionnez produits, couleur emballage, message personnel — assemblé et expédié prêt à offrir.",
    descEn: "Pick products, wrap color, personal message — assembled & shipped gift-ready.",
    document: {
      templateId: "gifts_boxes_diy",
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Cairo",
        colors: {
          background: "#FDFBF7",
          surface: "#FFFFFF",
          textPrimary: "#1C1917",
          textSecondary: "#78716C",
          primaryButton: "#9F1239",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#D97706",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, buttonStyle: "solid", buttonAnimation: "shine" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("ProblemSolution"),
        createDefaultBlock("CodOrderForm"),
        createDefaultBlock("FeaturesGrid"),
      ],
    },
  },
  // Cosmetics & Makeup — 2 templates
  {
    id: "cosmetics_makeup_swatches",
    sector: "cosmetics_makeup",
    nameAr: "مستحضرات تجميل — معاينة الدرجات",
    nameFr: "Cosmétiques — Essai Teintes",
    nameEn: "Cosmetics — Live Swatch Studio",
    descAr: "عرض درجات الألوان (Shades) مع معاينة على 3 درجات بشرة، نوع اللمسة (مطفي/لامع/مخمل)، وزر طلب الطقم بخصم.",
    descFr: "Nuanciers avec aperçu sur 3 carnations, finis (Matte/Glossy/Satin), bouton pack complet -15%.",
    descEn: "Shade swatches with 3 skin-tone preview, finishes (Matte/Glossy/Satin), full-set bundle button.",
    document: {
      templateId: "cosmetics_makeup_swatches",
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "IBM Plex Sans Arabic",
        colors: {
          background: "#FFFDFC",
          surface: "#FBF5F3",
          textPrimary: "#1F1F1F",
          textSecondary: "#6B7280",
          primaryButton: "#DB2777",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#F472B6",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "24px", buttonStyle: "pill", buttonAnimation: "pulse" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("ImageStack"),
        createDefaultBlock("CodOrderForm"),
        createDefaultBlock("ComparisonTable"),
      ],
    },
  },
  {
    id: "cosmetics_makeup_bundles",
    sector: "cosmetics_makeup",
    nameAr: "طقم مكياج كامل بخصم",
    nameFr: "Pack Maquillage Complet -15%",
    nameEn: "Full Makeup Kit Bundle -15%",
    descAr: "باقة (فاونديشن + أحمر شفاه + ماسكارا + برايمر) مع معاينة موحدة للدرجات، طلب فوري بالدفع عند الاستلام.",
    descFr: "Pack (fond de teint + rouge à lèvres + mascara + primer) avec aperçu unifié, COD immédiat.",
    descEn: "Kit (foundation + lipstick + mascara + primer) with unified shade preview, instant COD checkout.",
    document: {
      templateId: "cosmetics_makeup_bundles",
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Tajawal",
        colors: {
          background: "#FAF5FF",
          surface: "#FFFFFF",
          textPrimary: "#2D1B2E",
          textSecondary: "#7E6584",
          primaryButton: "#C026D3",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#F0ABFC",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, buttonStyle: "gradient", buttonAnimation: "shine" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("OfferTiers"),
        createDefaultBlock("CodOrderForm"),
        createDefaultBlock("TrustBadges"),
      ],
    },
  },
  {
    id: "hale-editorial-tryon",
    sector: "apparel_men_women_kids",
    subSector: "women",
    nameAr: "هيل — تجربة الإطلالة التحريرية",
    nameFr: "Hale — Essayage éditorial",
    nameEn: "Hale — Editorial Try-On",
    descAr: "قالب أزياء هادئ مع تجربة إطلالة، صور موزاييك، وضمانات COD واضحة.",
    descFr: "Un modèle mode chaleureux avec essayage, mosaïque visuelle et garanties COD.",
    descEn: "A warm fashion layout with virtual try-on, visual mosaic, and clear COD guarantees.",
    document: {
      templateId: "hale-editorial-tryon",
      mode: "builder",
      showStoreHeader: false,
      showMoreProducts: false,
      conversionOptions: { productShowcaseStyle: "lookbook_hotspots", showBundleTiers: false },
      pageDesign: {
        archetype: "shopify",
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Playfair Display",
        baseFontSize: "16px",
        colors: {
          background: "#EFECE6",
          surface: "#F8F6F1",
          textPrimary: "#171614",
          textSecondary: "#5F5A52",
          primaryButton: "#171614",
          primaryButtonText: "#EFECE6",
          accentBadge: "#171614",
        },
        shape: { borderRadius: "0px", buttonStyle: "solid", buttonAnimation: "none", cardShadow: "none" },
      },
      blocks: [
        createDefaultBlock("mosaic_hero"),
        createDefaultBlock("angled_rail"),
        createDefaultBlock("virtual_tryon"),
        createDefaultBlock("lookbook_story"),
        createDefaultBlock("masked_wordmark"),
        createDefaultBlock("editorial_carousel"),
        createDefaultBlock("numbered_guarantees"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "velvetica-dark-lookbook",
    sector: "apparel_men_women_kids",
    subSector: "women",
    nameAr: "قالب Velvetica Studio — منصة الإطلالات الليلية والتركيز البصري",
    nameFr: "Velvetica Studio — Lookbook Nocturne & Contraste",
    nameEn: "Velvetica Studio — Dark Editorial Lookbook",
    descAr: "منصة إطلالات ليلية بخلفية فحمية #191919 وبطاقات داكنة #242424 مع تنسيق إطلالات من 3 قطع وشريط مكملات أبيض #FFFFFF.",
    descFr: "Lookbook nocturne #191919 / #242424 avec silhouettes 3 pièces (Vernissage, Journée Studio, Édition Urbaine) et bande blanche complémentaire #FFFFFF.",
    descEn: "Matte-charcoal #191919 / #242424 editorial lookbook with 3-piece outfits (Gallery Opening, Studio Day, The City Edit) and a crisp #FFFFFF complementary strip.",
    document: {
      templateId: "velvetica-dark-lookbook",
      mode: "builder",
      showStoreHeader: false,
      showMoreProducts: false,
      conversionOptions: { productShowcaseStyle: "lookbook_hotspots", showBundleTiers: true },
      velveticaLookbook: DEFAULT_VELVETICA_LOOKBOOK,
      pageDesign: {
        archetype: "shopify",
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Playfair Display",
        baseFontSize: "16px",
        colors: {
          background: VELVETICA_DESIGN_TOKENS.colors.background,
          surface: VELVETICA_DESIGN_TOKENS.colors.cardDark,
          textPrimary: VELVETICA_DESIGN_TOKENS.colors.inkOnDark,
          textSecondary: VELVETICA_DESIGN_TOKENS.colors.mutedOnDark,
          primaryButton: VELVETICA_DESIGN_TOKENS.colors.whiteCanvas,
          primaryButtonText: VELVETICA_DESIGN_TOKENS.colors.background,
          accentBadge: VELVETICA_DESIGN_TOKENS.colors.cardDark,
        },
        shape: { borderRadius: "0px", buttonStyle: "solid", buttonAnimation: "none", cardShadow: "none" },
      },
      blocks: [
        createDefaultBlock("mosaic_hero"),
        createDefaultBlock("lookbook_story"),
        createDefaultBlock("angled_rail"),
        createDefaultBlock("virtual_tryon"),
        createDefaultBlock("editorial_carousel"),
        createDefaultBlock("numbered_guarantees"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "dropso-editorial-dtc",
    sector: "general",
    nameAr: "قالب DROPSO التحريري — بطاقة الخدش، باقات الكميات، والتقييمات المصورة",
    nameFr: "DROPSO Éditorial DTC — Carte à Gratter, Packs Quantité & Avis Photos",
    nameEn: "DROPSO Editorial DTC — Scratch-Off, Quantity Breaks & Photo Reviews",
    descAr: "قالب تحريري عالي التحويل بخلفية بيضاء نقية #FFFFFF مع إبرازات باستيل (#FCE7F3 / #DBEAFE)، بطاقة خدش ترحيبية، باقات كميات 3 مستويات، وتقييمات مصورة.",
    descFr: "Vitrine éditoriale haute conversion #FFFFFF / #F7F7F7 / #0A0A0A avec accents pastel (#FCE7F3 / #DBEAFE), carte à gratter, packs quantité 3 niveaux et avis photos.",
    descEn: "High-converting #FFFFFF / #F7F7F7 / #0A0A0A editorial DTC template with pastel accents (#FCE7F3 / #DBEAFE), welcome scratch-off, 3-tier quantity breaks, and photo reviews.",
    document: {
      templateId: "dropso-editorial-dtc",
      mode: "builder",
      showStoreHeader: false,
      showMoreProducts: false,
      conversionOptions: {
        showBundleTiers: true,
        showScarcityMeter: true,
        showRatingHistogram: true,
        productShowcaseStyle: "grid",
      },
      dropsoEditorial: DEFAULT_DROPSO_EDITORIAL_CONFIG,
      pageDesign: {
        archetype: "shopify",
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Inter",
        baseFontSize: "16px",
        colors: {
          background: DROPSO_DESIGN_TOKENS.colors.background,
          surface: DROPSO_DESIGN_TOKENS.colors.surface,
          textPrimary: DROPSO_DESIGN_TOKENS.colors.ink,
          textSecondary: DROPSO_DESIGN_TOKENS.colors.muted,
          primaryButton: DROPSO_DESIGN_TOKENS.colors.ctaBg,
          primaryButtonText: DROPSO_DESIGN_TOKENS.colors.ctaText,
          accentBadge: DROPSO_DESIGN_TOKENS.colors.pastelPink,
        },
        shape: { borderRadius: "16px", buttonStyle: "solid", buttonAnimation: "none", cardShadow: "soft" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("CountdownTimer"),
        createDefaultBlock("FeaturesGrid"),
        createDefaultBlock("OfferTiers"),
        createDefaultBlock("ReviewsVoiceNotes"),
        createDefaultBlock("FaqAccordion"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "vitrine-360-showroom",
    sector: "general",
    nameAr: "قالب VITRINE 360° البانورامي",
    nameFr: "Vitrine 360 — Showroom panoramique",
    nameEn: "Vitrine 360 — Panoramic Showroom",
    descAr: "واجهة عرض بانورامية تقسم المنتجات النشطة إلى أربعة جدران، باتجاه عربي من اليمين إلى اليسار.",
    descFr: "Une vitrine panoramique qui répartit les produits actifs sur quatre murs, en lecture française de gauche à droite.",
    descEn: "A panoramic showroom that distributes active products across four walls, with an English left-to-right reading flow.",
    document: {
      templateId: "vitrine-360-showroom",
      mode: "builder",
      showStoreHeader: true,
      showMoreProducts: true,
      conversionOptions: { productShowcaseStyle: "cinematic_aura" },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Playfair Display",
        colors: {
          background: "#F3F0EA",
          surface: "#FBFAF7",
          textPrimary: "#171614",
          textSecondary: "#716B62",
          primaryButton: "#171614",
          primaryButtonText: "#F3F0EA",
          accentBadge: "#B08D57",
        },
        shape: { borderRadius: "0px", buttonStyle: "solid", buttonAnimation: "none", cardShadow: "none" },
      },
      blocks: [
        createDefaultBlock("mosaic_hero"),
        createDefaultBlock("editorial_carousel"),
        createDefaultBlock("lookbook_story"),
        createDefaultBlock("numbered_guarantees"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "velvetica-dark-lookbook",
    sector: "apparel_men_women_kids",
    subSector: "women",
    nameAr: "قالب Velvetica Studio — منصة الإطلالات الليلية والتركيز البصري",
    nameFr: "Velvetica Studio — Lookbook Nocturne & Contraste",
    nameEn: "Velvetica Studio — Dark Editorial Lookbook",
    descAr: "منصة إطلالات ليلية بخلفية فحمية #191919 وبطاقات داكنة #242424 مع تنسيق إطلالات من 3 قطع وشريط مكملات أبيض #FFFFFF.",
    descFr: "Lookbook nocturne #191919 / #242424 avec silhouettes 3 pièces (Vernissage, Journée Studio, Édition Urbaine) et bande blanche complémentaire #FFFFFF.",
    descEn: "Matte-charcoal #191919 / #242424 editorial lookbook with 3-piece outfits (Gallery Opening, Studio Day, The City Edit) and a crisp #FFFFFF complementary strip.",
    document: {
      templateId: "velvetica-dark-lookbook",
      mode: "builder",
      showStoreHeader: false,
      showMoreProducts: false,
      conversionOptions: { productShowcaseStyle: "lookbook_hotspots", showBundleTiers: true },
      velveticaLookbook: DEFAULT_VELVETICA_LOOKBOOK,
      pageDesign: {
        archetype: "shopify",
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Playfair Display",
        baseFontSize: "16px",
        colors: {
          background: VELVETICA_DESIGN_TOKENS.colors.background,
          surface: VELVETICA_DESIGN_TOKENS.colors.cardDark,
          textPrimary: VELVETICA_DESIGN_TOKENS.colors.inkOnDark,
          textSecondary: VELVETICA_DESIGN_TOKENS.colors.mutedOnDark,
          primaryButton: VELVETICA_DESIGN_TOKENS.colors.whiteCanvas,
          primaryButtonText: VELVETICA_DESIGN_TOKENS.colors.background,
          accentBadge: VELVETICA_DESIGN_TOKENS.colors.cardDark,
        },
        shape: { borderRadius: "0px", buttonStyle: "solid", buttonAnimation: "none", cardShadow: "none" },
      },
      blocks: [
        createDefaultBlock("mosaic_hero"),
        createDefaultBlock("lookbook_story"),
        createDefaultBlock("angled_rail"),
        createDefaultBlock("virtual_tryon"),
        createDefaultBlock("editorial_carousel"),
        createDefaultBlock("numbered_guarantees"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "solene-3d-ring-lookbook",
    sector: "jewelry_accessories",
    nameAr: "Solène — الحلقة ثلاثية الأبعاد وعجلة الإطلالات",
    nameFr: "Solène — Anneau 3D et roue d'assortiment",
    nameEn: "Solène — 3D Ring & Lookbook Wheel",
    descAr: "حلقة ثلاثية الأبعاد تدور بالخاتم، وعجلة تنسيق تجمع 5–8 إطلالات من المنتجات الحالية مع صورة نموذج وصورة مصغرة للإطلالة و2–4 منتجات مرتبطة.",
    descFr: "Anneau 3D qui tourne sur la bague, et une roue d'assortiment qui regroupe 5–8 looks à partir des produits existants avec photo mannequin, vignette look et 2–4 produits liés.",
    descEn: "3D ring orbiting the band, plus a lookbook wheel that groups 5–8 looks from existing products with model photo, outfit thumbnail, and 2–4 linked products.",
    document: {
      templateId: "solene-3d-ring-lookbook",
      mode: "builder",
      showStoreHeader: false,
      showMoreProducts: false,
      soleneLookbook: DEFAULT_SOLENE_LOOKBOOK,
      conversionOptions: { productShowcaseStyle: "lookbook_hotspots", showBundleTiers: true },
      pageDesign: {
        archetype: "shopify",
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Playfair Display",
        baseFontSize: "16px",
        colors: {
          background: "#ECE8DF",
          surface: "#F8F6F1",
          textPrimary: "#171614",
          textSecondary: "#5F5A52",
          primaryButton: "#171614",
          primaryButtonText: "#ECE8DF",
          accentBadge: "#D8E0E8",
        },
        shape: { borderRadius: "0px", buttonStyle: "solid", buttonAnimation: "none", cardShadow: "none" },
      },
      blocks: [
        createDefaultBlock("mosaic_hero"),
        createDefaultBlock("lookbook_story"),
        createDefaultBlock("angled_rail"),
        createDefaultBlock("virtual_tryon"),
        createDefaultBlock("editorial_carousel"),
        createDefaultBlock("numbered_guarantees"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "velvetica-dark-lookbook",
    sector: "apparel_men_women_kids",
    subSector: "women",
    nameAr: "قالب Velvetica Studio — منصة الإطلالات الليلية والتركيز البصري",
    nameFr: "Velvetica Studio — Lookbook Nocturne & Contraste",
    nameEn: "Velvetica Studio — Dark Editorial Lookbook",
    descAr: "منصة إطلالات ليلية بخلفية فحمية #191919 وبطاقات داكنة #242424 مع تنسيق إطلالات من 3 قطع وشريط مكملات أبيض #FFFFFF.",
    descFr: "Lookbook nocturne #191919 / #242424 avec silhouettes 3 pièces (Vernissage, Journée Studio, Édition Urbaine) et bande blanche complémentaire #FFFFFF.",
    descEn: "Matte-charcoal #191919 / #242424 editorial lookbook with 3-piece outfits (Gallery Opening, Studio Day, The City Edit) and a crisp #FFFFFF complementary strip.",
    document: {
      templateId: "velvetica-dark-lookbook",
      mode: "builder",
      showStoreHeader: false,
      showMoreProducts: false,
      conversionOptions: { productShowcaseStyle: "lookbook_hotspots", showBundleTiers: true },
      velveticaLookbook: DEFAULT_VELVETICA_LOOKBOOK,
      pageDesign: {
        archetype: "shopify",
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Playfair Display",
        baseFontSize: "16px",
        colors: {
          background: VELVETICA_DESIGN_TOKENS.colors.background,
          surface: VELVETICA_DESIGN_TOKENS.colors.cardDark,
          textPrimary: VELVETICA_DESIGN_TOKENS.colors.inkOnDark,
          textSecondary: VELVETICA_DESIGN_TOKENS.colors.mutedOnDark,
          primaryButton: VELVETICA_DESIGN_TOKENS.colors.whiteCanvas,
          primaryButtonText: VELVETICA_DESIGN_TOKENS.colors.background,
          accentBadge: VELVETICA_DESIGN_TOKENS.colors.cardDark,
        },
        shape: { borderRadius: "0px", buttonStyle: "solid", buttonAnimation: "none", cardShadow: "none" },
      },
      blocks: [
        createDefaultBlock("mosaic_hero"),
        createDefaultBlock("lookbook_story"),
        createDefaultBlock("angled_rail"),
        createDefaultBlock("virtual_tryon"),
        createDefaultBlock("editorial_carousel"),
        createDefaultBlock("numbered_guarantees"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "urban-studio-editorial",
    sector: "apparel_men_women_kids",
    subSector: "women",
    nameAr: "قالب URBAN STUDIO المتكامل",
    nameFr: "URBAN STUDIO — Éditorial & Stories",
    nameEn: "URBAN STUDIO — Editorial & Shoppable Stories",
    descAr: "قالب تحريري بالأبيض والأسود: القصص التفاعلية، العلاّقة المقوّسة، تنسيق الإطلالات (3 قطع)، علاّقة الحقائب، وعجلة الأحذية ثلاثية الأبعاد.",
    descFr: "Template éditorial #FFFFFF / #EBECEE / #111111 : stories shoppables, rail courbé, looks 3 pièces, rail sacs et roue chaussures 3D.",
    descEn: "Crisp #FFFFFF / #EBECEE / #111111 editorial template: shoppable stories, curved apparel rail, 3-piece Try-the-Look, straight accessories rail, and 3D footwear wheel.",
    document: {
      templateId: "urban-studio-editorial",
      mode: "builder",
      showStoreHeader: false,
      showMoreProducts: false,
      conversionOptions: { productShowcaseStyle: "clothing_rail", showBundleTiers: true },
      pageDesign: {
        archetype: "shopify",
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Inter",
        baseFontSize: "16px",
        colors: {
          background: "#FFFFFF",
          surface: "#EBECEE",
          textPrimary: "#111111",
          textSecondary: "#6B7280",
          primaryButton: "#111111",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#EBECEE",
        },
        shape: { borderRadius: "0px", buttonStyle: "solid", buttonAnimation: "none", cardShadow: "none" },
      },
      blocks: [
        createDefaultBlock("mosaic_hero"),
        createDefaultBlock("lookbook_story"),
        createDefaultBlock("angled_rail"),
        createDefaultBlock("virtual_tryon"),
        createDefaultBlock("editorial_carousel"),
        createDefaultBlock("numbered_guarantees"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "velvetica-dark-lookbook",
    sector: "apparel_men_women_kids",
    subSector: "women",
    nameAr: "قالب Velvetica Studio — منصة الإطلالات الليلية والتركيز البصري",
    nameFr: "Velvetica Studio — Lookbook Nocturne & Contraste",
    nameEn: "Velvetica Studio — Dark Editorial Lookbook",
    descAr: "منصة إطلالات ليلية بخلفية فحمية #191919 وبطاقات داكنة #242424 مع تنسيق إطلالات من 3 قطع وشريط مكملات أبيض #FFFFFF.",
    descFr: "Lookbook nocturne #191919 / #242424 avec silhouettes 3 pièces (Vernissage, Journée Studio, Édition Urbaine) et bande blanche complémentaire #FFFFFF.",
    descEn: "Matte-charcoal #191919 / #242424 editorial lookbook with 3-piece outfits (Gallery Opening, Studio Day, The City Edit) and a crisp #FFFFFF complementary strip.",
    document: {
      templateId: "velvetica-dark-lookbook",
      mode: "builder",
      showStoreHeader: false,
      showMoreProducts: false,
      conversionOptions: { productShowcaseStyle: "lookbook_hotspots", showBundleTiers: true },
      velveticaLookbook: DEFAULT_VELVETICA_LOOKBOOK,
      pageDesign: {
        archetype: "shopify",
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Playfair Display",
        baseFontSize: "16px",
        colors: {
          background: VELVETICA_DESIGN_TOKENS.colors.background,
          surface: VELVETICA_DESIGN_TOKENS.colors.cardDark,
          textPrimary: VELVETICA_DESIGN_TOKENS.colors.inkOnDark,
          textSecondary: VELVETICA_DESIGN_TOKENS.colors.mutedOnDark,
          primaryButton: VELVETICA_DESIGN_TOKENS.colors.whiteCanvas,
          primaryButtonText: VELVETICA_DESIGN_TOKENS.colors.background,
          accentBadge: VELVETICA_DESIGN_TOKENS.colors.cardDark,
        },
        shape: { borderRadius: "0px", buttonStyle: "solid", buttonAnimation: "none", cardShadow: "none" },
      },
      blocks: [
        createDefaultBlock("mosaic_hero"),
        createDefaultBlock("lookbook_story"),
        createDefaultBlock("angled_rail"),
        createDefaultBlock("virtual_tryon"),
        createDefaultBlock("editorial_carousel"),
        createDefaultBlock("numbered_guarantees"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "luxury-watch-velvet-box",
    sector: "jewelry_accessories",
    nameAr: "قالب الساعات والإكسسوارات — وسادة العرض المخملية والتغليف الفاخر",
    nameFr: "Montres & Accessoires — Écrin Velours & Coffret Luxe",
    nameEn: "Watches & Accessories — Velvet Cushion & Luxury Gift Box",
    descAr: "عرض تفاعلي للساعات والمجوهرات على وسادة مخملية مع حركة علبة الهدايا الفاخرة وباقات التغليف والدفع عند الاستلام.",
    descFr: "Présentation interactive sur coussin de velours avec coffret cadeau animé, offres et paiement à la livraison.",
    descEn: "Interactive velvet-cushion showcase with animated luxury gift-box presentation, bundle tiers, and instant COD checkout.",
    document: {
      templateId: "luxury-watch-velvet-box",
      mode: "builder",
      showStoreHeader: false,
      showMoreProducts: false,
      conversionOptions: { productShowcaseStyle: "cinematic_aura", showBundleTiers: true, showBoxSpecs: true },
      pageDesign: {
        archetype: "shopify",
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Playfair Display",
        baseFontSize: "16px",
        colors: {
          background: "#0B0A09",
          surface: "#161412",
          textPrimary: "#F5EFE6",
          textSecondary: "#B8AEA0",
          primaryButton: "#C9A24D",
          primaryButtonText: "#0B0A09",
          accentBadge: "#C9A24D",
        },
        shape: { borderRadius: "16px", buttonStyle: "solid", buttonAnimation: "pulse", cardShadow: "elevated" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("FeaturesGrid"),
        createDefaultBlock("OfferTiers"),
        createDefaultBlock("TrustBadges"),
        createDefaultBlock("FaqAccordion"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  // Perfumes
  {
    id: "perfumes-luxury-elixir",
    sector: "beauty_perfumes_salons",
    nameAr: "عطور فاخرة — هرم النوتات والعرض الزجاجي",
    nameFr: "Parfums de Luxe — Pyramide Olfactive",
    nameEn: "Luxury Perfumes — Olfactory Atelier",
    descAr: "عرض تفاعلي للعطور مع هرم النوتات، الثبات والفوحان، وخيارات السعات 30/50/100 مل.",
    descFr: "Vitrine parfum avec pyramide olfactive, tenue, sillage et formats 30/50/100 ml.",
    descEn: "Interactive perfume showcase with olfactory pyramid, longevity meter, and 30/50/100ml sizes.",
    document: {
      templateId: "perfumes-luxury-elixir",
      conversionOptions: { productShowcaseStyle: "cinematic_aura", showBundleTiers: true },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Readex Pro",
        fontFamilyLatin: "Playfair Display",
        colors: {
          background: "#0B0B0C",
          surface: "#161618",
          textPrimary: "#F9FAFB",
          textSecondary: "#9CA3AF",
          primaryButton: "#D4AF37",
          primaryButtonText: "#0B0B0C",
          accentBadge: "#D4AF37",
        },
        shape: { borderRadius: "16px", buttonStyle: "solid", buttonAnimation: "shine", cardShadow: "elevated" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("FeaturesGrid"),
        createDefaultBlock("OfferTiers"),
        createDefaultBlock("ReviewsVoiceNotes"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  // Kids & Baby — 3 niche templates
  {
    id: "kids-organic-set",
    sector: "kids_baby",
    nameAr: "طقم أطفال قطني عضوي",
    nameFr: "Ensemble Bébé Coton Bio",
    nameEn: "Kids Organic Cotton Set",
    descAr: "طقم ملابس قطن عضوي لطيف على البشرة مع اختيار العمر واللون وباقة التوفير.",
    descFr: "Ensemble en coton bio doux pour la peau avec sélection par âge et pack duo.",
    descEn: "Skin-safe organic cotton kids set with age selector, color sync, and multi-pack offer.",
    document: {
      templateId: "kids-organic-set",
      conversionOptions: { productShowcaseStyle: "auto_motion", showBundleTiers: true },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Tajawal",
        colors: {
          background: "#F0F9FF",
          surface: "#FFFFFF",
          textPrimary: "#0F172A",
          textSecondary: "#475569",
          primaryButton: "#0284C7",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#38BDF8",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "24px", buttonStyle: "pill", buttonAnimation: "pulse" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("OfferTiers"),
        createDefaultBlock("TrustBadges"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "kids-ortho-sneaker",
    sector: "kids_baby",
    nameAr: "حذاء أطفال طبي مريح",
    nameFr: "Basket Orthopédique Enfant",
    nameEn: "Kids Orthopedic Sneaker",
    descAr: "حذاء طبي مرن لدعم خطوات الطفل مع جدول المقاسات والضمان.",
    descFr: "Basket orthopédique souple pour le confort de marche avec guide des pointures.",
    descEn: "Flexible orthopedic kids sneaker with arch support, size guide, and COD inspection.",
    document: {
      templateId: "kids-ortho-sneaker",
      conversionOptions: { productShowcaseStyle: "diagonal_staircase" },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Cairo",
        colors: {
          background: "#FEFCE8",
          surface: "#FFFFFF",
          textPrimary: "#1C1917",
          textSecondary: "#78716C",
          primaryButton: "#16A34A",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#FACC15",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "16px", buttonStyle: "solid", buttonAnimation: "shine" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("FeaturesGrid"),
        createDefaultBlock("CodOrderForm"),
        createDefaultBlock("FaqAccordion"),
      ],
    },
  },
  {
    id: "kids-maternity-bag",
    sector: "kids_baby",
    nameAr: "حقيبة الأم والرضيع المتكاملة",
    nameFr: "Sac Maternité & Bébé Complet",
    nameEn: "Maternity & Baby Organizer Bag",
    descAr: "حقيبة متعددة الجيوب للأم والرضيع مع سرير مدمج وتوصيل سريع.",
    descFr: "Sac à langer multi-poches avec matelas intégré et livraison rapide 69 wilayas.",
    descEn: "Multi-pocket maternity bag with foldable changing pad and fast nationwide COD.",
    document: {
      templateId: "kids-maternity-bag",
      conversionOptions: { productShowcaseStyle: "auto_motion", showBundleTiers: true },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "IBM Plex Sans Arabic",
        colors: {
          background: "#FFFDF9",
          surface: "#FFFFFF",
          textPrimary: "#1E293B",
          textSecondary: "#64748B",
          primaryButton: "#EA580C",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#FDBA74",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "16px", buttonStyle: "pill", buttonAnimation: "pulse" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("ProblemSolution"),
        createDefaultBlock("ImageStack"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  // Bridal / Robe Blanche — 3 niche templates
  {
    id: "bridal-princesse-lace",
    sector: "robe_blanche",
    nameAr: "فستان زفاف أميرة بالدانتيل",
    nameFr: "Robe Princesse Dentelle Royale",
    nameEn: "Bridal Princesse Lace Gown",
    descAr: "فستان زفاف ملكي بتفاصيل دانتيل فرنسية مع حجز القياس والتفصيل.",
    descFr: "Robe de mariée princesse en dentelle fine avec prise de mesures personnalisée.",
    descEn: "Royal princess lace bridal gown with silhouette zoom and custom fitting notes.",
    document: {
      templateId: "bridal-princesse-lace",
      conversionOptions: { productShowcaseStyle: "auto_motion" },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Readex Pro",
        fontFamilyLatin: "Playfair Display",
        colors: {
          background: "#FDFBF7",
          surface: "#F7F1E5",
          textPrimary: "#292524",
          textSecondary: "#78716C",
          primaryButton: "#C5A059",
          primaryButtonText: "#292524",
          accentBadge: "#9F1239",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "24px", buttonStyle: "pill", buttonAnimation: "none" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("ImageStack"),
        createDefaultBlock("ReviewsVoiceNotes"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "bridal-sirene-modern",
    sector: "robe_blanche",
    nameAr: "فستان زفاف حورية عصري",
    nameFr: "Robe Sirène Moderne",
    nameEn: "Bridal Sirène Modern Cut",
    descAr: "تصميم حورية أنيق يبرز التفاصيل الدقيقة مع خيارات الطرحة.",
    descFr: "Coupe sirène moderne avec détails brodés et options voile assorti.",
    descEn: "Modern mermaid silhouette with embroidered back view and matching veil options.",
    document: {
      templateId: "bridal-sirene-modern",
      conversionOptions: { productShowcaseStyle: "auto_motion" },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Playfair Display",
        colors: {
          background: "#FAF9F6",
          surface: "#FFFFFF",
          textPrimary: "#1C1917",
          textSecondary: "#78716C",
          primaryButton: "#BE185D",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#C5A059",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "16px", buttonStyle: "gradient", buttonAnimation: "shine" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("FeaturesGrid"),
        createDefaultBlock("FaqAccordion"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "bridal-complete-pack",
    sector: "robe_blanche",
    nameAr: "باقة العروس المتكاملة (فستان + طرحة + إكسسوار)",
    nameFr: "Pack Mariée Complet (Robe + Voile + Parure)",
    nameEn: "Complete Bridal Pack (Gown + Veil + Tiara)",
    descAr: "باقة زفاف كاملة تشمل الفستان والطرحة والتاج بتخفيض خاص.",
    descFr: "Coffret mariée complet incluant robe, voile et parure à tarif privilégié.",
    descEn: "All-in-one bridal bundle with gown, veil, and accessories at a special pack price.",
    document: {
      templateId: "bridal-complete-pack",
      conversionOptions: { productShowcaseStyle: "auto_motion", showBundleTiers: true },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Readex Pro",
        fontFamilyLatin: "Playfair Display",
        colors: {
          background: "#FFFDF9",
          surface: "#F9F4EA",
          textPrimary: "#1C1917",
          textSecondary: "#78716C",
          primaryButton: "#9F1239",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#C5A059",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "24px", buttonStyle: "pill", buttonAnimation: "shine" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("OfferTiers"),
        createDefaultBlock("TrustBadges"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  // Gifts & Boxes — 3 niche templates
  {
    id: "gift-men-luxury-box",
    sector: "gifts_boxes",
    nameAr: "بوكس هدايا رجالي فاخر",
    nameFr: "Coffret Cadeau Homme Luxe",
    nameEn: "Men's Luxury Gift Box",
    descAr: "علبة هدايا رجالية فاخرة (ساعة + عطر + محفظة) مع تغليف وبطاقة إهداء.",
    descFr: "Coffret homme raffiné (montre + parfum + portefeuille) avec ruban et carte vœux.",
    descEn: "Curated men's luxury gift box (watch + fragrance + wallet) with ribbon & gift card.",
    document: {
      templateId: "gift-men-luxury-box",
      conversionOptions: { productShowcaseStyle: "auto_motion", showBoxSpecs: true },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Cairo",
        colors: {
          background: "#0F1115",
          surface: "#181B22",
          textPrimary: "#F8FAFC",
          textSecondary: "#94A3B8",
          primaryButton: "#D4AF37",
          primaryButtonText: "#0F1115",
          accentBadge: "#D4AF37",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "16px", buttonStyle: "solid", buttonAnimation: "shine" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("FeaturesGrid"),
        createDefaultBlock("OfferTiers"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "gift-women-royal-box",
    sector: "gifts_boxes",
    nameAr: "بوكس هدايا نسائي ملكي",
    nameFr: "Coffret Cadeau Femme Royal",
    nameEn: "Women's Royal Gift Box",
    descAr: "بوكس هدايا نسائي أنيق مع كشف تفاعلي للمحتويات وتغليف فاخر.",
    descFr: "Coffret femme royal avec ouverture interactive et emballage soigné.",
    descEn: "Royal women's gift box with interactive lid unveil, ribbon selector, and message card.",
    document: {
      templateId: "gift-women-royal-box",
      conversionOptions: { productShowcaseStyle: "auto_motion", showBoxSpecs: true },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Tajawal",
        colors: {
          background: "#FFF9F8",
          surface: "#FDF2F4",
          textPrimary: "#450A0A",
          textSecondary: "#9F1239",
          primaryButton: "#BE185D",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#F59E0B",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "16px", buttonStyle: "pill", buttonAnimation: "pulse" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("OfferTiers"),
        createDefaultBlock("TrustBadges"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "gift-graduation-celebration",
    sector: "gifts_boxes",
    nameAr: "بوكس التخرج والمناسبات السعيدة",
    nameFr: "Coffret Diplôme & Célébration",
    nameEn: "Graduation & Celebration Box",
    descAr: "هدية مثالية لحفلات التخرج والنجاح مع كتابة الاسم والرسالة.",
    descFr: "Coffret idéal pour remise de diplôme et réussite avec personnalisation.",
    descEn: "Celebration & graduation gift box with custom name engraving and gift note.",
    document: {
      templateId: "gift-graduation-celebration",
      conversionOptions: { productShowcaseStyle: "auto_motion", showBoxSpecs: true },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Cairo",
        colors: {
          background: "#FDFBF7",
          surface: "#FFFFFF",
          textPrimary: "#1C1917",
          textSecondary: "#78716C",
          primaryButton: "#9F1239",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#D97706",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "16px", buttonStyle: "solid", buttonAnimation: "shine" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("ImageStack"),
        createDefaultBlock("ReviewsVoiceNotes"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  // Cosmetics & Makeup — 3 niche templates
  {
    id: "cosmetics-matte-lip-kit",
    sector: "cosmetics_makeup",
    nameAr: "طقم أحمر شفاه مطفي بثبات طويل",
    nameFr: "Kit Rouge à Lèvres Mat Longue Tenue",
    nameEn: "Matte Lip Kit — Swatch Studio",
    descAr: "اختيار الدرجات المباشر مع معاينة على درجات البشرة وعرض الحزمة.",
    descFr: "Sélection de teintes en direct avec aperçu carnation et offre duo.",
    descEn: "Live lip shade swatch studio with skin-tone preview and multi-shade bundle.",
    document: {
      templateId: "cosmetics-matte-lip-kit",
      conversionOptions: { productShowcaseStyle: "auto_motion", showBundleTiers: true },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "IBM Plex Sans Arabic",
        colors: {
          background: "#FFFDFC",
          surface: "#FBF5F3",
          textPrimary: "#1F1F1F",
          textSecondary: "#6B7280",
          primaryButton: "#DB2777",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#F472B6",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "24px", buttonStyle: "pill", buttonAnimation: "pulse" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("ImageStack"),
        createDefaultBlock("OfferTiers"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "cosmetics-glow-serum",
    sector: "cosmetics_makeup",
    nameAr: "سيروم النضارة والإشراقة اليومية",
    nameFr: "Sérum Éclat & Hydratation",
    nameEn: "Daily Glow Serum Funnel",
    descAr: "صفحة تحويل لمنتجات العناية بالبشرة مع خطوات الاستخدام والنتائج.",
    descFr: "Page conversion soin visage avec étapes d'application et résultats.",
    descEn: "Skincare conversion page with usage steps, before/after proof, and COD form.",
    document: {
      templateId: "cosmetics-glow-serum",
      conversionOptions: { productShowcaseStyle: "auto_motion" },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Tajawal",
        colors: {
          background: "#FFFBF5",
          surface: "#FFFFFF",
          textPrimary: "#1E293B",
          textSecondary: "#64748B",
          primaryButton: "#D97706",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#FBBF24",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "24px", buttonStyle: "gradient", buttonAnimation: "shine" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("ProblemSolution"),
        createDefaultBlock("ComparisonTable"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  {
    id: "cosmetics-full-glam-set",
    sector: "cosmetics_makeup",
    nameAr: "طقم المكياج المتكامل Full Glam",
    nameFr: "Coffret Maquillage Full Glam -15%",
    nameEn: "Full Glam Makeup Set",
    descAr: "مجموعة مكياج شاملة مع تنسيق الدرجات وخصم الباقة الكاملة.",
    descFr: "Coffret maquillage complet avec assortiment de teintes et remise pack.",
    descEn: "Complete glam kit with unified shade selector, bundle discount, and instant COD.",
    document: {
      templateId: "cosmetics-full-glam-set",
      conversionOptions: { productShowcaseStyle: "auto_motion", showBundleTiers: true },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Tajawal",
        colors: {
          background: "#FAF5FF",
          surface: "#FFFFFF",
          textPrimary: "#2D1B2E",
          textSecondary: "#7E6584",
          primaryButton: "#C026D3",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#F0ABFC",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "24px", buttonStyle: "gradient", buttonAnimation: "shine" },
      },
      blocks: [
        createDefaultBlock("HeroBanner"),
        createDefaultBlock("OfferTiers"),
        createDefaultBlock("TrustBadges"),
        createDefaultBlock("CodOrderForm"),
      ],
    },
  },
  // Bridal Trousseau, Loungewear & Lingerie — 3 high-converting templates
  {
    id: "trousseau-bridal-pack",
    sector: "trousseau_lingerie",
    nameAr: "باقة جهاز العروس الملكية (روب ساتان + بيجاما + طقم متكامل)",
    nameFr: "Pack Trousseau Royal (Peignoir Satin + Pyjama + Ensemble)",
    nameEn: "Royal Bridal Trousseau Pack (Satin Robe + Pajama + Full Set)",
    descAr: "باقة جهاز عروس متكاملة بلمسة لؤلؤية ناعمة، تغليف سري 100%، دليل مقاسات S–XXL، باقات توفير وتوصيل لـ 69 ولاية.",
    descFr: "Pack trousseau de mariée complet aux tons nacre & champagne, emballage 100% discret, guide S–XXL et paiement à la livraison 69 wilayas.",
    descEn: "Complete bridal trousseau pack in pearl-blush & champagne, 100% discreet packaging, S–XXL size guide, bundle tiers & 69-Wilaya COD.",
    document: {
      templateId: "trousseau-bridal-pack",
      conversionOptions: {
        productShowcaseStyle: "auto_motion",
        showBundleTiers: true,
        showRatingHistogram: true,
      },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Readex Pro",
        fontFamilyLatin: "Playfair Display",
        colors: {
          background: "#FDF9F6",
          surface: "#F5EBE6",
          textPrimary: "#2D1E22",
          textSecondary: "#6E575D",
          primaryButton: "#B76E79",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#D4A373",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "24px", buttonStyle: "pill", buttonAnimation: "shine" },
      },
      blocks: [
        makeBlock("HeroBanner", {
          badge: "تجهيز العروس الملكي • تغليف سري",
          title: "باقة جهاز العروس الملكية — روب ساتان + بيجاما + طقم متكامل",
          subtitle: "حرير ساتان ناعم بدرجات اللؤلؤي والشمبانيا مع دليل مقاسات دقيق S–XXL وتوصيل سري لـ 69 ولاية.",
          ctaText: "اطلبي باقة الجهاز الآن — الدفع عند الاستلام",
          copy: {
            ar: "باقة جهاز العروس الملكية بتغليف سري فاخر ودفع عند الاستلام.",
            fr: "Pack Trousseau Royal en satin nacré, emballage discret & paiement à la livraison.",
            en: "Royal Bridal Trousseau Pack in pearl-blush satin, discreet packaging & COD.",
          },
          imageUrl: "",
        }),
        makeBlock("TrustBadges", {
          items: [
            "تغليف سري 100% بدون اسم المنتج",
            "توصيل سريع إلى 69 ولاية (COD)",
            "حرير ساتان فاخر ومقاسات S–XXL",
            "استبدال سهل ومضمون",
          ],
          copy: {
            ar: "تغليف سري تام • توصيل 69 ولاية • مقاسات S–XXL",
            fr: "Emballage 100% discret • Livraison 69 wilayas • Tailles S–XXL",
            en: "100% Discreet Packaging • 69-Wilaya COD • Sizes S–XXL",
          },
        }),
        makeBlock("OfferTiers", {
          title: "اختاري باقة الجهاز المناسبة ووفّري أكثر",
          highlightLabel: "باقة العروس الأكثر طلباً",
          tiers: [
            { qty: 1, label: "القطعة الأساسية (روب ساتان)", badge: "S–XXL" },
            { qty: 2, label: "باقة الثنائي (روب + بيجاما ساتان)", badge: "توفير 15%" },
            { qty: 3, label: "باقة الجهاز الملكية (طقم 5 قطع كامل)", badge: "الأكثر مبيعاً • توفير 25%" },
          ],
        }),
        makeBlock("FeaturesGrid", {
          title: "دليل المقاسات S–XXL وجودة الساتان",
          items: [
            { title: "مقاس S / M (36–40)", description: "قصة انسيابية ناعمة مع حزام خصر قابل للتعديل." },
            { title: "مقاس L / XL (42–46)", description: "راحة مثالية وخامة ساتان باردة لا تلتصق بالجسم." },
            { title: "مقاس XXL (48–50)", description: "تفصيل مريح وأنيق مع دانتيل فرنسي ناعم." },
          ],
        }),
        makeBlock("ReviewsVoiceNotes", {
          title: "تقييمات العرائس من مختلف الولايات",
          items: [
            { author: "إيمان ب. — الجزائر العاصمة", rating: 5, text: "القماش حريري ناعم جداً والتغليف كان سرياً وأنيقاً، وصلني في 24 ساعة." },
            { author: "نور الهدى م. — قسنطينة", rating: 5, text: "طلبت باقة الجهاز الكاملة، المقاس L مضبوط تماماً واللون اللؤلؤي رائع." },
            { author: "ياسمين د. — وهران", rating: 5, text: "أفضل تجربة شراء لجهاز العروس مع خدمة الدفع عند الاستلام." },
          ],
        }),
        makeBlock("CodOrderForm", {
          title: "أكدي طلبية جهاز العروس — 69 ولاية",
          ctaText: "تأكيد الطلب السري — الدفع عند الاستلام",
        }),
      ],
    },
  },
  {
    id: "luxury-satin-pajamas",
    sector: "trousseau_lingerie",
    nameAr: "بيجامات الساتان والقطن الفاخرة للمنزل",
    nameFr: "Pyjamas Satin & Coton Luxe Maison",
    nameEn: "Luxury Satin & Cotton Lounge Pajamas",
    descAr: "بيجامات ساتان وقطن فاخرة للراحة المنزلية، باقات تعدد القطع، دليل مقاسات S–XXL وتغليف سري لـ 69 ولاية.",
    descFr: "Pyjamas en satin et coton doux pour la maison, packs multi-pièces, guide S–XXL et livraison COD 69 wilayas.",
    descEn: "Luxury satin & soft cotton loungewear sets with multi-pack tiers, S–XXL size guide and 69-Wilaya COD.",
    document: {
      templateId: "luxury-satin-pajamas",
      conversionOptions: {
        productShowcaseStyle: "auto_motion",
        showBundleTiers: true,
        showComparisonTable: true,
      },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Cairo",
        fontFamilyLatin: "Playfair Display",
        colors: {
          background: "#FDF9F6",
          surface: "#F5EBE6",
          textPrimary: "#2D1E22",
          textSecondary: "#6E575D",
          primaryButton: "#B76E79",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#D4A373",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "16px", buttonStyle: "pill", buttonAnimation: "none" },
      },
      blocks: [
        makeBlock("HeroBanner", {
          badge: "نعومة الساتان والقطن • S–XXL",
          title: "بيجامات الساتان والقطن الفاخرة للمنزل",
          subtitle: "أناقة يومية وملمس حريري بارد على البشرة مع عروض باقة القطعتين وتوصيل لـ 69 ولاية.",
          ctaText: "اختاري مقاسك واطلبي الآن",
          copy: {
            ar: "بيجامات ساتان وقطن فاخرة بألوان هادئة ومقاسات S–XXL.",
            fr: "Pyjamas en satin et coton doux, packs duo & livraison 69 wilayas.",
            en: "Luxury satin & cotton lounge pajamas with bundle savings & 69-Wilaya COD.",
          },
          imageUrl: "",
        }),
        makeBlock("TrustBadges", {
          items: [
            "تغليف سري ومحترم 100%",
            "مقاسات متوفرة من S إلى XXL",
            "الدفع عند الاستلام عبر 69 ولاية",
          ],
        }),
        makeBlock("OfferTiers", {
          title: "عروض الباقات والتوفير",
          highlightLabel: "وفرّي مع باقة الـ 3 بيجامات",
          tiers: [
            { qty: 1, label: "بيجاما واحدة (ساتان أو قطن)", badge: "S–XXL" },
            { qty: 2, label: "عرض القطعتين (لونان مختلفان)", badge: "توصيل مخفّض" },
            { qty: 3, label: "باقة التجديد الكاملة (3 بيجامات)", badge: "توصيل مجاني" },
          ],
        }),
        makeBlock("FaqAccordion", {
          title: "دليل المقاسات S–XXL والأسئلة الشائعة",
          items: [
            { q: "كيف أختار المقاس المناسب (S–XXL)؟", a: "S (36-38)، M (40)، L (42-44)، XL (46)، XXL (48-50). القصة مريحة ومضبوطة." },
            { q: "هل يتغير لون الساتان بعد الغسيل؟", a: "لا، القماش معالج ضد الوبر ويحافظ على لمعانه عند الغسيل البارد." },
            { q: "هل التغليف سري عند التوصيل؟", a: "نعم، الطرد مغلق تماماً ولا يحتوي على أي تفاصيل عن المحتوى." },
          ],
        }),
        makeBlock("ReviewsVoiceNotes", {
          title: "تجارب الزبونات في الجزائر",
          items: [
            { author: "سلمى ر. — البليدة", rating: 5, text: "بيجامات خفيفة ومريحة جداً في اللبس، أخذت عرض القطعتين." },
            { author: "مريم ك. — سطيف", rating: 5, text: "الساتان فخم والخياطة نظيفة، شكراً على سرعة التوصيل." },
          ],
        }),
        makeBlock("CodOrderForm", {
          title: "استمارة الطلب السريع — 69 ولاية",
          ctaText: "تأكيد الطلب — الدفع عند الاستلام",
        }),
      ],
    },
  },
  {
    id: "boutique-lingerie-set",
    sector: "trousseau_lingerie",
    nameAr: "تشكيلة اللانجري النسائي الراقي بالتغليف السري",
    nameFr: "Collection Lingerie Fine · Emballage Discret",
    nameEn: "Boutique Lingerie Set · Discreet Packaging",
    descAr: "تشكيلة لانجري ودانتيل راقية بخصوصية تامة وتغليف سري لا يكشف المحتوى، مقاسات S–XXL ودفع عند الاستلام.",
    descFr: "Lingerie fine et dentelle élégante avec emballage 100% discret, guide des tailles S–XXL et paiement COD.",
    descEn: "Refined boutique lingerie sets with 100% discreet opaque packaging, S–XXL size guide and 69-Wilaya COD.",
    document: {
      templateId: "boutique-lingerie-set",
      conversionOptions: {
        productShowcaseStyle: "auto_motion",
        showBundleTiers: true,
        showScarcityMeter: true,
        remainingStock: 14,
      },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Playfair Display",
        colors: {
          background: "#FDF9F6",
          surface: "#F5EBE6",
          textPrimary: "#2D1E22",
          textSecondary: "#6E575D",
          primaryButton: "#B76E79",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#D4A373",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "24px", buttonStyle: "gradient", buttonAnimation: "shine" },
      },
      blocks: [
        makeBlock("HeroBanner", {
          badge: "خصوصية تامة • تغليف سري 100%",
          title: "تشكيلة اللانجري النسائي الراقي بالتغليف السري",
          subtitle: "دانتيل فرنسي ناعم وساتان فاخر بمقاسات S–XXL مع شحن مغلف بسرية تامة لجميع الولايات الـ 69.",
          ctaText: "اطلبي بكل خصوصية — الدفع عند الاستلام",
          copy: {
            ar: "لانجري راقٍ بالتغليف السري التام والمقاسات S–XXL.",
            fr: "Lingerie raffinée avec emballage 100% opaque et discret, tailles S–XXL.",
            en: "Boutique lingerie with 100% discreet packaging, S–XXL & 69-Wilaya COD.",
          },
          imageUrl: "",
        }),
        makeBlock("TrustBadges", {
          items: [
            "طرد معتم وسري 100% بدون أي وصف",
            "خصوصية بيانات الزبونة مضمونة",
            "دليل مقاسات S–XXL دقيق",
            "الدفع عند الاستلام — 69 ولاية",
          ],
        }),
        makeBlock("OfferTiers", {
          title: "باقات التشكيلة الخاصة",
          highlightLabel: "اختيار العرائس",
          tiers: [
            { qty: 1, label: "طقم واحد راقٍ", badge: "تغليف سري" },
            { qty: 2, label: "طقمين متنوعين", badge: "خصم فوري" },
            { qty: 3, label: "بوكس العروس (3 أطقم + هدية)", badge: "أفضل قيمة" },
          ],
        }),
        makeBlock("FeaturesGrid", {
          title: "لماذا تختارين بوتيك اللانجري لدينا؟",
          items: [
            { title: "تغليف سري غير شفاف", description: "ملصق الشحن لا يذكر نوع المنتج نهائياً لحفظ خصوصيتك." },
            { title: "مقاسات S–XXL مضبوطة", description: "مرونة مريحة تناسب جميع القامات (S، M، L، XL، XXL)." },
            { title: "خامات لطيفة على البشرة", description: "دانتيل ناعم ومبطن بالقطن لراحة تدوم طوال اليوم." },
          ],
        }),
        makeBlock("ReviewsVoiceNotes", {
          title: "آراء الزبونات الموثقة",
          items: [
            { author: "هدى ز. — عنابة", rating: 5, text: "التغليف سري جداً كما هو مكتوب والخامة ناعمة للغاية." },
            { author: "أمل س. — تلمسان", rating: 5, text: "وصلتني الطلبية في الوقت والمقاس M مناسب جداً." },
          ],
        }),
        makeBlock("CodOrderForm", {
          title: "أكملي طلبك بسرية تامة — 69 ولاية",
          ctaText: "تأكيد الطلب السري — الدفع عند الاستلام",
        }),
      ],
    },
  },
  // Appliances & Electronics — 4 high-converting studio templates
  {
    id: "appliance-smart-airfryer",
    sector: "appliances_electronics",
    nameAr: "المقلاة الهوائية الرقمية XXL (بدون زيت · سعة 6L / 8L)",
    nameFr: "Friteuse sans huile XXL Numérique (6L / 8L · 1800W)",
    nameEn: "Digital Smart Air Fryer XXL (Oil-Free · 6L / 8L)",
    descAr: "قالب كهرومنزلي احترافي بلون التيتانيوم والأزرق التقني، جدول مواصفات 4 أعمدة، مقارنة الأداء، ضمان 12 شهراً وتوصيل آمن لـ 69 ولاية.",
    descFr: "Modèle électroménager studio titane & bleu tech, fiche technique 4 colonnes, comparatif, garantie 12 mois et livraison sécurisée 69 wilayas.",
    descEn: "Precision titanium-slate kitchen appliance template with 4-column specs, Us vs. Standard comparison, 12-month warranty & 69-Wilaya COD.",
    document: {
      templateId: "appliance-smart-airfryer",
      conversionOptions: {
        productShowcaseStyle: "auto_motion",
        showBundleTiers: true,
        showComparisonTable: true,
        showRatingHistogram: true,
      },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Inter",
        colors: {
          background: "#F8FAFC",
          surface: "#FFFFFF",
          textPrimary: "#0F172A",
          textSecondary: "#475569",
          primaryButton: "#2563EB",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#0F172A",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "16px", buttonStyle: "solid", buttonAnimation: "shine" },
      },
      blocks: [
        makeBlock("HeroBanner", {
          badge: "ضمان 12 شهراً • توصيل مؤمّن 69 ولاية",
          title: "المقلاة الهوائية الرقمية XXL — طهي صحي مقرمش بدون زيت",
          subtitle: "سعة عائلية 6L / 8L، قوة تسخين 1800W بتقنية تدوير الهواء السريع 360° وشاشة لمس ذكية بـ 8 برامج.",
          ctaText: "اطلب الآن — الدفع عند الاستلام 69 ولاية",
          copy: {
            ar: "المقلاة الهوائية الرقمية XXL بدون زيت مع ضمان 12 شهراً وتوصيل لـ 69 ولاية.",
            fr: "Friteuse sans huile XXL numérique 6L/8L, 1800W, garantie 12 mois & COD 69 wilayas.",
            en: "Digital Smart Air Fryer XXL 6L/8L, 1800W rapid air, 12-month warranty & 69-Wilaya COD.",
          },
          imageUrl: "",
        }),
        makeBlock("TrustBadges", {
          items: [
            "ضمان حقيقي 12 شهراً مع فاتورة",
            "تغليف مضاد للصدمات (Anti-Shock)",
            "فحص وتشغيل قبل الدفع عند الاستلام",
            "توصيل سريع إلى 69 ولاية",
          ],
          copy: {
            ar: "ضمان 12 شهراً • تغليف مضاد للصدمات • فحص قبل الدفع",
            fr: "Garantie 12 mois • Emballage antichoc • Vérification avant paiement",
            en: "12-Month Warranty • Shockproof Packaging • Inspect Before Paying",
          },
        }),
        makeBlock("FeaturesGrid", {
          title: "المواصفات التقنية الدقيقة",
          columns: 4,
          items: [
            { title: "السعة: 6L / 8L", description: "حوض عائلي يكفي لتحضير دجاجة كاملة أو وجبة 6 أشخاص دفعة واحدة." },
            { title: "القدرة: 1800W", description: "تسخين فوري خلال ثوانٍ مع توزيع حراري متجانس 360 درجة." },
            { title: "الجهد: 220V–240V", description: "متوافق تماماً مع كهرباء المنازل في الجزائر ومزود بحماية من الحرارة الزائدة." },
            { title: "الطلاء: سيراميك غير لاصق", description: "خالي من PFOA وآمن للغسل السريع في غسالة الصحون." },
          ],
          copy: {
            ar: "مواصفات تقنية دقيقة في 4 أعمدة",
            fr: "Fiche technique complète en 4 colonnes",
            en: "4-Column Precision Technical Specs",
          },
        }),
        makeBlock("ComparisonTable", {
          title: "مقارنة الأداء: مقلاتنا الرقمية vs المقلاة التقليدية",
          usLabel: "مقلاتنا الرقمية XXL",
          othersLabel: "المقالي العادية",
          rows: [
            { feature: "استهلاك الزيت", us: "أقل بنسبة 90% (طهي بالهواء الساخن)", others: "استهلاك كبير للزيت وسعرات عالية" },
            { feature: "التحكم بالحرارة والوقت", us: "شاشة لمس رقمية + 8 برامج ذكية", others: "مؤشر ميكانيكي غير دقيق" },
            { feature: "جودة الحوض والتنظيف", us: "طلاء سيراميك ثقيل مقاوم للخدش", others: "طلاء رقيق يتقشر بسرعة" },
            { feature: "الضمان وخدمة ما بعد البيع", us: "ضمان 12 شهراً + تغليف مضاد للصدمات", others: "بدون ضمان حقيقي" },
          ],
        }),
        makeBlock("OfferTiers", {
          title: "اختر السعة والعرض المناسب لعائلتك",
          highlightLabel: "الأكثر مبيعاً في الجزائر",
          tiers: [
            { qty: 1, label: "المقلاة الهوائية 6L + 50 ورقة طهي مجانية", badge: "سعة قياسية" },
            { qty: 2, label: "المقلاة الهوائية 8L XXL + طقم إكسسوارات شواء", badge: "الأكثر طلباً • توفير 20%" },
          ],
        }),
        makeBlock("ReviewsVoiceNotes", {
          title: "تجارب الزبائن الموثقة من الولايات",
          items: [
            { author: "سمير ب. — الجزائر العاصمة", rating: 5, text: "وصلت في تغليف محكم ومضاد للصدمات، جربتها في البطاطا والدجاج والنتيجة مقرمشة بدون قطرة زيت." },
            { author: "نادية ك. — سطيف", rating: 5, text: "سعة 8 لتر كبيرة وممتازة للعائلة، الشاشة الرقمية سهلة جداً والتوصيل استغرق 24 ساعة." },
            { author: "عبد الرزاق م. — وهران", rating: 5, text: "فحصت الجهاز عند الاستلام وكان أصلياً مع بطاقة الضمان، أنصح بها بقوة." },
          ],
        }),
        makeBlock("CodOrderForm", {
          title: "اطلب المقلاة الهوائية XXL الآن — 69 ولاية",
          ctaText: "تأكيد الطلب — الدفع عند الاستلام",
        }),
      ],
    },
  },
  {
    id: "appliance-espresso-barista",
    sector: "appliances_electronics",
    nameAr: "آلة القهوة الإسبريسو الاحترافية 20 Bar",
    nameFr: "Machine Expresso Barista Pro 20 Bar",
    nameEn: "Professional Espresso Barista Machine 20 Bar",
    descAr: "قالب مخصص لآلات القهوة الاحترافية بضغط 20 بار، عرض تقني للمكونات، جدول مقارنة مع المقاهي، ضمان وتوصيل مؤمّن لـ 69 ولاية.",
    descFr: "Modèle dédié aux machines expresso 20 Bar : specs 4 colonnes, comparatif, garantie 12 mois & livraison sécurisée 69 wilayas.",
    descEn: "Studio espresso machine landing page with 20-Bar pressure specs, comparison table, warranty badges & 69-Wilaya COD.",
    document: {
      templateId: "appliance-espresso-barista",
      conversionOptions: {
        productShowcaseStyle: "auto_motion",
        showBundleTiers: true,
        showComparisonTable: true,
        showRatingHistogram: true,
      },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Inter",
        colors: {
          background: "#F8FAFC",
          surface: "#FFFFFF",
          textPrimary: "#0F172A",
          textSecondary: "#475569",
          primaryButton: "#2563EB",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#0F172A",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "16px", buttonStyle: "solid", buttonAnimation: "shine" },
      },
      blocks: [
        makeBlock("HeroBanner", {
          badge: "ضغط إيطالي 20 Bar • ضمان 12 شهراً",
          title: "آلة الإسبريسو والكابتشينو الاحترافية 20 Bar — باريستا في بيتك",
          subtitle: "استخلاص مثالي بكريما ذهبية كثيفة، ذراع تبخير فولاذي للحليب، وهيكل ستانلس ستيل مقاوم للصدأ.",
          ctaText: "اطلب آلة الباريستا الآن — الدفع عند الاستلام",
          copy: {
            ar: "آلة القهوة الإسبريسو 20 Bar بكريما غنية وذراع تبخير احترافي.",
            fr: "Machine Expresso Barista 20 Bar en acier inoxydable avec buse vapeur & garantie 12 mois.",
            en: "Professional 20 Bar Espresso Machine with milk frother wand & 12-month warranty.",
          },
          imageUrl: "",
        }),
        makeBlock("TrustBadges", {
          items: [
            "ضمان 12 شهراً على المضخة والسخان",
            "تغليف مزدوج مضاد للصدمات",
            "فحص الجهاز قبل الدفع عند الاستلام",
            "توصيل سريع إلى 69 ولاية",
          ],
          copy: {
            ar: "ضمان 12 شهراً • تغليف مضاد للصدمات • توصيل 69 ولاية",
            fr: "Garantie 12 mois • Emballage antichoc • Livraison 69 wilayas",
            en: "12-Month Warranty • Shockproof Box • 69-Wilaya COD",
          },
        }),
        makeBlock("FeaturesGrid", {
          title: "المواصفات الهندسية لآلة الباريستا",
          columns: 4,
          items: [
            { title: "الضغط: 20 Bar حقيقي", description: "مضخة إيطالية عالية الضغط لاستخلاص كامل النكهة والكريما الذهبية." },
            { title: "السخان: 1350W Thermoblock", description: "تسخين فوري للماء خلال 35 ثانية بدرجة حرارة ثابتة 92°C." },
            { title: "الخزان: 1.5L قابل للإزالة", description: "خزان ماء شفاف بسعة كبيرة يكفي لتحضير أكثر من 15 كوباً." },
            { title: "التبخير: ذراع ستانلس 360°", description: "رغوة حليب ناعمة للكابتشينو واللاتيه مثل المقاهي المختصة." },
          ],
          copy: {
            ar: "مواصفات تقنية دقيقة في 4 أعمدة",
            fr: "Spécifications techniques en 4 colonnes",
            en: "4-Column Technical Specifications",
          },
        }),
        makeBlock("ComparisonTable", {
          title: "آلة الباريستا 20 Bar vs الآلات العادية",
          usLabel: "باريستا برو 20 Bar",
          othersLabel: "الآلات الاقتصادية",
          rows: [
            { feature: "ضغط الاستخلاص", us: "20 Bar ثابت + مقياس ضغط أمامي", others: "أقل من 12 Bar بدون كريما" },
            { feature: "الهيكل والمكونات", us: "ستانلس ستيل مصقول + بورتافلتر مزدوج", others: "بلاستيك خفيف سريع الاهتراء" },
            { feature: "التحضير المتوافق", us: "قهوة مطحونة + كبسولات (محول مرفق)", others: "نوع واحد فقط" },
            { feature: "التغليف والضمان", us: "تغليف مضاد للصدمات + ضمان 12 شهراً", others: "ضمان محدود أو غير متوفر" },
          ],
        }),
        makeBlock("OfferTiers", {
          title: "اختر باقة الباريستا المناسبة",
          highlightLabel: "باقة القهوة المتكاملة",
          tiers: [
            { qty: 1, label: "آلة الإسبريسو 20 Bar + بورتافلتر مزدوج", badge: "الجهاز الأساسي" },
            { qty: 2, label: "الآلة + مطحنة قهوة ستانلس + إبريق تبخير", badge: "باقة الباريستا • توفير 18%" },
          ],
        }),
        makeBlock("ReviewsVoiceNotes", {
          title: "آراء عشاق القهوة في الجزائر",
          items: [
            { author: "يوسف ر. — قسنطينة", rating: 5, text: "الإسبريسو يخرج بكريما كثيفة تماماً مثل المقهى، وجهاز التبخير ممتاز للكابتشينو." },
            { author: "كريم ح. — بجاية", rating: 5, text: "وصلتني سليمة في علبة محمية جيداً، تسخن بسرعة وصوتها هادئ مقارنة بالآلات الأخرى." },
            { author: "أمينة ل. — البليدة", rating: 5, text: "أجمل إضافة لمطبخي، التصميم المعدني فخم جداً وخدمة التوصيل كانت سريعة." },
          ],
        }),
        makeBlock("CodOrderForm", {
          title: "اطلب آلة القهوة 20 Bar الآن — 69 ولاية",
          ctaText: "تأكيد الطلب — الدفع عند الاستلام",
        }),
      ],
    },
  },
  {
    id: "electronics-anc-smartwatch",
    sector: "appliances_electronics",
    nameAr: "سماعات لاسلكية بعزل الضوضاء / ساعة ذكية AMOLED",
    nameFr: "Écouteurs ANC / Montre Connectée AMOLED",
    nameEn: "ANC Wireless Earbuds / AMOLED Smartwatch",
    descAr: "قالب تقني للإكسسوارات الذكية والسماعات والساعات: جدول مواصفات 4 أعمدة، مقارنة الأداء، ضمان استبدال فوري وتوصيل لـ 69 ولاية.",
    descFr: "Modèle tech pour écouteurs ANC et montres AMOLED : specs 4 colonnes, comparatif, garantie échange et COD 69 wilayas.",
    descEn: "Precision tech studio template for ANC earbuds & AMOLED smartwatches with 4-column specs, comparison & 69-Wilaya COD.",
    document: {
      templateId: "electronics-anc-smartwatch",
      conversionOptions: {
        productShowcaseStyle: "auto_motion",
        showBundleTiers: true,
        showComparisonTable: true,
        showRatingHistogram: true,
      },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Inter",
        colors: {
          background: "#F8FAFC",
          surface: "#FFFFFF",
          textPrimary: "#0F172A",
          textSecondary: "#475569",
          primaryButton: "#2563EB",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#0F172A",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "16px", buttonStyle: "solid", buttonAnimation: "shine" },
      },
      blocks: [
        makeBlock("HeroBanner", {
          badge: "أداء صوتي نقي ANC • شاشة AMOLED",
          title: "تجربة صوت وذكاء متكاملة — عزل ضوضاء نشط وبطارية تدوم أياماً",
          subtitle: "بلوتوث 5.3 فائق الثبات، مقاومة للماء والغبار IP68، شحن سريع Type-C وتوافق كامل مع Android و iPhone.",
          ctaText: "اطلب الآن — الفحص قبل الدفع",
          copy: {
            ar: "سماعات ANC وساعة ذكية AMOLED ببلوتوث 5.3 وضمان استبدال.",
            fr: "Écouteurs ANC & Montre AMOLED Bluetooth 5.3, étanche IP68 & paiement à la livraison.",
            en: "ANC Earbuds & AMOLED Smartwatch with Bluetooth 5.3, IP68 & 69-Wilaya COD.",
          },
          imageUrl: "",
        }),
        makeBlock("TrustBadges", {
          items: [
            "ضمان 6 أشهر + استبدال فوري",
            "فحص وتجربة الاتصال قبل الدفع",
            "تغليف محكم مضاد للصدمات",
            "توصيل سريع إلى 69 ولاية",
          ],
          copy: {
            ar: "ضمان 6 أشهر • تجربة قبل الدفع • توصيل 69 ولاية",
            fr: "Garantie 6 mois • Test avant paiement • Livraison 69 wilayas",
            en: "6-Month Warranty • Test Before Pay • 69-Wilaya COD",
          },
        }),
        makeBlock("FeaturesGrid", {
          title: "المواصفات التقنية الرئيسية",
          columns: 4,
          items: [
            { title: "البلوتوث: v5.3 Pro", description: "اتصال فوري مستقر حتى مسافة 15 متراً بدون تقطيع." },
            { title: "البطارية: حتى 36 ساعة", description: "شحن سريع 10 دقائق يمنحك 4 ساعات استخدام متواصل." },
            { title: "الحماية: مقاوم للماء IP68", description: "مثالي للرياضة والمطر والاستخدام اليومي المكثف." },
            { title: "العزل / الشاشة: -42dB / AMOLED", description: "صوت نقي في المواصلات وشاشة ساطعة واضحة تحت الشمس." },
          ],
          copy: {
            ar: "مواصفات تقنية في 4 أعمدة",
            fr: "Fiche technique 4 colonnes",
            en: "4-Column Tech Specs",
          },
        }),
        makeBlock("ComparisonTable", {
          title: "نسختنا الأصلية vs النسخ العادية في السوق",
          usLabel: "النسخة الأصلية Pro",
          othersLabel: "النسخ المقلدة",
          rows: [
            { feature: "جودة الصوت والمكالمات", us: "عزل ضوضاء نشط ANC + ميكروفون مزدوج", others: "تشويش في المكالمات بدون عزل" },
            { feature: "عمر البطارية الفعلي", us: "بطارية حقيقية تدوم طوال الأسبوع", others: "تنفد خلال ساعات قليلة" },
            { feature: "التوافق والشحن", us: "منفذ Type-C + تطبيق رسمي iOS/Android", others: "تطبيقات رديئة وانقطاع متكرر" },
            { feature: "الفحص والضمان", us: "فتح وتجربة عند الاستلام + ضمان", others: "ممنوع الفتح قبل الدفع" },
          ],
        }),
        makeBlock("OfferTiers", {
          title: "باقات التوفير الذكية",
          highlightLabel: "العرض الثنائي الأكثر مبيعاً",
          tiers: [
            { qty: 1, label: "قطعة واحدة (السماعة أو الساعة الذكية)", badge: "ضمان 6 أشهر" },
            { qty: 2, label: "الباقة المزدوجة (ساعة ذكية AMOLED + سماعات ANC)", badge: "توفير 25% + توصيل سريع" },
          ],
        }),
        makeBlock("ReviewsVoiceNotes", {
          title: "تقييمات المشترين من مختلف الولايات",
          items: [
            { author: "أنس ب. — تيزي وزو", rating: 5, text: "عزل الضوضاء رائع جداً في القطار والشارع، والبطارية ممتازة." },
            { author: "مروان د. — عنابة", rating: 5, text: "أخذت العرض المزدوج للساعة والسماعات، الشاشة AMOLED حقيقية والألوان واضحة." },
            { author: "سارة ع. — باتنة", rating: 5, text: "جربت الربط بالآيفون قبل الدفع مع الموزع، كل شيء يعمل بسلاسة." },
          ],
        }),
        makeBlock("CodOrderForm", {
          title: "اطلب نسختك الأصلية الآن — 69 ولاية",
          ctaText: "تأكيد الطلب — الدفع عند الاستلام",
        }),
      ],
    },
  },
  {
    id: "electronics-pro-device",
    sector: "appliances_electronics",
    nameAr: "هاتف ذكي / حاسوب محمول بالأداء العالي والتوصيل المؤمّن",
    nameFr: "Smartphone / PC Portable Haute Performance & Livraison Sécurisée",
    nameEn: "High-Performance Smartphone / Laptop with Insured COD",
    descAr: "قالب مخصص للهواتف الذكية والحواسيب المحمولة والشاشات: مواصفات المعالج والذاكرة في 4 أعمدة، مقارنة الأداء، شحن مؤمّن ومضاد للصدمات لـ 69 ولاية.",
    descFr: "Modèle studio pour smartphones, laptops et moniteurs : specs CPU/RAM/Stockage en 4 colonnes, comparatif, livraison assurée 69 wilayas.",
    descEn: "Pro tech studio template for smartphones, laptops & monitors with 4-column hardware specs, comparison table, insured shockproof 69-Wilaya COD.",
    document: {
      templateId: "electronics-pro-device",
      conversionOptions: {
        productShowcaseStyle: "auto_motion",
        showBundleTiers: false,
        showComparisonTable: true,
        showRatingHistogram: true,
      },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Inter",
        colors: {
          background: "#F8FAFC",
          surface: "#FFFFFF",
          textPrimary: "#0F172A",
          textSecondary: "#475569",
          primaryButton: "#2563EB",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#0F172A",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "16px", buttonStyle: "solid", buttonAnimation: "shine" },
      },
      blocks: [
        makeBlock("HeroBanner", {
          badge: "أصلي مختوم • توصيل مؤمّن 69 ولاية",
          title: "أداء احترافي فائق السرعة — جاهز للعمل، الدراسة والألعاب",
          subtitle: "معالج من الجيل الحديث، ذاكرة فائقة السرعة NVMe / UFS، شاشة عالية التردد مع ضمان رسمي وفحص قبل الدفع.",
          ctaText: "احجز جهازك الآن — الدفع عند الاستلام",
          copy: {
            ar: "جهاز احترافي أصلي بضمان رسمي وتوصيل مؤمّن مضاد للصدمات لـ 69 ولاية.",
            fr: "Appareil Pro original scellé avec garantie officielle et livraison assurée antichoc 69 wilayas.",
            en: "Original Pro Device with official warranty & insured shockproof 69-Wilaya COD.",
          },
          imageUrl: "",
        }),
        makeBlock("TrustBadges", {
          items: [
            "جهاز أصلي 100% + ضمان 12 شهراً",
            "شحن مؤمّن في تغليف مضاد للصدمات",
            "فحص العلبة والمواصفات عند الاستلام",
            "توصيل سريع ومؤمّن لـ 69 ولاية",
          ],
          copy: {
            ar: "أصلي 100% • شحن مؤمّن • فحص عند الاستلام",
            fr: "100% Original • Livraison assurée • Vérification à la réception",
            en: "100% Original • Insured Shipping • Inspect on Delivery",
          },
        }),
        makeBlock("FeaturesGrid", {
          title: "المعمارية والمواصفات التقنية",
          columns: 4,
          items: [
            { title: "المعالج: جيل حديث", description: "أداء سلس في المونتاج، البرمجة، وتعدد المهام بدون حرارة." },
            { title: "الذاكرة والتخزين: 16GB / 512GB", description: "إقلاع فوري ونقل ملفات بسرعة عالية." },
            { title: "الشاشة: FHD+ / 120Hz", description: "ألوان دقيقة مريحة للعين وسطوع ممتاز." },
            { title: "البطارية والشحن: شحن سريع", description: "استقلالية ليوم عمل كامل مع شاحن أصلي مرفق." },
          ],
          copy: {
            ar: "مواصفات الهاردوير في 4 أعمدة",
            fr: "Spécifications matérielles en 4 colonnes",
            en: "4-Column Hardware Specifications",
          },
        }),
        makeBlock("ComparisonTable", {
          title: "لماذا تطلب جهازك من متجرنا المعتمد؟",
          usLabel: "متجرنا المعتمد (أصلي + ضمان)",
          othersLabel: "الباعة غير المعتمدين",
          rows: [
            { feature: "حالة الجهاز والضمان", us: "أصلي مع ضمان 12 شهراً وفاتورة رسمية", others: "بدون فاتورة أو ضمان حقيقي" },
            { feature: "أمان الشحن والتغليف", us: "صندوق مضاد للصدمات + تأمين كامل للشحنة", others: "تغليف عادي معرض للكسر" },
            { feature: "حق الفحص قبل الدفع", us: "تأكّد من المواصفات والرقم التسلسلي قبل الدفع", others: "دفع مسبق أو بدون معاينة" },
            { feature: "الدعم الفني بعد البيع", us: "مرافقة تقنية ودعم عبر الهاتف والواتساب", others: "انقطاع التواصل بعد البيع" },
          ],
        }),
        makeBlock("ReviewsVoiceNotes", {
          title: "شهادات الزبائن من مختلف الولايات",
          items: [
            { author: "إسلام ط. — الجزائر العاصمة", rating: 5, text: "وصل اللابتوب في تغليف مضاد للصدمات من الطراز الأول، والمواصفات مطابقة 100%." },
            { author: "زكرياء ن. — وهران", rating: 5, text: "تحققت من السيريال والمواصفات عند الموزع قبل الدفع، خدمة احترافية جداً." },
            { author: "ليلى ب. — قسنطينة", rating: 5, text: "الجهاز سريع جداً وممتاز للعمل والدراسة، أنصح بالتعامل معهم." },
          ],
        }),
        makeBlock("CodOrderForm", {
          title: "أكمل طلب الجهاز الآن — التوصيل المؤمّن لـ 69 ولاية",
          ctaText: "تأكيد الطلب — الدفع عند الاستلام",
        }),
      ],
    },
  },
  // Skincare — 3 high-converting templates
  {
    id: "skincare-glow-serum",
    sector: "skincare",
    nameAr: "سيروم النضارة والترطيب العميق (Hyaluronic + Vitamin C)",
    nameFr: "Sérum Éclat & Hydratation Intense (Hyaluronique + Vitamine C)",
    nameEn: "Glow & Deep Hydration Serum (Hyaluronic + Vitamin C)",
    descAr: "تركيبة سيروم مركزة لإشراقة فورية وترطيب 48 ساعة، جدول مقارنة الفعالية، باقات التوفير، تقييمات من ولايات الجزائر ودفع عند الاستلام لـ 69 ولاية.",
    descFr: "Formule concentrée éclat immédiat & hydratation 48h, comparatif clinique, packs économie, avis vérifiés et paiement à la livraison 69 wilayas.",
    descEn: "Concentrated glow & 48h hydration serum, clinical comparison table, bundle tiers, verified Algerian reviews & 69-Wilaya COD.",
    document: {
      templateId: "skincare-glow-serum",
      conversionOptions: {
        productShowcaseStyle: "auto_motion",
        showBundleTiers: true,
        showComparisonTable: true,
        showRatingHistogram: true,
      },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Tajawal",
        fontFamilyLatin: "Inter",
        colors: {
          background: "#FAFBF8",
          surface: "#F1F5F0",
          textPrimary: "#111827",
          textSecondary: "#4B5563",
          primaryButton: "#1B6B52",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#D97706",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "16px", buttonStyle: "pill", buttonAnimation: "shine" },
      },
      blocks: [
        makeBlock("HeroBanner", {
          badge: "تركيبة طبية مركزة • إشراقة وترطيب 48 ساعة",
          title: "سيروم النضارة والترطيب العميق — Hyaluronic + Vitamin C",
          subtitle: "يعيد لبشرتك النضارة الطبيعية، يوحّد اللون ويملأ الخطوط الدقيقة بامتصاص سريع بدون ملمس دهني.",
          ctaText: "اطلبي السيروم الآن — الدفع عند الاستلام",
          copy: {
            ar: "سيروم النضارة والترطيب العميق بالهيالورونيك وفيتامين C مع توصيل لـ 69 ولاية.",
            fr: "Sérum Éclat Hyaluronique + Vitamine C — Hydratation intense et paiement à la livraison 69 wilayas.",
            en: "Hyaluronic + Vitamin C Glow Serum — Deep 48h hydration with 69-Wilaya COD.",
          },
          imageUrl: "",
        }),
        makeBlock("TrustBadges", {
          items: [
            "مفحوص جلدياً وخالٍ من البارابين",
            "توصيل سريع إلى 69 ولاية (COD)",
            "نتائج ملحوظة خلال 14 يوماً",
            "المعاينة قبل الدفع 100%",
          ],
          copy: {
            ar: "مفحوص جلدياً • توصيل 69 ولاية • المعاينة عند الاستلام",
            fr: "Testé dermatologiquement • Livraison 69 wilayas • Paiement à la livraison",
            en: "Dermatologically Tested • 69-Wilaya COD • Inspect Before Paying",
          },
        }),
        makeBlock("OfferTiers", {
          title: "اختاري الباقة المناسبة لبشرتك ووفّري أكثر",
          highlightLabel: "الأكثر طلباً لنتائج مضاعفة",
          tiers: [
            { qty: 1, label: "عبوة واحدة (30ml — تكفي شهراً)", badge: "تجربة أولى" },
            { qty: 2, label: "عبوتان (كورس 60 يوماً + توصيل مخفّض)", badge: "الأكثر مبيعاً • توفير 20%" },
            { qty: 3, label: "3 عبوات (باقة النضارة الكاملة + توصيل مجاني)", badge: "أفضل قيمة • توفير 30%" },
          ],
        }),
        makeBlock("ComparisonTable", {
          title: "لماذا سيروم النضارة المعتمد يتفوق على السيرومات العادية؟",
          usLabel: "سيروم Hyaluronic + Vitamin C الأصلي",
          othersLabel: "السيرومات التجارية العادية",
          rows: [
            { feature: "تركيز الفيتامين C والهيالورونيك", us: "نسبة نقية 15% + جزيئات هيالورونيك مزدوجة", others: "تركيز ضعيف ممدد بالماء والعطور" },
            { feature: "الامتصاص والملمس", us: "امتصاص فوري بدون لزوجة أو انسداد مسام", others: "طبقة دهنية ثقيلة تسبب البثور" },
            { feature: "الأمان والمكونات", us: "خالٍ من الكحول والبارابين ومناسب للبشرة الحساسة", others: "عطور صناعية مهيّجة للبشرة" },
            { feature: "الضمان والمعاينة", us: "تغليف محكم + فحص العبوة قبل الدفع", others: "بدون ضمان أصالة" },
          ],
        }),
        makeBlock("ReviewsVoiceNotes", {
          title: "تجارب حقيقية من زبوناتنا عبر ولايات الجزائر",
          items: [
            { author: "سارة م. — الجزائر العاصمة", rating: 5, text: "بشرتي كانت باهتة جداً، من الأسبوع الثاني لاحظت إشراقة واضحة وترطيب يدوم طوال اليوم." },
            { author: "أميرة ب. — وهران", rating: 5, text: "خفيف جداً على البشرة المختلطة وما يتركش أي أثر دهني، التوصيل وصل في 24 ساعة." },
            { author: "نسرين ك. — قسنطينة", rating: 5, text: "أخذت عرض العبوتين مع أختي، النتيجة رائعة والتصبغات الخفيفة بدأت تختفي." },
          ],
        }),
        makeBlock("CodOrderForm", {
          title: "أكدي طلبك الآن — التوصيل السريع لـ 69 ولاية",
          ctaText: "تأكيد الطلب — الدفع عند الاستلام",
        }),
      ],
    },
  },
  {
    id: "skincare-clear-routine",
    sector: "skincare",
    nameAr: "روتين تصفية البشرة وعلاج الحبوب المتكامل (3 خطوات)",
    nameFr: "Routine Anti-Imperfections & Peau Nette (3 Étapes)",
    nameEn: "Complete Clear Skin & Acne Control Routine (3 Steps)",
    descAr: "مجموعة متكاملة من 3 خطوات (غسول + تونر/سيروم + كريم مهدئ) لتقليص المسام وتصفية الحبوب مع باقات توفير ودفع عند الاستلام.",
    descFr: "Coffret complet 3 étapes (Nettoyant + Sérum + Crème apaisante) anti-imperfections, tableau comparatif et paiement à la livraison 69 wilayas.",
    descEn: "3-step clear skin routine (Cleanser + Serum + Soothing Cream) with comparison table, bundle tiers & 69-Wilaya COD.",
    document: {
      templateId: "skincare-clear-routine",
      conversionOptions: {
        productShowcaseStyle: "auto_motion",
        showBundleTiers: true,
        showComparisonTable: true,
        showRatingHistogram: true,
      },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Cairo",
        fontFamilyLatin: "Inter",
        colors: {
          background: "#F8FAFC",
          surface: "#ECFDF5",
          textPrimary: "#0F172A",
          textSecondary: "#475569",
          primaryButton: "#0F766E",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#10B981",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "16px", buttonStyle: "pill", buttonAnimation: "pulse" },
      },
      blocks: [
        makeBlock("HeroBanner", {
          badge: "روتين 3 خطوات • للبشرة الدهنية والمختلطة",
          title: "روتين تصفية البشرة وعلاج الحبوب المتكامل",
          subtitle: "ينظف المسام بعمق، ينظم إفراز الدهون ويهدئ الاحمرار دون أن يسبب جفاف البشرة.",
          ctaText: "اطلبي الروتين الكامل الآن",
          copy: {
            ar: "روتين تصفية البشرة من 3 خطوات — تنظيف، علاج وترطيب متوازن مع الدفع عند الاستلام.",
            fr: "Routine Peau Nette 3 étapes — Purifie, régule le sébum et apaise avec paiement à la livraison.",
            en: "3-Step Clear Skin Routine — Deep pore care, sebum balance & soothing hydration with COD.",
          },
          imageUrl: "",
        }),
        makeBlock("FeaturesGrid", {
          title: "خطوات الروتين الثلاث لنتيجة صافية خلال 21 يوماً",
          items: [
            { title: "1. الغسول المنقّي (Salicylic + Tea Tree)", description: "يزيل الشوائب والدهون الزائدة بلطف دون تجريد البشرة." },
            { title: "2. سيروم الموازنة (Niacinamide 10%)", description: "يقلص مظهر المسام الواسعة ويخفف آثار الحبوب القديمة." },
            { title: "3. الكريم المهدئ الخالي من الزيوت", description: "يرمم الحاجز الواقي للبشرة ويمنحها نعومة وملمساً صحياً." },
          ],
        }),
        makeBlock("OfferTiers", {
          title: "اختاري باقة الروتين المناسبة",
          highlightLabel: "الروتين الكامل 3 خطوات",
          tiers: [
            { qty: 1, label: "طقم الروتين الكامل (3 منتجات أساسية)", badge: "الأكثر طلباً" },
            { qty: 2, label: "طقمين (روتين لكِ ولصديقتك + توفير 18%)", badge: "عرض الثنائي" },
            { qty: 3, label: "كورس العناية المكثف (3 أطقم + شحن مجاني)", badge: "توفير 28%" },
          ],
        }),
        makeBlock("ComparisonTable", {
          title: "مقارنة الروتين الطبي المتكامل بالحلول المؤقتة",
          usLabel: "روتين التصفية المتكامل (3 خطوات)",
          othersLabel: "المنتجات الأحادية القاسية",
          rows: [
            { feature: "التوازن المائي للجلد", us: "تنظيف عميق مع الحفاظ على رطوبة البشرة", others: "جفاف وتقشير شديد يزيد إفراز الدهون" },
            { feature: "تناسق المكونات", us: "مكونات متكاملة (Niacinamide + BHA + Centella)", others: "مكونات متعارضة تسبب تهيجاً" },
            { feature: "آثار الحبوب والمسام", us: "يعالج الحبوب النشطة ويقلل التصبغات معاً", others: "حل مؤقت للسطح فقط" },
          ],
        }),
        makeBlock("ReviewsVoiceNotes", {
          title: "تقييمات موثقة من زبونات الولايات",
          items: [
            { author: "هدى ل. — سطيف", rating: 5, text: "أول روتين ما جففليش وجهي، الحبوب الصغيرة اختفت تماماً بعد 3 أسابيع." },
            { author: "مروة ع. — بجاية", rating: 5, text: "المنتجات وصلت مغلفة بإحكام والنتيجة على المسام واللمعان ممتازة." },
            { author: "رانيا ز. — عنابة", rating: 5, text: "الدفع عند الاستلام والتعامل راقٍ جداً، سأكرر الطلب بالتأكيد." },
          ],
        }),
        makeBlock("CodOrderForm", {
          title: "أدخلي معلومات التوصيل — 69 ولاية",
          ctaText: "تأكيد طلب الروتين — الدفع عند الاستلام",
        }),
      ],
    },
  },
  {
    id: "skincare-spf-shield",
    sector: "skincare",
    nameAr: "واقي الشمس وكريم الحماية اليومي SPF 50+",
    nameFr: "Écran Solaire Invisible & Protection Quotidienne SPF 50+",
    nameEn: "Invisible Daily Sun Shield SPF 50+ Cream",
    descAr: "حماية فائقة UVA/UVB بدون أثر أبيض أو لمعان، مناسب لجميع أنواع البشرة وتحت المكياج مع باقات العائلة والدفع عند الاستلام.",
    descFr: "Haute protection UVA/UVB sans traces blanches ni effet gras, idéal sous maquillage, packs économie et COD 69 wilayas.",
    descEn: "Broad-spectrum UVA/UVB SPF 50+ with zero white cast, makeup-friendly finish, bundle tiers & 69-Wilaya COD.",
    document: {
      templateId: "skincare-spf-shield",
      conversionOptions: {
        productShowcaseStyle: "auto_motion",
        showBundleTiers: true,
        showComparisonTable: true,
        showRatingHistogram: true,
      },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "IBM Plex Sans Arabic",
        fontFamilyLatin: "Inter",
        colors: {
          background: "#FFFDF9",
          surface: "#FEF3C7",
          textPrimary: "#1F2937",
          textSecondary: "#6B7280",
          primaryButton: "#D97706",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#0F766E",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "16px", buttonStyle: "pill", buttonAnimation: "shine" },
      },
      blocks: [
        makeBlock("HeroBanner", {
          badge: "حماية SPF 50+ PA++++ • بدون أثر أبيض",
          title: "واقي الشمس وكريم الحماية اليومي SPF 50+",
          subtitle: "ملمس حريري خفيف يذوب فوراً على البشرة، يحمي من التصبغات وأشعة الشمس دون أي بياض مزعج.",
          ctaText: "احمي بشرتك الآن — الدفع عند الاستلام",
          copy: {
            ar: "واقي الشمس اليومي SPF 50+ بدون أثر أبيض ومناسب لجميع أنواع البشرة.",
            fr: "Écran solaire SPF 50+ invisible sans traces blanches, fini sec et paiement à la livraison.",
            en: "Daily Invisible SPF 50+ Sun Shield — Zero white cast, lightweight hydration & 69-Wilaya COD.",
          },
          imageUrl: "",
        }),
        makeBlock("TrustBadges", {
          items: [
            "حماية مزدوجة UVA + UVB",
            "صفر أثر أبيض (Invisible Finish)",
            "مقاوم للماء والتعرق",
            "توصيل 69 ولاية والدفع عند الاستلام",
          ],
          copy: {
            ar: "SPF 50+ حقيقي • بدون أثر أبيض • توصيل 69 ولاية",
            fr: "SPF 50+ Certifié • Zéro trace blanche • Livraison 69 wilayas",
            en: "Certified SPF 50+ • Zero White Cast • 69-Wilaya COD",
          },
        }),
        makeBlock("OfferTiers", {
          title: "باقات الحماية اليومية والعائلية",
          highlightLabel: "الأكثر طلباً للصيف وكل الفصول",
          tiers: [
            { qty: 1, label: "عبوة واحدة (50ml — استخدام يومي)", badge: "السعر الأساسي" },
            { qty: 2, label: "عبوتان (حماية مضاعفة لكِ وللشنطة)", badge: "توفير 15%" },
            { qty: 3, label: "3 عبوات (باقة العائلة + توصيل مجاني)", badge: "أفضل عرض • توفير 25%" },
          ],
        }),
        makeBlock("ComparisonTable", {
          title: "الفرق بين واقي الشمس الخفيف والواقيات التقليدية",
          usLabel: "واقي SPF 50+ الخفيف",
          othersLabel: "الواقيات التقليدية الثقيلة",
          rows: [
            { feature: "الأثر الأبيض واللون", us: "شفاف تماماً يندمج مع كل درجات البشرة", others: "يترك طبقة بيضاء رمادية واضحة" },
            { feature: "الاستخدام تحت المكياج", us: "يثبت المكياج كالبرايمر بدون تكتل", others: "يتكتل ويفسد الفاونديشن" },
            { feature: "الملمس في الحر", us: "خفيف ومنعش ولا يسد المسام", others: "دهني ويزيد اللمعان والتعرق" },
          ],
        }),
        makeBlock("ReviewsVoiceNotes", {
          title: "آراء الزبونات في الجزائر",
          items: [
            { author: "إيمان ج. — الجزائر العاصمة", rating: 5, text: "أخيراً واقي شمس لا يترك لوناً أبيض وممتاز تحت المكياج." },
            { author: "كنزة ط. — وهران", rating: 5, text: "ملمسه مثل المرطب الخفيف جداً ولا يسبب أي حرقة حول العين." },
            { author: "سلمى و. — قسنطينة", rating: 5, text: "طلبت باقة الـ 3 عبوات للعائلة، التوصيل كان سريعاً والسعر ممتاز." },
          ],
        }),
        makeBlock("CodOrderForm", {
          title: "أكدي طلبك الآن — توصيل 69 ولاية",
          ctaText: "اطلبي الآن — الدفع عند الاستلام",
        }),
      ],
    },
  },
  // Press-On Nails — 3 high-converting templates
  {
    id: "nails-classic-french",
    sector: "press_on_nails",
    nameAr: "طقم الأظافر الفرنسية الكلاسيكية الجاهزة (24 قطعة)",
    nameFr: "Kit Faux Ongles French Manucure Classique (24 Pièces)",
    nameEn: "Classic French Press-On Nails Kit (24 Pieces)",
    descAr: "أظافر فرنش مانيكير جاهزة في 5 دقائق بدون صالون، 12 مقاساً في كل علبة، قابلة لإعادة الاستخدام مع أدوات التركيب والدفع عند الاستلام.",
    descFr: "Manucure French parfaite en 5 minutes, 24 pièces (12 tailles), réutilisable avec kit complet et paiement à la livraison 69 wilayas.",
    descEn: "Salon French manicure in 5 minutes, 24-piece kit (12 sizes), reusable with application tools & 69-Wilaya COD.",
    document: {
      templateId: "nails-classic-french",
      conversionOptions: {
        productShowcaseStyle: "auto_motion",
        showBundleTiers: true,
        showComparisonTable: true,
        showRatingHistogram: true,
      },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Readex Pro",
        fontFamilyLatin: "Playfair Display",
        colors: {
          background: "#FFFDFC",
          surface: "#FDF2F8",
          textPrimary: "#1F1218",
          textSecondary: "#6B4F5B",
          primaryButton: "#BE185D",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#D4A373",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "24px", buttonStyle: "pill", buttonAnimation: "shine" },
      },
      blocks: [
        makeBlock("HeroBanner", {
          badge: "لمسة الصالون في 5 دقائق • 24 قطعة (12 مقاساً)",
          title: "طقم الأظافر الفرنسية الكلاسيكية الجاهزة",
          subtitle: "أناقة الفرنش مانيكير الدائمة بتركيب منزلي سهل في دقائق، آمنة على الظفر الطبيعي وقابلة لإعادة الاستخدام.",
          ctaText: "اطلبي طقم الفرنش الآن — الدفع عند الاستلام",
          copy: {
            ar: "طقم أظافر فرنش مانيكير جاهزة 24 قطعة مع أدوات التثبيت والتوصيل لـ 69 ولاية.",
            fr: "Kit Faux Ongles French Classique 24 pièces — Pose en 5 min et paiement à la livraison.",
            en: "Classic French Press-On Nails 24-Piece Kit — 5-minute salon finish with 69-Wilaya COD.",
          },
          imageUrl: "",
        }),
        makeBlock("TrustBadges", {
          items: [
            "24 قطعة بمقاسات تناسب كل الأصابع",
            "مبرد + ملصقات جل + غراء احترافي مجاناً",
            "قابلة لإعادة الاستخدام عدة مرات",
            "توصيل 69 ولاية — الدفع عند الاستلام",
          ],
          copy: {
            ar: "24 قطعة • أدوات تركيب كاملة • قابلة لإعادة الاستخدام • 69 ولاية",
            fr: "24 pièces • Kit de pose inclus • Réutilisables • Livraison 69 wilayas",
            en: "24 Pieces • Full Prep Kit Included • Reusable • 69-Wilaya COD",
          },
        }),
        makeBlock("OfferTiers", {
          title: "اختاري العرض المناسب لمناسباتك",
          highlightLabel: "العرض الأكثر طلباً للعرائس والمناسبات",
          tiers: [
            { qty: 1, label: "علبة واحدة (24 ظفراً + طقم أدوات التثبيت)", badge: "مناسب للتجربة" },
            { qty: 2, label: "علبتان (طقم للمناسبات + طقم يومي)", badge: "الأكثر مبيعاً • توفير 18%" },
            { qty: 3, label: "3 علب (باقة التوفير + شحن مجاني)", badge: "أفضل قيمة • توفير 28%" },
          ],
        }),
        makeBlock("ComparisonTable", {
          title: "مقارنة الأظافر المركبة الجاهزة بجلسات الجل في الصالون",
          usLabel: "طقم Press-On Nails الجاهز",
          othersLabel: "جلسات الجل التقليدية في الصالون",
          rows: [
            { feature: "الوقت والتكلفة", us: "5 دقائق في المنزل وبسعر اقتصادي", others: "ساعتان في الصالون وتكلفة متكررة" },
            { feature: "صحة الظفر الطبيعي", us: "لا يضعف الظفر ولا يحتاج برداً قاسياً", others: "يرقق الظفر الطبيعي ويكسره مع الإزالة" },
            { feature: "إعادة الاستخدام", us: "تُزال وتُركب مرة أخرى بسهولة", others: "تُرمى ولا يمكن إعادة استخدامها" },
            { feature: "الوضوء والمناسبات", us: "سهولة التبديل والإزالة في أي وقت", others: "ثابتة لأسابيع وتصعب إزالتها" },
          ],
        }),
        makeBlock("ReviewsVoiceNotes", {
          title: "تقييمات الزبونات من مختلف الولايات",
          items: [
            { author: "لينا ب. — الجزائر العاصمة", rating: 5, text: "الكل ظن أنني عملتهم في صالون احترافي! المقاسات مضبوطة والشكل طبيعي جداً." },
            { author: "صفاء م. — وهران", rating: 5, text: "ركبتهم في 5 دقائق لحفل خطوبة وثبتوا طوال السهرة بدون أي تحرك." },
            { author: "مريم ر. — قسنطينة", rating: 5, text: "أجمل ما فيهم أنني أقدر أنزعهم وأرجعهم بأمان على أظافري." },
          ],
        }),
        makeBlock("CodOrderForm", {
          title: "أكدي طلبك الآن — توصيل 69 ولاية",
          ctaText: "تأكيد الطلب — الدفع عند الاستلام",
        }),
      ],
    },
  },
  {
    id: "nails-glossy-almond",
    sector: "press_on_nails",
    nameAr: "مجموعة الأظافر اللوزية اللامعة بلمسة الصالون",
    nameFr: "Collection Ongles Amande Glossy Effet Gel Salon",
    nameEn: "Glossy Almond Salon-Finish Press-On Nails",
    descAr: "تصميم لوزي أنيق بلمعة جل فاخرة ومقاومة للخدش، مثالية للسهرات والأعراس مع علبة حفظ أنيقة ودفع عند الاستلام لـ 69 ولاية.",
    descFr: "Forme amande élégante finition gel brillant anti-rayures, coffret de rangement inclus et paiement à la livraison 69 wilayas.",
    descEn: "Chic almond silhouette with scratch-resistant gel gloss, storage case, bundle tiers & 69-Wilaya COD.",
    document: {
      templateId: "nails-glossy-almond",
      conversionOptions: {
        productShowcaseStyle: "auto_motion",
        showBundleTiers: true,
        showComparisonTable: true,
        showRatingHistogram: true,
      },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Cairo",
        fontFamilyLatin: "Playfair Display",
        colors: {
          background: "#FAF7F5",
          surface: "#FCE7F3",
          textPrimary: "#27141E",
          textSecondary: "#6B4E5C",
          primaryButton: "#9D174D",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#B45309",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "24px", buttonStyle: "pill", buttonAnimation: "shine" },
      },
      blocks: [
        makeBlock("HeroBanner", {
          badge: "قصة اللوز الأنيقة • لمعة جل فاخرة",
          title: "مجموعة الأظافر اللوزية اللامعة بلمسة الصالون",
          subtitle: "تطيل مظهر الأصابع بأناقة فائقة مع طبقة جل لامعة مقاومة للتقشر والماء.",
          ctaText: "اختاري إطلالتك الآن — الدفع عند الاستلام",
          copy: {
            ar: "أظافر لوزية لامعة بلمسة الجل الاحترافية — 24 قطعة مع توصيل لكل الولايات.",
            fr: "Ongles Amande Glossy effet gel salon — 24 pièces réutilisables avec COD.",
            en: "Glossy Almond Press-On Nails — Salon gel shine, 24 pieces & 69-Wilaya COD.",
          },
          imageUrl: "",
        }),
        makeBlock("FeaturesGrid", {
          title: "محتويات علبة الأظافر اللوزية الفاخرة",
          items: [
            { title: "24 ظفراً بلمعة جل عالية", description: "12 مقاساً متدرجاً لتناسب جميع أشكال الأظافر بدقة." },
            { title: "طقم التثبيت المزدوج", description: "24 ملصق جل للاستخدام المؤقت + غراء سائل للثبات الطويل حتى أسبوعين." },
            { title: "أدوات التحضير الاحترافية", description: "مبرد ناعم + عود خشبي + مناديل كحولية لتعقيم الظفر قبل التركيب." },
          ],
        }),
        makeBlock("OfferTiers", {
          title: "باقات الأظافر اللوزية بأسعار مخفّضة",
          highlightLabel: "توفير أكبر عند اختيار طقمين أو أكثر",
          tiers: [
            { qty: 1, label: "علبة واحدة (طقم لوزي متكامل)", badge: "السعر العادي" },
            { qty: 2, label: "علبتان (لونان مختلفان للعمل والمناسبات)", badge: "توفير 20%" },
            { qty: 3, label: "3 علب (مجموعة الصالون المنزلية + توصيل مجاني)", badge: "أفضل عرض • توفير 30%" },
          ],
        }),
        makeBlock("ComparisonTable", {
          title: "لماذا تختارين الأظافر اللوزية اللامعة من متجرنا؟",
          usLabel: "أظافرنا بطبقة الجل السميكة",
          othersLabel: "الأظافر البلاستيكية الخفيفة",
          rows: [
            { feature: "المرونة والمتانة", us: "قاعدة مرنة تلتصق بالظفر ولا تنكسر بسهولة", others: "بلاستيك رقيق ينثني ويتكسر سريعاً" },
            { feature: "ثبات اللمعة", us: "طبقة UV Gloss لا تبهت مع الغسيل", others: "ينخدش الطلاء من اليوم الأول" },
            { feature: "تناسق الحواف", us: "حافة رفيعة عند الجذر لإطلالة طبيعية 100%", others: "حواف سميكة تظهر كأظافر مركبة" },
          ],
        }),
        makeBlock("ReviewsVoiceNotes", {
          title: "تجارب الزبونات في الجزائر",
          items: [
            { author: "نور الهدى س. — الجزائر العاصمة", rating: 5, text: "قصة اللوز تجنن واللمعة ما راحتش أبداً رغم غسل اليدين." },
            { author: "شيماء ق. — سطيف", rating: 5, text: "أخذت طقمين بتخفيض ممتاز، الحواف عند الجذر طبيعية للغاية." },
            { author: "إيناس ح. — تلمسان", rating: 5, text: "التوصيل كان سريعاً والتغليف أنيق جداً، شكراً لكم." },
          ],
        }),
        makeBlock("CodOrderForm", {
          title: "أكدي طلبك الآن — الدفع عند الاستلام",
          ctaText: "اطلبي المجموعة الآن — 69 ولاية",
        }),
      ],
    },
  },
  {
    id: "nails-3box-bundle",
    sector: "press_on_nails",
    nameAr: "باقة التوفير 3 أطقم أظافر مركبة قابلة لإعادة الاستخدام",
    nameFr: "Pack Économie 3 Coffrets Faux Ongles Réutilisables",
    nameEn: "3-Box Value Bundle Reusable Press-On Nails",
    descAr: "باقة اقتصادية تضم 3 تصاميم متنوعة (كلاسيك + نود + سهرة) تكفي لشهور مع أدوات تركيب مضاعفة، مقارنة التوفير، تقييمات ودفع عند الاستلام.",
    descFr: "Pack économique 3 designs variés (Classic + Nude + Soirée) réutilisables avec kit complet et paiement à la livraison 69 wilayas.",
    descEn: "3-box value bundle (Classic + Nude + Glam) reusable for months with extra prep tools, comparison table & 69-Wilaya COD.",
    document: {
      templateId: "nails-3box-bundle",
      conversionOptions: {
        productShowcaseStyle: "auto_motion",
        showBundleTiers: true,
        showComparisonTable: true,
        showRatingHistogram: true,
      },
      pageDesign: {
        ...DEFAULT_PAGE_DESIGN,
        fontFamilyAr: "Tajawal",
        fontFamilyLatin: "Inter",
        colors: {
          background: "#FFFDFB",
          surface: "#FDF2F8",
          textPrimary: "#18181B",
          textSecondary: "#52525B",
          primaryButton: "#DB2777",
          primaryButtonText: "#FFFFFF",
          accentBadge: "#7C3AED",
        },
        shape: { ...DEFAULT_PAGE_DESIGN.shape, borderRadius: "16px", buttonStyle: "pill", buttonAnimation: "pulse" },
      },
      blocks: [
        makeBlock("HeroBanner", {
          badge: "باقة التوفير 3 في 1 • 72 قطعة قابلة لإعادة الاستخدام",
          title: "باقة التوفير 3 أطقم أظافر مركبة — إطلالات متجددة طوال الموسم",
          subtitle: "احصلي على 3 علب كاملة بتصاميم مختلفة بسعر علبة ونصف تقريباً مع طقم أدوات متكامل.",
          ctaText: "احجزي باقة الـ 3 أطقم الآن — الدفع عند الاستلام",
          copy: {
            ar: "باقة التوفير 3 أطقم أظافر مركبة (72 قطعة) قابلة لإعادة الاستخدام مع توصيل لـ 69 ولاية.",
            fr: "Pack 3 Coffrets Faux Ongles (72 pièces) réutilisables — Livraison 69 wilayas.",
            en: "3-Box Reusable Press-On Nails Bundle (72 pieces) with 69-Wilaya COD.",
          },
          imageUrl: "",
        }),
        makeBlock("TrustBadges", {
          items: [
            "72 قطعة في الباقة (3 علب × 24 قطعة)",
            "توفير 35% مقارنة بالشراء الفردي",
            "3 أطقم أدوات تثبيت + ملصقات جل إضافية",
            "الدفع عند الاستلام عبر 69 ولاية",
          ],
          copy: {
            ar: "72 قطعة • توفير 35% • قابلة لإعادة الاستخدام • 69 ولاية",
            fr: "72 pièces • -35% de remise • Réutilisables • COD 69 wilayas",
            en: "72 Pieces • Save 35% • Reusable • 69-Wilaya COD",
          },
        }),
        makeBlock("OfferTiers", {
          title: "اختاري باقة التوفير المناسبة لكِ أو للهدية",
          highlightLabel: "باقة الـ 3 أطقم الأكثر مبيعاً",
          tiers: [
            { qty: 1, label: "باقة 3 أطقم (72 ظفراً + أدوات كاملة)", badge: "الأكثر طلباً • توفير 35%" },
            { qty: 2, label: "باقتان — 6 أطقم (لكِ ولأختك أو صديقتك)", badge: "توصيل مجاني + هدية" },
            { qty: 3, label: "باقة الصالون/التاجرات (9 أطقم كاملة)", badge: "أعلى توفير 45%" },
          ],
        }),
        makeBlock("ComparisonTable", {
          title: "احسبيها بنفسك: باقة الـ 3 أطقم مقابل تكلفة الصالون",
          usLabel: "باقة 3 أطقم Press-On Nails",
          othersLabel: "3 جلسات جل في الصالون",
          rows: [
            { feature: "عدد الإطلالات المتاحة", us: "أكثر من 10 مرات استخدام لكل طقم", others: "إطلالة واحدة تنتهي بعد أسبوعين" },
            { feature: "حرية التغيير", us: "بدّلي بين النود والفرنش والسهرة متى شئتِ", others: "مقيدة بلون واحد حتى موعد الإزالة" },
            { feature: "التكلفة الإجمالية", us: "توفير يفوق 70% مع أدوات التثبيت مجاناً", others: "تكلفة عالية لكل جلسة ورسوم إزالة" },
          ],
        }),
        makeBlock("ReviewsVoiceNotes", {
          title: "آراء الزبونات في باقة التوفير",
          items: [
            { author: "ياسمين ف. — الجزائر العاصمة", rating: 5, text: "الباقة اقتصادية جداً، كل علبة أحلى من الثانية وما استغنيتش عليهم في المناسبات." },
            { author: "دعاء م. — بجاية", rating: 5, text: "طلبت باقتين مع أختي، الألوان فخمة وملصقات الجل ثابتة جداً." },
            { author: "وفاء ك. — وهران", rating: 5, text: "خدمة توصيل سريعة والدفع عند الاستلام بعد المعاينة." },
          ],
        }),
        makeBlock("CodOrderForm", {
          title: "أكدي طلب الباقة الآن — 69 ولاية",
          ctaText: "اطلبي باقة الـ 3 أطقم — الدفع عند الاستلام",
        }),
      ],
    },
  },
];

export const LANDING_TEMPLATES: readonly LandingTemplateMeta[] = RAW_LANDING_TEMPLATES.map(
  (template) => ({
    ...template,
    motionEnabled: true as const,
    motionComponent: resolveLandingTemplateMotionComponent(template),
    motionBadge: FRAMER_MOTION_BADGE,
  }),
);

export const LANDING_TEMPLATE_REGISTRY: Record<string, LandingTemplateMeta> = Object.fromEntries(
  LANDING_TEMPLATES.map((template) => [template.id, template]),
);

const TEMPLATE_ID_ALIASES: Record<string, LandingTemplateId> = {
  vitrine_360_showroom: "vitrine-360-showroom",
  solene_3d_ring: "solene-3d-ring-lookbook",
  urban_studio_editorial: "urban-studio-editorial",
  "urban-studio": "urban-studio-editorial",
  velvetica_dark_lookbook: "velvetica-dark-lookbook",
  velvetica: "velvetica-dark-lookbook",
  dropso_editorial_dtc: "dropso-editorial-dtc",
  dropso: "dropso-editorial-dtc",
};

export function getLandingTemplateById(templateId: string): LandingTemplateMeta | undefined {
  const canonicalId = TEMPLATE_ID_ALIASES[templateId] ?? templateId;
  return LANDING_TEMPLATE_REGISTRY[canonicalId];
}

export function cloneTemplateDocument(templateId: LandingTemplateId): LandingBuilderDocument {
  const found = getLandingTemplateById(templateId) ?? LANDING_TEMPLATES[1]!;
  return JSON.parse(JSON.stringify(found.document)) as LandingBuilderDocument;
}

export const SAVED_SECTION_CATEGORIES = [
  "trust",
  "reviews",
  "offers",
  "faq",
  "hero",
  "custom",
] as const;
export type SavedSectionCategory = (typeof SAVED_SECTION_CATEGORIES)[number];

export interface SavedLandingSection {
  id: string;
  name: string;
  category: SavedSectionCategory;
  blockType: BuilderBlockType;
  content: Record<string, unknown>;
  style?: BlockStyleOverride;
  createdAt: string;
}

export function cloneSavedSectionAsBlock(section: SavedLandingSection): BuilderBlock {
  return {
    id: `blk_${Math.random().toString(36).slice(2, 10)}`,
    type: section.blockType,
    visible: true,
    content: JSON.parse(JSON.stringify(section.content ?? {})) as Record<string, unknown>,
    style: section.style ? (JSON.parse(JSON.stringify(section.style)) as BlockStyleOverride) : undefined,
  };
}

export const LANDING_PAGE_MODES = ["builder", "custom_html"] as const;
export type LandingPageMode = (typeof LANDING_PAGE_MODES)[number];

export interface CustomHtmlEditableSlot {
  id: string;
  type: "text" | "image" | "link";
  label: string;
  value: string;
  href?: string;
}

export interface CustomHtmlDesignOverrides {
  fontFamilyAr?: ArabicFontFamily;
  primaryButton?: string;
  background?: string;
  textPrimary?: string;
}

export interface CustomHtmlTemplatePayload {
  html: string;
  css: string;
  editableSlots: CustomHtmlEditableSlot[];
  overrides?: CustomHtmlDesignOverrides;
}

export interface LandingTemplateRecord {
  id: string;
  name: string;
  category: string;
  mode: LandingPageMode;
  thumbnailUrl?: string | null;
  templatePayloadJson: string;
  isBuiltIn: boolean;
  createdAt: string;
}

export const DEFAULT_QUANTITY_BUNDLE_TIERS: QuantityBundleTier[] = [
  { qty: 1, discountType: "fixed", discountValue: 0, freeShipping: false },
  { qty: 2, discountType: "percent", discountValue: 10, freeShipping: false },
  { qty: 3, discountType: "percent", discountValue: 20, freeShipping: true },
];

export function computeQuantityBundleTierPrice(
  unitPrice: number,
  qty: number,
  tier: QuantityBundleTier,
): number {
  const safeQty = Math.max(1, Math.floor(qty));
  const rawTotal = Math.max(0, Math.round(unitPrice * safeQty));
  const discountValue =
    typeof tier.discountValue === "number" && Number.isFinite(tier.discountValue)
      ? Math.max(0, tier.discountValue)
      : 0;
  if (tier.discountType === "percent" && discountValue > 0) {
    const pct = Math.min(100, discountValue);
    return Math.max(0, Math.round(rawTotal * (1 - pct / 100)));
  }
  if (tier.discountType === "fixed" && discountValue > 0) {
    return Math.max(0, rawTotal - Math.round(discountValue));
  }
  if (tier.discountType === "price" && tier.discountValue !== undefined) {
    return Math.max(0, Math.round(discountValue));
  }
  return rawTotal;
}

export function matchQuantityBundleTier(
  config: QuantityBundlesConfig | null | undefined,
  units: number,
): QuantityBundleTier | null {
  if (!config?.enabled || !Array.isArray(config.tiers) || units < 1) return null;
  const valid = config.tiers
    .filter((t) => Number.isFinite(t.qty) && Math.floor(t.qty) >= 1 && Math.floor(t.qty) <= units)
    .sort((a, b) => Math.floor(b.qty) - Math.floor(a.qty));
  return valid[0] ?? null;
}

export function normalizeQuantityBundlesConfig(raw: unknown): QuantityBundlesConfig | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as { enabled?: unknown; tiers?: unknown };
  const enabled = Boolean(candidate.enabled);
  const rawTiers = Array.isArray(candidate.tiers) ? candidate.tiers : [];
  const tiers: QuantityBundleTier[] = [];
  for (const item of rawTiers) {
    if (!item || typeof item !== "object") continue;
    const t = item as Record<string, unknown>;
    const qty = typeof t.qty === "number" && Number.isFinite(t.qty) ? Math.floor(t.qty) : NaN;
    if (!Number.isFinite(qty) || qty < 1) continue;
    const discountType =
      t.discountType === "percent" || t.discountType === "fixed" || t.discountType === "price"
        ? t.discountType
        : undefined;
    const rawVal = typeof t.discountValue === "number" && Number.isFinite(t.discountValue) ? Math.max(0, t.discountValue) : undefined;
    const discountValue =
      rawVal === undefined
        ? undefined
        : discountType === "percent"
          ? Math.min(100, rawVal)
          : rawVal;
    const label = typeof t.label === "string" ? t.label.trim() : undefined;
    const badge = typeof t.badge === "string" ? t.badge.trim() : undefined;
    tiers.push({
      qty,
      ...(label ? { label } : {}),
      ...(badge ? { badge } : {}),
      ...(discountType ? { discountType } : {}),
      ...(discountValue !== undefined ? { discountValue } : {}),
      ...(t.freeShipping !== undefined ? { freeShipping: Boolean(t.freeShipping) } : {}),
    });
  }
  return { enabled, tiers };
}

export function parseQuantityBundlesJson(raw: string | null | undefined): QuantityBundlesConfig | null {
  if (!raw) return null;
  try {
    return normalizeQuantityBundlesConfig(JSON.parse(raw));
  } catch {
    return null;
  }
}
