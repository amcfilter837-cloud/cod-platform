/**
 * Theme & Draft Management Routes (ADR 0010, Phase 6).
 *
 * Backend API for theme customization, draft editing, publishing,
 * and storefront cache revalidation.
 */
import { OpenAPIHono, z } from "@hono/zod-openapi";
import type { AppContext } from "@/types";
import { defineRoute } from "@/lib/route-builder";
import * as handlers from "./handlers";
import { themeParamSchema, saveThemeDraftSchema, importThemePresetSchema } from "./validation";
import {
  ThemeMetaSchema,
  ThemeDraftSchema,
  PublishThemeResponseSchema,
  ThemePublicationItemSchema,
  ThemePresetExportSchema,
  ApplyThemePresetResponseSchema,
  SuccessResponseSchema,
  ListResponseSchema,
} from "@/openapi/schemas";

const jsonContent = <T extends z.ZodType>(schema: T) => ({
  "application/json": { schema },
});

// ─── Routes ───────────────────────────────────────────────────────────────────

const listThemesRoute = defineRoute({
  method: "get",
  path: "/",
  auth: "admin",
  tags: ["Theme Studio"],
  summary: "List all storefront themes",
  description:
    "Returns the registered storefront themes (theme-00 through theme-05) and indicates which one is currently active.",
  operationId: "listThemes",
  responses: {
    200: {
      description: "List of themes",
      content: jsonContent(
        z.object({
          success: z.boolean(),
          data: z.array(ThemeMetaSchema),
          activeThemeId: z.string(),
          activeStorefrontTemplate: z.string().optional(),
          activeStoreSector: z.string().optional(),
          activeMotionMode: z.string().optional(),
          catalog: z.array(z.record(z.string(), z.unknown())).optional(),
        }),
      ),
    },
  },
  handler: handlers.listThemes,
});

const getActiveThemeRoute = defineRoute({
  method: "get",
  path: "/active",
  auth: "admin",
  tags: ["Theme Studio"],
  summary: "Get active theme and configuration",
  description:
    "Returns the active storefront theme details, live published configurations, and any existing working draft.",
  operationId: "getActiveTheme",
  responses: {
    200: {
      description: "Active theme configuration",
      content: jsonContent(
        SuccessResponseSchema(
          z.object({
            themeId: z.string(),
            meta: ThemeMetaSchema,
            live: z.object({
              themeKey: z.string(),
              documents: z.record(z.string(), z.unknown()),
              settings: z.record(z.string(), z.unknown()),
              content: z.record(z.string(), z.record(z.string(), z.string())),
            }),
            draft: ThemeDraftSchema.nullable(),
          }),
        ),
      ),
    },
  },
  handler: handlers.getActiveTheme,
});

const getActiveManifestRoute = defineRoute({
  method: "get",
  path: "/manifest",
  auth: "admin",
  tags: ["Theme Studio"],
  summary: "Get active theme manifest",
  description:
    "Fetches the wocart-theme.json manifest for the currently active theme.",
  operationId: "getActiveThemeManifest",
  responses: {
    200: {
      description: "Active theme manifest JSON",
      content: jsonContent(
        z.object({
          success: z.boolean(),
          data: z.record(z.string(), z.unknown()),
          source: z.string(),
        }),
      ),
    },
  },
  handler: handlers.getThemeManifest,
});

const getThemeManifestRoute = defineRoute({
  method: "get",
  path: "/{themeId}/manifest",
  auth: "admin",
  tags: ["Theme Studio"],
  summary: "Get theme manifest by ID",
  description:
    "Fetches the wocart-theme.json manifest for the specified theme (e.g. theme-01, theme-02).",
  operationId: "getThemeManifest",
  params: themeParamSchema,
  responses: {
    200: {
      description: "Theme manifest JSON",
      content: jsonContent(
        z.object({
          success: z.boolean(),
          data: z.record(z.string(), z.unknown()),
          source: z.string(),
        }),
      ),
    },
  },
  handler: handlers.getThemeManifest,
});

const getThemeDraftRoute = defineRoute({
  method: "get",
  path: "/{themeId}/draft",
  auth: "admin",
  tags: ["Theme Studio"],
  summary: "Get draft theme configuration",
  description:
    "Loads the current working draft for a theme. If no draft has been modified yet, initializes a starter draft from live production.",
  operationId: "getThemeDraft",
  params: themeParamSchema,
  responses: {
    200: {
      description: "Theme draft data",
      content: jsonContent(SuccessResponseSchema(ThemeDraftSchema)),
    },
  },
  handler: handlers.getThemeDraftHandler,
});

const saveThemeDraftRoute = defineRoute({
  method: "put",
  path: "/{themeId}/draft",
  auth: "admin",
  tags: ["Theme Studio"],
  summary: "Save theme draft configuration",
  description:
    "Saves or updates draft theme configuration (sections, visibility, block items, translations, and global appearance) with optimistic locking.",
  operationId: "saveThemeDraft",
  params: themeParamSchema,
  body: saveThemeDraftSchema,
  responses: {
    200: {
      description: "Saved theme draft",
      content: jsonContent(SuccessResponseSchema(ThemeDraftSchema)),
    },
  },
  handler: handlers.saveThemeDraftHandler,
});

const publishThemeDraftRoute = defineRoute({
  method: "post",
  path: "/{themeId}/publish",
  auth: "admin",
  tags: ["Theme Studio"],
  summary: "Publish theme draft to live storefront",
  description:
    "Publishes the theme draft to live tables (page_documents, store_theme_settings, store_content_overrides), snapshots the state, deletes the draft, and triggers /wocart-revalidate.",
  operationId: "publishThemeDraft",
  params: themeParamSchema,
  responses: {
    200: {
      description: "Publication result",
      content: jsonContent(SuccessResponseSchema(PublishThemeResponseSchema)),
    },
  },
  handler: handlers.publishThemeDraftHandler,
});

const listThemePublicationsRoute = defineRoute({
  method: "get",
  path: "/{themeId}/publications",
  auth: "admin",
  tags: ["Theme Studio"],
  summary: "List theme publication history",
  description:
    "Returns up to 50 previous publications for the specified theme from theme_publications.",
  operationId: "listThemePublications",
  params: themeParamSchema,
  responses: {
    200: {
      description: "List of publications",
      content: jsonContent(ListResponseSchema(ThemePublicationItemSchema)),
    },
  },
  handler: handlers.listThemePublicationsHandler,
});

const revalidateStorefrontRoute = defineRoute({
  method: "post",
  path: "/{themeId}/revalidate",
  auth: "admin",
  tags: ["Theme Studio"],
  summary: "Trigger storefront cache revalidation",
  description:
    "Dispatches a signed revalidation request to the storefront's /wocart-revalidate endpoint to purge cached HTML pages.",
  operationId: "revalidateStorefront",
  params: themeParamSchema,
  responses: {
    200: {
      description: "Revalidation result",
      content: jsonContent(
        SuccessResponseSchema(
          z.object({
            revalidated: z.boolean(),
            status: z.string(),
          }),
        ),
      ),
    },
  },
  handler: handlers.revalidateStorefrontHandler,
});

const activateThemeRoute = defineRoute({
  method: "post",
  path: "/{themeId}/activate",
  auth: "admin",
  tags: ["Theme Studio"],
  summary: "Switch active storefront theme",
  description:
    "Switches the store's active storefront theme and triggers cache revalidation.",
  operationId: "activateTheme",
  params: themeParamSchema,
  responses: {
    200: {
      description: "Theme activation result",
      content: jsonContent(
        SuccessResponseSchema(
          z.object({
            activeThemeId: z.string(),
            revalidated: z.boolean(),
            revalidateStatus: z.string().optional(),
          }),
        ),
      ),
    },
  },
  handler: handlers.activateTheme,
});

const exportThemePresetRoute = defineRoute({
  method: "get",
  path: "/{themeId}/preset",
  auth: "admin",
  tags: ["Theme Studio"],
  summary: "Export theme setup as a preset",
  description:
    "Exports the specified theme's settings, documents, and content as a .wocart-theme.json preset file.",
  operationId: "exportThemePreset",
  params: themeParamSchema,
  responses: {
    200: {
      description: "Theme preset export data",
      content: jsonContent(SuccessResponseSchema(ThemePresetExportSchema)),
    },
  },
  handler: handlers.exportThemePreset,
});

const importThemePresetRoute = defineRoute({
  method: "post",
  path: "/{themeId}/preset",
  auth: "admin",
  tags: ["Theme Studio"],
  summary: "Import and apply theme preset",
  description:
    "Imports and applies a .wocart-theme.json preset (saves draft, optional publish, and optional activation).",
  operationId: "importThemePreset",
  params: themeParamSchema,
  body: importThemePresetSchema,
  responses: {
    200: {
      description: "Theme preset applied result",
      content: jsonContent(SuccessResponseSchema(ApplyThemePresetResponseSchema)),
    },
  },
  handler: handlers.importThemePreset,
});

// ─── Router ───────────────────────────────────────────────────────────────────

const router = new OpenAPIHono<AppContext>();

router.openapi(listThemesRoute.route, listThemesRoute.handler);
router.openapi(getActiveThemeRoute.route, getActiveThemeRoute.handler);
router.openapi(getActiveManifestRoute.route, getActiveManifestRoute.handler);
router.openapi(getThemeManifestRoute.route, getThemeManifestRoute.handler);
router.openapi(getThemeDraftRoute.route, getThemeDraftRoute.handler);
router.openapi(saveThemeDraftRoute.route, saveThemeDraftRoute.handler);
router.openapi(publishThemeDraftRoute.route, publishThemeDraftRoute.handler);
router.openapi(listThemePublicationsRoute.route, listThemePublicationsRoute.handler);
router.openapi(revalidateStorefrontRoute.route, revalidateStorefrontRoute.handler);
router.openapi(activateThemeRoute.route, activateThemeRoute.handler);
router.openapi(exportThemePresetRoute.route, exportThemePresetRoute.handler);
router.openapi(importThemePresetRoute.route, importThemePresetRoute.handler);

export default router;
