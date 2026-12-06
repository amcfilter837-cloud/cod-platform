export {
  SOLENE_TEMPLATE_SLUG,
  STOREFRONT_TEMPLATES,
  DEFAULT_STOREFRONT_TEMPLATE,
  type StorefrontTemplateKey,
  type StorefrontTemplateMeta,
  STOREFRONT_TEMPLATE_REGISTRY,
  isStorefrontTemplate,
  normalizeStorefrontTemplate,
  SOLENE_DESIGN_TOKENS,
  type SoleneLook,
  type SoleneLookItem,
  type SoleneLookbookConfig,
  DEFAULT_SOLENE_LOOKBOOK,
  buildSoleneLookbookFromProducts,
} from "./solene-3d-ring";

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
