import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestD1, type TestD1 } from "@/test-utils/d1";

let d1: TestD1;
const T = "2026-11-25T10:00:00.000Z";
const all = async <R = Record<string, unknown>>(sql: string) =>
  (await d1.raw.prepare(sql).all<R>()).results;

beforeAll(async () => {
  d1 = await createTestD1({ before: "0117_pure_cod_16_sectors_cleanup.sql" });

  await d1.raw.batch([
    d1.raw
      .prepare(
        "INSERT INTO products (id, name, handle, price, track_inventory, inventory, reserved_quantity, created_at, updated_at) VALUES ('p1', 'Brake Kit', 'brake-kit', 12000, 1, 15, 0, ?1, ?1)",
      )
      .bind(T),
    d1.raw
      .prepare(
        "INSERT INTO landing_pages (id, slug, name, product_id, status, sector_key, stock_sync_policy, created_at, updated_at) VALUES ('lp1', 'lp-brake', 'Brake LP', 'p1', 'draft', 'trucks_moto_parts', 'bulk_moq', ?1, ?1)",
      )
      .bind(T),
    d1.raw
      .prepare(
        "INSERT INTO product_sector_policies (product_id, sector_key, stock_sync_policy, selling_mode, min_order_qty, updated_at) VALUES ('p1', 'trucks_moto_parts', 'bulk_moq', 'wholesale_tiered', 5, ?1)",
      )
      .bind(T),
  ]);

  await d1.applyRemaining();
}, 120_000);

afterAll(async () => {
  await d1?.dispose();
});

describe("migration 0117", () => {
  it("keeps all rows and normalizes sector policies to Direct COD and realtime_variant", async () => {
    const lps = await all<{ id: string; stock_sync_policy: string }>(
      "SELECT id, stock_sync_policy FROM landing_pages WHERE id = 'lp1'",
    );
    expect(lps).toEqual([{ id: "lp1", stock_sync_policy: "realtime_variant" }]);

    const policies = await all<{
      product_id: string;
      stock_sync_policy: string;
      selling_mode: string;
      min_order_qty: number;
    }>("SELECT product_id, stock_sync_policy, selling_mode, min_order_qty FROM product_sector_policies WHERE product_id = 'p1'");
    expect(policies).toEqual([
      {
        product_id: "p1",
        stock_sync_policy: "realtime_variant",
        selling_mode: "direct_cod",
        min_order_qty: 1,
      },
    ]);
  });
});
