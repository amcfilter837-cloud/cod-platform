import { resolveCategoryShowcaseType } from "./showcase-resolver";

export const URBAN_STUDIO_TEMPLATE_SLUG = "urban-studio-editorial" as const;
export const URBAN_STUDIO_PREVIEW_PARAM = "urban-studio" as const;

export const URBAN_STUDIO_DESIGN_TOKENS = {
  colors: {
    background: "#FFFFFF",
    surface: "#EBECEE",
    ink: "#111111",
    muted: "#6B7280",
    border: "#E5E7EB",
    accent: "#111111",
    accentText: "#FFFFFF",
  },
} as const;

export const URBAN_STUDIO_COPY = {
  storiesTitle: {
    ar: "وصل حديثاً",
    fr: "Nouveautés",
    en: "New Arrivals",
  },
  curvedRailTitle: {
    ar: "تشكيلة جديدة · ملابس",
    fr: "Nouvelle Collection · Vêtements",
    en: "New Collection · Apparel",
  },
  tryTheLookTitle: {
    ar: "جرّب الإطلالة",
    fr: "Essayez le Look",
    en: "Try the Look",
  },
  tryTheLookPiecesLabel: {
    ar: "3 قطع",
    fr: "3 PIÈCES",
    en: "3 PIECES",
  },
  tryTheLookCta: {
    ar: "اطلب الإطلالة كاملة",
    fr: "Commander le look complet",
    en: "Order Full Look",
  },
  accessoriesRailTitle: {
    ar: "الحقائب والإكسسوارات",
    fr: "Sacs & Accessoires",
    en: "Bags & Accessories",
  },
  footwearWheelTitle: {
    ar: "الأحذية · 01–07",
    fr: "Chaussures · 01–07",
    en: "Footwear · 01–07",
  },
  frontLabel: {
    ar: "أمام",
    fr: "Face",
    en: "Front",
  },
  backLabel: {
    ar: "خلف",
    fr: "Dos",
    en: "Back",
  },
} as const;

export interface UrbanStudioProductInput {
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
  colors?: string[];
  status?: string | null;
  visibility?: boolean | null;
  showInStore?: boolean | null;
}

export interface UrbanStudioCategoryInput {
  id: string;
  name: string;
  slug?: string | null;
}

export interface UrbanStudioStorySlide {
  id: string;
  title: string;
  mediaUrl: string;
  taggedProductIds: string[];
  primaryProductId: string;
  priceDzd: number;
}

export interface UrbanStudioCurvedApparelItem {
  productId: string;
  title: string;
  priceDzd: number;
  frontImageUrl: string;
  backImageUrl: string;
  sizes: string[];
}

export interface UrbanStudioLookPiece {
  productId: string;
  title: string;
  priceDzd: number;
  imageUrl: string;
  sizes: string[];
}

export interface UrbanStudioTryLookBundle {
  id: string;
  title: { ar: string; fr: string; en: string };
  pieceCountLabel: string;
  pieces: UrbanStudioLookPiece[];
  totalPriceDzd: number;
  bundlePriceDzd: number;
}

export interface UrbanStudioAccessoryItem {
  productId: string;
  title: string;
  priceDzd: number;
  imageUrl: string;
  secondaryImageUrl?: string;
}

export interface UrbanStudioFootwearItem {
  index: number;
  indexLabel: string;
  productId: string;
  title: string;
  priceDzd: number;
  imageUrl: string;
  euSizes: string[];
  colorVariants: string[];
}

export interface UrbanStudioEditorialData {
  stories: UrbanStudioStorySlide[];
  curvedApparel: UrbanStudioCurvedApparelItem[];
  tryLooks: UrbanStudioTryLookBundle[];
  accessoriesRail: UrbanStudioAccessoryItem[];
  footwearWheel: UrbanStudioFootwearItem[];
}

const DEFAULT_APPAREL_SIZES = ["S", "M", "L", "XL"];
const DEFAULT_EU_FOOTWEAR_SIZES = ["40", "41", "42", "43", "44", "45", "46"];
const DEFAULT_FOOTWEAR_COLORS = ["#111111", "#EBECEE", "#6B7280"];

function isActiveWithMedia(product: UrbanStudioProductInput): boolean {
  if (product.status && product.status !== "ACTIVE") return false;
  if (product.visibility === false || product.showInStore === false) return false;
  return product.images.length > 0;
}

function resolveProductShowcase(
  product: UrbanStudioProductInput,
  categoryMap: Map<string, UrbanStudioCategoryInput>,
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

/** Zero-config mapper for Shoppable Stories ("وصل حديثاً"). */
export function mapShoppableStories(
  products: readonly UrbanStudioProductInput[],
  maxStories = 8,
): UrbanStudioStorySlide[] {
  const active = products.filter(isActiveWithMedia);
  return active.slice(0, maxStories).map((product, index) => {
    const companion = active[(index + 1) % active.length];
    const taggedProductIds =
      companion && companion.id !== product.id ? [product.id, companion.id] : [product.id];
    return {
      id: `story_${product.id}`,
      title: product.name,
      mediaUrl: product.images[0] ?? "",
      taggedProductIds,
      primaryProductId: product.id,
      priceDzd: product.price,
    };
  });
}

/** Zero-config mapper for the Curved Apparel Rail ("تشكيلة جديدة · ملابس"). */
export function mapCurvedApparelRail(
  products: readonly UrbanStudioProductInput[],
  categories: readonly UrbanStudioCategoryInput[] = [],
  maxItems = 10,
): UrbanStudioCurvedApparelItem[] {
  const active = products.filter(isActiveWithMedia);
  if (active.length === 0) return [];

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const apparel = active.filter((p) => resolveProductShowcase(p, categoryMap) === "apparel_rail");
  const pool = apparel.length > 0 ? apparel : active;

  return pool.slice(0, maxItems).map((product) => ({
    productId: product.id,
    title: product.name,
    priceDzd: product.price,
    frontImageUrl: product.images[0] ?? "",
    backImageUrl: product.images[1] ?? product.images[0] ?? "",
    sizes: product.sizes && product.sizes.length > 0 ? product.sizes : [...DEFAULT_APPAREL_SIZES],
  }));
}

/** Zero-config mapper for Try the Look ("جرّب الإطلالة") 3-piece outfit bundles. */
export function mapTryTheLookBundles(
  products: readonly UrbanStudioProductInput[],
  categories: readonly UrbanStudioCategoryInput[] = [],
  maxLooks = 4,
): UrbanStudioTryLookBundle[] {
  const active = products.filter(isActiveWithMedia);
  if (active.length === 0) return [];

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const apparel = active.filter((p) => resolveProductShowcase(p, categoryMap) === "apparel_rail");
  const accessories = active.filter((p) => resolveProductShowcase(p, categoryMap) === "luxury_pedestal");
  const footwear = active.filter((p) => resolveProductShowcase(p, categoryMap) === "diagonal_staircase");

  const lookCount = Math.min(maxLooks, Math.max(1, Math.ceil(active.length / 2)));
  const bundles: UrbanStudioTryLookBundle[] = [];

  for (let i = 0; i < lookCount; i++) {
    const pieces: UrbanStudioProductInput[] = [];
    const candidates = [
      apparel[i % Math.max(1, apparel.length)],
      accessories[i % Math.max(1, accessories.length)],
      footwear[i % Math.max(1, footwear.length)],
    ].filter((item): item is UrbanStudioProductInput => Boolean(item));

    for (const candidate of candidates) {
      if (!pieces.some((p) => p.id === candidate.id)) {
        pieces.push(candidate);
      }
    }

    let cursor = 0;
    while (pieces.length < Math.min(3, active.length) && cursor < active.length * 2) {
      const fallback = active[(i + cursor) % active.length];
      if (fallback && !pieces.some((p) => p.id === fallback.id)) {
        pieces.push(fallback);
      }
      cursor++;
    }

    if (pieces.length === 0) break;

    const totalPriceDzd = pieces.reduce((sum, p) => sum + p.price, 0);
    bundles.push({
      id: `urban_look_${i + 1}`,
      title: {
        ar: `إطلالة ${i + 1}`,
        fr: `Look ${i + 1}`,
        en: `Look ${i + 1}`,
      },
      pieceCountLabel: `${pieces.length} PIECES`,
      pieces: pieces.map((p) => ({
        productId: p.id,
        title: p.name,
        priceDzd: p.price,
        imageUrl: p.images[0] ?? "",
        sizes: p.sizes && p.sizes.length > 0 ? p.sizes : [...DEFAULT_APPAREL_SIZES],
      })),
      totalPriceDzd,
      bundlePriceDzd: totalPriceDzd,
    });
  }

  return bundles;
}

/** Zero-config mapper for the Straight Bags & Accessories Rail ("الحقائب والإكسسوارات"). */
export function mapAccessoriesRail(
  products: readonly UrbanStudioProductInput[],
  categories: readonly UrbanStudioCategoryInput[] = [],
  maxItems = 10,
): UrbanStudioAccessoryItem[] {
  const active = products.filter(isActiveWithMedia);
  if (active.length === 0) return [];

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const accessories = active.filter((p) => resolveProductShowcase(p, categoryMap) === "luxury_pedestal");
  const pool = accessories.length > 0 ? accessories : active;

  return pool.slice(0, maxItems).map((product) => ({
    productId: product.id,
    title: product.name,
    priceDzd: product.price,
    imageUrl: product.images[0] ?? "",
    secondaryImageUrl: product.images[1],
  }));
}

/** Zero-config mapper for the 3D Footwear Staircase + Thumb-Wheel (01–07). */
export function mapFootwearWheel(
  products: readonly UrbanStudioProductInput[],
  categories: readonly UrbanStudioCategoryInput[] = [],
  maxItems = 7,
): UrbanStudioFootwearItem[] {
  const active = products.filter(isActiveWithMedia);
  if (active.length === 0) return [];

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const footwear = active.filter((p) => resolveProductShowcase(p, categoryMap) === "diagonal_staircase");
  const pool = footwear.length > 0 ? footwear : active;

  return pool.slice(0, maxItems).map((product, idx) => {
    const index = idx + 1;
    return {
      index,
      indexLabel: String(index).padStart(2, "0"),
      productId: product.id,
      title: product.name,
      priceDzd: product.price,
      imageUrl: product.images[0] ?? "",
      euSizes: product.sizes && product.sizes.length > 0 ? product.sizes : [...DEFAULT_EU_FOOTWEAR_SIZES],
      colorVariants:
        product.colors && product.colors.length > 0 ? product.colors : [...DEFAULT_FOOTWEAR_COLORS],
    };
  });
}

/** Populates all Urban Studio editorial storefront sections from existing catalog data. */
export function buildUrbanStudioFromCatalog(
  products: readonly UrbanStudioProductInput[],
  categories: readonly UrbanStudioCategoryInput[] = [],
): UrbanStudioEditorialData {
  return {
    stories: mapShoppableStories(products),
    curvedApparel: mapCurvedApparelRail(products, categories),
    tryLooks: mapTryTheLookBundles(products, categories),
    accessoriesRail: mapAccessoriesRail(products, categories),
    footwearWheel: mapFootwearWheel(products, categories),
  };
}
