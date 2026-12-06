import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { createTestD1, type TestD1 } from "@/test-utils/d1";
import * as schema from "@/db/schema";

const BEFORE = "0110_dynamic_product_variant_modes.sql";
const T = "2026-10-01T00:00:00.000Z";

let d1: TestD1;

beforeAll(async () => {
  d1 = await createTestD1({ before: BEFORE });
  await d1.raw.batch([
    d1.raw.prepare("INSERT INTO products (id, name, handle, price, has_variants, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind("p-both", "Robe", "robe", 3000, 1, "ACTIVE", T, T),
    d1.raw.prepare("INSERT INTO products (id, name, handle, price, has_variants, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind("p-color", "Sac", "sac", 2000, 1, "ACTIVE", T, T),
    d1.raw.prepare("INSERT INTO products (id, name, handle, price, has_variants, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind("p-size", "Chaussure", "chaussure", 4000, 1, "ACTIVE", T, T),
    d1.raw.prepare("INSERT INTO products (id, name, handle, price, has_variants, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind("p-simple", "Montre", "montre", 5000, 0, "ACTIVE", T, T),
    d1.raw.prepare("INSERT INTO product_variants (id, product_id, sku, variations, price, inventory, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind("v1", "p-both", "V1", JSON.stringify({ Color: "Red", Size: "M" }), 3000, 5, T, T),
    d1.raw.prepare("INSERT INTO product_variants (id, product_id, sku, variations, price, inventory, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind("v2", "p-color", "V2", JSON.stringify({ Couleur: "Noir" }), 2000, 3, T, T),
    d1.raw.prepare("INSERT INTO product_variants (id, product_id, sku, variations, price, inventory, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind("v3", "p-size", "V3", JSON.stringify({ Taille: "42" }), 4000, 2, T, T),
  ]);
  await d1.applyRemaining();
}, 120_000);

afterAll(async () => {
  await d1?.dispose();
});

describe("migration 0110", () => {
  it("backfills variant_mode from existing product_variants without losing data", async () => {
    const { results } = await d1.raw.prepare("SELECT id, variant_mode FROM products").all<{ id: string; variant_mode: string }>();
    const byId = new Map(results.map((r) => [r.id, r.variant_mode]));
    expect(byId.get("p-both")).toBe("colors_and_sizes");
    expect(byId.get("p-color")).toBe("colors_only");
    expect(byId.get("p-size")).toBe("sizes_only");
    expect(byId.get("p-simple")).toBe("none");

    const variants = await d1.db.select({ id: schema.productVariants.id }).from(schema.productVariants).where(eq(schema.productVariants.productId, "p-both")).all();
    expect(variants).toHaveLength(1);
  });
});
