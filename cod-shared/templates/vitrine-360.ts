export const STOREFRONT_TEMPLATES = [
  "cosmos_boutique",
  "hale",
  "vitrine_360_showroom",
] as const;

export type StorefrontTemplateKey = (typeof STOREFRONT_TEMPLATES)[number];

export interface StorefrontTemplateMeta {
  key: StorefrontTemplateKey;
  label: { ar: string; fr: string; en: string };
  description: { ar: string; fr: string; en: string };
  direction: { ar: "rtl"; fr: "ltr"; en: "ltr" };
}

export const STOREFRONT_TEMPLATE_REGISTRY: Record<StorefrontTemplateKey, StorefrontTemplateMeta> = {
  cosmos_boutique: {
    key: "cosmos_boutique",
    label: { ar: "كوزموس بوتيك", fr: "Cosmos Boutique", en: "Cosmos Boutique" },
    description: { ar: "واجهة مرنة للكتالوجات العامة.", fr: "Vitrine flexible pour un catalogue général.", en: "Flexible storefront for a general catalog." },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
  },
  hale: {
    key: "hale",
    label: { ar: "هيل التحريري", fr: "Hale Éditorial", en: "Hale Editorial" },
    description: { ar: "عرض أزياء تحريري مع تجربة الإطلالة.", fr: "Présentation éditoriale pour les catalogues de mode.", en: "Editorial presentation for fashion catalogs." },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
  },
  vitrine_360_showroom: {
    key: "vitrine_360_showroom",
    label: { ar: "قالب VITRINE 360° البانورامي", fr: "Modèle VITRINE 360° panoramique", en: "VITRINE 360° Panoramic Showroom" },
    description: { ar: "صالة عرض بانورامية تنظم المنتجات النشطة على أربعة جدران كحد أقصى.", fr: "Showroom panoramique qui répartit les produits actifs sur quatre murs.", en: "Panoramic showroom that arranges active products across up to four walls." },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
  },
};

export function isStorefrontTemplate(value: unknown): value is StorefrontTemplateKey {
  return typeof value === "string" && (STOREFRONT_TEMPLATES as readonly string[]).includes(value);
}

export interface ShowroomProduct {
  id: string;
  categoryId?: string | null;
  status?: string | null;
  visibility?: boolean | null;
  showInStore?: boolean | null;
}

export interface ShowroomCategory {
  id: string;
  name: string;
}

export interface ShowroomWall {
  index: number;
  categoryId: string | null;
  title: string;
  color: string;
  productIds: string[];
}

export const SHOWROOM_WALL_LIMIT = 4;

export const SHOWROOM_WALL_METADATA = [
  { index: 1, title: "Wall 1", color: "#171614" },
  { index: 2, title: "Wall 2", color: "#B08D57" },
  { index: 3, title: "Wall 3", color: "#716B62" },
  { index: 4, title: "Wall 4", color: "#D8C8AE" },
] as const;

/** Assigns public products to at most four deterministic showroom walls. */
export function mapProductsToShowroomWalls(
  products: readonly ShowroomProduct[],
  categories: readonly ShowroomCategory[] = [],
): ShowroomWall[] {
  const active = products.filter(
    (product) =>
      product.status === "ACTIVE" && product.visibility !== false && product.showInStore !== false,
  );
  if (active.length === 0) return [];

  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const categoryIds = [...new Set(active.map((product) => product.categoryId).filter((id): id is string => Boolean(id)))];
  const wallCount = Math.min(SHOWROOM_WALL_LIMIT, active.length);
  const walls = Array.from({ length: wallCount }, (_, index) => ({
    index: index + 1,
    categoryId: null as string | null,
    title: SHOWROOM_WALL_METADATA[index]!.title as string,
    color: SHOWROOM_WALL_METADATA[index]!.color,
    productIds: [] as string[],
  }));

  if (categoryIds.length >= wallCount) {
    categoryIds.slice(0, wallCount).forEach((categoryId, index) => {
      walls[index]!.categoryId = categoryId;
      walls[index]!.title = categoryNames.get(categoryId) ?? `Wall ${index + 1}`;
    });
    let uncategorizedIndex = 0;
    active.forEach((product) => {
      const categoryIndex = product.categoryId ? categoryIds.indexOf(product.categoryId) : -1;
      const wallIndex = categoryIndex >= 0 ? categoryIndex % wallCount : uncategorizedIndex++ % wallCount;
      walls[wallIndex]!.productIds.push(product.id);
    });
  } else {
    active.forEach((product, index) => walls[index % wallCount]!.productIds.push(product.id));
  }

  return walls;
}
