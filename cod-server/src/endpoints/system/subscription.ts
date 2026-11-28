import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import type { AppContext } from "@/types/app";
import { storeSettings, stores } from "../../../../cod-shared/db/schema";

const systemSubscriptionRouter = new Hono<AppContext>();

const updateSubscriptionSchema = z.object({
  clientSlug: z.string().min(1).max(64).optional(),
  subscriptionPlan: z.string().min(1).max(64).optional(),
  subscriptionStatus: z.enum(["active", "expiring_soon", "suspended"]).optional(),
  subscriptionStartedAt: z.string().optional(),
  subscriptionExpiresAt: z.string().optional(),
  agencyWhatsapp: z.string().max(64).optional(),
  customDomain: z.string().max(255).nullable().optional(),
  storeName: z.string().min(1).max(120).optional(),
});

function constantTimeEquals(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

systemSubscriptionRouter.get("/status", async (c) => {
  const db = getDb(c.env.DB);
  const store = await db
    .select({ id: stores.id, name: stores.name, domain: stores.domain })
    .from(stores)
    .limit(1)
    .get();
  const settings = store
    ? await db
        .select({
          clientSlug: storeSettings.clientSlug,
          subscriptionPlan: storeSettings.subscriptionPlan,
          subscriptionStatus: storeSettings.subscriptionStatus,
          subscriptionStartedAt: storeSettings.subscriptionStartedAt,
          subscriptionExpiresAt: storeSettings.subscriptionExpiresAt,
          agencyWhatsapp: storeSettings.agencyWhatsapp,
          customDomain: storeSettings.customDomain,
        })
        .from(storeSettings)
        .where(eq(storeSettings.storeId, store.id))
        .get()
    : undefined;

  const expiresAt = settings?.subscriptionExpiresAt ?? null;
  let remainingDays: number | null = null;
  let isExpired = false;
  if (expiresAt) {
    const diffMs = Date.parse(expiresAt) - Date.now();
    if (!Number.isNaN(diffMs)) {
      remainingDays = Math.ceil(diffMs / 86_400_000);
      isExpired = diffMs <= 0;
    }
  }

  const effectiveStatus =
    settings?.subscriptionStatus === "suspended"
      ? "suspended"
      : isExpired
        ? "suspended"
        : remainingDays !== null && remainingDays <= 30
          ? "expiring_soon"
          : (settings?.subscriptionStatus ?? "active");

  return c.json({
    demoMode: c.env.DEMO_MODE === "true",
    storeName: store?.name ?? "",
    clientSlug: settings?.clientSlug ?? "demo",
    subscriptionPlan: settings?.subscriptionPlan ?? "annual_pro",
    subscriptionStatus: effectiveStatus,
    subscriptionStartedAt: settings?.subscriptionStartedAt ?? null,
    subscriptionExpiresAt: expiresAt,
    remainingDays,
    isExpired,
    agencyWhatsapp: settings?.agencyWhatsapp ?? "",
    customDomain: settings?.customDomain ?? store?.domain ?? null,
  });
});

systemSubscriptionRouter.post("/subscription", async (c) => {
  const expectedSecret = c.env.AGENCY_MASTER_SECRET;
  const providedSecret = c.req.header("X-Agency-Master-Secret") ?? "";
  if (!expectedSecret || !constantTimeEquals(providedSecret, expectedSecret)) {
    return c.json({ code: "UNAUTHORIZED", error: "Invalid agency master secret" }, 401);
  }

  const parsed = updateSubscriptionSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ code: "VALIDATION_ERROR", error: parsed.error.message }, 400);
  }

  const db = getDb(c.env.DB);
  const store = await db.select({ id: stores.id }).from(stores).limit(1).get();
  if (!store) {
    return c.json({ code: "NOT_FOUND", error: "Store not found" }, 404);
  }

  const data = parsed.data;
  const now = new Date().toISOString();

  if (data.storeName !== undefined || data.customDomain !== undefined) {
    await db
      .update(stores)
      .set({
        ...(data.storeName !== undefined ? { name: data.storeName } : {}),
        ...(data.customDomain !== undefined ? { domain: data.customDomain } : {}),
        updatedAt: now,
      })
      .where(eq(stores.id, store.id));
  }

  await db
    .insert(storeSettings)
    .values({
      storeId: store.id,
      clientSlug: data.clientSlug ?? "demo",
      subscriptionPlan: data.subscriptionPlan ?? "annual_pro",
      subscriptionStatus: data.subscriptionStatus ?? "active",
      subscriptionStartedAt: data.subscriptionStartedAt ?? now,
      subscriptionExpiresAt: data.subscriptionExpiresAt ?? null,
      agencyWhatsapp: data.agencyWhatsapp ?? "",
      customDomain: data.customDomain ?? null,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: storeSettings.storeId,
      set: {
        ...(data.clientSlug !== undefined ? { clientSlug: data.clientSlug } : {}),
        ...(data.subscriptionPlan !== undefined ? { subscriptionPlan: data.subscriptionPlan } : {}),
        ...(data.subscriptionStatus !== undefined ? { subscriptionStatus: data.subscriptionStatus } : {}),
        ...(data.subscriptionStartedAt !== undefined ? { subscriptionStartedAt: data.subscriptionStartedAt } : {}),
        ...(data.subscriptionExpiresAt !== undefined ? { subscriptionExpiresAt: data.subscriptionExpiresAt } : {}),
        ...(data.agencyWhatsapp !== undefined ? { agencyWhatsapp: data.agencyWhatsapp } : {}),
        ...(data.customDomain !== undefined ? { customDomain: data.customDomain } : {}),
        updatedAt: now,
      },
    });

  const updated = await db
    .select({
      clientSlug: storeSettings.clientSlug,
      subscriptionPlan: storeSettings.subscriptionPlan,
      subscriptionStatus: storeSettings.subscriptionStatus,
      subscriptionStartedAt: storeSettings.subscriptionStartedAt,
      subscriptionExpiresAt: storeSettings.subscriptionExpiresAt,
      agencyWhatsapp: storeSettings.agencyWhatsapp,
      customDomain: storeSettings.customDomain,
    })
    .from(storeSettings)
    .where(eq(storeSettings.storeId, store.id))
    .get();

  return c.json({ ok: true, subscription: updated });
});

export { systemSubscriptionRouter };
