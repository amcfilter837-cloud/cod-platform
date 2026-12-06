import type { ProductDetail, ProductList } from "@wocart/storefront";
import { getProductListView, getProductView } from "@wocart/storefront";
import { imageSource } from "@/theme/utils/images";

type StoreMedia = Parameters<typeof imageSource>[1];
import { resolveColorHex } from "@/theme/utils/showcase-mode";
import type {
  UrbanStudioAccessoryItem,
  UrbanStudioCurvedApparelItem,
  UrbanStudioEditorialData,
  UrbanStudioFootwearItem,
  UrbanStudioLookPiece,
  UrbanStudioStorySlide,
  UrbanStudioTryLookBundle,
} from "@/theme/components/motion/UrbanStudioStorefrontMotion";

const DEFAULT_APPAREL_SIZES = ["S", "M", "L", "XL"];
const DEFAULT_EU_FOOTWEAR_SIZES = ["40", "41", "42", "43", "44", "45", "46"];
const DEFAULT_FOOTWEAR_COLORS = ["var(--clr-motion-urban-ink)", "var(--clr-motion-urban-surface)", "var(--clr-motion-urban-muted)"];

const APPAREL_PATTERN = /apparel|clothing|t-shirt|shirt|hoodie|jacket|coat|veste|pantalon|robe|dress|قميص|سروال|ملابس|فستان|سترة/i;
const ACCESSORY_PATTERN = /bag|sac|watch|jewelry|bijoux|accessoire|montre|lunettes|belt|hat|حقيبة|حقائب|ساعة|إكسسوار|نظارات/i;
const FOOTWEAR_PATTERN = /shoe|sneaker|footwear|boot|chaussure|basket|sandale|حذاء|أحذية|باسكات|سبادري/i;

interface NormalizedItem {
  id: string;
  name: string;
  price: number;
  images: string[];
  sizes: string[];
  colors: string[];
  variantId: string | null;
  categoryHint: string;
}

function normalizeProductListItem(product: ProductList, media: StoreMedia): NormalizedItem | null {
  const view = getProductListView(product);
  const cover = product.coverImage ? imageSource(product.coverImage.url, media, 900) : "";
  const images = cover ? [cover] : [];
  if (images.length === 0) return null;

  const sizeOpt = product.variantOptions?.find((opt) => /size|taille|pointure|مقاس/i.test(opt.name));
  const colorOpt = product.variantOptions?.find((opt) => /color|couleur|لون/i.test(opt.name));

  return {
    id: product.id,
    name: product.name,
    price: view.basePrice,
    images,
    sizes: sizeOpt ? sizeOpt.values.slice(0, 7).map((v) => v.value) : [],
    colors: colorOpt
      ? colorOpt.values.slice(0, 4).map((v) => resolveColorHex(v.value, "var(--clr-motion-urban-ink)"))
      : [],
    variantId: null,
    categoryHint: product.name,
  };
}

function normalizeProductDetail(
  product: ProductDetail,
  media: StoreMedia,
  extraImages: string[] = [],
): NormalizedItem | null {
  const view = getProductView(product);
  const images = [
    ...extraImages,
    ...product.images.map((img) => imageSource(img.url, media, 900)),
  ].filter((img, idx, arr) => Boolean(img) && arr.indexOf(img) === idx);

  if (images.length === 0) return null;

  const sizeOpt = product.variantOptions?.find((opt) => /size|taille|pointure|مقاس/i.test(opt.name));
  const colorOpt = product.variantOptions?.find((opt) => /color|couleur|لون/i.test(opt.name));

  return {
    id: product.id,
    name: product.name,
    price: view.basePrice,
    images,
    sizes: sizeOpt ? sizeOpt.values.slice(0, 7).map((v) => v.value) : [],
    colors: colorOpt
      ? colorOpt.values.slice(0, 4).map((v) => resolveColorHex(v.value, "var(--clr-motion-urban-ink)"))
      : [],
    variantId: view.defaultVariant?.id ?? null,
    categoryHint: `${product.name} ${product.category?.name ?? ""}`,
  };
}

export function buildUrbanStudioShowcaseData(
  products: readonly ProductList[],
  media: StoreMedia,
  primaryProduct?: ProductDetail | null,
  extraImages: string[] = [],
): UrbanStudioEditorialData {
  const pool: NormalizedItem[] = [];
  if (primaryProduct) {
    const primary = normalizeProductDetail(primaryProduct, media, extraImages);
    if (primary) pool.push(primary);
  }
  for (const product of products) {
    if (primaryProduct && product.id === primaryProduct.id) continue;
    const item = normalizeProductListItem(product, media);
    if (item) pool.push(item);
  }

  if (pool.length === 0) {
    return {
      stories: [],
      curvedApparel: [],
      tryLooks: [],
      accessoriesRail: [],
      footwearWheel: [],
    };
  }

  const stories: UrbanStudioStorySlide[] = pool.slice(0, 8).map((item, idx) => {
    const companion = pool[(idx + 1) % pool.length];
    return {
      id: `story_${item.id}`,
      title: item.name,
      mediaUrl: item.images[0] ?? "",
      taggedProductIds: companion && companion.id !== item.id ? [item.id, companion.id] : [item.id],
      primaryProductId: item.id,
      priceDzd: item.price,
      variantId: item.variantId,
    };
  });

  const apparelMatches = pool.filter((item) => APPAREL_PATTERN.test(item.categoryHint));
  const apparelPool = apparelMatches.length > 0 ? apparelMatches : pool;
  const curvedApparel: UrbanStudioCurvedApparelItem[] = apparelPool.slice(0, 10).map((item) => ({
    productId: item.id,
    title: item.name,
    priceDzd: item.price,
    frontImageUrl: item.images[0] ?? "",
    backImageUrl: item.images[1] ?? item.images[0] ?? "",
    sizes: item.sizes.length > 0 ? item.sizes : [...DEFAULT_APPAREL_SIZES],
    variantId: item.variantId,
  }));

  const accessoriesMatches = pool.filter((item) => ACCESSORY_PATTERN.test(item.categoryHint));
  const accessoriesPool = accessoriesMatches.length > 0 ? accessoriesMatches : pool;
  const accessoriesRail: UrbanStudioAccessoryItem[] = accessoriesPool.slice(0, 10).map((item) => ({
    productId: item.id,
    title: item.name,
    priceDzd: item.price,
    imageUrl: item.images[0] ?? "",
    secondaryImageUrl: item.images[1],
    variantId: item.variantId,
  }));

  const footwearMatches = pool.filter((item) => FOOTWEAR_PATTERN.test(item.categoryHint));
  const footwearPool = footwearMatches.length > 0 ? footwearMatches : pool;
  const footwearWheel: UrbanStudioFootwearItem[] = footwearPool.slice(0, 7).map((item, idx) => {
    const index = idx + 1;
    return {
      index,
      indexLabel: String(index).padStart(2, "0"),
      productId: item.id,
      title: item.name,
      priceDzd: item.price,
      imageUrl: item.images[0] ?? "",
      euSizes: item.sizes.length > 0 ? item.sizes : [...DEFAULT_EU_FOOTWEAR_SIZES],
      colorVariants: item.colors.length > 0 ? item.colors : [...DEFAULT_FOOTWEAR_COLORS],
      variantId: item.variantId,
    };
  });

  const lookCount = Math.min(4, Math.max(1, Math.ceil(pool.length / 2)));
  const tryLooks: UrbanStudioTryLookBundle[] = [];
  for (let i = 0; i < lookCount; i++) {
    const candidates = [
      apparelPool[i % apparelPool.length],
      accessoriesPool[i % accessoriesPool.length],
      footwearPool[i % footwearPool.length],
    ].filter((entry): entry is NormalizedItem => Boolean(entry));

    const uniquePieces: NormalizedItem[] = [];
    for (const c of candidates) {
      if (!uniquePieces.some((u) => u.id === c.id)) uniquePieces.push(c);
    }
    let cursor = 0;
    while (uniquePieces.length < Math.min(3, pool.length) && cursor < pool.length * 2) {
      const fallback = pool[(i + cursor) % pool.length];
      if (fallback && !uniquePieces.some((u) => u.id === fallback.id)) {
        uniquePieces.push(fallback);
      }
      cursor++;
    }

    const pieces: UrbanStudioLookPiece[] = uniquePieces.map((p) => ({
      productId: p.id,
      title: p.name,
      priceDzd: p.price,
      imageUrl: p.images[0] ?? "",
      sizes: p.sizes.length > 0 ? p.sizes : [...DEFAULT_APPAREL_SIZES],
      variantId: p.variantId,
    }));
    const totalPriceDzd = pieces.reduce((sum, p) => sum + p.priceDzd, 0);
    tryLooks.push({
      id: `urban_look_${i + 1}`,
      lookIndex: i + 1,
      pieces,
      totalPriceDzd,
      bundlePriceDzd: totalPriceDzd,
    });
  }

  return {
    stories,
    curvedApparel,
    tryLooks,
    accessoriesRail,
    footwearWheel,
  };
}
