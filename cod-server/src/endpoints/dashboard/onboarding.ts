import { Hono } from "hono";
import type { AppContext } from "@/types/app";

const dashboardOnboardingRouter = new Hono<AppContext>();

dashboardOnboardingRouter.get("/onboarding-status", async (c) => {
  const store = await c.env.DB.prepare(`SELECT id, name, domain FROM stores LIMIT 1`).first<{
    id: string;
    name: string;
    domain: string | null;
  }>();

  const settings = store
    ? await c.env.DB.prepare(
        `SELECT contact_phone, custom_domain FROM store_settings WHERE store_id = ?1`
      )
        .bind(store.id)
        .first<{ contact_phone: string; custom_domain: string | null }>()
    : null;

  const courier = await c.env.DB.prepare(
    `SELECT id FROM delivery_companies WHERE is_active = 1 LIMIT 1`
  ).first<{ id: string }>();

  const product = await c.env.DB.prepare(
    `SELECT id FROM products WHERE status = 'active' LIMIT 1`
  ).first<{ id: string }>();

  const landing = await c.env.DB.prepare(
    `SELECT id, slug FROM landing_pages ORDER BY created_at DESC LIMIT 1`
  ).first<{ id: string; slug: string }>();

  const baseStoreUrl =
    c.env.STOREFRONT_URL ||
    (settings?.custom_domain ? `https://${settings.custom_domain}` : store?.domain ? `https://${store.domain}` : "");

  return c.json({
    storeConfigured: Boolean(store?.name?.trim() && settings?.contact_phone?.trim()),
    courierConnected: Boolean(courier),
    firstProductAdded: Boolean(product),
    firstLandingPageReady: Boolean(landing),
    latestLandingPage: landing
      ? {
          id: landing.id,
          slug: landing.slug,
          publicUrl: baseStoreUrl ? `${baseStoreUrl.replace(/\/+$/, "")}/lp/${landing.slug}` : `/lp/${landing.slug}`,
        }
      : null,
  });
});

export { dashboardOnboardingRouter };
