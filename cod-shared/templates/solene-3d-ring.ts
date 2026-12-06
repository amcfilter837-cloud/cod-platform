export const SOLENE_TEMPLATE_SLUG = "solene-3d-ring-lookbook" as const;

export const STOREFRONT_TEMPLATES = [
  "cosmos_boutique",
  "auto_motion",
  "hale_editorial_tryon",
  "vitrine_360_showroom",
  "solene_3d_ring",
] as const;

export type StorefrontTemplateKey = (typeof STOREFRONT_TEMPLATES)[number];

export const DEFAULT_STOREFRONT_TEMPLATE: StorefrontTemplateKey = "auto_motion";

export interface StorefrontTemplateMeta {
  key: StorefrontTemplateKey;
  label: { ar: string; fr: string; en: string };
  description: { ar: string; fr: string; en: string };
  direction: { ar: "rtl"; fr: "ltr"; en: "ltr" };
}

export const STOREFRONT_TEMPLATE_REGISTRY: Record<StorefrontTemplateKey, StorefrontTemplateMeta> = {
  cosmos_boutique: {
    key: "cosmos_boutique",
    label: {
      ar: "كوزموس الجزائر — البوتيك الشامل",
      fr: "Cosmos Algérie — Boutique Complète",
      en: "Cosmos Algérie Full Boutique Hub",
    },
    description: {
      ar: "واجهة بوتيك متكاملة متعددة الأقسام للكتالوجات العامة.",
      fr: "Vitrine boutique complète pour un catalogue général.",
      en: "Full boutique hub storefront for general catalogs.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
  },
  auto_motion: {
    key: "auto_motion",
    label: {
      ar: "بوتيك الحركة الذكي حسب الفئة",
      fr: "Boutique Motion Adaptative",
      en: "Category-Adaptive Framer Motion Boutique",
    },
    description: {
      ar: "يفعّل عروض Framer Motion تلقائياً حسب فئة كل منتج.",
      fr: "Active automatiquement les vitrines Framer Motion selon la catégorie.",
      en: "Automatically activates category-adaptive Framer Motion showcases per product.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
  },
  hale_editorial_tryon: {
    key: "hale_editorial_tryon",
    label: {
      ar: "HALE — العرض التحريري وتجربة الإطلالة",
      fr: "HALE — Rail Éditorial & Essayage Virtuel",
      en: "HALE Editorial Rail & Virtual Try-On",
    },
    description: {
      ar: "عرض أزياء تحريري مع سكة مائلة وتجربة الإطلالة.",
      fr: "Présentation éditoriale avec rail incliné et essayage virtuel.",
      en: "Editorial presentation with angled rail and virtual try-on.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
  },
  vitrine_360_showroom: {
    key: "vitrine_360_showroom",
    label: {
      ar: "قالب VITRINE 360° البانورامي",
      fr: "VITRINE 360° — Showroom Panoramique",
      en: "VITRINE 360° Panoramic Boutique Showroom",
    },
    description: {
      ar: "صالة عرض بانورامية تنظم المنتجات النشطة على أربعة جدران كحد أقصى.",
      fr: "Showroom panoramique qui répartit les produits actifs sur quatre murs.",
      en: "Panoramic showroom that arranges active products across up to four walls.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
  },
  solene_3d_ring: {
    key: "solene_3d_ring",
    label: {
      ar: "قالب Solène — الحلقة ثلاثية الأبعاد وعجلة تنسيق الإطلالات",
      fr: "Solène — Anneau 3D et Roue d'Assortiment",
      en: "Solène 3D Orbital Ring & Mood Wheel Lookbook",
    },
    description: {
      ar: "حلقة ثلاثية الأبعاد تدور بالخاتم، وعجلة تنسيق تجمع 5–8 إطلالات من المنتجات الحالية مع صورة نموذج وصورة مصغرة للإطلالة و2–4 منتجات مرتبطة.",
      fr: "Anneau 3D qui tourne sur la bague, et une roue d'assortiment qui regroupe 5–8 looks à partir des produits existants avec photo mannequin, vignette look et 2–4 produits liés.",
      en: "3D ring orbiting the band, plus a lookbook wheel that groups 5–8 looks from existing products with model photo, outfit thumbnail, and 2–4 linked products.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
  },
};

export function isStorefrontTemplate(value: unknown): value is StorefrontTemplateKey {
  return typeof value === "string" && (STOREFRONT_TEMPLATES as readonly string[]).includes(value);
}

export function normalizeStorefrontTemplate(value: unknown): StorefrontTemplateKey {
  if (value === "hale") return "hale_editorial_tryon";
  if (value === "vitrine-360-showroom") return "vitrine_360_showroom";
  if (value === "solene-3d-ring-lookbook") return "solene_3d_ring";
  return isStorefrontTemplate(value) ? value : DEFAULT_STOREFRONT_TEMPLATE;
}

export const SOLENE_DESIGN_TOKENS = {
  colors: {
    alabaster: "#ECE8DF",
    skyMist: "#D8E0E8",
    charcoal: "#171614",
  },
} as const;

export interface SoleneLookItem {
  productId: string;
  title: string;
  priceDzd: number;
  sizes: string[];
  imageUrl?: string;
}

export interface SoleneLook {
  id: string;
  name: { ar: string; fr: string; en: string };
  modelImageUrl: string;
  outfitThumbUrl?: string;
  productIds: string[];
  items?: SoleneLookItem[];
}

export interface SoleneLookbookConfig {
  looks: SoleneLook[];
  ringColor: string;
  wheelBackground: string;
}

export const DEFAULT_SOLENE_LOOKBOOK: SoleneLookbookConfig = {
  looks: [],
  ringColor: "#171614",
  wheelBackground: "#ECE8DF",
};

/** Fallback: groups existing active products into 5–8 interactive looks. */
export function buildSoleneLookbookFromProducts(
  products: Array<{
    id: string;
    name: string;
    categoryId?: string | null;
    images: string[];
    price: number;
    currency: string;
    sizes?: string[];
  }>,
  maxLooks = 8,
): SoleneLook[] {
  const active = products.filter((p) => p.images.length > 0);
  if (active.length === 0) return [];

  const lookCount = Math.min(maxLooks, Math.max(5, Math.ceil(active.length / 3)));
  const itemsPerLook = Math.min(4, Math.max(2, Math.min(3, active.length)));
  const looks: SoleneLook[] = [];

  for (let i = 0; i < lookCount; i++) {
    const lookProducts: typeof active = [];
    for (let j = 0; j < itemsPerLook; j++) {
      const idx = (i * 2 + j) % active.length;
      const candidate = active[idx];
      if (candidate && !lookProducts.some((p) => p.id === candidate.id)) {
        lookProducts.push(candidate);
      }
    }
    if (lookProducts.length === 0) break;

    looks.push({
      id: `look_${i + 1}`,
      name: {
        ar: `إطلالة ${i + 1}`,
        fr: `Look ${i + 1}`,
        en: `Look ${i + 1}`,
      },
      modelImageUrl: lookProducts[0]?.images[0] ?? "",
      outfitThumbUrl: lookProducts[1]?.images[0] ?? lookProducts[0]?.images[0] ?? "",
      productIds: lookProducts.map((p) => p.id),
      items: lookProducts.map((p) => ({
        productId: p.id,
        title: p.name,
        priceDzd: p.price,
        sizes: p.sizes && p.sizes.length > 0 ? p.sizes : ["S", "M", "L"],
        imageUrl: p.images[0],
      })),
    });
  }

  return looks;
}