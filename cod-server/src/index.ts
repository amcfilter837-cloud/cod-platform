/**
 * COD Flow Server - Cloudflare Worker
 * 
 * Main entry point for the backend API.
 */

import { OpenAPIHono } from "@hono/zod-openapi";
import type { AppContext, Env } from "@/types";
import { corsMiddleware } from "@/middleware/cors";
import { edgeCacheMiddleware } from "@/lib/edge-cache";
import { processOrderIngestBatch, type OrderIngestMessage } from "@/endpoints/orders/order-ingest-queue";
import { authMiddleware } from "@/middleware/auth";
import { demoGuardMiddleware, resetDemoSandbox, subscriptionGuardMiddleware } from "@/middleware/demo-and-subscription";
import { storeAuthMiddleware } from "@/middleware/storeAuth";
import { errorHandler } from "@/middleware/error";
import { systemSubscriptionRouter } from "@/endpoints/system/subscription";
import { dashboardOnboardingRouter } from "@/endpoints/dashboard/onboarding";
import { whatsappConfirmRouter } from "@/endpoints/orders/whatsapp-confirm";

// Import routes
import storeRoutes from "@/endpoints/store/routes";
import webhooksRouter from "@/endpoints/webhooks/routes";
import ordersRoutes from "@/endpoints/orders/routes";
import shipmentsRoutes from "@/endpoints/shipments/routes";
import { INBOUND_CRON, runInboundCron } from "@/inbound/cron";
import usersRoutes from "@/endpoints/users/routes";
import customersRoutes from "@/endpoints/customers/routes";
import customerGroupsRoutes from "@/endpoints/customer-groups/routes";
import customerTagsRoutes from "@/endpoints/customer-tags/routes";
import driversRoutes from "@/endpoints/drivers/routes";
import wilayasRoutes from "@/endpoints/wilayas/routes";
import deliveryCompaniesRoutes from "@/endpoints/delivery-companies/routes";
import productsRoutes from "@/endpoints/products/routes";
import productGroupsRoutes from "@/endpoints/product-groups/routes";
import landingPagesRoutes from "@/endpoints/landing-pages/routes";
import storePagesRoutes from "@/endpoints/store-pages/routes";
import menusRoutes from "@/endpoints/menus/routes";
import collectionsRoutes from "@/endpoints/collections/routes";
import checkoutFormRoutes from "@/endpoints/checkout-form/routes";
import appsRoutes from "@/endpoints/apps/routes";
import shippingLabelRoutes from "@/endpoints/shipping-labels/routes";
import shippingProfilesRoutes from "@/endpoints/shipping-profiles/routes";
import driverPaymentsRoutes from "@/endpoints/driver-payments/routes";
import { uploadsRouter as mediaUploadsRouter, serveRouter as mediaServeRouter } from "@/endpoints/media/routes";
import activityLogsRoutes from "@/endpoints/activity-logs/routes";
import eventsRoutes from "@/endpoints/events/routes";
import eventConsumersRoutes from "@/endpoints/event-consumers/routes";
import eventDeliveriesRoutes from "@/endpoints/event-deliveries/routes";
import storesRoutes from "@/endpoints/stores/routes";
import { settingsLegalRoutes } from "@/endpoints/settings/legal-routes";
import { settingsFooterRoutes } from "@/endpoints/settings/footer-routes";
import { settingsDashboardLayoutRoutes } from "@/endpoints/settings/dashboard-layout-routes";
import { settingsHeroVideoRoutes, storeHeroVideoRoutes } from "@/endpoints/settings/hero-video-routes";
import seoRoutes from "@/endpoints/seo/routes";
import themesRoutes from "@/endpoints/themes/routes";
import reviewsRoutes from "@/endpoints/reviews/routes";
import offersRoutes from "@/endpoints/offers/routes";
import couponsRoutes from "@/endpoints/coupons/routes";
import { promoCodesPublicRoutes, promoCodesAdminRoutes } from "@/endpoints/promo-codes/routes";
import { stockRouter, productStockRouter } from "@/endpoints/stock/routes";
import inventoryRoutes from "@/endpoints/inventory/routes";
import { registerSpecEndpoint } from "@/openapi/serve";
import { openApiValidationHook } from "@/openapi/validation-hook";
import mcpManagementRoutes from "@/endpoints/mcp/routes";
import analyticsRoutes from "@/endpoints/analytics/routes";
import marketingBroadcastsRoutes from "@/endpoints/marketing/broadcasts";
import pushRoutes from "@/endpoints/push/routes";
import abandonedOrdersRoutes from "@/endpoints/abandoned-orders/routes";
import storeAbandonedRoutes from "@/endpoints/abandoned-orders/store-routes";
import storeOtpRoutes from "@/endpoints/store-otp/store-routes";
import publicRmaRoutes from "@/endpoints/rma/public";
import adminRmaRoutes from "@/endpoints/rma/admin";
import publicRoutes from "@/endpoints/public/routes";
import abTestsRoutes from "@/endpoints/ab-tests/routes";
import feedRoutes from "@/endpoints/feed/routes";

import { drainAndContinue, wake, type DrainMessage } from "@/events/drain";
import { pruneEventLog } from "../../cod-shared/events/deliveries";
import { getDb } from "@/db";
import { sweepAbandonedOrders } from "@/cron/sweep-abandoned-orders";
import { sweepOrderAttempts } from "../../cod-shared/queries/order-protection";
import { runMediaSweep } from "@/cron/media-sweep";
import { refreshCarrierPlaces } from "@/cron/refresh-carrier-places";
import { runStuckReviewSweep } from "@/cron/settle-stuck-reviews";

// MCP remote server (remote Model Context Protocol endpoint for Claude / AI agents).
// The OAuthProvider owns OAuth (discovery, client registration, tokens, revocation)
// and the `/mcp` protected route; the Hono app below is its defaultHandler.
import { OAuthProvider, type OAuthProviderOptions, type TokenExchangeCallbackOptions } from "@cloudflare/workers-oauth-provider";
import { createCodMcpHandler } from "@/mcp/server-factory";
import { authorizeGet, authorizePost } from "@/mcp/authorize";
import { recordMcpLastUsed } from "@/mcp/last-used";
import { ALL_SCOPES } from "../../cod-shared/rbac/scopes";

// Cloudflare Workflow classes — MUST be re-exported so Cloudflare can bind
// them via wrangler.toml [[workflows]].
export { CodLandingPageImageUploadWorkflow } from "@/workflows/landing-page-image-upload";
export { CodReviewMediaWorkflow } from "@/workflows/review-media";

// OpenAPIHono extends Hono: existing routes/middleware keep working, and
// routes registered via app.openapi() validate requests and feed the
// generated spec. The default hook keeps framework validation errors in
// the platform error envelope.
const app = new OpenAPIHono<AppContext>({ defaultHook: openApiValidationHook });

// Global middleware
app.use("*", corsMiddleware);
app.use("*", async (c, next) => {
  const start = Date.now();
  await next();
  c.header("Server-Timing", `api;dur=${Date.now() - start}`);
});
app.onError(errorHandler);

// Media the store server serves itself (`direct` delivery) — public, cacheable
app.route("/media", mediaServeRouter);

// OpenAPI documentation — no auth required (public)
// Must be mounted BEFORE app.use("/api/*", authMiddleware)
registerSpecEndpoint(app);

// Webhook receivers — public, no auth, signature-verified internally
// MUST be mounted BEFORE app.use("/api/*", authMiddleware)
app.route("/webhooks", webhooksRouter);

// Store API — separate auth (must be before /api/* authMiddleware)
app.use("/store/*", storeAuthMiddleware);
app.use("/store/*", edgeCacheMiddleware);
app.route("/store", storeRoutes);
app.route("/store", storeHeroVideoRoutes);
app.route("/store", storeAbandonedRoutes);
app.route("/store", storeOtpRoutes);
app.route("/store/rma", publicRmaRoutes);

// Public promo code validation for storefront checkout
app.route("/api/promo-codes", promoCodesPublicRoutes);
app.route("/api/public", publicRoutes);
app.route("/feed", feedRoutes);

// OAuth authorization endpoint — routed here by the OAuthProvider's
// defaultHandler. Implements the Better Auth login-ticket bridge + consent.
app.get("/authorize", authorizeGet);
app.post("/authorize", authorizePost);

// Health check (no auth required)
app.get("/", (c) => {
  return c.json({
    service: "COD Flow API",
    version: "1.0.0",
    status: "healthy",
    environment: c.env.ENVIRONMENT
  });
});

app.get("/health", (c) => {
  return c.json({ status: "ok" });
});

// System subscription status & agency lifecycle endpoint
app.route("/api/system", systemSubscriptionRouter);

// Protected routes (require authentication)
app.use("/api/*", authMiddleware);
app.use("/api/*", demoGuardMiddleware);
app.use("/api/*", subscriptionGuardMiddleware);

// Mount endpoint routes
app.route("/api/media", mediaUploadsRouter);
app.route("/api/activity-logs", activityLogsRoutes);
app.route("/api/events", eventsRoutes);
app.route("/api/event-consumers", eventConsumersRoutes);
app.route("/api/event-deliveries", eventDeliveriesRoutes);
app.route("/api/orders", whatsappConfirmRouter);
app.route("/api/orders", ordersRoutes);
app.route("/api/dashboard", dashboardOnboardingRouter);
app.route("/api/rma", adminRmaRoutes);
app.route("/api/shipments", shipmentsRoutes);
app.route("/api/users", usersRoutes);
app.route("/api/customers", customersRoutes);
app.route("/api/customer-groups", customerGroupsRoutes);
app.route("/api/customer-tags", customerTagsRoutes);
app.route("/api/drivers", driversRoutes);
app.route("/api/wilayas", wilayasRoutes);
app.route("/api/delivery-companies", deliveryCompaniesRoutes);
app.route("/api/products", productsRoutes);
app.route("/api/product-groups", productGroupsRoutes);
app.route("/api/landing-pages", landingPagesRoutes);
app.route("/api/store-pages", storePagesRoutes);
app.route("/api/menus", menusRoutes);
app.route("/api/collections", collectionsRoutes);
app.route("/api/checkout-form", checkoutFormRoutes);
app.route("/api/apps", appsRoutes);
app.route("/api/shipping-labels", shippingLabelRoutes);
app.route("/api/shipping-profiles", shippingProfilesRoutes);
app.route("/api/driver-payments", driverPaymentsRoutes);
app.route("/api/stores", storesRoutes);
app.route("/api/settings", settingsLegalRoutes);
app.route("/api/settings", settingsFooterRoutes);
app.route("/api/settings", settingsDashboardLayoutRoutes);
app.route("/api/settings", settingsHeroVideoRoutes);
app.route("/api/seo", seoRoutes);
app.route("/api/themes", themesRoutes);
app.route("/api/reviews", reviewsRoutes);
app.route("/api/offers", offersRoutes);
app.route("/api/coupons", couponsRoutes);
app.route("/api/promo-codes", promoCodesAdminRoutes);
app.route("/api/stock", stockRouter);
app.route("/api/inventory", inventoryRoutes);
app.route("/api/products", productStockRouter);
app.route("/api/mcp", mcpManagementRoutes);
app.route("/api/analytics", analyticsRoutes);
app.route("/api/marketing/broadcasts", marketingBroadcastsRoutes);
app.route("/api/push", pushRoutes);
app.route("/api/abandoned-orders", abandonedOrdersRoutes);
app.route("/api/ab-tests", abTestsRoutes);

// 404 handler
app.notFound((c) => {
  return c.json({ error: "Not found" }, 404);
});

// ─── MCP OAuth provider ──────────────────────────────────────────────────────
// The `@cloudflare/workers-oauth-provider` owns the MCP OAuth surface:
//   • serves RFC 9728 protected-resource + RFC 8414 authorization-server
//     discovery, the token/revocation endpoints, and dynamic client
//     registration (DCR) / Client ID Metadata Documents (CIMD);
//   • guards `/mcp` (apiRoute): validates the opaque access token against
//     OAUTH_KV, binds the audience to the configured resource, decrypts the
//     application props into `ctx.props`, and hands the request to the MCP
//     handler; invalid/missing tokens get the spec `WWW-Authenticate` challenge;
//   • routes everything else — including `/authorize` — to `defaultHandler`
//     (this Hono app).
//
// Built lazily on first request because `resourceMetadata.resource` derives
// from `WORKER_SELF_URL`; `env` is constant per deployment, so the singleton
// never needs to be rebuilt.
let oauthProviderInstance: OAuthProvider<Env> | undefined;

function oauthProviderOptions(env: Env): OAuthProviderOptions<Env> {
  const resourceOrigin = new URL(env.WORKER_SELF_URL);
  return {
    apiRoute: "/mcp",
    apiHandler: {
      fetch: (request, requestEnv, ctx) => createCodMcpHandler(requestEnv)(request, requestEnv, ctx),
    },
    defaultHandler: {
      fetch: (request, requestEnv, ctx) => app.fetch(request, requestEnv, ctx),
    },
    authorizeEndpoint: "/authorize",
    tokenEndpoint: "/oauth/token",
    clientRegistrationEndpoint: "/oauth/register",
    clientIdMetadataDocumentEnabled: true,
    scopesSupported: ALL_SCOPES,
    resourceMetadata: {
      resource: new URL("/mcp", resourceOrigin).toString(),
      ...(resourceOrigin.protocol === "https:" ? { authorization_servers: [resourceOrigin.origin] } : {}),
      scopes_supported: ALL_SCOPES,
      resource_name: "CodFlow MCP",
    },
    accessTokenTTL: 60 * 60,
    refreshTokenTTL: 60 * 60 * 24 * 30,
    tokenExchangeCallback: (options: TokenExchangeCallbackOptions) =>
      recordMcpLastUsed(env.OAUTH_KV, options.userId, options.grantId),
  };
}

function getOAuthProvider(env: Env): OAuthProvider<Env> {
  if (!oauthProviderInstance) {
    oauthProviderInstance = new OAuthProvider<Env>(oauthProviderOptions(env));
  }
  return oauthProviderInstance;
}

/** Requests that only read never record work; every other one may have, so it wakes the drain. */
const READS = new Set(["GET", "HEAD", "OPTIONS"]);

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const response = await getOAuthProvider(env).fetch(request, env, ctx);
    if (!READS.has(request.method)) {
      ctx.waitUntil(wake(env).catch((error: unknown) => console.error("[events] wake failed (the schedule drains instead):", (error as Error)?.message)));
    }
    return response;
  },
  /** The events queue only ever says "work is due": drain. A drain that throws is retried by the queue, then by the schedule. */
  async queue(batch: MessageBatch<DrainMessage | OrderIngestMessage>, env: Env): Promise<void> {
    if (batch.queue === "codflow-order-ingest") {
      await processOrderIngestBatch(batch as MessageBatch<OrderIngestMessage>, env);
      return;
    }
    await drainAndContinue(env);
  },
  async scheduled(
    event: ScheduledEvent,
    env: Env,
    ctx: ExecutionContext
  ): Promise<void> {
    if (event.cron === INBOUND_CRON) {
      ctx.waitUntil(runInboundCron(env));
      return;
    }
    if (event.cron === "0 * * * *" || event.cron === "0 */6 * * *") {
      ctx.waitUntil(resetDemoSandbox(env));
    }
    ctx.waitUntil(sweepAbandonedOrders(env));
    ctx.waitUntil(runMediaSweep(env));
    ctx.waitUntil(runStuckReviewSweep(env));
    ctx.waitUntil(getOAuthProvider(env).purgeExpiredData(env, { batchSize: 50 }));
    ctx.waitUntil(pruneEventLog(getDb(env.DB), new Date()));
    ctx.waitUntil(sweepOrderAttempts(getDb(env.DB), new Date()));
    ctx.waitUntil(refreshCarrierPlaces(env));
  },
};
