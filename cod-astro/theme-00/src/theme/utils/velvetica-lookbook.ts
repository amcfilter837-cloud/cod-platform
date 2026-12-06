import type { ProductDetail, ProductList } from "@wocart/storefront";
import { getProductListView, getProductView } from "@wocart/storefront";
import { imageSource } from "@/theme/utils/images";
import { resolveColorHex } from "@/theme/utils/showcase-mode";
import type { StoreFrontContent } from "@/theme/content/types";

type StoreMedia = Parameters<typeof imageSource>[1];

export interface VelveticaLookPieceItem {
  productId: string;
  title: string;
  priceDzd: number;
  imageUrl: string;
  sizes: string[];
  variantId: string | null;
}

export interface VelveticaLookSlide {
  id: string;
  title: string;
  modelImageUrl: string;
  pieces: VelveticaLookPieceItem[];
}

export interface VelveticaComplementaryProduct {
  productId: string;
  title: string;
  priceDzd: number;
  imageUrl: string;
  colors: string[];
  variantId: string | null;
}

export interface VelveticaShowcaseData {
  looks: VelveticaLookSlide[];
  complementaryStrip: VelveticaComplementaryProduct[];
}

const DEFAULT_SIZES = ["S", "M", "L", "XL"];
const DEFAULT_COMPLEMENTARY_COLORS = [
  "var(--clr-motion-velvetica-ink-light)",
  "var(--clr-motion-velvetica-muted-dark)",
  "var(--clr-motion-velvetica-surface-light)",
];

const APPAREL_PATTERN = /apparel|clothing|t-shirt|shirt|hoodie|jacket|coat|veste|pantalon|robe|dress|قميص|سروال|ملابس|فستان|سترة/i;
const COMPLEMENTARY_PATTERN = /shoe|sneaker|footwear|boot|chaussure|basket|sandale|bag|sac|watch|jewelry|bijoux|accessoire|montre|lunettes|belt|hat|حذاء|أحذية|حقيبة|ساعة|إكسسوار|نظارات/i;

interface NormalizedVelveticaProduct {
  id: string;
  name: string;
  price: number;
  image: string;
  sizes: string[];
  colors: string[];
  variantId: string | null;
  categoryHint: string;
}

function normalizeListProduct(product: ProductList, media: StoreMedia): NormalizedVelveticaProduct | null {
  const view = getProductListView(product);
  const image = product.coverImage ? imageSource(product.coverImage.url, media, 900) : "";
  if (!image) return null;

  const sizeOpt = product.variantOptions?.find((opt) => /size|taille|pointure|مقاس/i.test(opt.name));
  const colorOpt = product.variantOptions?.find((opt) => /color|couleur|لون/i.test(opt.name));

  return {
    id: product.id,
    name: product.name,
    price: view.basePrice,
    image,
    sizes: sizeOpt && sizeOpt.values.length > 0 ? sizeOpt.values.slice(0, 6).map((v) => v.value) : [...DEFAULT_SIZES],
    colors:
      colorOpt && colorOpt.values.length > 0
        ? colorOpt.values.slice(0, 4).map((v) => resolveColorHex(v.value, "var(--clr-motion-velvetica-ink-light)"))
        : [...DEFAULT_COMPLEMENTARY_COLORS],
    variantId: null,
    categoryHint: product.name,
  };
}

function normalizeDetailProduct(
  product: ProductDetail,
  media: StoreMedia,
  extraImages: string[] = [],
): NormalizedVelveticaProduct | null {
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
    image: images[0]!,
    sizes: sizeOpt && sizeOpt.values.length > 0 ? sizeOpt.values.slice(0, 6).map((v) => v.value) : [...DEFAULT_SIZES],
    colors:
      colorOpt && colorOpt.values.length > 0
        ? colorOpt.values.slice(0, 4).map((v) => resolveColorHex(v.value, "var(--clr-motion-velvetica-ink-light)"))
        : [...DEFAULT_COMPLEMENTARY_COLORS],
    variantId: view.defaultVariant?.id ?? null,
    categoryHint: `${product.name} ${product.category?.name ?? ""}`,
  };
}

function toLookPiece(item: NormalizedVelveticaProduct): VelveticaLookPieceItem {
  return {
    productId: item.id,
    title: item.name,
    priceDzd: item.price,
    imageUrl: item.image,
    sizes: item.sizes,
    variantId: item.variantId,
  };
}

export function buildVelveticaShowcaseData(
  products: readonly ProductList[],
  media: StoreMedia,
  content: StoreFrontContent,
  primaryProduct?: ProductDetail | null,
  extraImages: string[] = [],
): VelveticaShowcaseData {
  const pool: NormalizedVelveticaProduct[] = [];
  if (primaryProduct) {
    const primary = normalizeDetailProduct(primaryProduct, media, extraImages);
    if (primary) pool.push(primary);
  }
  for (const product of products) {
    if (primaryProduct && product.id === primaryProduct.id) continue;
    const item = normalizeListProduct(product, media);
    if (item) pool.push(item);
  }

  if (pool.length === 0) {
    return { looks: [], complementaryStrip: [] };
  }

  const lookTitles = [
    content.velveticaLookGalleryOpening,
    content.velveticaLookStudioDay,
    content.velveticaLookCityEdit,
  ];

  const apparelPool = pool.filter((item) => APPAREL_PATTERN.test(item.categoryHint));
  const complementaryCandidates = pool.filter((item) => COMPLEMENTARY_PATTERN.test(item.categoryHint));
  const primaryPool = apparelPool.length > 0 ? apparelPool : pool;

  const looks: VelveticaLookSlide[] = lookTitles.map((title, index) => {
    const chosen: NormalizedVelveticaProduct[] = [];
    const lead = primaryPool[index % primaryPool.length];
    if (lead) chosen.push(lead);

    for (let offset = 1; chosen.length < Math.min(3, pool.length) && offset <= pool.length; offset++) {
      const candidate = pool[(index + offset) % pool.length];
      if (candidate && !chosen.some((item) => item.id === candidate.id)) {
        chosen.push(candidate);
      }
    }

    const pieces = chosen.slice(0, 3).map(toLookPiece);
    return {
      id: `velvetica_look_${index + 1}`,
      title,
      modelImageUrl: pieces[0]?.imageUrl ?? pool[index % pool.length]?.image ?? "",
      pieces,
    };
  });

  const stripSource = complementaryCandidates.length >= 3 ? complementaryCandidates : pool;
  const complementaryStrip: VelveticaComplementaryProduct[] = stripSource.slice(0, 8).map((item) => ({
    productId: item.id,
    title: item.name,
    priceDzd: item.price,
    imageUrl: item.image,
    colors: item.colors,
    variantId: item.variantId,
  }));

  return { looks, complementaryStrip };
}
