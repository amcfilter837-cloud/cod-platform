import { resolveCategoryShowcaseType } from "./showcase-resolver";

export const VELVETICA_TEMPLATE_SLUG = "velvetica-dark-lookbook" as const;
export const VELVETICA_PREVIEW_PARAM = "velvetica" as const;

export const VELVETICA_DESIGN_TOKENS = {
  colors: {
    background: "#191919",
    cardDark: "#242424",
    whiteCanvas: "#FFFFFF",
    inkOnDark: "#FFFFFF",
    mutedOnDark: "#A1A1AA",
    inkOnLight: "#111111",
    mutedOnLight: "#6B7280",
    borderDark: "#2E2E2E",
    borderLight: "#E5E7EB",
    accent: "#FFFFFF",
    accentText: "#191919",
  },
} as const;

export const VELVETICA_COPY = {
  brandTitle: {
    ar: "Velvetica Studio",
    fr: "Velvetica Studio",
    en: "Velvetica Studio",
  },
  heroEyebrow: {
    ar: "منصة الإطلالات الليلية · 3 قطع",
    fr: "LOOKBOOK NOCTURNE · 3 PIÈCES",
    en: "NIGHTFALL LOOKBOOK · 3 PIECES",
  },
  heroTitle: {
    ar: "تنسيق إطلالات متكاملة بتركيز بصري داكن",
    fr: "Silhouettes complètes sur toile sombre mate",
    en: "Curated 3-piece looks on matte charcoal",
  },
  heroSubtitle: {
    ar: "اختر الإطلالة واطلب القطع الثلاث دفعة واحدة أو كل قطعة على حدة مع الدفع عند الاستلام.",
    fr: "Sélectionnez un look et commandez les 3 pièces ensemble ou séparément avec paiement à la livraison.",
    en: "Select a look and order all 3 pieces together or individually with cash on delivery.",
  },
  lookBadge: {
    ar: "3 قطع",
    fr: "3 PIÈCES",
    en: "3 PIECES",
  },
  addLookCta: {
    ar: "اطلب الإطلالة كاملة",
    fr: "Commander le look complet",
    en: "Shop Full Look",
  },
  complementaryStripTitle: {
    ar: "أحذية وإكسسوارات مكملة",
    fr: "Chaussures & Pièces Complémentaires",
    en: "Shoes & Complementary Pieces",
  },
  complementaryStripSubtitle: {
    ar: "قطع مختارة لإكمال إطلالتك على خلفية بيضاء نقية",
    fr: "Sélection complémentaire sur toile blanche épurée",
    en: "Complementary edits on a crisp white canvas",
  },
} as const;

export const VELVETICA_DEFAULT_LOOK_TITLES: Array<{
  id: string;
  title: { ar: string; fr: string; en: string };
}> = [
  {
    id: "gallery_opening",
    title: {
      ar: "افتتاح المعرض",
      fr: "Vernissage",
      en: "Gallery Opening",
    },
  },
  {
    id: "studio_day",
    title: {
      ar: "يوم الاستوديو",
      fr: "Journée Studio",
      en: "Studio Day",
    },
  },
  {
    id: "the_city_edit",
    title: {
      ar: "إطلالة المدينة",
      fr: "Édition Urbaine",
      en: "The City Edit",
    },
  },
];

export interface VelveticaProductInput {
  id: string;
  name: string;
  slug?: string;
  categoryId?: string | null;
  categoryName?: string | null;
  categorySlug?: string | null;
  images: string[];
  price: number;
  currency?: string;
  sizes?: string[];
  status?: string | null;
  visibility?: boolean | null;
  showInStore?: boolean | null;
}

export interface VelveticaCategoryInput {
  id: string;
  name: string;
  slug?: string | null;
}

export interface VelveticaLookPiece {
  productId: string;
  title: string;
  priceDzd: number;
  imageUrl: string;
  sizes: string[];
}

export interface VelveticaLook {
  id: string;
  title: { ar: string; fr: string; en: string };
  modelImageUrl: string;
  productIds: string[];
  pieces?: VelveticaLookPiece[];
}

export interface VelveticaComplementaryItem {
  productId: string;
  title: string;
  priceDzd: number;
  imageUrl: string;
  categoryName?: string | null;
}

export interface VelveticaLookbookConfig {
  looks: VelveticaLook[];
  complementaryTitle?: { ar: string; fr: string; en: string };
  complementaryProductIds?: string[];
}

export interface VelveticaLookbookData {
  looks: VelveticaLook[];
  complementaryStrip: VelveticaComplementaryItem[];
}

export const DEFAULT_VELVETICA_LOOKBOOK: VelveticaLookbookConfig = {
  looks: [],
};

const DEFAULT_SIZES = ["S", "M", "L", "XL"];

function isActiveWithMedia(product: VelveticaProductInput): boolean {
  if (product.status && product.status !== "ACTIVE") return false;
  if (product.visibility === false || product.showInStore === false) return false;
  return product.images.length > 0;
}

function resolveShowcase(
  product: VelveticaProductInput,
  categoryMap: Map<string, VelveticaCategoryInput>,
) {
  const category = product.categoryId ? categoryMap.get(product.categoryId) : undefined;
  return resolveCategoryShowcaseType(
    {
      name: product.name,
      categoryName: product.categoryName ?? category?.name ?? null,
      category: category
        ? { name: category.name, slug: category.slug ?? null }
        : product.categorySlug
          ? { name: product.categoryName ?? null, slug: product.categorySlug }
          : null,
    },
    category ?? product.categoryName ?? null,
  );
}

function toLookPiece(product: VelveticaProductInput): VelveticaLookPiece {
  return {
    productId: product.id,
    title: product.name,
    priceDzd: product.price,
    imageUrl: product.images[0] ?? "",
    sizes: product.sizes && product.sizes.length > 0 ? product.sizes : [...DEFAULT_SIZES],
  };
}

export function buildVelveticaLookbookData(
  products: readonly VelveticaProductInput[],
  categories: readonly VelveticaCategoryInput[] = [],
  customConfig?: VelveticaLookbookConfig,
  maxLooks = 3,
): VelveticaLookbookData {
  const active = products.filter(isActiveWithMedia);
  if (active.length === 0) {
    return { looks: customConfig?.looks ?? [], complementaryStrip: [] };
  }

  const productMap = new Map(active.map((p) => [p.id, p]));
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  let looks: VelveticaLook[] = [];

  if (customConfig?.looks && customConfig.looks.length > 0) {
    looks = customConfig.looks.map((look, index) => {
      const resolvedProducts = look.productIds
        .map((id) => productMap.get(id))
        .filter((p): p is VelveticaProductInput => Boolean(p));
      const fallbackPieces = look.pieces ?? [];
      const pieces =
        resolvedProducts.length > 0
          ? resolvedProducts.map(toLookPiece)
          : fallbackPieces;
      const preset = VELVETICA_DEFAULT_LOOK_TITLES[index % VELVETICA_DEFAULT_LOOK_TITLES.length]!;
      return {
        id: look.id || preset.id,
        title: look.title ?? preset.title,
        modelImageUrl:
          look.modelImageUrl ||
          pieces[0]?.imageUrl ||
          active[index % active.length]?.images[0] ||
          "",
        productIds: pieces.map((p) => p.productId),
        pieces,
      };
    });
  } else {
    const apparel = active.filter((p) => resolveShowcase(p, categoryMap) === "apparel_rail");
    const accessories = active.filter((p) => resolveShowcase(p, categoryMap) === "luxury_pedestal");
    const footwear = active.filter((p) => resolveShowcase(p, categoryMap) === "diagonal_staircase");
    const count = Math.max(VELVETICA_DEFAULT_LOOK_TITLES.length, Math.min(maxLooks, active.length));

    for (let i = 0; i < count; i++) {
      const preset = VELVETICA_DEFAULT_LOOK_TITLES[i % VELVETICA_DEFAULT_LOOK_TITLES.length]!;
      const chosen: VelveticaProductInput[] = [];
      const candidates = [
        apparel[i % Math.max(1, apparel.length)],
        accessories[i % Math.max(1, accessories.length)],
        footwear[i % Math.max(1, footwear.length)],
      ].filter((item): item is VelveticaProductInput => Boolean(item));

      for (const candidate of candidates) {
        if (!chosen.some((p) => p.id === candidate.id)) {
          chosen.push(candidate);
        }
      }

      for (let offset = 0; chosen.length < Math.min(3, active.length) && offset < active.length; offset++) {
        const fallback = active[(i + offset) % active.length];
        if (fallback && !chosen.some((p) => p.id === fallback.id)) {
          chosen.push(fallback);
        }
      }

      const pieces = chosen.slice(0, 3).map(toLookPiece);
      looks.push({
        id: i < VELVETICA_DEFAULT_LOOK_TITLES.length ? preset.id : `look_${i + 1}`,
        title:
          i < VELVETICA_DEFAULT_LOOK_TITLES.length
            ? preset.title
            : {
                ar: `${preset.title.ar} ${i + 1}`,
                fr: `${preset.title.fr} ${i + 1}`,
                en: `${preset.title.en} ${i + 1}`,
              },
        modelImageUrl: chosen[0]?.images[0] ?? "",
        productIds: pieces.map((p) => p.productId),
        pieces,
      });
    }
  }

  let complementaryPool: VelveticaProductInput[] = [];
  if (customConfig?.complementaryProductIds && customConfig.complementaryProductIds.length > 0) {
    complementaryPool = customConfig.complementaryProductIds
      .map((id) => productMap.get(id))
      .filter((p): p is VelveticaProductInput => Boolean(p));
  }

  if (complementaryPool.length === 0) {
    const footwear = active.filter((p) => resolveShowcase(p, categoryMap) === "diagonal_staircase");
    const accessories = active.filter((p) => resolveShowcase(p, categoryMap) === "luxury_pedestal");
    const combined = [...footwear, ...accessories];
    const seen = new Set<string>();
    for (const item of combined) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        complementaryPool.push(item);
      }
    }
    if (complementaryPool.length < 4) {
      for (const item of active) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          complementaryPool.push(item);
        }
        if (complementaryPool.length >= 6) break;
      }
    }
  }

  const complementaryStrip: VelveticaComplementaryItem[] = complementaryPool.slice(0, 8).map((p) => ({
    productId: p.id,
    title: p.name,
    priceDzd: p.price,
    imageUrl: p.images[0] ?? "",
    categoryName: p.categoryName ?? (p.categoryId ? categoryMap.get(p.categoryId)?.name : null) ?? null,
  }));

  return { looks, complementaryStrip };
}
