export type ShowcaseType =
  | "apparel_rail"
  | "perfume_atelier"
  | "diagonal_staircase"
  | "luxury_pedestal" | "luxury_velvet_box"
  | "tech_showcase"
  | "editorial_showcase"
  | "kids_playful_stage"
  | "bridal_runway"
  | "gift_box_unveil"
  | "cosmetics_swatch_studio"
  | "grid";

export function resolveCategoryShowcaseType(categoryOrSector: string, title?: string): ShowcaseType {
  const c = `${categoryOrSector ?? ""} ${title ?? ""}`.toLowerCase();
  if (c.includes("luxury_velvet_box")) return "luxury_velvet_box"; if (c.includes("brid") || c.includes("robe_blanche") || c.includes("wedding") || c.includes("mari") || c.includes("زفاف") || c.includes("عروس")) return "bridal_runway";
  if (c.includes("kids") || c.includes("baby") || c.includes("enfant") || c.includes("bébé") || c.includes("أطفال") || c.includes("رضيع") || c.includes("بيبي")) return "kids_playful_stage";
  if (c.includes("gift") || c.includes("box") || c.includes("cadeau") || c.includes("coffret") || c.includes("هدية") || c.includes("هدايا") || c.includes("بوكس")) return "gift_box_unveil";
  if (c.includes("cosmetic") || c.includes("makeup") || c.includes("maquill") || c.includes("مكياج") || c.includes("روج") || c.includes("سيروم") || c.includes("كريم") || c.includes("تجميل")) return "cosmetics_swatch_studio";
  if (c.includes("perfume") || c.includes("beauty") || c.includes("parfum") || c.includes("عطر") || c.includes("عطور") || c.includes("برفان")) return "perfume_atelier";
  if (c.includes("staircase") || c.includes("footwear") || c.includes("chaussure") || c.includes("sneaker") || c.includes("boots") || c.includes("حذاء") || c.includes("أحذية") || c.includes("باسكات") || c.includes("سبادري")) return "diagonal_staircase";
  if (c.includes("apparel") || c.includes("clothing") || c.includes("t-shirt") || c.includes("hoodie") || c.includes("veste") || c.includes("pantalon") || c.includes("قميص") || c.includes("سروال") || c.includes("هودي") || c.includes("جاكيت") || c.includes("ملابس") || c.includes("فستان")) return "apparel_rail";
  if (c.includes("watch") || c.includes("jewelry") || c.includes("bijoux") || c.includes("accessoire") || c.includes("montre") || c.includes("lunettes") || c.includes("sac") || c.includes("ساعة") || c.includes("ساعات") || c.includes("مجوهرات") || c.includes("نظارات") || c.includes("حقيبة") || c.includes("إكسسوار")) return "luxury_velvet_box";
  if (c.includes("phone") || c.includes("computer") || c.includes("tech") || c.includes("pc") || c.includes("laptop") || c.includes("smartphone") || c.includes("حاسوب") || c.includes("هاتف") || c.includes("سماعات")) return "tech_showcase";
  return "editorial_showcase";
}
