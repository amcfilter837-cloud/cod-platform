import { z } from "@hono/zod-openapi";
import { and, asc, eq } from "drizzle-orm";
import type { Context } from "hono";
import type { AppContext } from "@/types";
import { getDb, type AppDb } from "@/db";
import {
  landingPages,
  products,
  storeBrandShowcaseSettings,
  stores,
  storeSettings,
} from "../../../../cod-shared/db/schema";

async function resolveActiveStoreId(db: AppDb, c: Context<AppContext>): Promise<string> {
  const fromContext = c.get("storeId");
  if (typeof fromContext === "string" && fromContext.trim().length > 0) {
    const match = await db
      .select({ id: stores.id })
      .from(stores)
      .where(eq(stores.id, fromContext.trim()))
      .get();
    if (match?.id) return match.id;
  }
  const first = await db.select({ id: stores.id }).from(stores).limit(1).get();
  if (!first?.id) {
    throw new Error("No store record found in database");
  }
  return first.id;
}
import { defineRoute } from "@/lib/route-builder";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";

export type CardQuickOrderMode = "instant_modal" | "open_landing_page";
export type CartAddBehavior = "open_drawer" | "toast_only";
export type ProductShowcaseStyle =
  | "grid"
  | "clothing_rail"
  | "cinematic_aura"
  | "lookbook_hotspots"
  | "diagonal_staircase";

export interface BrandShowcaseSettingsRecord {
  storeId: string;
  marqueeItems: string[];
  cardQuickOrderMode: CardQuickOrderMode;
  cartAddBehavior: CartAddBehavior;
  productShowcaseStyle: ProductShowcaseStyle;
  updatedAt: string;
}

export async function getBrandShowcaseSettings(
  db: AppDb,
  storeId: string,
): Promise<BrandShowcaseSettingsRecord> {
  const [row, settingsRow] = await Promise.all([
    db
      .select()
      .from(storeBrandShowcaseSettings)
      .where(eq(storeBrandShowcaseSettings.storeId, storeId))
      .get(),
    db
      .select({ productShowcaseStyle: storeSettings.productShowcaseStyle })
      .from(storeSettings)
      .where(eq(storeSettings.storeId, storeId))
      .get(),
  ]);
  const productShowcaseStyle: ProductShowcaseStyle =
    settingsRow?.productShowcaseStyle === "clothing_rail" ||
    settingsRow?.productShowcaseStyle === "cinematic_aura" ||
    settingsRow?.productShowcaseStyle === "lookbook_hotspots" ||
    settingsRow?.productShowcaseStyle === "diagonal_staircase"
      ? settingsRow.productShowcaseStyle
      : "grid";

  if (!row) {
    return {
      storeId,
      marqueeItems: [],
      cardQuickOrderMode: "instant_modal",
      cartAddBehavior: "open_drawer",
      productShowcaseStyle,
      updatedAt: new Date().toISOString(),
    };
  }

  let marqueeItems: string[] = [];
  try {
    const parsed = JSON.parse(row.marqueeItemsJson);
    if (Array.isArray(parsed)) {
      marqueeItems = parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
    }
  } catch {
    marqueeItems = [];
  }

  return {
    storeId: row.storeId,
    marqueeItems,
    cardQuickOrderMode: row.cardQuickOrderMode === "open_landing_page" ? "open_landing_page" : "instant_modal",
    cartAddBehavior: row.cartAddBehavior === "toast_only" ? "toast_only" : "open_drawer",
    productShowcaseStyle,
    updatedAt: row.updatedAt,
  };
}

export async function getPublicBrandShowcaseHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const storeId = await resolveActiveStoreId(db, c);
  const settings = await getBrandShowcaseSettings(db, storeId);

  const featuredLandingPages = await db
    .select({
      id: landingPages.id,
      slug: landingPages.slug,
      name: landingPages.name,
      productId: landingPages.productId,
      productName: products.name,
      productHandle: products.handle,
      homeDisplayOrder: landingPages.homeDisplayOrder,
    })
    .from(landingPages)
    .leftJoin(products, eq(landingPages.productId, products.id))
    .where(
      and(
        eq(landingPages.status, "published"),
        eq(landingPages.showOnStoreHome, true),
      ),
    )
    .orderBy(asc(landingPages.homeDisplayOrder))
    .all();

  return c.json(
    {
      success: true,
      data: {
        marqueeItems: settings.marqueeItems,
        cardQuickOrderMode: settings.cardQuickOrderMode,
        featuredLandingPages,
      },
    },
    200,
  );
}

const updateBrandShowcaseSchema = z.object({
  marqueeItems: z.array(z.string().trim().min(1).max(120)).max(12).optional(),
  cardQuickOrderMode: z.enum(["instant_modal", "open_landing_page"]).optional(),
  cartAddBehavior: z.enum(["open_drawer", "toast_only"]).optional(),
  productShowcaseStyle: z.enum(["grid", "clothing_rail", "cinematic_aura", "lookbook_hotspots", "diagonal_staircase"]).optional(),
});

export async function getBrandShowcaseSettingsHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const storeId = await resolveActiveStoreId(db, c);
  const settings = await getBrandShowcaseSettings(db, storeId);
  return c.json({ success: true, data: settings }, 200);
}

export async function updateBrandShowcaseSettingsHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const storeId = await resolveActiveStoreId(db, c);
  const body = ((c.req as any).valid?.("json") ??
    updateBrandShowcaseSchema.parse(await c.req.json())) as z.infer<typeof updateBrandShowcaseSchema>;
  const current = await getBrandShowcaseSettings(db, storeId);

  const nextMarqueeItems = body.marqueeItems ?? current.marqueeItems;
  const nextMode = body.cardQuickOrderMode ?? current.cardQuickOrderMode;
  const nextCartAdd = body.cartAddBehavior ?? current.cartAddBehavior;
  const nextShowcaseStyle = body.productShowcaseStyle ?? current.productShowcaseStyle;
  const updatedAt = new Date().toISOString();

  await db
    .insert(storeBrandShowcaseSettings)
    .values({
      storeId,
      marqueeItemsJson: JSON.stringify(nextMarqueeItems),
      cardQuickOrderMode: nextMode,
      cartAddBehavior: nextCartAdd,
      updatedAt,
    })
    .onConflictDoUpdate({
      target: storeBrandShowcaseSettings.storeId,
      set: {
        marqueeItemsJson: JSON.stringify(nextMarqueeItems),
        cardQuickOrderMode: nextMode,
        cartAddBehavior: nextCartAdd,
        updatedAt,
      },
    })
    .run();

  if (body.productShowcaseStyle !== undefined) {
    await db
      .insert(storeSettings)
      .values({
        storeId,
        productShowcaseStyle: nextShowcaseStyle,
        updatedAt,
      })
      .onConflictDoUpdate({
        target: storeSettings.storeId,
        set: {
          productShowcaseStyle: nextShowcaseStyle,
          updatedAt,
        },
      })
      .run();
  }

  return c.json(
    {
      success: true,
      data: {
        storeId,
        marqueeItems: nextMarqueeItems,
        cardQuickOrderMode: nextMode,
        cartAddBehavior: nextCartAdd,
        productShowcaseStyle: nextShowcaseStyle,
        updatedAt,
      },
    },
    200,
  );
}

export const getStoreBrandShowcaseRoute = defineRoute({
  method: "get",
  path: "/brand-showcase",
  auth: "store",
  tags: ["Store API"],
  summary: "Get storefront brand showcase settings and featured landing pages",
  operationId: "getStoreBrandShowcase",
  responses: { 200: { description: "Brand showcase configuration" } },
  handler: getPublicBrandShowcaseHandler,
});

export const getBrandShowcaseSettingsRoute = defineRoute({
  method: "get",
  path: "/brand-showcase-settings",
  auth: { scope: SCOPES.LANDING_PAGES_READ },
  tags: ["Landing Pages"],
  summary: "Get store brand showcase and marquee settings",
  operationId: "getBrandShowcaseSettings",
  responses: { 200: { description: "Brand showcase settings" } },
  handler: getBrandShowcaseSettingsHandler,
});

export const updateBrandShowcaseSettingsRoute = defineRoute({
  method: "put",
  path: "/brand-showcase-settings",
  auth: { scope: SCOPES.LANDING_PAGES_MANAGE },
  tags: ["Landing Pages"],
  summary: "Update store brand showcase and marquee settings",
  operationId: "updateBrandShowcaseSettings",
  body: updateBrandShowcaseSchema,
  responses: { 200: { description: "Brand showcase settings updated" } },
  handler: updateBrandShowcaseSettingsHandler,
});
