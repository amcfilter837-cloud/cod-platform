import type { Context, Next } from "hono";
import { getDb } from "@/db";
import { maybeSweepDemoSandbox, purgeExpiredDemoSandbox } from "@/services/demo-cleanup";
import type { AppContext } from "@/types/app";
import type { Env } from "@/types/env";
import { storeSettings } from "../../../cod-shared/db/schema";

const DEMO_LOCKED_MESSAGE =
  "هذه الميزة مقفلة في النسخة التجريبية — اطلب نسختك الخاصة لتفعيل جميع الصلاحيات";

const WRITE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const MAX_DEMO_LANDING_PAGES = 25;
const MAX_DEMO_PRODUCTS = 30;

export async function demoGuardMiddleware(c: Context<AppContext>, next: Next) {
  if (c.env.DEMO_MODE !== "true") {
    return next();
  }

  // Opportunistic non-blocking 60-minute cleanup sweep
  try {
    c.executionCtx?.waitUntil(maybeSweepDemoSandbox(c.env).catch(() => {}));
  } catch {
    // Ignore when running outside Workers ExecutionContext
  }

  const method = c.req.method.toUpperCase();
  const path = c.req.path;

  if (!WRITE_METHODS.has(method)) {
    return next();
  }

  // Always block demo account email/password changes & sensitive domain/MCP settings
  const isLockedUserAction =
    path.startsWith("/api/users") &&
    (method === "DELETE" || method === "PATCH" || path.includes("password"));
  const isLockedSensitiveSettings =
    path.startsWith("/api/settings/domain") || path.startsWith("/api/mcp");

  if (isLockedUserAction || isLockedSensitiveSettings) {
    return c.json({ code: "DEMO_MODE_LOCKED", error: DEMO_LOCKED_MESSAGE }, 403);
  }

  // Block deleting baseline seeded (is_demo_seed = 1) products or landing pages
  if (method === "DELETE" && path.startsWith("/api/products/")) {
    const id = path.slice("/api/products/".length).split("/")[0];
    if (id) {
      const row = await c.env.DB.prepare(`SELECT is_demo_seed FROM products WHERE id = ?1`)
        .bind(id)
        .first<{ is_demo_seed: number }>();
      if (row?.is_demo_seed === 1) {
        return c.json(
          { code: "DEMO_SEED_PROTECTED", error: "لا يمكن حذف المنتجات الأساسية للنسخة التجريبية" },
          403
        );
      }
    }
  }

  if (method === "DELETE" && path.startsWith("/api/landing-pages/")) {
    const id = path.slice("/api/landing-pages/".length).split("/")[0];
    if (id) {
      const row = await c.env.DB.prepare(`SELECT is_demo_seed FROM landing_pages WHERE id = ?1`)
        .bind(id)
        .first<{ is_demo_seed: number }>();
      if (row?.is_demo_seed === 1) {
        return c.json(
          { code: "DEMO_SEED_PROTECTED", error: "لا يمكن حذف صفحات الهبوط الأساسية للنسخة التجريبية" },
          403
        );
      }
    }
  }

  // Gentle anti-abuse caps for ephemeral demo creations
  if (method === "POST" && path === "/api/landing-pages") {
    const countRow = await c.env.DB.prepare(
      `SELECT COUNT(*) AS cnt FROM landing_pages WHERE is_demo_seed = 0`
    ).first<{ cnt: number }>();
    if ((countRow?.cnt ?? 0) >= MAX_DEMO_LANDING_PAGES) {
      return c.json(
        {
          code: "DEMO_QUOTA_EXCEEDED",
          error: `تم الوصول للحد الأقصى في النسخة التجريبية (${MAX_DEMO_LANDING_PAGES} صفحة هبوط)`,
        },
        429
      );
    }
  }

  if (method === "POST" && path === "/api/products") {
    const countRow = await c.env.DB.prepare(
      `SELECT COUNT(*) AS cnt FROM products WHERE is_demo_seed = 0`
    ).first<{ cnt: number }>();
    if ((countRow?.cnt ?? 0) >= MAX_DEMO_PRODUCTS) {
      return c.json(
        {
          code: "DEMO_QUOTA_EXCEEDED",
          error: `تم الوصول للحد الأقصى في النسخة التجريبية (${MAX_DEMO_PRODUCTS} منتج)`,
        },
        429
      );
    }
  }

  return next();
}

export async function subscriptionGuardMiddleware(c: Context<AppContext>, next: Next) {
  if (c.env.DEMO_MODE === "true") {
    return next();
  }

  const method = c.req.method.toUpperCase();
  const path = c.req.path;

  if (!WRITE_METHODS.has(method) || path.startsWith("/api/system/")) {
    return next();
  }

  const db = getDb(c.env.DB);
  const row = await db
    .select({
      subscriptionStatus: storeSettings.subscriptionStatus,
      subscriptionExpiresAt: storeSettings.subscriptionExpiresAt,
    })
    .from(storeSettings)
    .limit(1)
    .get();

  if (!row) {
    return next();
  }

  if (row.subscriptionStatus === "suspended") {
    return c.json(
      {
        code: "SUBSCRIPTION_SUSPENDED",
        error: "تم إيقاف الاشتراك السنوي — يرجى التواصل للتجديد",
      },
      403
    );
  }

  if (row.subscriptionExpiresAt) {
    const expiresAtMs = Date.parse(row.subscriptionExpiresAt);
    if (!Number.isNaN(expiresAtMs) && Date.now() > expiresAtMs) {
      return c.json(
        {
          code: "SUBSCRIPTION_EXPIRED",
          error: "انتهت صلاحية الاشتراك السنوي — يرجى التجديد",
        },
        402
      );
    }
  }

  return next();
}

export async function resetDemoSandbox(env: Env): Promise<void> {
  await purgeExpiredDemoSandbox(env);
}
