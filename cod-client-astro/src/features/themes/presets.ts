import type { StorefrontThemeId } from "@/theme/config";
import { saveThemeDraft, publishThemeDraft, revalidateStorefront, activateTheme } from "./api";

export interface ThemePreset {
  id: string;
  themeKey: StorefrontThemeId;
  name: {
    ar: string;
    fr: string;
    en: string;
  };
  description: {
    ar: string;
    fr: string;
    en: string;
  };
  tagKey: string;
  previewColors: string[];
  headingFont: string;
  bodyFont: string;
  keySections: {
    ar: string;
    fr: string;
    en: string;
  }[];
  settings: Record<string, any>;
  documents: Record<string, any>;
  content?: Record<string, any>;
}

export interface ThemeExportFile {
  format: "wocart-theme-preset";
  version: 1;
  themeKey: StorefrontThemeId;
  exportedAt: string;
  presetName?: string;
  settings: Record<string, any>;
  documents: Record<string, any>;
  content?: Record<string, any>;
}

export const INDUSTRY_PRESETS: ThemePreset[] = [
  {
    id: "preset-fashion",
    themeKey: "theme-01",
    tagKey: "presets.tag_fashion",
    name: {
      ar: "أزياء وملابس وأحذية فاخرة",
      fr: "Mode & Habillement de Luxe",
      en: "Fashion & Luxury Apparel",
    },
    description: {
      ar: "تصميم لوك بوك تحريري راقٍ مع بطاقات منتجات بنسبة 3:4، خيارات المقاس والألوان، ومحفزات الثقة للاستبدال والقياس قبل الدفع.",
      fr: "Mise en page lookbook éditoriale avec cartes portrait 3:4, pastilles de couleur, sélecteurs de taille et garanties d'échange.",
      en: "High-contrast editorial lookbook layout with 3:4 portrait cards, quick color swatches, size pill selectors, and free exchange trust signals.",
    },
    previewColors: ["#111827", "#fef3c7", "#96742e", "#faf8f5"],
    headingFont: "Playfair Display",
    bodyFont: "Inter",
    keySections: [
      { ar: "شريط التمرير الإخباري", fr: "Bandeau défilant", en: "Lookbook Marquee" },
      { ar: "تشكيلة الموسم الجديدة (Hero)", fr: "Bannière Hero Plein Écran", en: "Hero Lookbook Banner" },
      { ar: "تصنيفات الأزياء الرجالية والنسائية", fr: "Grille Catégories", en: "Category Cards" },
      { ar: "الأكثر طلباً (نسبة 3:4)", fr: "Meilleures Ventes (3:4)", en: "Best Sellers (3:4)" },
      { ar: "شريط الثقة (القياس والاستبدال)", fr: "Barre de Réassurance", en: "Fashion Trust Bar" },
    ],
    settings: {
      primaryColor: "#111827",
      accentColor: "#96742e",
      backgroundColor: "#faf8f5",
      surfaceColor: "#f2eee7",
      textColor: "#242220",
      headingFont: "Playfair Display",
      bodyFont: "Inter",
      radius: "sm",
      buttonStyle: "solid",
    },
    documents: {
      home: {
        version: 1,
        surface: "home",
        sections: [
          {
            id: "sec_hero",
            type: "hero",
            props: {
              heading: { ar: "تشكيلة الموسم الجديدة", fr: "Nouvelle Collection", en: "New Season Collection" },
              subtitle: {
                ar: "أناقة عصرية بجودة استثنائية - توصيل سريع لـ 58 ولاية",
                fr: "Élégance moderne & qualité exceptionnelle - Livraison 58 wilayas",
                en: "Modern elegance & exceptional quality - Fast delivery to 58 wilayas",
              },
            },
          },
          {
            id: "sec_strip",
            type: "marquee",
            props: {
              text: {
                ar: "✨ توصيل 58 ولاية • الدفع عند الاستلام • إمكانية القياس قبل الدفع • استبدال مجاني خلال 7 أيام",
                fr: "✨ Livraison 58 Wilayas • Paiement à la livraison • Essayage avant paiement • Échange gratuit 7j",
                en: "✨ Delivery to 58 Wilayas • Cash on Delivery • Try Before You Pay • Free 7-Day Exchange",
              },
            },
          },
          { id: "sec_cats", type: "category-cards", props: {} },
          { id: "sec_picks", type: "best-sellers", props: { limit: 8 } },
          { id: "sec_banner", type: "image-banner", props: {} },
          { id: "sec_reviews", type: "customer-testimonials", props: {} },
          { id: "sec_faq", type: "faq", props: {} },
          { id: "sec_features", type: "features-bar", props: {} },
        ],
      },
    },
  },
  {
    id: "preset-electronics",
    themeKey: "theme-02",
    tagKey: "presets.tag_electronics",
    name: {
      ar: "إلكترونيات وأجهزة كهرومنزلية",
      fr: "Électronique & High-Tech",
      en: "Electronics & Smart Tech",
    },
    description: {
      ar: "تصميم تقني احترافي بشبكات بنتو، شارات الضمان الرسمي لمدة عام، عدادات العروض الخاطفة، وتبويبات المنتجات السريعة.",
      fr: "Thème hybride sombre/clair axé technologie avec badges de garantie 12 mois, fiches techniques et ventes flash.",
      en: "Dark/light tech hybrid theme with warranty badges, technical specs grids, countdown flash sales, and product tabs.",
    },
    previewColors: ["#0f172a", "#0284c7", "#10b981", "#f8fafc"],
    headingFont: "Chakra Petch",
    bodyFont: "Plus Jakarta Sans",
    keySections: [
      { ar: "واجهة الأجهزة الأصلية (Hero)", fr: "Bannière Produits Tech", en: "Tech Highlights Hero" },
      { ar: "تخفيضات العروض الخاطفة", fr: "Vente Flash Compte à Rebours", en: "Offer Countdown" },
      { ar: "تبويبات المنتجات (هواتف، أكسسوارات)", fr: "Onglets Produits Multi-Catégories", en: "Product Tabs" },
      { ar: "المنتج المميز مع شارة الضمان", fr: "Produit Vedette avec Garantie", en: "Featured Product" },
      { ar: "الضمان وتجربة المنتج", fr: "Garantie & Test Colis", en: "Tech Trust Signals" },
    ],
    settings: {
      primaryColor: "#0f172a",
      accentColor: "#0284c7",
      backgroundColor: "#f8fafc",
      surfaceColor: "#f1f5f9",
      textColor: "#334155",
      headingFont: "Chakra Petch",
      bodyFont: "Plus Jakarta Sans",
      radius: "soft",
      buttonStyle: "solid",
    },
    documents: {
      home: {
        version: 1,
        surface: "home",
        sections: [
          {
            id: "sec_hero",
            type: "hero",
            props: {
              heading: {
                ar: "أحدث الهواتف والأجهزة الذكية الأصلية",
                fr: "Smartphones & Appareils High-Tech Authentiques",
                en: "Latest Authentic Smartphones & Tech Gear",
              },
            },
          },
          { id: "sec_countdown", type: "offer-countdown", props: {} },
          { id: "sec_tabs", type: "product-tabs", props: {} },
          { id: "sec_featured", type: "featured-product", props: {} },
          { id: "sec_faq", type: "faq", props: {} },
          { id: "sec_features", type: "features-bar", props: {} },
        ],
      },
    },
  },
  {
    id: "preset-beauty",
    themeKey: "theme-03",
    tagKey: "presets.tag_beauty",
    name: {
      ar: "مستحضرات تجميل، عناية وعطور أصلية",
      fr: "Cosmétiques, Soins & Parfums de Niche",
      en: "Cosmetics, Skincare & Niche Perfumes",
    },
    description: {
      ar: "طابع فندقي ناعم بلون الذهب الوردي والكريم، خطوات الروتين اليومي، تقييمات صوتية، وباقات التوفير للعناية المتكاملة.",
      fr: "Esthétique luxueuse et douce en or rose et crème, routines de soins, témoignages vocaux et coffrets cadeaux.",
      en: "Soft luxury aesthetic in rose-gold & cream, routine steps breakdown, voice reviews, and skincare bundle packs.",
    },
    previewColors: ["#2d2020", "#c27d74", "#faede8", "#faf7f5"],
    headingFont: "El Messiri",
    bodyFont: "Readex Pro",
    keySections: [
      { ar: "واجهة الجمال والعناية (Hero)", fr: "Bannière Beauté Pastel", en: "Beauty Glow Hero" },
      { ar: "خطوات الروتين اليومي (3 مراحل)", fr: "Étapes de Routine", en: "Routine Steps" },
      { ar: "باقات التوفير والعناية الكاملة", fr: "Packs Routine & Soins", en: "Skincare Bundles" },
      { ar: "تقييمات صوتية ومرئية للزبائن", fr: "Avis Vocaux & Visuels", en: "Customer Testimonials" },
      { ar: "مكونات طبيعية 100%", fr: "Formules 100% Naturelles", en: "Clean Beauty Trust" },
    ],
    settings: {
      primaryColor: "#2d2020",
      accentColor: "#c27d74",
      backgroundColor: "#faf7f5",
      surfaceColor: "#f5ebe6",
      textColor: "#4a3e3d",
      headingFont: "El Messiri",
      bodyFont: "Readex Pro",
      radius: "lg",
      buttonStyle: "soft",
    },
    documents: {
      home: {
        version: 1,
        surface: "home",
        sections: [
          { id: "sec_hero", type: "hero", props: {} },
          { id: "sec_how", type: "how-it-works", props: {} },
          { id: "sec_best", type: "best-sellers", props: {} },
          { id: "sec_testimonials", type: "customer-testimonials", props: {} },
          { id: "sec_features", type: "features-bar", props: {} },
        ],
      },
    },
  },
  {
    id: "preset-fitness",
    themeKey: "theme-04",
    tagKey: "presets.tag_fitness",
    name: {
      ar: "المكملات الغذائية واللياقة البدنية",
      fr: "Fitness & Nutrition Sportive",
      en: "Fitness & Sports Nutrition",
    },
    description: {
      ar: "تصميم رياضي عالي التباين لمتاجر البروتين والكرياتين ومعدات التمرين مع اختيار الوزن والنكهة وباقات التوفير.",
      fr: "Thème sportif haute performance pour protéines, créatine et équipements avec choix de format/saveur et packs économie.",
      en: "High-contrast athletic theme for protein, creatine, and training gear with weight/flavor selectors and bundle tiers.",
    },
    previewColors: ["#0a0d12", "#10b981", "#11161f", "#f8fafc"],
    headingFont: "Rubik",
    bodyFont: "Readex Pro",
    keySections: [
      { ar: "واجهة المكملات والأهداف الرياضية", fr: "Bannière Performance & Nutrition", en: "Athletic Performance Hero" },
      { ar: "أقسام البروتين، الكرياتين والمعدات", fr: "Catégories Nutrition & Sport", en: "Supplements & Gear Grid" },
      { ar: "الأكثر طلباً للرياضيين", fr: "Meilleures Ventes Sport", en: "Top Athlete Picks" },
      { ar: "باقات التوفير للنوادي والرياضيين", fr: "Packs Économie Entraînement", en: "Training Bundle Tiers" },
      { ar: "توصيل سريع ZR Express / Yalidine", fr: "Livraison Express Algérie", en: "Fast Courier Trust" },
    ],
    settings: {
      primaryColor: "#10b981",
      accentColor: "#34d399",
      backgroundColor: "#0a0d12",
      surfaceColor: "#11161f",
      textColor: "#f8fafc",
      headingFont: "Rubik",
      bodyFont: "Readex Pro",
      radius: "sm",
      buttonStyle: "solid",
    },
    documents: {
      home: {
        version: 1,
        surface: "home",
        sections: [
          { id: "sec_hero", type: "hero", props: {} },
          { id: "sec_cats", type: "category-cards", props: {} },
          { id: "sec_best", type: "best-sellers", props: {} },
          { id: "sec_banner", type: "image-banner", props: {} },
          { id: "sec_features", type: "features-bar", props: {} },
        ],
      },
    },
  },
  {
    id: "preset-funnel",
    themeKey: "theme-05",
    tagKey: "presets.tag_funnel",
    name: {
      ar: "صفحة هبوط فونيل لمنتج رابح (Direct COD)",
      fr: "Tunnel Produit Gagnant COD Haute Conversion",
      en: "Direct-Response COD Winning Product Funnel",
    },
    description: {
      ar: "صفحة هبوط عالية التحويل مخصصة للإعلانات الممولة (TikTok/Facebook Ads) مع فورم طلب فوري وعداد نفاذ الكمية وعروض الكميات.",
      fr: "Tunnel ultra-optimisé sur mobile avec formulaire de commande immédiat, compte à rebours et remises sur volume.",
      en: "Hyper-optimized mobile landing page funnel with above-the-fold order form, urgency countdown, bundled quantity tiers, and trust guarantees.",
    },
    previewColors: ["#0f172a", "#e11d48", "#16a34a", "#ffffff"],
    headingFont: "Syne",
    bodyFont: "Readex Pro",
    keySections: [
      { ar: "واجهة إعلانية عالية التأثير (Hero)", fr: "Bannière Impact Publicitaire", en: "High-Impact Visual Hero" },
      { ar: "عداد نفاذ الكمية ومحفز الاستعجال", fr: "Compteur d'Urgence", en: "Stock Urgency Countdown" },
      { ar: "ميزات المنتج ولماذا يفضله الزبائن", fr: "Avantages Clés du Produit", en: "Product Benefit Highlights" },
      { ar: "عروض الباقات والكميات (وفر حتى 30%)", fr: "Offres Dégressives par Quantité", en: "Quantity Offer Tiers" },
      { ar: "فورم الدفع الفوري عند الاستلام", fr: "Formulaire COD Express", en: "Instant Direct Order Form" },
    ],
    settings: {
      primaryColor: "#0f172a",
      accentColor: "#e11d48",
      backgroundColor: "#ffffff",
      surfaceColor: "#f8fafc",
      textColor: "#1e293b",
      headingFont: "Syne",
      bodyFont: "Readex Pro",
      radius: "soft",
      buttonStyle: "solid",
    },
    documents: {
      home: {
        version: 1,
        surface: "home",
        sections: [
          { id: "sec_hero", type: "hero", props: {} },
          { id: "sec_countdown", type: "offer-countdown", props: {} },
          { id: "sec_how", type: "how-it-works", props: {} },
          { id: "sec_testimonials", type: "customer-testimonials", props: {} },
          { id: "sec_features", type: "features-bar", props: {} },
        ],
      },
    },
  },
];

/**
 * Exports the current store's theme configuration as a `.wocart-theme.json` preset file.
 */
export function exportCurrentThemePreset(
  themeKey: StorefrontThemeId,
  storeName: string,
  draftData: any,
) {
  const exportPayload: ThemeExportFile = {
    format: "wocart-theme-preset",
    version: 1,
    themeKey,
    exportedAt: new Date().toISOString(),
    presetName: `${storeName || "store"}-${themeKey}-preset`,
    settings: draftData?.parts?.settings || {},
    documents: draftData?.parts?.documents || {},
    content: draftData?.parts?.content || {},
  };

  const jsonString = JSON.stringify(exportPayload, null, 2);
  const blob = new Blob([jsonString], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const filename = `${(storeName || "store").toLowerCase().replace(/[^a-z0-9]/g, "-")}-${themeKey}.wocart-theme.json`;
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Validates and parses an imported preset file.
 */
export async function parseThemePresetFile(file: File): Promise<ThemeExportFile> {
  const text = await file.text();
  const parsed = JSON.parse(text);

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    (parsed.format !== "wocart-theme-preset" && !parsed.themeKey)
  ) {
    throw new Error("Invalid .wocart-theme.json preset file format.");
  }

  return {
    format: "wocart-theme-preset",
    version: 1,
    themeKey: parsed.themeKey || "theme-00",
    exportedAt: parsed.exportedAt || new Date().toISOString(),
    presetName: parsed.presetName || file.name.replace(".json", ""),
    settings: parsed.settings || {},
    documents: parsed.documents || {},
    content: parsed.content || {},
  };
}

/**
 * Applies a theme preset: updates store active theme, saves the theme draft, and publishes it.
 */
export async function applyThemePreset(
  preset: ThemePreset | ThemeExportFile,
  activeRevision = 0,
): Promise<{ success: boolean; themeKey: StorefrontThemeId }> {
  const targetThemeKey = preset.themeKey;

  // 1. Switch active store theme
  await activateTheme(targetThemeKey);

  // 2. Save theme draft with preset configuration
  await saveThemeDraft(targetThemeKey, {
    revision: activeRevision,
    parts: {
      documents: preset.documents || {},
      settings: preset.settings || {},
      content: preset.content || {},
    },
  });

  // 3. Publish theme draft
  await publishThemeDraft(targetThemeKey);

  // 4. Trigger storefront revalidation
  try {
    await revalidateStorefront(targetThemeKey);
  } catch {
    // Non-fatal if storefront is offline during local test
  }

  return { success: true, themeKey: targetThemeKey };
}
