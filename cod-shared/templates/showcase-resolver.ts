export type ShowcaseType =
  | "apparel_rail"
  | "perfume_atelier"
  | "diagonal_staircase"
  | "luxury_pedestal"
  | "tech_showcase"
  | "editorial_showcase"
  | "grid";

export function resolveCategoryShowcaseType(categoryOrSector: string): ShowcaseType {
  const c = categoryOrSector.toLowerCase();
  if (c.includes("apparel") || c.includes("clothing")) return "apparel_rail";
  if (c.includes("perfume") || c.includes("beauty")) return "perfume_atelier";
  if (c.includes("staircase") || c.includes("footwear")) return "diagonal_staircase";
  if (c.includes("watch") || c.includes("jewelry")) return "luxury_pedestal";
  if (c.includes("phone") || c.includes("computer") || c.includes("tech")) return "tech_showcase";
  if (c.includes("editorial") || c.includes("accessories")) return "editorial_showcase";
  return "grid";
}
