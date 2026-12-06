import {
  FRAMER_MOTION_BADGE,
  type MotionBadgeLabel,
  type MotionShowcaseComponentName,
} from "./showcase-resolver";

export type NicheLandingThemeId =
  | "perfumes"
  | "watches"
  | "cosmetics"
  | "accessories"
  | "phones_computers"
  | "it_equipment"
  | "gifts";

export type NicheBlockType =
  | "AnnouncementBar"
  | "HeroBanner"
  | "CodOrderForm"
  | "TrustBadges"
  | "ReviewsVoiceNotes"
  | "fragrance_pyramid"
  | "specs_table"
  | "before_after"
  | "usage_steps"
  | "box_contents"
  | "bundle_offer";

export interface NicheLandingBlock {
  id: string;
  type: NicheBlockType;
  visible: boolean;
  content: Record<string, unknown>;
}

export interface NicheLandingTheme {
  id: NicheLandingThemeId;
  nameAr: string;
  nameFr: string;
  nameEn: string;
  badgeAr: string;
  motionEnabled: true;
  motionComponent: MotionShowcaseComponentName;
  motionBadge: MotionBadgeLabel;
  themeTokens: {
    primaryColor: string;
    accentColor: string;
    surfaceBg: string;
    textColor: string;
    fontFamily: "Cairo" | "IBM Plex Sans Arabic" | "Tajawal" | "Readex Pro";
    borderRadius: string;
  };
  blocks: NicheLandingBlock[];
}

export const NICHE_LANDING_THEMES_6: NicheLandingTheme[] = [
  {
    id: "perfumes",
    nameAr: "ثيم العطور الفاخرة",
    nameFr: "Parfums & Fragrances",
    nameEn: "Luxury Perfumes",
    badgeAr: "نوتات العطر + ثبات",
    motionEnabled: true,
    motionComponent: "PerfumeAtelierMotion",
    motionBadge: FRAMER_MOTION_BADGE,
    themeTokens: {
      primaryColor: "#D97706",
      accentColor: "#F59E0B",
      surfaceBg: "#0F172A",
      textColor: "#F8FAFC",
      fontFamily: "Cairo",
      borderRadius: "12px",
    },
    blocks: [
      { id: "perf-ann", type: "AnnouncementBar", visible: true, content: { text: "توصيل سريع إلى 69 ولاية • الدفع عند الاستلام" } },
      { id: "perf-hero", type: "HeroBanner", visible: true, content: { headline: "عطر فاخر بثبات يدوم 24 ساعة", subheadline: "متوفر بسعات 30ml / 50ml / 100ml مع ضمان الأصالة", ctaLabel: "اطلب الآن" } },
      {
        id: "perf-pyr",
        type: "fragrance_pyramid",
        visible: true,
        content: {
          title: "هرم النوتات العطرية",
          topNotes: "البرغموت والزعفران",
          heartNotes: "الورد الدمشقي والعود",
          baseNotes: "العنبر والمسك الأبيض",
          longevity: "95%",
          sillage: "قوي",
        },
      },
      { id: "perf-form", type: "CodOrderForm", visible: true, content: { title: "اختر السعة وأكد طلبيتك" } },
      { id: "perf-trust", type: "TrustBadges", visible: true, content: { banner: "ضمان الأصالة وحق المعاينة قبل الدفع 100%" } },
      { id: "perf-rev", type: "ReviewsVoiceNotes", visible: true, content: { title: "آراء عشاق العطور", items: [{ name: "ياسين ك.", wilaya: "الجزائر العاصمة", rating: 5, comment: "ثبات رائع وفوحان مميز طوال اليوم." }] } },
    ],
  },
  {
    id: "watches",
    nameAr: "ثيم الساعات الراقية",
    nameFr: "Watches & Chronographs",
    nameEn: "Luxury Watches",
    badgeAr: "مواصفات + علبة هدية",
    motionEnabled: true,
    motionComponent: "LuxuryPedestalMotion",
    motionBadge: FRAMER_MOTION_BADGE,
    themeTokens: {
      primaryColor: "#1E293B",
      accentColor: "#B45309",
      surfaceBg: "#F8FAFC",
      textColor: "#0F172A",
      fontFamily: "IBM Plex Sans Arabic",
      borderRadius: "10px",
    },
    blocks: [
      { id: "watch-ann", type: "AnnouncementBar", visible: true, content: { text: "توصيل سريع إلى 69 ولاية • علبة هدية مجانية" } },
      { id: "watch-hero", type: "HeroBanner", visible: true, content: { headline: "ساعة كرونوغراف فاخرة بتصميم كلاسيكي", subheadline: "اختر لون السوار وشاهد الصورة تتبدل فوراً", ctaLabel: "اطلب ساعتك الآن" } },
      {
        id: "watch-specs",
        type: "specs_table",
        visible: true,
        content: {
          title: "مواصفات الساعة",
          rows: [
            { label: "مقاومة الماء", value: "3ATM" },
            { label: "نوع الزجاج", value: "معدني مقاوم للخدش" },
            { label: "قطر الإطار", value: "42mm" },
            { label: "الضمان", value: "12 شهراً" },
          ],
        },
      },
      { id: "watch-box", type: "box_contents", visible: true, content: { title: "محتويات علبة الهدية", items: ["الساعة الأصلية", "علبة هدايا فاخرة", "بطاقة الضمان 12 شهراً"] } },
      { id: "watch-form", type: "CodOrderForm", visible: true, content: { title: "اطلب الآن — الدفع عند الاستلام" } },
      { id: "watch-rev", type: "ReviewsVoiceNotes", visible: true, content: { title: "آراء الزبائن", items: [{ name: "كريم ب.", wilaya: "وهران", rating: 5, comment: "ساعة أنيقة جداً والتغليف فخم." }] } },
    ],
  },
  {
    id: "cosmetics",
    nameAr: "ثيم مستحضرات التجميل والعناية",
    nameFr: "Cosmétiques & Soins",
    nameEn: "Cosmetics & Skincare",
    badgeAr: "قبل وبعد + خطوات الاستعمال",
    motionEnabled: true,
    motionComponent: "CosmeticsSwatchStudioMotion",
    motionBadge: FRAMER_MOTION_BADGE,
    themeTokens: {
      primaryColor: "#DB2777",
      accentColor: "#059669",
      surfaceBg: "#FFF1F2",
      textColor: "#1F2937",
      fontFamily: "Tajawal",
      borderRadius: "16px",
    },
    blocks: [
      { id: "cosm-ann", type: "AnnouncementBar", visible: true, content: { text: "مكونات طبيعية 100% • توصيل لكل الولايات" } },
      { id: "cosm-hero", type: "HeroBanner", visible: true, content: { headline: "عناية متكاملة لبشرة مشرقة ونقية", subheadline: "نتائج ملحوظة خلال أسابيع قليلة", ctaLabel: "احصلي عليه الآن" } },
      { id: "cosm-ba", type: "before_after", visible: true, content: { title: "الفرق قبل وبعد الاستعمال", beforeLabel: "قبل: بهتان وجفاف", afterLabel: "بعد: إشراقة ونعومة فائقة" } },
      { id: "cosm-steps", type: "usage_steps", visible: true, content: { title: "3 خطوات بسيطة للاستعمال اليومي", steps: ["نظفي البشرة جيداً بالماء الفاتر", "ضعي 3 قطرات مع تدليك لطيف", "كرري صباحاً ومساءً لأفضل نتيجة"] } },
      { id: "cosm-form", type: "CodOrderForm", visible: true, content: { title: "أدخلي معلوماتك للطلب" } },
      { id: "cosm-rev", type: "ReviewsVoiceNotes", visible: true, content: { title: "تجارب الزبونات", items: [{ name: "مريم س.", wilaya: "قسنطينة", rating: 5, comment: "نتيجة رائعة من الأسبوع الأول!" }] } },
    ],
  },
  {
    id: "accessories",
    nameAr: "ثيم الإكسسوارات العصرية",
    nameFr: "Accessoires & Sacs",
    nameEn: "Accessories & Bags",
    badgeAr: "عرض قطعتين + معاينة",
    motionEnabled: true,
    motionComponent: "LuxuryPedestalMotion",
    motionBadge: FRAMER_MOTION_BADGE,
    themeTokens: {
      primaryColor: "#18181B",
      accentColor: "#D97706",
      surfaceBg: "#FAF8F5",
      textColor: "#18181B",
      fontFamily: "Readex Pro",
      borderRadius: "14px",
    },
    blocks: [
      { id: "acc-ann", type: "AnnouncementBar", visible: true, content: { text: "توصيل سريع 69 ولاية • المعاينة قبل الدفع" } },
      { id: "acc-hero", type: "HeroBanner", visible: true, content: { headline: "تصميم عصري عملي لكل يوم", subheadline: "خامات عالية الجودة وتبديل فوري لصورة اللون", ctaLabel: "اطلب الآن" } },
      { id: "acc-bundle", type: "bundle_offer", visible: true, content: { title: "عرض التوفير: اشتري قطعتين بخصم خاص", items: ["قطعة واحدة: السعر العادي", "قطعتان: تخفيض 1000 دج + توصيل مجاني"] } },
      { id: "acc-specs", type: "specs_table", visible: true, content: { title: "الأبعاد والخامة", rows: [{ label: "الخامة", value: "جلد صناعي فاخر مقاوم للماء" }, { label: "الأبعاد", value: "28 × 18 × 8 سم" }] } },
      { id: "acc-form", type: "CodOrderForm", visible: true, content: { title: "أكد طلبيتك الآن" } },
      { id: "acc-rev", type: "ReviewsVoiceNotes", visible: true, content: { title: "آراء الزبائن", items: [{ name: "ليلى ن.", wilaya: "بجاية", rating: 5, comment: "اللون والتفاصيل مطابقة للصور تماماً." }] } },
    ],
  },
  {
    id: "phones_computers",
    nameAr: "ثيم الهواتف والحواسيب",
    nameFr: "Téléphones & PC",
    nameEn: "Phones & Laptops",
    badgeAr: "جدول مواصفات تقنية",
    motionEnabled: true,
    motionComponent: "AppliancesTechAtelierMotion",
    motionBadge: FRAMER_MOTION_BADGE,
    themeTokens: {
      primaryColor: "#2563EB",
      accentColor: "#38BDF8",
      surfaceBg: "#0F172A",
      textColor: "#F8FAFC",
      fontFamily: "IBM Plex Sans Arabic",
      borderRadius: "12px",
    },
    blocks: [
      { id: "pc-ann", type: "AnnouncementBar", visible: true, content: { text: "شحن مؤمّن لجميع الولايات • ضمان رسمي" } },
      { id: "pc-hero", type: "HeroBanner", visible: true, content: { headline: "أداء فائق وسعة تخزين كبيرة", subheadline: "متوفر بخيارات 128GB / 8GB و 256GB / 12GB و 512GB / 16GB", ctaLabel: "اطلب الجهاز الآن" } },
      {
        id: "pc-specs",
        type: "specs_table",
        visible: true,
        content: {
          title: "المواصفات التقنية",
          rows: [
            { label: "المعالج", value: "Octa-Core High Performance" },
            { label: "الشاشة", value: "AMOLED 120Hz" },
            { label: "البطارية", value: "5000mAh شحن سريع" },
            { label: "الضمان", value: "12 شهراً" },
          ],
        },
      },
      { id: "pc-box", type: "box_contents", visible: true, content: { title: "محتويات العلبة", items: ["الجهاز الأصلي", "شاحن سريع + كابل USB-C", "دليل الاستخدام وبطاقة الضمان"] } },
      { id: "pc-form", type: "CodOrderForm", visible: true, content: { title: "اختر اللون والسعة وأكد الطلب" } },
      { id: "pc-rev", type: "ReviewsVoiceNotes", visible: true, content: { title: "تقييمات المشترين", items: [{ name: "أمين ر.", wilaya: "سطيف", rating: 5, comment: "جهاز ممتاز وتوصيل سريع ومغلف بإحكام." }] } },
    ],
  },
  {
    id: "it_equipment",
    nameAr: "ثيم أجهزة الإعلام الآلي",
    nameFr: "Matériel Informatique",
    nameEn: "IT & Office Equipment",
    badgeAr: "توافق تقني + شحن مؤمّن",
    motionEnabled: true,
    motionComponent: "AppliancesTechAtelierMotion",
    motionBadge: FRAMER_MOTION_BADGE,
    themeTokens: {
      primaryColor: "#059669",
      accentColor: "#0284C7",
      surfaceBg: "#FFFFFF",
      textColor: "#0F172A",
      fontFamily: "IBM Plex Sans Arabic",
      borderRadius: "8px",
    },
    blocks: [
      { id: "it-ann", type: "AnnouncementBar", visible: true, content: { text: "شحن مؤمّن لـ 69 ولاية • فاتورة وضمان" } },
      { id: "it-hero", type: "HeroBanner", visible: true, content: { headline: "أداء احترافي موثوق للمكاتب والشركات", subheadline: "جاهز للاستخدام الفوري مع توافق كامل", ctaLabel: "اطلب الآن" } },
      {
        id: "it-specs",
        type: "specs_table",
        visible: true,
        content: {
          title: "التوافق والمواصفات الفنية",
          rows: [
            { label: "التوافق التقني", value: "Windows 10/11, macOS, Linux" },
            { label: "التوصيل", value: "USB / Wi-Fi" },
            { label: "الضمان", value: "ضمان 12 شهراً" },
          ],
        },
      },
      { id: "it-box", type: "box_contents", visible: true, content: { title: "محتويات العلبة", items: ["الجهاز", "كابل الطاقة والتوصيل", "قرص/دليل التعريفات"] } },
      { id: "it-form", type: "CodOrderForm", visible: true, content: { title: "أدخل معلومات التوصيل" } },
      { id: "it-rev", type: "ReviewsVoiceNotes", visible: true, content: { title: "آراء الزبائن", items: [{ name: "عادل م.", wilaya: "الجزائر العاصمة", rating: 5, comment: "تعمل بكفاءة عالية والتوصيل كان في الموعد." }] } },
    ],
  },
  {
    id: "gifts",
    nameAr: "ثيم الهدايا والعلب الفاخرة",
    nameFr: "Coffrets Cadeaux & Idées Cadeaux",
    nameEn: "Luxury Gifts & Coffrets",
    badgeAr: "تغليف + رسالة إهداء",
    motionEnabled: true,
    motionComponent: "GiftBoxUnveilMotion",
    motionBadge: FRAMER_MOTION_BADGE,
    themeTokens: {
      primaryColor: "#9F1239",
      accentColor: "#B45309",
      surfaceBg: "#FDFBF7",
      textColor: "#1F2937",
      fontFamily: "Cairo",
      borderRadius: "16px",
    },
    blocks: [
      { id: "gift-ann", type: "AnnouncementBar", visible: true, content: { text: "هدية مثالية للمناسبات والأعياد • رسالة إهداء مجانية" } },
      { id: "gift-hero", type: "HeroBanner", visible: true, content: { headline: "علبة هدايا فاخرة جاهزة للإهداء", subheadline: "اختر لون العلبة وأضف رسالة إهداء مجانية داخل الطرد", ctaLabel: "أرسل الهدية الآن" } },
      { id: "gift-box", type: "box_contents", visible: true, content: { title: "محتويات العلبة بالكامل", items: ["المنتج الرئيسي الفاخر", "علبة تغليف مخملية (حمراء / ذهبية / سوداء)", "بطاقة إهداء مطبوعة برسالتك مجاناً"] } },
      { id: "gift-form", type: "CodOrderForm", visible: true, content: { title: "تخصيص الهدية وتأكيد الطلب" } },
      { id: "gift-rev", type: "ReviewsVoiceNotes", visible: true, content: { title: "آراء الزبائن", items: [{ name: "سلمى د.", wilaya: "الجزائر العاصمة", rating: 5, comment: "تغليف راقٍ جداً والبطاقة وصلت كما طلبت تماماً!" }] } },
    ],
  },
];

export function findNicheLandingTheme(id: string): NicheLandingTheme | undefined {
  return NICHE_LANDING_THEMES_6.find((t) => t.id === id);
}

export function toBuilderDocumentFromNicheTheme(theme: NicheLandingTheme) {
  return {
    mode: "builder" as const,
    templateId: theme.id,
    pageDesign: {
      fontFamilyAr: theme.themeTokens.fontFamily,
      fontFamilyLatin: "Inter" as const,
      baseFontSize: "16px" as const,
      colors: {
        background: theme.themeTokens.surfaceBg,
        surface: theme.themeTokens.surfaceBg,
        textPrimary: theme.themeTokens.textColor,
        textSecondary: theme.themeTokens.textColor,
        primaryButton: theme.themeTokens.primaryColor,
        primaryButtonText: "#FFFFFF",
        accentBadge: theme.themeTokens.accentColor,
      },
      shape: {
        borderRadius: theme.themeTokens.borderRadius,
        buttonStyle: "pill" as const,
        buttonAnimation: "pulse" as const,
        cardShadow: "soft" as const,
      },
    },
    stickyCtaBar: true,
    blocks: theme.blocks.filter((b) => b.type !== "AnnouncementBar"),
  };
}
