/**
 * Shared Visual Landing Page Builder schema, design tokens, block types,
 * and 6 ready-made COD templates.
 */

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
  | "footwear_accessories";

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
  productShowcaseStyle?: "grid" | "clothing_rail" | "cinematic_aura" | "lookbook_hotspots" | "diagonal_staircase";
  clothingRailTitle?: string;
}

export interface LandingBuilderDocument {
  templateId: LandingTemplateId;
  mode?: LandingPageMode;
  customHtml?: CustomHtmlTemplatePayload;
  expressOptions?: ExpressFunnelOptions;
  conversionOptions?: ConversionOptions;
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
  sector?: "apparel_men_women_kids" | "general";
  subSector?: "men" | "women" | "kids" | "footwear";
  nameAr: string;
  nameFr: string;
  nameEn: string;
  descAr: string;
  descFr: string;
  descEn: string;
  document: LandingBuilderDocument;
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
  }
}

export const LANDING_TEMPLATES: readonly LandingTemplateMeta[] = [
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
];

export function cloneTemplateDocument(templateId: LandingTemplateId): LandingBuilderDocument {
  const found = LANDING_TEMPLATES.find((t) => t.id === templateId) ?? LANDING_TEMPLATES[1]!;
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
