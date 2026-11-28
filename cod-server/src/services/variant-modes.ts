import { and, eq, sql } from "drizzle-orm";
import type { AppDb } from "@/db";
import { products, productVariants } from "../../../cod-shared/db/schema";
import {
  isProductVariantMode,
  validateOrderVariantSelection,
  type ProductVariantMode,
} from "../../../cod-shared/products/variant-modes";

export async function getProductVariantMode(
  db: AppDb,
  productId: string
): Promise<ProductVariantMode> {
  const rows = await db.all<{ variant_mode: string | null }>(
    sql`SELECT variant_mode FROM products WHERE id = ${productId} LIMIT 1`
  );
  const raw = rows[0]?.variant_mode;
  return isProductVariantMode(raw) ? raw : "none";
}

export async function setProductVariantMode(
  db: AppDb,
  productId: string,
  mode: ProductVariantMode
): Promise<void> {
  await db.run(
    sql`UPDATE products SET variant_mode = ${mode} WHERE id = ${productId}`
  );
}

export async function validateOrderLineVariantMode(
  db: AppDb,
  input: { productId: string; variantId?: string | null }
): Promise<{ ok: true; mode: ProductVariantMode } | { ok: false; reason: string }> {
  const [prod] = await db
    .select({
      id: products.id,
      hasVariants: products.hasVariants,
    })
    .from(products)
    .where(eq(products.id, input.productId))
    .limit(1);

  if (!prod) {
    return { ok: false, reason: "product_not_found" };
  }

  const mode = await getProductVariantMode(db, input.productId);
  const check = validateOrderVariantSelection({
    variantMode: mode,
    hasVariants: prod.hasVariants,
    variantId: input.variantId,
  });

  if (!check.ok) {
    return check;
  }

  if (mode !== "none" && input.variantId) {
    const [variant] = await db
      .select({ id: productVariants.id })
      .from(productVariants)
      .where(
        and(
          eq(productVariants.id, input.variantId),
          eq(productVariants.productId, input.productId)
        )
      )
      .limit(1);
    if (!variant) {
      return { ok: false, reason: "variant_not_found" };
    }
  }

  return { ok: true, mode };
}
