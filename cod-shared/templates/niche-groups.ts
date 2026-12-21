import type { CatalogThemeId, UnifiedThemeEntry } from "./unified-catalog";
import { TWENTY_ONE_THEMES_CATALOG } from "./unified-catalog";

export interface NicheThemeGroup {
  niche: string;
  titleAr: string;
  titleEn: string;
  titleFr: string;
  themes: UnifiedThemeEntry[];
}

const NICHE_META: Record<
  string,
  { titleAr: string; titleEn: string; titleFr: string; order: number }
> = {
  fashion: { titleAr: "الأزياء والملابس", titleEn: "Fashion & Apparel", titleFr: "Mode & Vêtements", order: 1 },
  "editorial-fashion": { titleAr: "أزياء تحريرية", titleEn: "Editorial Fashion", titleFr: "Mode Éditoriale", order: 2 },
  "silk-fashion": { titleAr: "حرير وأزياء راقية", titleEn: "Silk & Refined Wear", titleFr: "Soie & Couture", order: 3 },
  streetwear: { titleAr: "أزياء الشارع", titleEn: "Streetwear", titleFr: "Streetwear", order: 4 },
  "street-drops": { titleAr: "إصدارات الشارع", titleEn: "Street Drops", titleFr: "Drops Urbains", order: 5 },
  handbags: { titleAr: "حقائب اليد", titleEn: "Handbags", titleFr: "Sacs à Main", order: 6 },
  accessories: { titleAr: "الإكسسوارات", titleEn: "Accessories", titleFr: "Accessoires", order: 7 },
  gifts: { titleAr: "الهدايا", titleEn: "Gifts", titleFr: "Cadeaux", order: 8 },
  watches: { titleAr: "الساعات", titleEn: "Watches", titleFr: "Montres", order: 9 },
  eyewear: { titleAr: "النظارات", titleEn: "Eyewear", titleFr: "Lunettes", order: 10 },
  footwear: { titleAr: "الأحذية", titleEn: "Footwear", titleFr: "Chaussures", order: 11 },
  skincare: { titleAr: "العناية بالبشرة", titleEn: "Skincare", titleFr: "Soins de la Peau", order: 12 },
  perfume: { titleAr: "العطور", titleEn: "Perfumes", titleFr: "Parfums", order: 13 },
  cosmetics: { titleAr: "مستحضرات التجميل", titleEn: "Cosmetics", titleFr: "Cosmétiques", order: 14 },
  "beauty-salon": { titleAr: "الصالون والتجميل", titleEn: "Beauty & Salon", titleFr: "Beauté & Salon", order: 15 },
  "minimal-design": { titleAr: "تصميم بسيط", titleEn: "Minimal Design", titleFr: "Design Minimaliste", order: 16 },
  luxury: { titleAr: "الفخامة", titleEn: "Luxury", titleFr: "Luxe", order: 17 },
  electronics: { titleAr: "الإلكترونيات", titleEn: "Electronics", titleFr: "Électronique", order: 18 },
  general: { titleAr: "متجر عام", titleEn: "General Store", titleFr: "Boutique Générale", order: 19 },
};

export function groupThemesByNiche(
  catalog: UnifiedThemeEntry[] = TWENTY_ONE_THEMES_CATALOG
): NicheThemeGroup[] {
  const map = new Map<string, UnifiedThemeEntry[]>();

  for (const item of catalog) {
    const normalizedNiche = item.niche === "auto-parts" ? "general" : item.niche;
    const list = map.get(normalizedNiche) ?? [];
    list.push({ ...item, niche: normalizedNiche });
    map.set(normalizedNiche, list);
  }

  return Array.from(map.entries())
    .map(([niche, themes]) => {
      const meta = NICHE_META[niche] ?? {
        titleAr: niche,
        titleEn: niche,
        titleFr: niche,
        order: 99,
      };
      return {
        niche,
        titleAr: meta.titleAr,
        titleEn: meta.titleEn,
        titleFr: meta.titleFr,
        themes,
        _order: meta.order,
      };
    })
    .sort((a, b) => a._order - b._order)
    .map(({ _order: _ignored, ...group }) => group);
}

export type { CatalogThemeId };
