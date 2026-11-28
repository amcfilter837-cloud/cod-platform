/**
 * The WhatsApp button App: the storefront's contact handoff — the number, what
 * the chat panel shows, and which pages the button appears on (a Storefront
 * Add-on). The storefront reads it as `whatsapp` in `/store/config`.
 */

import { OpenAPIHono, z } from "@hono/zod-openapi";
import type { Context } from "hono";
import type { AppContext } from "@/types";
import { defineRoute } from "@/lib/route-builder";
import { ValidationError } from "@/lib/errors/classes";
import { MediaKeySchema, StoreWhatsAppWidgetSchema } from "@/openapi/schemas";
import { ERROR_CODES } from "../../../../cod-shared/errors/codes";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import { saveWhatsAppWidgetConfig } from "../../../../cod-shared/queries/whatsapp-widget";
import {
  WIDGET_ACCENTS,
  WIDGET_LIMITS,
  WIDGET_POSITIONS,
  WIDGET_PREFILL_TOKENS,
  WIDGET_SURFACE_KEYS,
  WIDGET_SURFACES,
  WIDGET_TEXT_FIELDS,
  WIDGET_TRANSLATED_FIELDS,
  parseWhatsAppWidgetConfig,
  resolveStorefrontWidget,
  serializeWhatsAppWidgetConfig,
  type WhatsAppWidgetConfig,
} from "../../../../cod-shared/whatsapp-widget/config";
import { validateWhatsAppWidgetInput } from "../../../../cod-shared/whatsapp-widget/validate";
import { mediaUrl, type MediaDelivery } from "../../../../cod-shared/media/delivery";
import { mediaDeliveryOf, mediaOf, releaseShown } from "@/lib/media";
import { jsonContent, storeOf } from "./shared";
import { registerTranslationRoutes } from "../translations/routes";
import { getStore } from "../../../../cod-shared/queries/stores";
import { eq } from "drizzle-orm";
import { storeWhatsappAutomationConfig, eventConsumers } from "@/db/schema";
import {
  DEFAULT_WHATSAPP_TEMPLATES,
  WHATSAPP_CONSUMER_ID,
  renderTemplate,
  sendWhatsAppMessage,
  normalizeWhatsAppPhone,
  type WhatsAppProvider,
  type WhatsAppTemplates,
  type NotificationType,
} from "../../../../cod-shared/whatsapp-automation/model";
import { maskApiKey } from "@/lib/mask";

/**
 * The server's own rules, travelling with the config so the dashboard renders
 * its editor from them rather than keeping a second copy. A cap changed here
 * changes the UI on the next load, with no client deploy.
 */
const CAPABILITIES = {
  textFields: WIDGET_TEXT_FIELDS,
  surfaces: WIDGET_SURFACES,
  surfaceOrder: WIDGET_SURFACE_KEYS,
  accents: WIDGET_ACCENTS,
  positions: WIDGET_POSITIONS,
  prefillTokens: WIDGET_PREFILL_TOKENS,
  limits: WIDGET_LIMITS,
} as const;

/**
 * The config, plus what the storefront would actually render from it.
 *
 * `preview` is the same projection `/store/config` serves, so the dashboard's
 * preview cannot drift from the shop window: if the widget will not render,
 * the merchant sees null here and the screen says why. It is not a second
 * opinion — it is the same function.
 */
function payload(config: WhatsAppWidgetConfig, delivery: MediaDelivery) {
  return {
    config,
    avatarUrl: config.avatarKey ? mediaUrl(config.avatarKey, delivery) : null,
    preview: resolveStorefrontWidget(serializeWhatsAppWidgetConfig(config), delivery, { primary: true }),
    capabilities: CAPABILITIES,
  };
}

async function getWhatsAppButton(c: Context<AppContext>) {
  const { store } = await storeOf(c);
  return c.json({ success: true, data: payload(parseWhatsAppWidgetConfig(store.whatsappWidgetJson), mediaDeliveryOf(c.env)) }, 200);
}

async function saveWhatsAppButton(c: Context<AppContext>) {
  const { db, store } = await storeOf(c);
  // The route body is deliberately loose: the button's own validator is the
  // one definition of what is acceptable, and reports every problem at once.
  const result = validateWhatsAppWidgetInput((c.req as any).valid("json"));
  if (!result.ok) {
    throw new ValidationError(result.issues[0].message, ERROR_CODES.VALIDATION_FAILED, { issues: result.issues });
  }
  const { avatarKey } = result.config;
  if (avatarKey) await mediaOf(c.env).ready(avatarKey);
  const before = parseWhatsAppWidgetConfig(store.whatsappWidgetJson).avatarKey;
  const config = await saveWhatsAppWidgetConfig(db, store.id, result.config);
  if (before && before !== avatarKey) await releaseShown(c.env, [before], "WhatsApp button avatar");
  return c.json({ success: true, data: payload(config, mediaDeliveryOf(c.env)) }, 200);
}

const SurfacesSchema = z
  .object({
    home: z.boolean(),
    catalog: z.boolean(),
    product: z.boolean(),
    pages: z.boolean(),
    thankYou: z.boolean(),
    checkout: z.boolean(),
    landing: z.boolean(),
  })
  .openapi("WhatsAppButtonSurfaces", {
    description:
      "Which kinds of storefront page the launcher appears on. A fixed registry rather " +
      "than URL patterns, and every surface off is a valid paused state.",
  });

const ConfigSchema = z
  .object({
    enabled: z.boolean(),
    phone: z.string().nullable().openapi({
      description: "Stored in E.164, however the merchant typed it.",
      example: "+213551234567",
    }),
    agentName: z.string().nullable(),
    caption: z.string().nullable(),
    avatarKey: MediaKeySchema.nullable().openapi({ description: "The agent's photo, from a completed upload; null shows the store's logo." }),
    welcomeMessage: z.string().nullable(),
    launcherLabel: z.string().nullable(),
    ctaLabel: z.string().nullable(),
    prefillGeneral: z.string().nullable(),
    prefillProduct: z.string().nullable(),
    thankYouButtonLabel: z.string().nullable(),
    prefillThankYou: z.string().nullable(),
    accent: z.enum(["whatsapp", "primary"]),
    position: z.enum(["right", "left"]),
    attention: z.boolean(),
    surfaces: SurfacesSchema,
  })
  .openapi("WhatsAppButtonConfig");

/**
 * The request body is documented, not re-validated.
 *
 * A zod copy of the rules here would run BEFORE the handler and reject with a
 * generic message, hiding the coded, explainable issues the widget validator
 * produces (`PHONE_REQUIRED` is the clearest example: the merchant needs to be
 * told the widget cannot be switched on without a number, not that a field
 * failed a refinement). It would also be a second definition of the rules —
 * so the shape is described here by example and prose, and
 * `cod-shared/whatsapp-widget/validate.ts` remains the only thing that decides
 * what is acceptable.
 */
const ConfigInputSchema = z
  .record(z.string(), z.unknown())
  .openapi("WhatsAppButtonConfigInput", {
    description:
      "The button's setup. Same shape as WhatsAppButtonConfig, with every key optional — " +
      "an omitted key takes its default. `phone` is accepted in any form the merchant " +
      "knows (0551234567, 00213…, +213…, spaced) and stored normalised. Unknown keys, an " +
      "unreachable number, an avatar that is not an uploaded image's Media Key and every text cap are refused, with each " +
      "problem listed in `context.issues`.",
    example: {
      enabled: true,
      phone: "0551234567",
      agentName: "أمين",
      caption: "نرد خلال دقائق",
      welcomeMessage: "مرحبا 👋 كيفاش نعاونك؟",
      prefillProduct: "سلام، بغيت نسقسي على {product} — {url}",
      accent: "whatsapp",
      position: "right",
      surfaces: { home: true, catalog: true, product: true, pages: true, thankYou: true, checkout: false, landing: false },
    },
  });

const ResponseSchema = z.object({
  success: z.boolean().openapi({ example: true }),
  data: z.object({
    config: ConfigSchema,
    avatarUrl: z.string().url().nullable().openapi({ description: "Where browsers fetch the avatar, from the store's Media Delivery" }),
    preview: StoreWhatsAppWidgetSchema.nullable().openapi({
      description:
        "Exactly what `/store/config` would hand the storefront for this configuration, " +
        "or null when nothing would render. The same function produces both, so the " +
        "dashboard's preview cannot drift from the shop window.",
    }),
    capabilities: z
      .object({
        textFields: z.record(z.string(), z.object({ max: z.number().int() })),
        surfaces: z.record(z.string(), z.object({ default: z.boolean() })),
        surfaceOrder: z.array(z.string()),
        accents: z.array(z.string()),
        positions: z.array(z.string()),
        prefillTokens: z.array(z.string()),
        limits: z.record(z.string(), z.number()),
      })
      .openapi({
        description:
          "The server's own rules — the text caps, the surface registry and its display " +
          "order, the allowed accents and sides, and the prefill tokens. The dashboard " +
          "renders its editor from these rather than keeping a second copy of them.",
      }),
  }),
});

const getRoute = defineRoute({
  method: "get",
  path: "/whatsapp-button",
  auth: { scope: SCOPES.WHATSAPP_BUTTON_READ },
  tags: ["Apps"],
  summary: "Get the WhatsApp button App",
  description:
    "The storefront's WhatsApp button. A store that never set it up gets the defaults, which are 'no button' — nothing renders until a number is saved and the button is switched on.",
  operationId: "getWhatsAppButtonApp",
  responses: {
    200: { description: "Its setup", content: jsonContent(ResponseSchema) },
  },
  handler: getWhatsAppButton,
});

const saveRoute = defineRoute({
  method: "put",
  path: "/whatsapp-button",
  auth: { scope: SCOPES.WHATSAPP_BUTTON_MANAGE },
  tags: ["Apps"],
  summary: "Set up the WhatsApp button App",
  description: `Replaces the whole configuration — a key you omit takes its default rather than keeping the stored value, so what the screen shows is what the store gets.

**The number is normalised here, once.** Send it however the merchant typed it; it is stored in E.164 and every reader downstream sees the same string.

**Switching the button on without a number is refused** (\`PHONE_REQUIRED\`): it would leave the merchant looking at an "on" switch and a storefront with no button.

**Unknown keys are refused** rather than ignored, so a typo cannot silently vanish. Every problem is reported at once in \`context.issues\`.

Saving the defaults clears the stored configuration entirely, as removing the App does.

Turning every surface off is accepted — it is a deliberate "paused" state and keeps the merchant's text.`,
  operationId: "saveWhatsAppButtonApp",
  body: ConfigInputSchema,
  responses: {
    200: { description: "Its setup", content: jsonContent(ResponseSchema) },
    400: { description: "The setup was refused — see `context.issues`" },
  },
  handler: saveWhatsAppButton,
});

const router = new OpenAPIHono<AppContext>();
router.openapi(getRoute.route, getRoute.handler);
router.openapi(saveRoute.route, saveRoute.handler);

// The button's texts in the store's other languages (ADR 0005): a page in a
// language with no translation shows the theme's words in that language.
registerTranslationRoutes(router, {
  resource: "whatsappWidget",
  path: "/whatsapp-button/translations",
  read: { scope: SCOPES.WHATSAPP_BUTTON_READ },
  write: { scope: SCOPES.WHATSAPP_BUTTON_MANAGE },
  label: "WhatsApp button",
  tag: "Apps",
  load: async (db) => {
    const store = await getStore(db);
    if (!store) return null;
    const config = parseWhatsAppWidgetConfig(store.whatsappWidgetJson);
    return { id: store.id, ...Object.fromEntries(WIDGET_TRANSLATED_FIELDS.map((key) => [key, config[key]])) };
  },
});

// ─── WhatsApp Automation & Recovery ──────────────────────────────────────────

const WhatsAppAutomationSchema = z.object({
  provider: z.enum(["meta", "green_api", "evolution"]),
  phoneNumberId: z.string().nullable().optional(),
  accessToken: z.string().optional(),
  accessTokenMasked: z.string().nullable().optional(),
  apiEndpoint: z.string().nullable().optional(),
  instanceId: z.string().nullable().optional(),
  orderCreatedEnabled: z.boolean(),
  shipmentDispatchedEnabled: z.boolean(),
  abandonedRecoveryEnabled: z.boolean(),
  templates: z.record(z.string(), z.record(z.string(), z.string())),
});

const TestWhatsAppSchema = z.object({
  toPhone: z.string().min(8).max(20),
  notificationType: z.enum(["order_created", "shipment_dispatched", "abandoned_recovery"]),
  language: z.enum(["ar", "fr", "en"]).default("ar"),
});

async function getWhatsAppAutomation(c: Context<AppContext>) {
  const { db } = await storeOf(c);
  const row = await db
    .select()
    .from(storeWhatsappAutomationConfig)
    .where(eq(storeWhatsappAutomationConfig.id, "default"))
    .get();

  let templates = DEFAULT_WHATSAPP_TEMPLATES;
  if (row?.templatesJson) {
    try {
      templates = { ...DEFAULT_WHATSAPP_TEMPLATES, ...JSON.parse(row.templatesJson) };
    } catch {
      // defaults
    }
  }

  const data = {
    provider: (row?.provider || "meta") as WhatsAppProvider,
    phoneNumberId: row?.phoneNumberId || "",
    accessTokenMasked: row?.accessToken ? maskApiKey(row.accessToken) : "",
    apiEndpoint: row?.apiEndpoint || "",
    instanceId: row?.instanceId || "",
    orderCreatedEnabled: row?.orderCreatedEnabled ?? true,
    shipmentDispatchedEnabled: row?.shipmentDispatchedEnabled ?? true,
    abandonedRecoveryEnabled: row?.abandonedRecoveryEnabled ?? true,
    templates,
  };

  return c.json({ success: true, data }, 200);
}

async function saveWhatsAppAutomation(c: Context<AppContext>) {
  const { db } = await storeOf(c);
  const body: any = (c.req as any).valid("json");
  const now = new Date().toISOString();

  const existing = await db
    .select()
    .from(storeWhatsappAutomationConfig)
    .where(eq(storeWhatsappAutomationConfig.id, "default"))
    .get();

  const tokenToSave =
    body.accessToken && body.accessToken.trim() !== ""
      ? body.accessToken.trim()
      : existing?.accessToken || "";

  const templatesToSave = body.templates
    ? JSON.stringify({ ...DEFAULT_WHATSAPP_TEMPLATES, ...body.templates })
    : existing?.templatesJson || JSON.stringify(DEFAULT_WHATSAPP_TEMPLATES);

  const orderCreatedEnabled =
    body.orderCreatedEnabled !== undefined ? Boolean(body.orderCreatedEnabled) : true;
  const shipmentDispatchedEnabled =
    body.shipmentDispatchedEnabled !== undefined ? Boolean(body.shipmentDispatchedEnabled) : true;
  const abandonedRecoveryEnabled =
    body.abandonedRecoveryEnabled !== undefined ? Boolean(body.abandonedRecoveryEnabled) : true;

  if (existing) {
    await db
      .update(storeWhatsappAutomationConfig)
      .set({
        provider: body.provider,
        phoneNumberId: body.phoneNumberId || null,
        accessToken: tokenToSave,
        apiEndpoint: body.apiEndpoint || null,
        instanceId: body.instanceId || null,
        orderCreatedEnabled,
        shipmentDispatchedEnabled,
        abandonedRecoveryEnabled,
        templatesJson: templatesToSave,
        updatedAt: now,
      })
      .where(eq(storeWhatsappAutomationConfig.id, "default"));
  } else {
    await db.insert(storeWhatsappAutomationConfig).values({
      id: "default",
      provider: body.provider,
      phoneNumberId: body.phoneNumberId || null,
      accessToken: tokenToSave,
      apiEndpoint: body.apiEndpoint || null,
      instanceId: body.instanceId || null,
      orderCreatedEnabled,
      shipmentDispatchedEnabled,
      abandonedRecoveryEnabled,
      templatesJson: templatesToSave,
      createdAt: now,
      updatedAt: now,
    });
  }

  // Sync event consumer active state
  await db
    .update(eventConsumers)
    .set({
      enabled: Boolean(orderCreatedEnabled || shipmentDispatchedEnabled),
      updatedAt: now,
    })
    .where(eq(eventConsumers.id, WHATSAPP_CONSUMER_ID));

  const updatedTemplates = JSON.parse(templatesToSave);
  return c.json(
    {
      success: true,
      data: {
        provider: body.provider,
        phoneNumberId: body.phoneNumberId || "",
        accessTokenMasked: tokenToSave ? maskApiKey(tokenToSave) : "",
        apiEndpoint: body.apiEndpoint || "",
        instanceId: body.instanceId || "",
        orderCreatedEnabled,
        shipmentDispatchedEnabled,
        abandonedRecoveryEnabled,
        templates: updatedTemplates,
      },
    },
    200,
  );
}

async function testWhatsAppMessage(c: Context<AppContext>) {
  const { db, store } = await storeOf(c);
  const body: any = (c.req as any).valid("json");

  const config = await db
    .select()
    .from(storeWhatsappAutomationConfig)
    .where(eq(storeWhatsappAutomationConfig.id, "default"))
    .get();

  let templates = DEFAULT_WHATSAPP_TEMPLATES;
  if (config?.templatesJson) {
    try {
      templates = { ...DEFAULT_WHATSAPP_TEMPLATES, ...JSON.parse(config.templatesJson) };
    } catch {
      // defaults
    }
  }

  const lang = (body.language || store.lang || "ar") as "ar" | "fr" | "en";
  const notifType = body.notificationType as NotificationType;
  const rawTemplate =
    templates[notifType]?.[lang] || DEFAULT_WHATSAPP_TEMPLATES[notifType][lang];

  const rendered = renderTemplate(rawTemplate, {
    customerName: lang === "fr" ? "Mohamed" : "محمد",
    orderNumber: "1088",
    productName: lang === "fr" ? "Pack Sérum Naturel x1" : "سيروم الوجه الطبيعي x1",
    totalPrice: 3500,
    wilaya: lang === "fr" ? "Alger" : "الجزائر العاصمة",
    trackingUrl: "https://track.wocart.store/YAL-8923411",
    recoveryLink: `https://${store.domain || "store.wocart.store"}/checkout?session=test-recovery`,
    storeName: store.name || "متجر ووكارت",
  });

  const result = await sendWhatsAppMessage({
    provider: (config?.provider || "meta") as WhatsAppProvider,
    phoneNumberId: config?.phoneNumberId,
    accessToken: config?.accessToken,
    apiEndpoint: config?.apiEndpoint,
    instanceId: config?.instanceId,
    toPhone: body.toPhone,
    message: rendered,
  });

  if (!result.ok) {
    throw new ValidationError(
      result.error || "Failed to send WhatsApp test message",
      ERROR_CODES.VALIDATION_FAILED,
    );
  }

  return c.json(
    {
      success: true,
      data: {
        recipient: normalizeWhatsAppPhone(body.toPhone),
        message: rendered,
        messageId: result.messageId || "mock_msg_test",
        status: "delivered",
      },
    },
    200,
  );
}

const getAutomationRoute = defineRoute({
  method: "get",
  path: "/whatsapp-button/automation",
  auth: { scope: SCOPES.WHATSAPP_BUTTON_READ },
  tags: ["Apps"],
  summary: "Get WhatsApp automated notifications configuration",
  description: "Provider settings, templates, and triggers for automated customer WhatsApp messages.",
  operationId: "getWhatsAppAutomation",
  responses: {
    200: {
      description: "WhatsApp automation settings",
      content: jsonContent(z.object({ success: z.boolean(), data: WhatsAppAutomationSchema })),
    },
  },
  handler: getWhatsAppAutomation,
});

const saveAutomationRoute = defineRoute({
  method: "put",
  path: "/whatsapp-button/automation",
  auth: { scope: SCOPES.WHATSAPP_BUTTON_MANAGE },
  tags: ["Apps"],
  summary: "Update WhatsApp automated notifications configuration",
  description: "Save provider credentials, automation toggles, and customized message templates.",
  operationId: "saveWhatsAppAutomation",
  body: WhatsAppAutomationSchema,
  responses: {
    200: {
      description: "Saved configuration",
      content: jsonContent(z.object({ success: z.boolean(), data: WhatsAppAutomationSchema })),
    },
  },
  handler: saveWhatsAppAutomation,
});

const testAutomationRoute = defineRoute({
  method: "post",
  path: "/whatsapp-button/test",
  auth: { scope: SCOPES.WHATSAPP_BUTTON_MANAGE },
  tags: ["Apps"],
  summary: "Send a test WhatsApp message",
  description: "Dispatches a simulated or real WhatsApp message to verify credentials and template formatting.",
  operationId: "testWhatsAppMessage",
  body: TestWhatsAppSchema,
  responses: {
    200: {
      description: "Test delivery status",
      content: jsonContent(
        z.object({
          success: z.boolean(),
          data: z.object({
            recipient: z.string(),
            message: z.string(),
            messageId: z.string().optional(),
            status: z.string(),
          }),
        }),
      ),
    },
  },
  handler: testWhatsAppMessage,
});

router.openapi(getAutomationRoute.route, getAutomationRoute.handler);
router.openapi(saveAutomationRoute.route, saveAutomationRoute.handler);
router.openapi(testAutomationRoute.route, testAutomationRoute.handler);

export default router;
