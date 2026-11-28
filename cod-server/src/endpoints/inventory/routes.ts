/**
 * Inventory & Stock Management API (/api/inventory)
 *
 * Built with defineRoute() — exposes KPIs, product/variant stock levels
 * (physical, reserved, available), manual/supplier adjustments, and the
 * Ecotrack-linked stock movements audit ledger.
 */
import { OpenAPIHono, z } from "@hono/zod-openapi";
import { desc, eq } from "drizzle-orm";
import type { Context } from "hono";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { products, productVariants, stockMovements } from "@/db/schema";
import { defineRoute } from "@/lib/route-builder";
import { NotFoundError } from "@/lib/errors/classes";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import { applySupplierRestockWithCump } from "@/services/inventory";
import { getProductVariantMode } from "@/services/variant-modes";
import { extractColorName } from "../../../../cod-shared/products/color-image-sync";

const adjustBodySchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().nullable().optional(),
  mode: z.enum(["add", "set"]),
  quantity: z.number().int().min(0),
  reason: z.string().max(240).optional(),
  movementType: z.enum(["supplier_restock", "manual_adjustment"]).optional(),
  batchUnitCostDzd: z.number().min(0).optional(),
  supplierName: z.string().max(160).optional().nullable(),
  updateAverageCost: z.boolean().optional(),
});

export async function getInventoryHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const search = (c.req.query("q") ?? "").trim().toLowerCase();

  const [allProducts, allVariants] = await Promise.all([
    db.select().from(products).orderBy(desc(products.updatedAt)).all(),
    db.select().from(productVariants).all(),
  ]);

  const variantsByProduct = new Map<string, typeof allVariants>();
  for (const v of allVariants) {
    const arr = variantsByProduct.get(v.productId) ?? [];
    arr.push(v);
    variantsByProduct.set(v.productId, arr);
  }

  let totalPhysicalUnits = 0;
  let totalStockValueDzd = 0;
  let reservedUnits = 0;
  let lowStockCount = 0;

  const items = await Promise.all(
    allProducts
      .filter((p) => !search || p.name.toLowerCase().includes(search) || (p.sku ?? "").toLowerCase().includes(search))
      .map(async (p) => {
        const pVars = variantsByProduct.get(p.id) ?? [];
        const variantMode = await getProductVariantMode(db, p.id);
        const variants = pVars.map((v) => {
          const available = Math.max(0, v.inventory - v.reservedQuantity);
          return {
            id: v.id,
            sku: v.sku,
            variations: v.variations,
            price: v.price,
            purchasePriceDzd: v.purchasePriceDzd ?? p.purchasePriceDzd,
            stockQuantity: v.inventory,
            reservedQuantity: v.reservedQuantity,
            availableQuantity: available,
            lowStockThreshold: v.lowStockThreshold,
          };
        });

        const byColor = new Map<string, number[]>();
        const depletedSizes: string[] = [];
        for (const v of variants) {
          let parsed: Record<string, string> = {};
          try {
            parsed = JSON.parse(v.variations) as Record<string, string>;
          } catch {}
          const color = extractColorName(parsed);
          if (color) {
            const list = byColor.get(color) ?? [];
            list.push(v.availableQuantity);
            byColor.set(color, list);
          }
          if (v.availableQuantity <= 0) {
            const label = Object.values(parsed).join(" ");
            if (label) depletedSizes.push(label);
          }
        }
        const depletedColors = [...byColor.entries()]
          .filter(([, qtys]) => qtys.length > 0 && qtys.every((q) => q <= 0))
          .map(([color]) => color);

        const stockQuantity = p.hasVariants
          ? variants.reduce((sum, v) => sum + v.stockQuantity, 0)
          : p.inventory;
        const reservedQuantity = p.hasVariants
          ? variants.reduce((sum, v) => sum + v.reservedQuantity, 0)
          : p.reservedQuantity;
        const availableQuantity = Math.max(0, stockQuantity - reservedQuantity);

        totalPhysicalUnits += stockQuantity;
        reservedUnits += reservedQuantity;
        totalStockValueDzd += p.hasVariants
          ? variants.reduce((sum, v) => sum + v.stockQuantity * v.purchasePriceDzd, 0)
          : stockQuantity * p.purchasePriceDzd;

        if (p.trackInventory && availableQuantity <= p.lowStockThreshold) {
          lowStockCount++;
        }

        return {
          id: p.id,
          name: p.name,
          sku: p.sku,
          price: p.price,
          packagingCostDzd: p.packagingCostDzd,
          hasVariants: p.hasVariants,
          variantMode,
          depletedColors,
          depletedSizes,
          trackInventory: p.trackInventory,
          lowStockThreshold: p.lowStockThreshold,
          purchasePriceDzd: p.purchasePriceDzd,
          stockQuantity,
          reservedQuantity,
          availableQuantity,
          variants,
        };
      })
  );

  return c.json({
    success: true,
    data: {
      kpis: {
        totalPhysicalUnits,
        totalStockValueDzd,
        reservedUnits,
        lowStockCount,
      },
      items,
    },
  });
}

export async function adjustInventoryHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const body = adjustBodySchema.parse(await c.req.json());

  if (
    (body.movementType === "supplier_restock" || body.mode === "add") &&
    typeof body.batchUnitCostDzd === "number"
  ) {
    const result = await applySupplierRestockWithCump(db, {
      productId: body.productId,
      variantId: body.variantId ?? null,
      addedQuantity: body.quantity,
      batchUnitCostDzd: body.batchUnitCostDzd,
      supplierName: body.supplierName ?? null,
      updateAverageCost: body.updateAverageCost !== false,
      notes: body.reason,
    });
    return c.json({
      success: true,
      data: {
        qtyBefore: result.qtyBefore,
        qtyAfter: result.qtyAfter,
        delta: body.quantity,
        previousAvgCostDzd: result.previousAvgCostDzd,
        newAvgCostDzd: result.newAvgCostDzd,
        totalBatchCostDzd: result.totalBatchCostDzd,
      },
    });
  }

  const prod = await db
    .select()
    .from(products)
    .where(eq(products.id, body.productId))
    .get();
  if (!prod) {
    throw new NotFoundError("Product", body.productId);
  }

  let qtyBefore = prod.inventory;
  if (body.variantId) {
    const variant = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, body.variantId))
      .get();
    if (!variant) throw new NotFoundError("Variant", body.variantId);
    qtyBefore = variant.inventory;
  }

  const qtyAfter =
    body.mode === "add" ? qtyBefore + body.quantity : body.quantity;
  const delta = qtyAfter - qtyBefore;
  const now = new Date().toISOString();

  if (body.variantId) {
    await db
      .update(productVariants)
      .set({ inventory: qtyAfter, updatedAt: now })
      .where(eq(productVariants.id, body.variantId))
      .run();
  } else {
    await db
      .update(products)
      .set({ inventory: qtyAfter, updatedAt: now })
      .where(eq(products.id, body.productId))
      .run();
  }

  const movementType =
    body.mode === "add"
      ? "PURCHASE"
      : delta >= 0
        ? "ADJUSTMENT_ADD"
        : "ADJUSTMENT_REMOVE";

  await db
    .insert(stockMovements)
    .values({
      id: `sm_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`,
      productId: body.productId,
      variantId: body.variantId ?? null,
      type: movementType,
      delta: delta === 0 ? 1 : delta,
      qtyBefore,
      qtyAfter,
      reason:
        body.reason?.trim() ||
        (body.mode === "add" ? "supplier_restock" : "manual_adjustment"),
      createdBy: "merchant",
      createdByName: "Merchant",
      createdAt: now,
    })
    .run();

  return c.json({ success: true, data: { qtyBefore, qtyAfter, delta } });
}

export async function listInventoryMovementsHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const filter = c.req.query("filter") ?? "all";

  const [rows, allProducts, allVariants] = await Promise.all([
    db.select().from(stockMovements).orderBy(desc(stockMovements.createdAt)).limit(200).all(),
    db.select({ id: products.id, name: products.name }).from(products).all(),
    db.select({ id: productVariants.id, variations: productVariants.variations }).from(productVariants).all(),
  ]);

  const productNames = new Map(allProducts.map((p) => [p.id, p.name]));
  const variantLabels = new Map(allVariants.map((v) => [v.id, v.variations]));

  const filtered = rows.filter((r) => {
    if (filter === "dispatch") return r.reason === "ecotrack_confirmed_out";
    if (filter === "retour") return r.type === "ORDER_RETURNED" || r.reason === "retour_restocked";
    if (filter === "restock") return r.type === "PURCHASE" || r.reason === "supplier_restock";
    if (filter === "manual") return r.type === "ADJUSTMENT_ADD" || r.type === "ADJUSTMENT_REMOVE";
    return true;
  });

  return c.json({
    success: true,
    data: filtered.map((r) => ({
      id: r.id,
      productId: r.productId,
      productName: productNames.get(r.productId) ?? r.productId,
      variantId: r.variantId,
      variantLabel: r.variantId ? variantLabels.get(r.variantId) ?? null : null,
      type: r.type,
      delta: r.delta,
      qtyBefore: r.qtyBefore,
      qtyAfter: r.qtyAfter,
      reason: r.reason,
      reference: r.reference,
      carrier: r.carrier,
      trackingId: r.trackingId,
      unitCostDzd: r.unitCostDzd,
      totalBatchCostDzd: r.totalBatchCostDzd,
      previousAvgCostDzd: r.previousAvgCostDzd,
      newAvgCostDzd: r.newAvgCostDzd,
      supplierName: r.supplierName,
      createdByName: r.createdByName,
      createdAt: r.createdAt,
    })),
  });
}

const getInventoryRoute = defineRoute({
  method: "get",
  path: "/",
  auth: { scope: SCOPES.STOCK_READ },
  tags: ["Inventory"],
  summary: "Get inventory KPIs and product/variant stock levels",
  operationId: "getInventoryOverview",
  responses: {
    200: {
      description: "Inventory overview",
      content: { "application/json": { schema: z.object({ success: z.boolean(), data: z.any() }) } },
    },
  },
  handler: getInventoryHandler,
});

const adjustInventoryRoute = defineRoute({
  method: "post",
  path: "/adjust",
  auth: { scope: SCOPES.STOCK_MANAGE },
  tags: ["Inventory"],
  summary: "Adjust physical stock or add supplier restock",
  operationId: "adjustInventoryStock",
  body: adjustBodySchema,
  responses: {
    200: {
      description: "Stock adjusted",
      content: { "application/json": { schema: z.object({ success: z.boolean(), data: z.any() }) } },
    },
  },
  handler: adjustInventoryHandler,
});

const listMovementsRoute = defineRoute({
  method: "get",
  path: "/movements",
  auth: { scope: SCOPES.STOCK_READ },
  tags: ["Inventory"],
  summary: "List inventory movements audit log",
  operationId: "listInventoryMovements",
  responses: {
    200: {
      description: "Stock movements",
      content: { "application/json": { schema: z.object({ success: z.boolean(), data: z.any() }) } },
    },
  },
  handler: listInventoryMovementsHandler,
});

const bulkRestockBodySchema = z.object({
  productId: z.string().min(1),
  batchUnitCostDzd: z.number().min(0),
  supplierName: z.string().max(160).optional().nullable(),
  updateAverageCost: z.boolean().optional(),
  reason: z.string().max(240).optional(),
  entries: z
    .array(
      z.object({
        variantId: z.string().nullable().optional(),
        quantity: z.number().int().min(0),
      })
    )
    .min(1),
});

export async function bulkRestockInventoryHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof bulkRestockBodySchema> }).valid("json");
  const user = c.get("user") as { id?: string; name?: string } | undefined;
  const actor = { id: user?.id ?? "merchant", name: user?.name ?? "Merchant" };

  const results = [];
  for (const entry of body.entries) {
    if (entry.quantity <= 0) continue;
    const res = await applySupplierRestockWithCump(db, {
      productId: body.productId,
      variantId: entry.variantId ?? null,
      addedQuantity: entry.quantity,
      batchUnitCostDzd: body.batchUnitCostDzd,
      supplierName: body.supplierName ?? null,
      updateAverageCost: body.updateAverageCost ?? true,
      notes: body.reason ?? null,
      actor,
    });
    results.push({ variantId: entry.variantId ?? null, ...res });
  }

  return c.json({ success: true, data: { updatedCount: results.length, results } }, 200);
}

const bulkRestockInventoryRoute = defineRoute({
  method: "post",
  path: "/bulk-restock",
  auth: { scope: SCOPES.STOCK_MANAGE },
  tags: ["Inventory"],
  summary: "Bulk matrix restock across variants with CUMP calculation",
  operationId: "bulkRestockInventory",
  body: bulkRestockBodySchema,
  responses: {
    200: {
      description: "Bulk restock applied",
      content: { "application/json": { schema: z.object({ success: z.boolean(), data: z.any() }) } },
    },
  },
  handler: bulkRestockInventoryHandler,
});

const router = new OpenAPIHono<AppContext>();
router.openapi(getInventoryRoute.route, getInventoryRoute.handler);
router.openapi(adjustInventoryRoute.route, adjustInventoryRoute.handler);
router.openapi(bulkRestockInventoryRoute.route, bulkRestockInventoryRoute.handler);
router.openapi(listMovementsRoute.route, listMovementsRoute.handler);

export default router;
