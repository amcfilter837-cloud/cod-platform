import { eq, sql } from "drizzle-orm";
import type { AppDb } from "@/db";
import { productCategories } from "../../../cod-shared/db/schema";
import {
  DEFAULT_NICHE_CATEGORIES,
  NICHE_PACKS,
  type NicheSpecRow,
  type ProductNicheType,
} from "../../../cod-shared/products/niches-6";

export async function seedDefaultNicheCategories(db: AppDb): Promise<{ createdCount: number }> {
  const existing = await db
    .select({ slug: productCategories.slug })
    .from(productCategories)
    .all();
  const existingSlugs = new Set(existing.map((r) => r.slug));
  const now = new Date().toISOString();

  let createdCount = 0;
  for (let i = 0; i < DEFAULT_NICHE_CATEGORIES.length; i++) {
    const cat = DEFAULT_NICHE_CATEGORIES[i];
    if (existingSlugs.has(cat.slug)) continue;
    await db.insert(productCategories).values({
      id: crypto.randomUUID(),
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      position: i + 1,
      createdAt: now,
      updatedAt: now,
    });
    createdCount++;
  }

  return { createdCount };
}

export async function getProductNicheData(db: AppDb, productId: string): Promise<{
  nicheType: ProductNicheType;
  colorOptionLabel: string;
  sizeOptionLabel: string;
  specs: NicheSpecRow[];
}> {
  const rows = await db.all<{
    niche_type: string | null;
    color_option_label: string | null;
    size_option_label: string | null;
    specs_json: string | null;
  }>(
    sql`SELECT niche_type, color_option_label, size_option_label, specs_json FROM products WHERE id = ${productId} LIMIT 1`
  );
  const row = rows[0];
  const rawNiche = row?.niche_type as ProductNicheType | undefined;
  const nicheType: ProductNicheType = rawNiche && rawNiche in NICHE_PACKS ? rawNiche : "general";
  let specs: NicheSpecRow[] = [];
  if (row?.specs_json) {
    try {
      const parsed = JSON.parse(row.specs_json);
      if (Array.isArray(parsed)) specs = parsed;
    } catch {}
  }

  return {
    nicheType,
    colorOptionLabel: row?.color_option_label || NICHE_PACKS[nicheType].colorOptionLabel,
    sizeOptionLabel: row?.size_option_label || NICHE_PACKS[nicheType].sizeOptionLabel,
    specs,
  };
}

export async function setProductNicheData(
  db: AppDb,
  productId: string,
  input: {
    nicheType: ProductNicheType;
    colorOptionLabel?: string;
    sizeOptionLabel?: string;
    specs?: NicheSpecRow[];
  }
) {
  const pack = NICHE_PACKS[input.nicheType];
  const colorLabel = input.colorOptionLabel?.trim() || pack.colorOptionLabel;
  const sizeLabel = input.sizeOptionLabel?.trim() || pack.sizeOptionLabel;
  const specsJson = JSON.stringify(input.specs ?? []);

  await db.run(
    sql`UPDATE products SET niche_type = ${input.nicheType}, color_option_label = ${colorLabel}, size_option_label = ${sizeLabel}, specs_json = ${specsJson} WHERE id = ${productId}`
  );
}
