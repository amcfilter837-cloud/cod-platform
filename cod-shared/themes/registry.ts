import {
  FRAMER_MOTION_BADGE,
  type MotionBadgeLabel,
  type MotionShowcaseComponentName,
} from "../templates/showcase-resolver";

/**
 * Official Storefront Themes Registry
 *
 * Supported themes across the Wocart platform:
 * - theme-00: Default Reference Store (General Catalog)
 * - theme-01: Fashion, Apparel & Footwear (Lookbook & Portrait)
 * - theme-02: Electronics, Smartphones & Home Appliances (Specs & Warranty)
 * - theme-03: Cosmetics, Skincare & Fragrances (Beauty Routine & Audio Reviews)
 * - theme-04: Auto Spare Parts, Tools & Hardware (High Density Catalog)
 * - theme-05: Direct-Response COD Funnel & Single Product (Urgency & Instant Order)
 */

export const STOREFRONT_THEMES = [
  "theme-00",
  "theme-01",
  "theme-02",
  "theme-03",
  "theme-04",
  "theme-05",
] as const;

export type StorefrontThemeId = (typeof STOREFRONT_THEMES)[number];

export const DEFAULT_STOREFRONT_THEME: StorefrontThemeId = "theme-00";

export function isStorefrontTheme(value: unknown): value is StorefrontThemeId {
  return typeof value === "string" && (STOREFRONT_THEMES as readonly string[]).includes(value);
}

export interface StorefrontThemeMeta {
  id: StorefrontThemeId;
  name: {
    en: string;
    fr: string;
    ar: string;
  };
  description: {
    en: string;
    fr: string;
    ar: string;
  };
  defaultPort: number;
  motionEnabled: true;
  motionComponent: MotionShowcaseComponentName;
  motionBadge: MotionBadgeLabel;
}

export const STOREFRONT_THEME_REGISTRY: Record<StorefrontThemeId, StorefrontThemeMeta> = {
  "theme-00": {
    id: "theme-00",
    name: {
      en: "Default (General Store)",
      fr: "Par défaut (Boutique générale)",
      ar: "الافتراضي (متجر عام)",
    },
    description: {
      en: "Versatile reference storefront suitable for all product categories.",
      fr: "Boutique polyvalente de référence adaptée à toutes les catégories de produits.",
      ar: "واجهة مرجعية مرنة ومتكاملة تناسب جميع أنواع المنتجات والتصنيفات.",
    },
    defaultPort: 4321,
    motionEnabled: true,
    motionComponent: "EditorialShowcaseMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  "theme-01": {
    id: "theme-01",
    name: {
      en: "Fashion, Apparel & Footwear",
      fr: "Mode, Vêtements & Chaussures",
      ar: "أزياء وملابس وأحذية",
    },
    description: {
      en: "Editorial lookbook layout with 3:4 portrait cards, size pills, and color swatches.",
      fr: "Design éditorial lookbook avec fiches portrait 3:4, pilules de tailles et sélecteur de couleurs.",
      ar: "تصميم أنيق بطاقات طولية بنسبة 3:4 مع دليل المقاسات ودوائر الألوان.",
    },
    defaultPort: 4322,
    motionEnabled: true,
    motionComponent: "ApparelRailMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  "theme-02": {
    id: "theme-02",
    name: {
      en: "Electronics & Home Appliances",
      fr: "Électronique & Électroménager",
      ar: "إلكترونيات وأجهزة كهرومنزلية",
    },
    description: {
      en: "Tech-focused design with official warranty badges, spec tables, and flash sales.",
      fr: "Design technologique avec badges de garantie officielle, tableaux techniques et ventes flash.",
      ar: "تصميم تقني احترافي مع شارات الضمان الرسمي وجداول المواصفات وعدّادات التخفيض.",
    },
    defaultPort: 4323,
    motionEnabled: true,
    motionComponent: "AppliancesTechAtelierMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  "theme-03": {
    id: "theme-03",
    name: {
      en: "Cosmetics, Skincare & Perfumes",
      fr: "Cosmétiques, Soins & Parfums",
      ar: "مستحضرات تجميل وعناية وعطور",
    },
    description: {
      en: "Soft luxury aesthetic with audio reviews, skincare routines, and bundle packs.",
      fr: "Esthétique douce et raffinée avec avis audio, routines de soins et packs complets.",
      ar: "مظهر هادئ وفاخر مع مشغل التقييمات الصوتية وخطوات روتين العناية وباقات التوفير.",
    },
    defaultPort: 4324,
    motionEnabled: true,
    motionComponent: "PerfumeAtelierMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  "theme-04": {
    id: "theme-04",
    name: {
      en: "Auto Spare Parts & Tools",
      fr: "Pièces Auto, Outillage & Bricolage",
      ar: "قطع غيار سيارات ولواحقها وعتاد",
    },
    description: {
      en: "High-density catalog with vehicle compatibility search and wholesale packs.",
      fr: "Catalogue haute densité avec recherche par modèle de véhicule et packs d'atelier.",
      ar: "تصفح كثيف للمخزون مع البحث بتوافق السيارات وموديلاتها وباقات الورشات بالجملة.",
    },
    defaultPort: 4325,
    motionEnabled: true,
    motionComponent: "EditorialShowcaseMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  "theme-05": {
    id: "theme-05",
    name: {
      en: "Direct-Response COD Funnel",
      fr: "Tunnel de Vente Mono-Produit (COD)",
      ar: "صفحة هبوط للمنتج الواحد (قمع تحويل)",
    },
    description: {
      en: "Hyper-optimized single-product landing funnel with embedded instant COD checkout.",
      fr: "Tunnel de vente hyper-optimisé pour produit gagnant avec formulaire COD instantané.",
      ar: "صفحة هبوط فائقة التحويل لمنتج رابح وحيد مع استمارة طلب فورية ودفع عند الاستلام.",
    },
    defaultPort: 4326,
    motionEnabled: true,
    motionComponent: "EditorialShowcaseMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
};
