import type { Env } from "@/types/env";

const SIXTY_MINUTES_MS = 60 * 60 * 1000;
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export interface DemoCleanupReport {
  skipped: boolean;
  deletedOrders: number;
  deletedProducts: number;
  deletedLandingPages: number;
  deletedMediaKeys: number;
}

/**
 * Purges ephemeral (`is_demo_seed = 0`) records and R2 media objects older than 24 hours
 * when `DEMO_MODE === "true"`, while preserving baseline (`is_demo_seed = 1`) data.
 */
export async function purgeExpiredDemoSandbox(
  env: Env,
  now: Date = new Date()
): Promise<DemoCleanupReport> {
  if (env.DEMO_MODE !== "true") {
    return {
      skipped: true,
      deletedOrders: 0,
      deletedProducts: 0,
      deletedLandingPages: 0,
      deletedMediaKeys: 0,
    };
  }

  const cutoff = new Date(now.getTime() - TWENTY_FOUR_HOURS_MS).toISOString();
  const nowIso = now.toISOString();

  // Delete driver_payment_lines and shipments before orders to satisfy FKs and ORDER_HAS_SHIPMENT trigger
  await env.DB.prepare(
    `DELETE FROM driver_payment_lines WHERE shipment_id IN (SELECT id FROM shipments WHERE order_id IN (SELECT id FROM orders WHERE is_demo_seed = 0 AND created_at <= ?1))`
  )
    .bind(cutoff)
    .run();

  await env.DB.prepare(
    `DELETE FROM shipments WHERE order_id IN (SELECT id FROM orders WHERE is_demo_seed = 0 AND created_at <= ?1)`
  )
    .bind(cutoff)
    .run();

  await env.DB.prepare(
    `DELETE FROM order_products WHERE order_id IN (SELECT id FROM orders WHERE is_demo_seed = 0 AND created_at <= ?1)`
  )
    .bind(cutoff)
    .run();

  const ordersRes = await env.DB.prepare(
    `DELETE FROM orders WHERE is_demo_seed = 0 AND created_at <= ?1`
  )
    .bind(cutoff)
    .run();

  await env.DB.prepare(
    `DELETE FROM abandoned_orders WHERE is_demo_seed = 0 AND created_at <= ?1`
  )
    .bind(cutoff)
    .run();

  const lpRes = await env.DB.prepare(
    `DELETE FROM landing_pages WHERE is_demo_seed = 0 AND created_at <= ?1`
  )
    .bind(cutoff)
    .run();

  await env.DB.prepare(
    `DELETE FROM product_variants WHERE product_id IN (SELECT id FROM products WHERE is_demo_seed = 0 AND created_at <= ?1)`
  )
    .bind(cutoff)
    .run();

  const productsRes = await env.DB.prepare(
    `DELETE FROM products WHERE is_demo_seed = 0 AND created_at <= ?1`
  )
    .bind(cutoff)
    .run();

  await env.DB.prepare(
    `DELETE FROM product_categories WHERE is_demo_seed = 0 AND created_at <= ?1`
  )
    .bind(cutoff)
    .run();

  await env.DB.prepare(
    `DELETE FROM promo_codes WHERE is_demo_seed = 0 AND created_at <= ?1`
  )
    .bind(cutoff)
    .run();

  const mediaRows = await env.DB.prepare(
    `SELECT id, r2_key FROM demo_ephemeral_media WHERE created_at <= ?1`
  )
    .bind(cutoff)
    .all<{ id: string; r2_key: string }>();

  const expiredMedia = mediaRows.results ?? [];
  let deletedMediaKeys = 0;
  for (const row of expiredMedia) {
    if (env.MEDIA_BUCKET) {
      await env.MEDIA_BUCKET.delete(row.r2_key).catch(() => {});
    }
    await env.DB.prepare(`DELETE FROM demo_ephemeral_media WHERE id = ?1`).bind(row.id).run();
    deletedMediaKeys += 1;
  }

  await env.DB.prepare(
    `UPDATE products SET stock_quantity = 50 WHERE is_demo_seed = 1 AND stock_quantity < 50`
  ).run();

  await env.DB.prepare(`UPDATE store_settings SET last_demo_cleanup_at = ?1`).bind(nowIso).run();

  const report: DemoCleanupReport = {
    skipped: false,
    deletedOrders: ordersRes.meta?.changes ?? 0,
    deletedProducts: productsRes.meta?.changes ?? 0,
    deletedLandingPages: lpRes.meta?.changes ?? 0,
    deletedMediaKeys,
  };
  console.log("[demo-cleanup]", JSON.stringify(report));
  return report;
}

/**
 * Triggers `purgeExpiredDemoSandbox` if more than 60 minutes have passed since `last_demo_cleanup_at`.
 */
export async function maybeSweepDemoSandbox(env: Env, now: Date = new Date()): Promise<void> {
  if (env.DEMO_MODE !== "true") return;
  const row = await env.DB.prepare(`SELECT last_demo_cleanup_at FROM store_settings LIMIT 1`).first<{
    last_demo_cleanup_at: string | null;
  }>();
  const lastMs = row?.last_demo_cleanup_at ? Date.parse(row.last_demo_cleanup_at) : 0;
  if (!lastMs || Number.isNaN(lastMs) || now.getTime() - lastMs >= SIXTY_MINUTES_MS) {
    await purgeExpiredDemoSandbox(env, now);
  }
}
