import {
  FRAMER_MOTION_BADGE,
  type MotionBadgeLabel,
  type MotionShowcaseComponentName,
} from "./showcase-resolver";

export type TemplateCategoryId =
  | "sneakers-streetwear"
  | "fashion-apparel"
  | "cosmetics-skincare"
  | "perfumes-watches-luxury"
  | "electronics-gadgets"
  | "home-kitchen"
  | "specialized-niches"
  | "kids-baby-care"
  | "fitness-wellness"
  | "direct-cod-flash-deals";

export type TemplateFontFamily =
  | "IBM Plex Sans Arabic"
  | "Cairo"
  | "Tajawal"
  | "Readex Pro";

export type TemplateCtaStyle = "solid-pill" | "gradient-glow" | "sharp-bold";
export type TemplateConversionFocus =
  | "direct_form"
  | "storytelling"
  | "bundle_upsell"
  | "luxury_showcase";

export interface TemplateThemeTokens {
  primaryColor: string;
  accentColor: string;
  surfaceBg: string;
  textColor: string;
  fontFamily: TemplateFontFamily;
  borderRadius: string;
  ctaStyle: TemplateCtaStyle;
  stickyCtaBar: true;
}

export interface TemplateBlockSpec {
  id: string;
  type:
    | "AnnouncementBar"
    | "HeroBanner"
    | "CodOrderForm"
    | "FeaturesGrid"
    | "TrustBadges"
    | "OfferTiers"
    | "ReviewsVoiceNotes"
    | "FaqAccordion";
  visible: boolean;
  content: Record<string, unknown>;
}

export interface EcommerceTemplate50 {
  id: string;
  slug: string;
  category: TemplateCategoryId;
  nameAr: string;
  nameFr: string;
  badgeAr: string;
  conversionFocus: TemplateConversionFocus;
  orderFormPlacement: "top" | "after-benefits";
  themeTokens: TemplateThemeTokens;
  motionEnabled: true;
  motionComponent: MotionShowcaseComponentName;
  motionBadge: MotionBadgeLabel;
  blocks: TemplateBlockSpec[];
}

interface RawTemplateSeed {
  id: string;
  category: TemplateCategoryId;
  nameAr: string;
  nameFr: string;
  badgeAr: string;
  conversionFocus: TemplateConversionFocus;
  orderFormPlacement: "top" | "after-benefits";
  primaryColor: string;
  accentColor: string;
  surfaceBg: string;
  textColor: string;
  fontFamily: TemplateFontFamily;
  borderRadius: string;
  ctaStyle: TemplateCtaStyle;
  heroTitleAr: string;
  heroSubtitleAr: string;
  wilayaReview: string;
}

const SEEDS: RawTemplateSeed[] = [
  // 1) sneakers-streetwear (5)
  {
    id: "sneaker-drop-pro",
    category: "sneakers-streetwear",
    nameAr: "سنيكرز دروب برو",
    nameFr: "Sneaker Drop Pro",
    badgeAr: "الأكثر مبيعاً",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#111827",
    accentColor: "#F97316",
    surfaceBg: "#FFFFFF",
    textColor: "#111827",
    fontFamily: "Cairo",
    borderRadius: "16px",
    ctaStyle: "gradient-glow",
    heroTitleAr: "حذاء رياضي إصدار محدود — راحة وأناقة يومية",
    heroSubtitleAr: "متوفر بجميع المقاسات من 39 إلى 45 مع معاينة قبل الدفع",
    wilayaReview: "الجزائر العاصمة",
  },
  {
    id: "urban-runner-cod",
    category: "sneakers-streetwear",
    nameAr: "أوربان رانر السريع",
    nameFr: "Urban Runner COD",
    badgeAr: "مناسب لإعلانات TikTok",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#0F172A",
    accentColor: "#10B981",
    surfaceBg: "#F8FAFC",
    textColor: "#0F172A",
    fontFamily: "IBM Plex Sans Arabic",
    borderRadius: "12px",
    ctaStyle: "solid-pill",
    heroTitleAr: "حذاء الجري والمشي الخفيف بنعل طبي مريح",
    heroSubtitleAr: "توصيل سريع إلى 69 ولاية خلال 48 ساعة",
    wilayaReview: "وهران",
  },
  {
    id: "classic-leather-dz",
    category: "sneakers-streetwear",
    nameAr: "كلاسيك جلد فاخر",
    nameFr: "Classic Leather DZ",
    badgeAr: "تعدد المقاسات والألوان",
    conversionFocus: "luxury_showcase",
    orderFormPlacement: "after-benefits",
    primaryColor: "#451A03",
    accentColor: "#D97706",
    surfaceBg: "#FFFBEB",
    textColor: "#292524",
    fontFamily: "Tajawal",
    borderRadius: "8px",
    ctaStyle: "sharp-bold",
    heroTitleAr: "حذاء جلد طبيعي 100% خياطة متينة",
    heroSubtitleAr: "ضمان الجودة والاستبدال المجاني للمقاس",
    wilayaReview: "قسنطينة",
  },
  {
    id: "sport-flex-pack",
    category: "sneakers-streetwear",
    nameAr: "باك سبورت فليكس",
    nameFr: "Sport Flex Pack",
    badgeAr: "عرض ثنائي موفّر",
    conversionFocus: "bundle_upsell",
    orderFormPlacement: "after-benefits",
    primaryColor: "#1E3A8A",
    accentColor: "#38BDF8",
    surfaceBg: "#F0F9FF",
    textColor: "#0F172A",
    fontFamily: "Readex Pro",
    borderRadius: "16px",
    ctaStyle: "solid-pill",
    heroTitleAr: "اشتري حذاءين واحصل على تخفيض 1500 دج",
    heroSubtitleAr: "اختر اللون والمقاس لكل قطعة في نفس الطلبية",
    wilayaReview: "سطيف",
  },
  {
    id: "street-flash-sale",
    category: "sneakers-streetwear",
    nameAr: "ستريت فلاش ستور",
    nameFr: "Street Flash Sale",
    badgeAr: "عرض محدود",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#DC2626",
    accentColor: "#FACC15",
    surfaceBg: "#FFFFFF",
    textColor: "#18181B",
    fontFamily: "Cairo",
    borderRadius: "8px",
    ctaStyle: "sharp-bold",
    heroTitleAr: "تخفيض نهاية الأسبوع على تشكيلة الستريت وير",
    heroSubtitleAr: "الكمية محدودة — اطلب الآن وادفع عند الاستلام",
    wilayaReview: "عنابة",
  },

  // 2) fashion-apparel (5)
  {
    id: "modest-elegance-ar",
    category: "fashion-apparel",
    nameAr: "أناقة محتشمة",
    nameFr: "Modest Elegance AR",
    badgeAr: "الأكثر مبيعاً",
    conversionFocus: "storytelling",
    orderFormPlacement: "after-benefits",
    primaryColor: "#831843",
    accentColor: "#F472B6",
    surfaceBg: "#FDF2F8",
    textColor: "#1F2937",
    fontFamily: "Tajawal",
    borderRadius: "16px",
    ctaStyle: "solid-pill",
    heroTitleAr: "تشكيلة نسائية راقية بقماش كريب أصلي لا يتجعّد",
    heroSubtitleAr: "متوفرة بـ 5 ألوان عصرية ومقاسات S إلى 3XL",
    wilayaReview: "تلمسان",
  },
  {
    id: "mens-casual-fit",
    category: "fashion-apparel",
    nameAr: "كاجوال رجالي فيت",
    nameFr: "Mens Casual Fit",
    badgeAr: "تعدد المقاسات والألوان",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#1F2937",
    accentColor: "#059669",
    surfaceBg: "#F9FAFB",
    textColor: "#111827",
    fontFamily: "IBM Plex Sans Arabic",
    borderRadius: "8px",
    ctaStyle: "sharp-bold",
    heroTitleAr: "طقم رجالي قطن 100% عملي وأنيق لكل يوم",
    heroSubtitleAr: "قصة مريحة ومناسبة للعمل والخروج",
    wilayaReview: "بجاية",
  },
  {
    id: "abaya-luxe-boutique",
    category: "fashion-apparel",
    nameAr: "عباية لوكس بوتيك",
    nameFr: "Abaya Luxe Boutique",
    badgeAr: "فخامة وأناقة",
    conversionFocus: "luxury_showcase",
    orderFormPlacement: "after-benefits",
    primaryColor: "#312E81",
    accentColor: "#C084FC",
    surfaceBg: "#FAF5FF",
    textColor: "#1E1B4B",
    fontFamily: "Tajawal",
    borderRadius: "20px",
    ctaStyle: "gradient-glow",
    heroTitleAr: "عباية فاخرة بتطريز يدوي وقصة انسيابية",
    heroSubtitleAr: "تأتي مع شال هدية وتغليف راقٍ",
    wilayaReview: "البليدة",
  },
  {
    id: "winter-coat-offer",
    category: "fashion-apparel",
    nameAr: "معطف شتوي دافئ",
    nameFr: "Winter Coat Offer",
    badgeAr: "مناسب لإعلانات TikTok",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#334155",
    accentColor: "#EA580C",
    surfaceBg: "#F8FAFC",
    textColor: "#0F172A",
    fontFamily: "Cairo",
    borderRadius: "12px",
    ctaStyle: "solid-pill",
    heroTitleAr: "معطف مبطن مقاوم للبرد والمطر بتصميم عصري",
    heroSubtitleAr: "تدفئة مثالية وخفة وزن — استلم وافحص قبل الدفع",
    wilayaReview: "باتنة",
  },
  {
    id: "duo-outfit-bundle",
    category: "fashion-apparel",
    nameAr: "باك طقمين موفّر",
    nameFr: "Duo Outfit Bundle",
    badgeAr: "عرض الكمية",
    conversionFocus: "bundle_upsell",
    orderFormPlacement: "after-benefits",
    primaryColor: "#0F766E",
    accentColor: "#F59E0B",
    surfaceBg: "#F0FDFA",
    textColor: "#134E4A",
    fontFamily: "Readex Pro",
    borderRadius: "16px",
    ctaStyle: "gradient-glow",
    heroTitleAr: "عرض العائلة: طقمان بسعر مخفّض + توصيل مجاني",
    heroSubtitleAr: "وفّر حتى 2000 دج عند طلب قطعتين",
    wilayaReview: "تيزي وزو",
  },

  // 3) cosmetics-skincare (5)
  {
    id: "glow-serum-ritual",
    category: "cosmetics-skincare",
    nameAr: "سيروم الإشراقة الطبيعي",
    nameFr: "Glow Serum Ritual",
    badgeAr: "الأكثر مبيعاً",
    conversionFocus: "storytelling",
    orderFormPlacement: "after-benefits",
    primaryColor: "#BE185D",
    accentColor: "#FBBF24",
    surfaceBg: "#FFF1F2",
    textColor: "#3F1D2B",
    fontFamily: "Tajawal",
    borderRadius: "20px",
    ctaStyle: "solid-pill",
    heroTitleAr: "سيروم فيتامين C لنضارة البشرة وتوحيد اللون",
    heroSubtitleAr: "تركيبة طبيعية آمنة ونتائج ملحوظة خلال 14 يوماً",
    wilayaReview: "الجزائر العاصمة",
  },
  {
    id: "organic-argan-care",
    category: "cosmetics-skincare",
    nameAr: "عناية الأركان العضوي",
    nameFr: "Organic Argan Care",
    badgeAr: "طبيعي 100%",
    conversionFocus: "storytelling",
    orderFormPlacement: "after-benefits",
    primaryColor: "#78350F",
    accentColor: "#16A34A",
    surfaceBg: "#FEFCE8",
    textColor: "#422006",
    fontFamily: "IBM Plex Sans Arabic",
    borderRadius: "16px",
    ctaStyle: "solid-pill",
    heroTitleAr: "زيت الأركان النقي للعناية بالشعر والبشرة",
    heroSubtitleAr: "معصور على البارد بدون أي إضافات كيميائية",
    wilayaReview: "بجاية",
  },
  {
    id: "derma-clear-solution",
    category: "cosmetics-skincare",
    nameAr: "ديرما كلير للعناية",
    nameFr: "Derma Clear Solution",
    badgeAr: "مناسب لإعلانات TikTok",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#0369A1",
    accentColor: "#06B6D4",
    surfaceBg: "#F0F9FF",
    textColor: "#0C4A6E",
    fontFamily: "Readex Pro",
    borderRadius: "12px",
    ctaStyle: "sharp-bold",
    heroTitleAr: "روتين تنظيف المسام وإزالة الشوائب بفعالية",
    heroSubtitleAr: "مناسب لجميع أنواع البشرة الحساسة والدهنية",
    wilayaReview: "وهران",
  },
  {
    id: "beauty-box-offer",
    category: "cosmetics-skincare",
    nameAr: "بوكس الجمال المتكامل",
    nameFr: "Beauty Box Offer",
    badgeAr: "باك هدية",
    conversionFocus: "bundle_upsell",
    orderFormPlacement: "after-benefits",
    primaryColor: "#9D174D",
    accentColor: "#FB7185",
    surfaceBg: "#FFF5F7",
    textColor: "#1F2937",
    fontFamily: "Cairo",
    borderRadius: "20px",
    ctaStyle: "gradient-glow",
    heroTitleAr: "مجموعة العناية الكاملة (4 منتجات) بسعر واحد",
    heroSubtitleAr: "تغليف فاخر مناسب للإهداء والتوصيل لكل الولايات",
    wilayaReview: "قسنطينة",
  },
  {
    id: "hair-repair-pro",
    category: "cosmetics-skincare",
    nameAr: "علاج الشعر برو",
    nameFr: "Hair Repair Pro",
    badgeAr: "نتائج مضمونة",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#15803D",
    accentColor: "#84CC16",
    surfaceBg: "#F7FEE7",
    textColor: "#14532D",
    fontFamily: "Tajawal",
    borderRadius: "14px",
    ctaStyle: "solid-pill",
    heroTitleAr: "ماسك وسيروم تقوية الشعر ومنع التساقط",
    heroSubtitleAr: "غني بالكيراتين والبيوتين — ادفع عند الاستلام",
    wilayaReview: "سطيف",
  },

  // 4) perfumes-watches-luxury (5)
  {
    id: "royal-oud-noir",
    category: "perfumes-watches-luxury",
    nameAr: "عود ملكي فاخر",
    nameFr: "Royal Oud Noir",
    badgeAr: "فخامة ملكية",
    conversionFocus: "luxury_showcase",
    orderFormPlacement: "after-benefits",
    primaryColor: "#18181B",
    accentColor: "#D4AF37",
    surfaceBg: "#09090B",
    textColor: "#FAFAFA",
    fontFamily: "Tajawal",
    borderRadius: "8px",
    ctaStyle: "gradient-glow",
    heroTitleAr: "عطر العود الملكي بثبات يدوم أكثر من 24 ساعة",
    heroSubtitleAr: "زجاجة فاخرة 100 مل مع ضمان الأصالة",
    wilayaReview: "الجزائر العاصمة",
  },
  {
    id: "chronograph-gold-vip",
    category: "perfumes-watches-luxury",
    nameAr: "ساعة كرونوغراف VIP",
    nameFr: "Chronograph Gold VIP",
    badgeAr: "الأكثر مبيعاً",
    conversionFocus: "luxury_showcase",
    orderFormPlacement: "after-benefits",
    primaryColor: "#1E293B",
    accentColor: "#EAB308",
    surfaceBg: "#0F172A",
    textColor: "#F8FAFC",
    fontFamily: "Cairo",
    borderRadius: "8px",
    ctaStyle: "sharp-bold",
    heroTitleAr: "ساعة رجالية فاخرة مقاومة للماء مع علبة هدية",
    heroSubtitleAr: "حركة يابانية دقيقة وضمان لمدة سنة كاملة",
    wilayaReview: "وهران",
  },
  {
    id: "parfum-collection-3x",
    category: "perfumes-watches-luxury",
    nameAr: "باك 3 عطور فرنسية",
    nameFr: "Parfum Collection 3x",
    badgeAr: "عرض 3 عطور",
    conversionFocus: "bundle_upsell",
    orderFormPlacement: "top",
    primaryColor: "#4C1D95",
    accentColor: "#F59E0B",
    surfaceBg: "#FAF5FF",
    textColor: "#1E1B4B",
    fontFamily: "IBM Plex Sans Arabic",
    borderRadius: "16px",
    ctaStyle: "solid-pill",
    heroTitleAr: "اختر 3 عطور من تشكيلتنا الفاخرة بسعر واحد",
    heroSubtitleAr: "توصيل مجاني لكل ولايات الجزائر",
    wilayaReview: "تلمسان",
  },
  {
    id: "minimal-watch-dz",
    category: "perfumes-watches-luxury",
    nameAr: "ساعة مينيمال كلاسيك",
    nameFr: "Minimal Watch DZ",
    badgeAr: "تصميم عصري",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#27272A",
    accentColor: "#A1A1AA",
    surfaceBg: "#FFFFFF",
    textColor: "#18181B",
    fontFamily: "Readex Pro",
    borderRadius: "12px",
    ctaStyle: "sharp-bold",
    heroTitleAr: "ساعة يد أنيقة وخفيفة مناسبة لكل الإطلالات",
    heroSubtitleAr: "متوفرة باللون الأسود والفضي والذهبي",
    wilayaReview: "باتنة",
  },
  {
    id: "gift-box-prestige",
    category: "perfumes-watches-luxury",
    nameAr: "بوكس هدايا بريستيج",
    nameFr: "Gift Box Prestige",
    badgeAr: "مثالي للهدايا",
    conversionFocus: "luxury_showcase",
    orderFormPlacement: "after-benefits",
    primaryColor: "#7C2D12",
    accentColor: "#FBBF24",
    surfaceBg: "#FFFBEB",
    textColor: "#292524",
    fontFamily: "Tajawal",
    borderRadius: "16px",
    ctaStyle: "gradient-glow",
    heroTitleAr: "طقم هدية متكامل: ساعة + عطر + إكسسوارات فاخرة",
    heroSubtitleAr: "تغليف هدايا مجاني وتوصيل سريع لباب المنزل",
    wilayaReview: "عنابة",
  },

  // 5) electronics-gadgets (5)
  {
    id: "smartwatch-ultra-tech",
    category: "electronics-gadgets",
    nameAr: "ساعة ذكية ألترا",
    nameFr: "Smartwatch Ultra Tech",
    badgeAr: "مناسب لإعلانات TikTok",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#0284C7",
    accentColor: "#F97316",
    surfaceBg: "#F8FAFC",
    textColor: "#0F172A",
    fontFamily: "Readex Pro",
    borderRadius: "16px",
    ctaStyle: "gradient-glow",
    heroTitleAr: "ساعة ذكية شاشة AMOLED تدعم المكالمات والرياضة",
    heroSubtitleAr: "بطارية تدوم 7 أيام + سوار إضافي مجاناً",
    wilayaReview: "الجزائر العاصمة",
  },
  {
    id: "earbuds-pro-sound",
    category: "electronics-gadgets",
    nameAr: "سماعات لاسلكية برو",
    nameFr: "Earbuds Pro Sound",
    badgeAr: "الأكثر مبيعاً",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#111827",
    accentColor: "#22C55E",
    surfaceBg: "#FFFFFF",
    textColor: "#111827",
    fontFamily: "IBM Plex Sans Arabic",
    borderRadius: "16px",
    ctaStyle: "solid-pill",
    heroTitleAr: "سماعات بلوتوث عازلة للضوضاء بصوت نقي جداً",
    heroSubtitleAr: "تعمل مع iPhone و Android — تجربة قبل الدفع",
    wilayaReview: "وهران",
  },
  {
    id: "car-dashcam-hd",
    category: "electronics-gadgets",
    nameAr: "كاميرا سيارة HD",
    nameFr: "Car Dashcam HD",
    badgeAr: "حماية وأمان",
    conversionFocus: "storytelling",
    orderFormPlacement: "after-benefits",
    primaryColor: "#1E293B",
    accentColor: "#3B82F6",
    surfaceBg: "#F1F5F9",
    textColor: "#0F172A",
    fontFamily: "Cairo",
    borderRadius: "10px",
    ctaStyle: "sharp-bold",
    heroTitleAr: "كاميرا مراقبة للسيارة بدقة Full HD ورؤية ليلية",
    heroSubtitleAr: "تركيب سهل في دقائق مع بطاقة ذاكرة هدية",
    wilayaReview: "سطيف",
  },
  {
    id: "home-projector-mini",
    category: "electronics-gadgets",
    nameAr: "بروجيكتور منزلي ذكي",
    nameFr: "Home Projector Mini",
    badgeAr: "مناسب لإعلانات TikTok",
    conversionFocus: "storytelling",
    orderFormPlacement: "after-benefits",
    primaryColor: "#312E81",
    accentColor: "#EC4899",
    surfaceBg: "#0F172A",
    textColor: "#F8FAFC",
    fontFamily: "Readex Pro",
    borderRadius: "16px",
    ctaStyle: "gradient-glow",
    heroTitleAr: "حوّل جدار منزلك إلى شاشة سينما 120 بوصة",
    heroSubtitleAr: "يدعم Wi-Fi و HDMI و الهاتف مباشرة",
    wilayaReview: "قسنطينة",
  },
  {
    id: "powerbank-fast-charge",
    category: "electronics-gadgets",
    nameAr: "باوربانك شحن سريع",
    nameFr: "Powerbank Fast Charge",
    badgeAr: "ضمان 6 أشهر",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#065F46",
    accentColor: "#FBBF24",
    surfaceBg: "#ECFDF5",
    textColor: "#064E3B",
    fontFamily: "Cairo",
    borderRadius: "12px",
    ctaStyle: "solid-pill",
    heroTitleAr: "بطارية متنقلة 20000mAh بشحن فائق السرعة",
    heroSubtitleAr: "تشحن هاتفك 5 مرات كاملة في أي مكان",
    wilayaReview: "بسكرة",
  },

  // 6) home-kitchen (5)
  {
    id: "kitchen-chef-helper",
    category: "home-kitchen",
    nameAr: "مساعد المطبخ الذكي",
    nameFr: "Kitchen Chef Helper",
    badgeAr: "الأكثر مبيعاً",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#EA580C",
    accentColor: "#16A34A",
    surfaceBg: "#FFF7ED",
    textColor: "#431407",
    fontFamily: "Cairo",
    borderRadius: "16px",
    ctaStyle: "solid-pill",
    heroTitleAr: "قطّاعة خضروات ومفرمة متعددة الاستعمالات",
    heroSubtitleAr: "توفّر عليك نصف وقت التحضير في المطبخ",
    wilayaReview: "البليدة",
  },
  {
    id: "smart-organizer-home",
    category: "home-kitchen",
    nameAr: "منظم المنزل الذكي",
    nameFr: "Smart Organizer Home",
    badgeAr: "مناسب لإعلانات TikTok",
    conversionFocus: "bundle_upsell",
    orderFormPlacement: "after-benefits",
    primaryColor: "#0D9488",
    accentColor: "#F59E0B",
    surfaceBg: "#F0FDFA",
    textColor: "#134E4A",
    fontFamily: "Tajawal",
    borderRadius: "16px",
    ctaStyle: "solid-pill",
    heroTitleAr: "مجموعة منظمات عملية للمطبخ والخزانة",
    heroSubtitleAr: "ترتيب أنيق وتوفير كبير للمساحة",
    wilayaReview: "بجاية",
  },
  {
    id: "steam-cleaner-pro",
    category: "home-kitchen",
    nameAr: "منظف البخار برو",
    nameFr: "Steam Cleaner Pro",
    badgeAr: "تنظيف عميق",
    conversionFocus: "storytelling",
    orderFormPlacement: "after-benefits",
    primaryColor: "#0284C7",
    accentColor: "#22C55E",
    surfaceBg: "#F0F9FF",
    textColor: "#0C4A6E",
    fontFamily: "IBM Plex Sans Arabic",
    borderRadius: "12px",
    ctaStyle: "gradient-glow",
    heroTitleAr: "جهاز التنظيف بالبخار المضغوط بدون مواد كيميائية",
    heroSubtitleAr: "يزيل أصعب الدهون ويعقم الأسطح والأثاث",
    wilayaReview: "الجزائر العاصمة",
  },
  {
    id: "coffee-lover-station",
    category: "home-kitchen",
    nameAr: "ركن القهوة الفاخر",
    nameFr: "Coffee Lover Station",
    badgeAr: "لمحبي القهوة",
    conversionFocus: "luxury_showcase",
    orderFormPlacement: "after-benefits",
    primaryColor: "#78350F",
    accentColor: "#D97706",
    surfaceBg: "#FEF3C7",
    textColor: "#451A03",
    fontFamily: "Tajawal",
    borderRadius: "12px",
    ctaStyle: "sharp-bold",
    heroTitleAr: "آلة تحضير الإسبريسو المنزلية بضغط احترافي",
    heroSubtitleAr: "استمتع بقهوة المقهى في منزلك كل صباح",
    wilayaReview: "وهران",
  },
  {
    id: "home-comfort-deal",
    category: "home-kitchen",
    nameAr: "عرض راحة المنزل",
    nameFr: "Home Comfort Deal",
    badgeAr: "عرض خاص",
    conversionFocus: "bundle_upsell",
    orderFormPlacement: "top",
    primaryColor: "#4F46E5",
    accentColor: "#10B981",
    surfaceBg: "#EEF2FF",
    textColor: "#1E1B4B",
    fontFamily: "Readex Pro",
    borderRadius: "16px",
    ctaStyle: "solid-pill",
    heroTitleAr: "وسادة طبية مريحة للنوم العميق — قطعتان بسعر خاص",
    heroSubtitleAr: "دعم مثالي للرقبة والظهر مع غطاء قابل للغسل",
    wilayaReview: "تيزي وزو",
  },

  // 7) specialized-niches (5)
  {
    id: "caftan-abaya-atelier",
    category: "specialized-niches",
    nameAr: "أتيليه القفطان والعباية الفاخرة",
    nameFr: "Atelier Caftan & Abaya",
    badgeAr: "تطريز فاخر",
    conversionFocus: "luxury_showcase",
    orderFormPlacement: "after-benefits",
    primaryColor: "#7C2D12",
    accentColor: "#D97706",
    surfaceBg: "#FFFBF5",
    textColor: "#1C1917",
    fontFamily: "Cairo",
    borderRadius: "12px",
    ctaStyle: "solid-pill",
    heroTitleAr: "عبايات وقفاطين مطرزة يدوياً بأجود الأقمشة",
    heroSubtitleAr: "اختاري المقاس واللون مع معاينة فورية وتوصيل لـ 69 ولاية",
    wilayaReview: "تلمسان",
  },
  {
    id: "eyewear-optical-studio",
    category: "specialized-niches",
    nameAr: "ستوديو النظارات والبصريات",
    nameFr: "Studio Lunettes & Optique",
    badgeAr: "حماية UV400",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#0F172A",
    accentColor: "#0284C7",
    surfaceBg: "#F8FAFC",
    textColor: "#0F172A",
    fontFamily: "IBM Plex Sans Arabic",
    borderRadius: "10px",
    ctaStyle: "sharp-bold",
    heroTitleAr: "نظارات شمسية وطبية بإطارات عصرية وخفيفة",
    heroSubtitleAr: "تشكيلة ألوان ومقاسات مع علبة حماية فاخرة مجانية",
    wilayaReview: "الجزائر العاصمة",
  },
  {
    id: "luxury-gift-box-curated",
    category: "specialized-niches",
    nameAr: "صناديق الهدايا الفاخرة",
    nameFr: "Coffrets Cadeaux Luxe",
    badgeAr: "تغليف مجاني",
    conversionFocus: "bundle_upsell",
    orderFormPlacement: "after-benefits",
    primaryColor: "#9F1239",
    accentColor: "#F59E0B",
    surfaceBg: "#FFF1F2",
    textColor: "#1F2937",
    fontFamily: "Tajawal",
    borderRadius: "14px",
    ctaStyle: "gradient-glow",
    heroTitleAr: "باقات هدايا متكاملة بتغليف فاخر وبطاقة إهداء",
    heroSubtitleAr: "مثالية للأعياد والمناسبات السعيدة مع توصيل سريع",
    wilayaReview: "وهران",
  },
  {
    id: "gaming-esports-pro",
    category: "specialized-niches",
    nameAr: "تجهيزات الغيمنغ والرياضات الإلكترونية",
    nameFr: "Gaming & Esports Pro",
    badgeAr: "أداء احترافي",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#6D28D9",
    accentColor: "#22D3EE",
    surfaceBg: "#09090B",
    textColor: "#F8FAFC",
    fontFamily: "Cairo",
    borderRadius: "8px",
    ctaStyle: "gradient-glow",
    heroTitleAr: "معدات غيمنغ RGB باستجابة فائقة لعشاق اللعب",
    heroSubtitleAr: "سماعات ولوحات مفاتيح وماوس احترافي بضمان محلي",
    wilayaReview: "قسنطينة",
  },
  {
    id: "wellness-organic-ritual",
    category: "specialized-niches",
    nameAr: "طقوس العافية والزيوت الطبيعية",
    nameFr: "Bien-être & Huiles Naturelles",
    badgeAr: "طبيعي 100%",
    conversionFocus: "storytelling",
    orderFormPlacement: "after-benefits",
    primaryColor: "#15803D",
    accentColor: "#84CC16",
    surfaceBg: "#F7FEE7",
    textColor: "#14532D",
    fontFamily: "Readex Pro",
    borderRadius: "14px",
    ctaStyle: "solid-pill",
    heroTitleAr: "زيوت عطرية ومكملات طبيعية للراحة والتوازن اليومي",
    heroSubtitleAr: "أحجام وسعات متعددة تناسب روتينك الصحي",
    wilayaReview: "بجاية",
  },

  // 8) kids-baby-care (5)
  {
    id: "montessori-smart-toy",
    category: "kids-baby-care",
    nameAr: "لعبة مونتيسوري الذكية",
    nameFr: "Montessori Smart Toy",
    badgeAr: "الأكثر مبيعاً",
    conversionFocus: "storytelling",
    orderFormPlacement: "after-benefits",
    primaryColor: "#0284C7",
    accentColor: "#FACC15",
    surfaceBg: "#F0F9FF",
    textColor: "#0C4A6E",
    fontFamily: "Tajawal",
    borderRadius: "20px",
    ctaStyle: "solid-pill",
    heroTitleAr: "لعبة تعليمية خشبية لتنمية ذكاء وتركيز طفلك",
    heroSubtitleAr: "مواد طبيعية آمنة بدون حواف حادة",
    wilayaReview: "الجزائر العاصمة",
  },
  {
    id: "baby-stroller-comfort",
    category: "kids-baby-care",
    nameAr: "عربة أطفال مريحة",
    nameFr: "Baby Stroller Comfort",
    badgeAr: "خفيفة وقابلة للطي",
    conversionFocus: "storytelling",
    orderFormPlacement: "after-benefits",
    primaryColor: "#7C3AED",
    accentColor: "#EC4899",
    surfaceBg: "#FAF5FF",
    textColor: "#2E1065",
    fontFamily: "Cairo",
    borderRadius: "16px",
    ctaStyle: "solid-pill",
    heroTitleAr: "عربة أطفال خفيفة تطوى بيد واحدة للسفر والتنقل",
    heroSubtitleAr: "مع حزام أمان خماسي ومظلة واقية من الشمس",
    wilayaReview: "وهران",
  },
  {
    id: "kids-learning-tablet",
    category: "kids-baby-care",
    nameAr: "لوح الكتابة التعليمي",
    nameFr: "Kids Learning Tablet",
    badgeAr: "مناسب لإعلانات TikTok",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#16A34A",
    accentColor: "#F97316",
    surfaceBg: "#F0FDF4",
    textColor: "#14532D",
    fontFamily: "Readex Pro",
    borderRadius: "16px",
    ctaStyle: "gradient-glow",
    heroTitleAr: "لوح رسم وكتابة LCD آمن للعينين بديل للهاتف",
    heroSubtitleAr: "يحفظ الورق ويسلّي طفلك لساعات",
    wilayaReview: "قسنطينة",
  },
  {
    id: "newborn-care-bundle",
    category: "kids-baby-care",
    nameAr: "حقيبة المولود الجديد",
    nameFr: "Newborn Care Bundle",
    badgeAr: "باك متكامل",
    conversionFocus: "bundle_upsell",
    orderFormPlacement: "after-benefits",
    primaryColor: "#0D9488",
    accentColor: "#F472B6",
    surfaceBg: "#F0FDFA",
    textColor: "#134E4A",
    fontFamily: "Tajawal",
    borderRadius: "20px",
    ctaStyle: "solid-pill",
    heroTitleAr: "طقم العناية بالرضيع (8 قطع) قطن ناعم 100%",
    heroSubtitleAr: "مثالي لهدية الولادة مع تغليف أنيق",
    wilayaReview: "البليدة",
  },
  {
    id: "junior-sport-set",
    category: "kids-baby-care",
    nameAr: "طقم رياضي للأطفال",
    nameFr: "Junior Sport Set",
    badgeAr: "تعدد المقاسات",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#DC2626",
    accentColor: "#2563EB",
    surfaceBg: "#FFFFFF",
    textColor: "#111827",
    fontFamily: "Cairo",
    borderRadius: "12px",
    ctaStyle: "solid-pill",
    heroTitleAr: "ملابس رياضية مريحة للأولاد والبنات من 4 إلى 12 سنة",
    heroSubtitleAr: "قماش متين يتحمل الحركة والغسيل المتكرر",
    wilayaReview: "سطيف",
  },

  // 9) fitness-wellness (5)
  {
    id: "home-gym-kit",
    category: "fitness-wellness",
    nameAr: "نادي منزلي متكامل",
    nameFr: "Home Gym Kit",
    badgeAr: "الأكثر مبيعاً",
    conversionFocus: "bundle_upsell",
    orderFormPlacement: "after-benefits",
    primaryColor: "#111827",
    accentColor: "#10B981",
    surfaceBg: "#F8FAFC",
    textColor: "#0F172A",
    fontFamily: "Cairo",
    borderRadius: "12px",
    ctaStyle: "gradient-glow",
    heroTitleAr: "طقم حبال المقاومة الاحترافي لتمرين كامل الجسم في المنزل",
    heroSubtitleAr: "5 مستويات مقاومة مع مقابض ومثبت باب",
    wilayaReview: "الجزائر العاصمة",
  },
  {
    id: "posture-corrector-pro",
    category: "fitness-wellness",
    nameAr: "مصحح القامة الطبي",
    nameFr: "Posture Corrector Pro",
    badgeAr: "مناسب لإعلانات TikTok",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#0369A1",
    accentColor: "#22C55E",
    surfaceBg: "#FFFFFF",
    textColor: "#0F172A",
    fontFamily: "IBM Plex Sans Arabic",
    borderRadius: "12px",
    ctaStyle: "solid-pill",
    heroTitleAr: "مشد الظهر الطبي لتقويم القامة وتخفيف الآلام",
    heroSubtitleAr: "مريح تحت الملابس ومناسب للرجال والنساء",
    wilayaReview: "وهران",
  },
  {
    id: "massage-gun-recovery",
    category: "fitness-wellness",
    nameAr: "مسدس التدليك الرياضي",
    nameFr: "Massage Gun Recovery",
    badgeAr: "6 رؤوس تدليك",
    conversionFocus: "storytelling",
    orderFormPlacement: "after-benefits",
    primaryColor: "#1E293B",
    accentColor: "#F97316",
    surfaceBg: "#0F172A",
    textColor: "#F8FAFC",
    fontFamily: "Readex Pro",
    borderRadius: "16px",
    ctaStyle: "gradient-glow",
    heroTitleAr: "جهاز المساج الكهربائي لتخفيف تشنج العضلات فوراً",
    heroSubtitleAr: "هادئ وقوي مع بطارية شحن سريع",
    wilayaReview: "قسنطينة",
  },
  {
    id: "slim-fit-belt",
    category: "fitness-wellness",
    nameAr: "حزام التنحيف الحراري",
    nameFr: "Slim Fit Belt",
    badgeAr: "عرض ثنائي",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#B91C1C",
    accentColor: "#FACC15",
    surfaceBg: "#FEF2F2",
    textColor: "#1F2937",
    fontFamily: "Cairo",
    borderRadius: "14px",
    ctaStyle: "sharp-bold",
    heroTitleAr: "حزام نحت الخصر ودعم الظهر أثناء المشي والرياضة",
    heroSubtitleAr: "توصيل سري وسريع لجميع الولايات",
    wilayaReview: "باتنة",
  },
  {
    id: "athlete-pack-30d",
    category: "fitness-wellness",
    nameAr: "باك الرياضي 30 يوم",
    nameFr: "Athlete Pack 30D",
    badgeAr: "تخفيض الباك",
    conversionFocus: "bundle_upsell",
    orderFormPlacement: "after-benefits",
    primaryColor: "#065F46",
    accentColor: "#34D399",
    surfaceBg: "#ECFDF5",
    textColor: "#064E3B",
    fontFamily: "Tajawal",
    borderRadius: "16px",
    ctaStyle: "solid-pill",
    heroTitleAr: "تجهيز متكامل للرياضيين: بساط + حبل قفز + مطارة",
    heroSubtitleAr: "وفر 25% عند طلب الباك الكامل",
    wilayaReview: "بجاية",
  },

  // 10) direct-cod-flash-deals (5)
  {
    id: "foorweb-express-rtl",
    category: "direct-cod-flash-deals",
    nameAr: "فورويب إكسبريس السريع",
    nameFr: "Foorweb Express RTL",
    badgeAr: "الأكثر مبيعاً",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#16A34A",
    accentColor: "#F59E0B",
    surfaceBg: "#FFFFFF",
    textColor: "#111827",
    fontFamily: "Cairo",
    borderRadius: "12px",
    ctaStyle: "solid-pill",
    heroTitleAr: "اطلب منتجك في 15 ثانية — الاستمارة أمامك مباشرة",
    heroSubtitleAr: "توصيل سريع 69 ولاية • الدفع عند الاستلام",
    wilayaReview: "الجزائر العاصمة",
  },
  {
    id: "youcan-clean-convert",
    category: "direct-cod-flash-deals",
    nameAr: "صفحة تحويل نظيفة",
    nameFr: "YouCan Clean Convert",
    badgeAr: "تحويل عالي",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#2563EB",
    accentColor: "#10B981",
    surfaceBg: "#F8FAFC",
    textColor: "#0F172A",
    fontFamily: "IBM Plex Sans Arabic",
    borderRadius: "12px",
    ctaStyle: "solid-pill",
    heroTitleAr: "تصميم بسيط وواضح يركز على إتمام الطلب بدون تشتيت",
    heroSubtitleAr: "ضمان المعاينة قبل الدفع 100%",
    wilayaReview: "وهران",
  },
  {
    id: "tik-tok-viral-onepage",
    category: "direct-cod-flash-deals",
    nameAr: "صفحة تيك توك فيرال",
    nameFr: "TikTok Viral OnePage",
    badgeAr: "مناسب لإعلانات TikTok",
    conversionFocus: "direct_form",
    orderFormPlacement: "top",
    primaryColor: "#09090B",
    accentColor: "#FE2C55",
    surfaceBg: "#FFFFFF",
    textColor: "#09090B",
    fontFamily: "Readex Pro",
    borderRadius: "16px",
    ctaStyle: "gradient-glow",
    heroTitleAr: "المنتج الذي حقق آلاف المشاهدات وصل أخيراً للجزائر",
    heroSubtitleAr: "اطلب الآن قبل نفاد الكمية",
    wilayaReview: "سطيف",
  },
  {
    id: "bundle-3-save-more",
    category: "direct-cod-flash-deals",
    nameAr: "عرض 3 قطع وفّر أكثر",
    nameFr: "Bundle 3 Save More",
    badgeAr: "مضاعفة السلة",
    conversionFocus: "bundle_upsell",
    orderFormPlacement: "after-benefits",
    primaryColor: "#7C3AED",
    accentColor: "#F59E0B",
    surfaceBg: "#FAF5FF",
    textColor: "#1E1B4B",
    fontFamily: "Cairo",
    borderRadius: "16px",
    ctaStyle: "gradient-glow",
    heroTitleAr: "قطعة بـ 3500 دج • قطعتان بـ 6200 دج • 3 قطع بـ 8500 دج",
    heroSubtitleAr: "كلما زادت الكمية زاد التخفيض + توصيل مجاني",
    wilayaReview: "قسنطينة",
  },
  {
    id: "cod-trust-maximum",
    category: "direct-cod-flash-deals",
    nameAr: "ثقة الدفع عند الاستلام",
    nameFr: "COD Trust Maximum",
    badgeAr: "أقصى ثقة للزبون",
    conversionFocus: "storytelling",
    orderFormPlacement: "after-benefits",
    primaryColor: "#0F766E",
    accentColor: "#16A34A",
    surfaceBg: "#F0FDFA",
    textColor: "#134E4A",
    fontFamily: "Tajawal",
    borderRadius: "14px",
    ctaStyle: "solid-pill",
    heroTitleAr: "افحص طلبيتك أولاً ثم ادفع للموزع بكل أمان",
    heroSubtitleAr: "أكثر من 12,000 زبون راضٍ عبر كامل التراب الوطني",
    wilayaReview: "تيزي وزو",
  },
];

function buildBlocks(seed: RawTemplateSeed): TemplateBlockSpec[] {
  const announcement: TemplateBlockSpec = {
    id: `${seed.id}-announce`,
    type: "AnnouncementBar",
    visible: true,
    content: {
      text: "توصيل سريع إلى 69 ولاية • الدفع عند الاستلام",
    },
  };

  const hero: TemplateBlockSpec = {
    id: `${seed.id}-hero`,
    type: "HeroBanner",
    visible: true,
    content: {
      badge: seed.badgeAr,
      headline: seed.heroTitleAr,
      subheadline: seed.heroSubtitleAr,
      ctaLabel: "اطلب الآن — الدفع عند الاستلام",
    },
  };

  const orderForm: TemplateBlockSpec = {
    id: `${seed.id}-form`,
    type: "CodOrderForm",
    visible: true,
    content: {
      title: "أدخل معلوماتك لتأكيد الطلبية",
      ctaLabel: "تأكيد الطلب الآن",
    },
  };

  const features: TemplateBlockSpec = {
    id: `${seed.id}-features`,
    type: "FeaturesGrid",
    visible: true,
    content: {
      title: "لماذا يختارنا الزبائن في الجزائر؟",
      items: [
        { title: "جودة مضمونة 100%", description: "منتج أصلي مفحوص قبل الشحن" },
        { title: "توصيل لجميع الولايات", description: "للمنزل أو لمكتب التوصيل Stop-Desk" },
        { title: "دفع آمن عند الاستلام", description: "لا تدفع شيئاً إلا بعد وصول الطرد" },
      ],
    },
  };

  const trust: TemplateBlockSpec = {
    id: `${seed.id}-trust`,
    type: "TrustBadges",
    visible: true,
    content: {
      banner: "حق المعاينة قبل الدفع 100%",
      subtext: "استبدال سريع في حالة أي خلل أو خطأ في المقاس",
    },
  };

  const bundle: TemplateBlockSpec = {
    id: `${seed.id}-offers`,
    type: "OfferTiers",
    visible: true,
    content: {
      title: "اختر العرض المناسب لك",
      tiers: [
        { qty: 1, label: "قطعة واحدة", badge: "سعر عادي" },
        { qty: 2, label: "قطعتان (الأكثر طلباً)", badge: "تخفيض + توصيل مجاني" },
      ],
    },
  };

  const reviews: TemplateBlockSpec = {
    id: `${seed.id}-reviews`,
    type: "ReviewsVoiceNotes",
    visible: true,
    content: {
      title: "آراء زبائننا",
      items: [
        {
          name: "أمين ب.",
          wilaya: seed.wilayaReview,
          rating: 5,
          comment: "وصلتني الطلبية في 48 ساعة، الجودة ممتازة جداً مقارنة بالسعر!",
        },
        {
          name: "سارة م.",
          wilaya: "الجزائر العاصمة",
          rating: 5,
          comment: "تعامل راقي وتغليف محكم، أنصح به وبشدة.",
        },
      ],
    },
  };

  const faq: TemplateBlockSpec = {
    id: `${seed.id}-faq`,
    type: "FaqAccordion",
    visible: true,
    content: {
      title: "الأسئلة الشائعة",
      items: [
        {
          question: "كم يستغرق التوصيل؟",
          answer: "من 24 إلى 72 ساعة حسب الولاية.",
        },
        {
          question: "هل يمكنني معاينة المنتج قبل الدفع؟",
          answer: "نعم بالتأكيد، يحق لك فتح الطرد والتأكد قبل تسليم المبلغ.",
        },
      ],
    },
  };

  if (seed.orderFormPlacement === "top") {
    return [announcement, hero, orderForm, trust, features, bundle, reviews, faq];
  }
  return [announcement, hero, features, trust, bundle, orderForm, reviews, faq];
}

export const ECOMMERCE_TEMPLATE_CATEGORIES: Array<{
  id: TemplateCategoryId;
  nameAr: string;
  nameFr: string;
  nameEn: string;
}> = [
  { id: "sneakers-streetwear", nameAr: "أحذية و ستريت وير", nameFr: "Sneakers & Streetwear", nameEn: "Sneakers & Streetwear" },
  { id: "fashion-apparel", nameAr: "ملابس وأزياء", nameFr: "Mode & Vêtements", nameEn: "Fashion & Apparel" },
  { id: "cosmetics-skincare", nameAr: "تجميل وعناية", nameFr: "Cosmétiques & Soins", nameEn: "Cosmetics & Skincare" },
  { id: "perfumes-watches-luxury", nameAr: "عطور وساعات", nameFr: "Parfums & Montres", nameEn: "Perfumes & Watches" },
  { id: "electronics-gadgets", nameAr: "إلكترونيات", nameFr: "Électronique", nameEn: "Electronics & Gadgets" },
  { id: "home-kitchen", nameAr: "منزل ومطبخ", nameFr: "Maison & Cuisine", nameEn: "Home & Kitchen" },
  { id: "specialized-niches", nameAr: "عبايات، نظارات، هدايا، ألعاب وعافية", nameFr: "Caftans, Optique, Cadeaux, Gaming", nameEn: "Caftans, Eyewear, Gifts & Gaming" },
  { id: "kids-baby-care", nameAr: "أطفال ورضّع", nameFr: "Enfants & Bébé", nameEn: "Kids & Baby Care" },
  { id: "fitness-wellness", nameAr: "رياضة ولياقة", nameFr: "Fitness & Sport", nameEn: "Fitness & Wellness" },
  { id: "direct-cod-flash-deals", nameAr: "عروض سريعة COD", nameFr: "Offres Flash COD", nameEn: "Direct COD Flash" },
];

function resolveCatalog50MotionComponent(seed: RawTemplateSeed): MotionShowcaseComponentName {
  switch (seed.category) {
    case "sneakers-streetwear":
      return "DiagonalStaircaseMotion";
    case "fashion-apparel":
      return "ApparelRailMotion";
    case "cosmetics-skincare":
      return "CosmeticsSwatchStudioMotion";
    case "perfumes-watches-luxury":
      return seed.id.includes("watch") || seed.id.includes("chrono")
        ? "LuxuryPedestalMotion"
        : "PerfumeAtelierMotion";
    case "electronics-gadgets":
      return "AppliancesTechAtelierMotion";
    case "kids-baby-care":
      return "KidsPlayfulStageMotion";
    case "specialized-niches":
      return seed.id.includes("gift")
        ? "GiftBoxUnveilMotion"
        : seed.id.includes("gaming")
          ? "TechShowcaseMotion"
          : seed.id.includes("eyewear")
            ? "Solene3DRingLookbookMotion"
            : seed.id.includes("wellness")
              ? "SkincareRitualMotion"
              : "HaleEditorialTryOnMotion";
    default:
      return "EditorialShowcaseMotion";
  }
}

export const ECOMMERCE_TEMPLATES_50: EcommerceTemplate50[] = SEEDS.map((seed) => ({
  id: seed.id,
  slug: seed.id,
  category: seed.category,
  nameAr: seed.nameAr,
  nameFr: seed.nameFr,
  badgeAr: seed.badgeAr,
  conversionFocus: seed.conversionFocus,
  orderFormPlacement: seed.orderFormPlacement,
  motionEnabled: true,
  motionComponent: resolveCatalog50MotionComponent(seed),
  motionBadge: FRAMER_MOTION_BADGE,
  themeTokens: {
    primaryColor: seed.primaryColor,
    accentColor: seed.accentColor,
    surfaceBg: seed.surfaceBg,
    textColor: seed.textColor,
    fontFamily: seed.fontFamily,
    borderRadius: seed.borderRadius,
    ctaStyle: seed.ctaStyle,
    stickyCtaBar: true,
  },
  blocks: buildBlocks(seed),
}));

export function findTemplate50ById(id: string): EcommerceTemplate50 | undefined {
  return ECOMMERCE_TEMPLATES_50.find((t) => t.id === id);
}

export function toBuilderDocumentFromTemplate50(template: EcommerceTemplate50) {
  return {
    mode: "builder" as const,
    templateId: template.id,
    pageDesign: {
      fontFamilyAr: template.themeTokens.fontFamily,
      fontFamilyLatin: "Inter" as const,
      baseFontSize: "16px" as const,
      colors: {
        background: template.themeTokens.surfaceBg,
        surface: template.themeTokens.surfaceBg,
        textPrimary: template.themeTokens.textColor,
        textSecondary: template.themeTokens.textColor,
        primaryButton: template.themeTokens.primaryColor,
        primaryButtonText: "#FFFFFF",
        accentBadge: template.themeTokens.accentColor,
      },
      shape: {
        borderRadius: template.themeTokens.borderRadius,
        buttonStyle: template.themeTokens.ctaStyle === "gradient-glow" ? "gradient" : "pill",
        buttonAnimation: "pulse" as const,
        cardShadow: "soft" as const,
      },
    },
    stickyCtaBar: template.themeTokens.stickyCtaBar,
    blocks: template.blocks.filter((b) => b.type !== "AnnouncementBar"),
  };
}
