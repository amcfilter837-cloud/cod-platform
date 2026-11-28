import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { createTestD1, type TestD1 } from "@/test-utils/d1";
import { ADMIN, apiAs, staff } from "@/test-utils/api";
import * as schema from "@/db/schema";
import { SECTORS_16 } from "../../../cod-shared/templates/sectors-16";
import { SCOPES } from "../../../cod-shared/rbac/scopes";
import { generateBilingualAlgerianSeo } from "../../../cod-shared/seo/analyzer";
import inventoryRoutes from "@/endpoints/inventory/routes";
import { promoCodesPublicRoutes } from "@/endpoints/promo-codes/routes";
import storeAbandonedRoutes from "@/endpoints/abandoned-orders/store-routes";
import {
  confirmDispatchStock,
  evaluateSectorStockPolicy,
  reserveOrderStock,
  restoreRetourStock,
} from "@/services/inventory";
import { incrementPromoUsageAtomic } from "@/services/promo-codes";
import { listAuditLogs, recordAuditLog } from "@/services/audit-log";
import { recordSlugRedirect, resolveSlugRedirect } from "@/services/seo-engine";

const T0 = "2026-11-25T10:00:00.000Z";

describe("Localhost Full-Stack Offline E2E Integration Suite", () => {
  let d1: TestD1;

  beforeAll(async () => {
    d1 = await createTestD1();
  }, 120_000);

  afterAll(async () => {
    await d1?.dispose();
  });

  beforeEach(async () => {
    await d1.db.delete(schema.stockMovements).run();
    await d1.db.delete(schema.auditLogs).run();
    await d1.db.delete(schema.seoSlugRedirects).run();
    await d1.db.delete(schema.abandonedOrders).run();
    await d1.db.delete(schema.promoCodes).run();
    await d1.db.delete(schema.productVariants).run();
    await d1.db.delete(schema.products).run();

    await d1.db
      .insert(schema.products)
      .values([
        {
          id: "prod_shoe",
          name: "حذاء رياضي كوزموس",
          handle: "cosmos-sneakers",
          price: 5500,
          compareAtPrice: 6500,
          costPrice: 3000,
          hasVariants: true,
          trackInventory: true,
          createdAt: T0,
          updatedAt: T0,
        },
        {
          id: "prod_watch",
          name: "ساعة يد كلاسيكية",
          handle: "classic-watch",
          price: 4200,
          hasVariants: true,
          trackInventory: true,
          createdAt: T0,
          updatedAt: T0,
        },
        {
          id: "prod_perfume",
          name: "عطر ملكي فاخر",
          handle: "royal-perfume",
          price: 3800,
          hasVariants: true,
          trackInventory: true,
          createdAt: T0,
          updatedAt: T0,
        },
        {
          id: "prod_printer",
          name: "طابعة Canon PIXMA G3430",
          handle: "canon-pixma-g3430",
          price: 34500,
          hasVariants: false,
          sku: "CANON-G3430",
          inventory: 6,
          trackInventory: true,
          createdAt: T0,
          updatedAt: T0,
        },
      ])
      .run();

    await d1.db
      .insert(schema.productVariants)
      .values([
        {
          id: "var_w_39",
          productId: "prod_shoe",
          variations: JSON.stringify({ اللون: "أبيض", المقاس: "39" }),
          price: 5500,
          sku: "SHOE-W-39",
          inventory: 5,
          isDefault: true,
          position: 1,
          createdAt: T0,
          updatedAt: T0,
        },
        {
          id: "var_w_41",
          productId: "prod_shoe",
          variations: JSON.stringify({ اللون: "أبيض", المقاس: "41" }),
          price: 5500,
          sku: "SHOE-W-41",
          inventory: 0,
          position: 2,
          createdAt: T0,
          updatedAt: T0,
        },
        {
          id: "var_b_39",
          productId: "prod_shoe",
          variations: JSON.stringify({ اللون: "أسود", المقاس: "39" }),
          price: 5500,
          sku: "SHOE-B-39",
          inventory: 0,
          position: 3,
          createdAt: T0,
          updatedAt: T0,
        },
        {
          id: "var_watch_blk",
          productId: "prod_watch",
          variations: JSON.stringify({ اللون: "أسود" }),
          price: 4200,
          sku: "WATCH-BLK",
          inventory: 8,
          isDefault: true,
          position: 1,
          createdAt: T0,
          updatedAt: T0,
        },
        {
          id: "var_perf_50",
          productId: "prod_perfume",
          variations: JSON.stringify({ الحجم: "50ml" }),
          price: 5000,
          sku: "PERF-50",
          inventory: 10,
          isDefault: true,
          position: 1,
          createdAt: T0,
          updatedAt: T0,
        },
      ])
      .run();

    await d1.db
      .insert(schema.promoCodes)
      .values({
        id: "promo_test10",
        code: "TEST10",
        influencerName: "Local Tester",
        discountType: "percentage",
        discountValue: 10,
        minOrderDzd: 1000,
        isActive: true,
        createdAt: T0,
      })
      .run();
  });

  it("1. Pure Direct COD: all 16 sectors enforce direct_cod + realtime_variant + minOrderQty=1", () => {
    expect(SECTORS_16).toHaveLength(16);
    for (const sector of SECTORS_16) {
      expect(sector.defaultSellingMode).toBe("direct_cod");
      expect(sector.defaultStockSyncPolicy).toBe("realtime_variant");
      expect(sector.minOrderQtyDefault).toBe(1);
    }
  });

  it("2. Dynamic Variant Modes & Out-of-Stock Rejection", async () => {
    const okShoe = await evaluateSectorStockPolicy(d1.db, {
      productId: "prod_shoe",
      variantId: "var_w_39",
      quantity: 2,
    });
    expect(okShoe.allowed).toBe(true);

    const oosSize41 = await evaluateSectorStockPolicy(d1.db, {
      productId: "prod_shoe",
      variantId: "var_w_41",
      quantity: 1,
    });
    expect(oosSize41.allowed).toBe(false);
    expect(oosSize41.reason).toBe("insufficient_stock");

    const oosBlack = await evaluateSectorStockPolicy(d1.db, {
      productId: "prod_shoe",
      variantId: "var_b_39",
      quantity: 1,
    });
    expect(oosBlack.allowed).toBe(false);

    const okWatch = await evaluateSectorStockPolicy(d1.db, {
      productId: "prod_watch",
      variantId: "var_watch_blk",
      quantity: 1,
    });
    expect(okWatch.allowed).toBe(true);

    const okPerfume = await evaluateSectorStockPolicy(d1.db, {
      productId: "prod_perfume",
      variantId: "var_perf_50",
      quantity: 1,
    });
    expect(okPerfume.allowed).toBe(true);

    const okPrinter = await evaluateSectorStockPolicy(d1.db, {
      productId: "prod_printer",
      quantity: 1,
    });
    expect(okPrinter.allowed).toBe(true);
  });

  it("3. Inventory Matrix Bulk Restock (CUMP), Reserve, Confirm Dispatch, and Retour Restore", async () => {
    const api = apiAs(d1, ADMIN, { "/api/inventory": inventoryRoutes });

    const restockRes = await api.post("/api/inventory/bulk-restock", {
      productId: "prod_shoe",
      batchUnitCostDzd: 3600,
      entries: [
        { variantId: "var_w_39", quantity: 5 },
        { variantId: "var_w_41", quantity: 3 },
      ],
    });
    expect(restockRes.status).toBe(200);
    expect(restockRes.body.data.updatedCount).toBe(2);

    const v39AfterRestock = await d1.db
      .select()
      .from(schema.productVariants)
      .where(eq(schema.productVariants.id, "var_w_39"))
      .get();
    expect(v39AfterRestock?.inventory).toBe(10);

    const line = [{ itemId: "item_1", productId: "prod_shoe", variantId: "var_w_39", quantity: 2 }];
    const reserved = await reserveOrderStock(d1.db, { orderId: "ord_e2e_1", items: line });
    expect(reserved.applied).toBe(1);

    const dispatched = await confirmDispatchStock(d1.db, { orderId: "ord_e2e_1", items: line });
    expect(dispatched.applied).toBe(1);

    const v39AfterDispatch = await d1.db
      .select()
      .from(schema.productVariants)
      .where(eq(schema.productVariants.id, "var_w_39"))
      .get();
    expect(v39AfterDispatch?.inventory).toBe(8);

    // Idempotent Retour restock
    const retour1 = await restoreRetourStock(d1.db, { orderId: "ord_e2e_1", items: line });
    const retour2 = await restoreRetourStock(d1.db, { orderId: "ord_e2e_1", items: line });
    expect(retour1.applied).toBe(1);
    expect(retour2.applied).toBe(0);

    const v39AfterRetour = await d1.db
      .select()
      .from(schema.productVariants)
      .where(eq(schema.productVariants.id, "var_w_39"))
      .get();
    expect(v39AfterRetour?.inventory).toBe(10);
  });

  it("4. Incomplete Checkout Lead Capture & Conversion", async () => {
    const api = apiAs(d1, ADMIN, { "/store": storeAbandonedRoutes });
    const sessionId = crypto.randomUUID();
    const capture = await api.post("/store/abandoned", {
      sessionId,
      customerName: "أمين بن علي",
      phone: "0551234567",
      wilayaId: 16,
      items: [{ productId: "prod_shoe", productName: "حذاء رياضي كوزموس", quantity: 1, unitPrice: 5500 }],
    });
    expect([200, 201]).toContain(capture.status);

    const convert = await api.patch(`/store/abandoned/${sessionId}/convert`, {
      orderId: "ord_e2e_conv",
      orderNumber: "ORD-E2E-1",
    });
    expect(convert.status).toBe(200);

    const row = await d1.db
      .select()
      .from(schema.abandonedOrders)
      .where(eq(schema.abandonedOrders.sessionId, sessionId))
      .get();
    expect(row?.status).toBe("converted");
  });

  it("5. Promo Code TEST10 Validation & Atomic Usage Increment", async () => {
    const api = apiAs(d1, ADMIN, { "/api/promo-codes": promoCodesPublicRoutes });
    const res = await api.post("/api/promo-codes/validate", {
      code: "TEST10",
      subtotalDzd: 5500,
      deliveryFee: 600,
    });
    expect(res.status).toBe(200);
    expect(res.body.data.valid).toBe(true);
    expect(res.body.data.discountDzd).toBe(550);

    await incrementPromoUsageAtomic(d1.db, "promo_test10");
    const promo = await d1.db
      .select()
      .from(schema.promoCodes)
      .where(eq(schema.promoCodes.id, "promo_test10"))
      .get();
    expect(promo?.usedCount).toBe(1);
  });

  it("6. Staff RBAC Isolation & Audit Log Recording", async () => {
    const orderStaffApi = apiAs(d1, staff([SCOPES.ORDERS_READ]), {
      "/api/inventory": inventoryRoutes,
    });
    const denied = await orderStaffApi.get("/api/inventory");
    expect(denied.status).toBe(403);

    await recordAuditLog(d1.db, {
      actorUserId: "usr_owner",
      actorName: "Local Owner",
      action: "inventory.bulk_restock",
      targetLabel: "prod_shoe",
      diffSummary: "Restocked cosmos sneakers",
    });
    const logs = await listAuditLogs(d1.db, { action: "inventory.bulk_restock" });
    expect(logs.length).toBeGreaterThanOrEqual(1);
  });

  it("7. Local SEO 301 Redirects & Bilingual AEO Metadata", async () => {
    await recordSlugRedirect(d1.db, {
      oldPath: "/products/old-cosmos",
      newPath: "/products/cosmos-sneakers",
      entityType: "product",
    });
    const target = await resolveSlugRedirect(d1.db, "/products/old-cosmos");
    expect(target).toBe("/products/cosmos-sneakers");

    const seo = generateBilingualAlgerianSeo({
      title: "حذاء رياضي كوزموس",
      description: "حذاء رياضي مريح بالدفع عند الاستلام في 69 ولاية",
      priceDzd: 5500,
    });
    expect(seo.seoTitle.length).toBeGreaterThan(0);
    expect(seo.seoDescription.length).toBeGreaterThan(0);
    expect(seo.faqs.length).toBeGreaterThan(0);
  });
});
