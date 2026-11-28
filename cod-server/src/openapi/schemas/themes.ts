/**
 * Theme & Draft Schemas for OpenAPI documentation
 */
import { z } from "@hono/zod-openapi";

export const ThemeDraftPartsSchema = z
  .object({
    documents: z.record(z.string(), z.record(z.string(), z.unknown()).nullable()).openapi({
      description: "Surface documents keyed by surface name (e.g. 'home', 'product', 'header')",
    }),
    settings: z.record(z.string(), z.unknown()).openapi({
      description: "Theme global settings object (colors, typography, radii, badges)",
    }),
    content: z.record(z.string(), z.record(z.string(), z.string())).openapi({
      description: "Content text overrides per locale code: { [locale]: { [key]: value } }",
    }),
  })
  .openapi("ThemeDraftParts");

export const ThemeDraftSchema = z
  .object({
    id: z.string().openapi({ example: "draft_01" }),
    storeId: z.string().openapi({ example: "store_01" }),
    themeKey: z.string().openapi({ example: "theme-01" }),
    themeVersion: z.string().openapi({ example: "1.0.0" }),
    name: z.string().nullable().openapi({ example: "Spring Lookbook Revamp" }),
    revision: z.number().int().openapi({ example: 1 }),
    createdBy: z.string().nullable(),
    updatedBy: z.string().nullable(),
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime(),
    parts: ThemeDraftPartsSchema,
  })
  .openapi("ThemeDraft");

export const SaveThemeDraftBodySchema = z
  .object({
    themeVersion: z.string().optional().openapi({ example: "1.0.0" }),
    name: z.string().nullable().optional().openapi({ example: "Black Friday Layout" }),
    revision: z.number().int().openapi({
      description: "Optimistic concurrency revision seen by client. Must match or increment previous.",
      example: 0,
    }),
    parts: z.object({
      documents: z.record(z.string(), z.record(z.string(), z.unknown()).nullable()).optional(),
      settings: z.record(z.string(), z.unknown()).optional(),
      content: z.record(z.string(), z.record(z.string(), z.string())).optional(),
    }),
  })
  .openapi("SaveThemeDraftInput");

export const PublishThemeResponseSchema = z
  .object({
    publicationId: z.string().openapi({ example: "pub_12345" }),
    themeKey: z.string().openapi({ example: "theme-01" }),
    publishedAt: z.string().datetime(),
    revalidated: z.boolean().openapi({ description: "Whether storefront revalidation succeeded" }),
    revalidateStatus: z.string().optional().openapi({ example: "ok" }),
  })
  .openapi("PublishThemeResponse");

export const ThemeMetaSchema = z
  .object({
    id: z.string().openapi({ example: "theme-01" }),
    name: z.object({
      en: z.string(),
      fr: z.string(),
      ar: z.string(),
    }),
    description: z.object({
      en: z.string(),
      fr: z.string(),
      ar: z.string(),
    }),
    defaultPort: z.number().int(),
    isActive: z.boolean(),
  })
  .openapi("ThemeMeta");

export const ThemePublicationItemSchema = z
  .object({
    id: z.string(),
    themeKey: z.string(),
    themeVersion: z.string(),
    publishedAt: z.string().datetime(),
    publishedBy: z.string().nullable(),
    partsCount: z.number().int().optional(),
  })
  .openapi("ThemePublicationItem");

export const ThemePresetExportSchema = z
  .object({
    format: z.string(),
    version: z.number().int(),
    themeKey: z.string(),
    exportedAt: z.string(),
    presetName: z.string().optional(),
    settings: z.record(z.string(), z.unknown()),
    documents: z.record(z.string(), z.unknown()),
    content: z.record(z.string(), z.unknown()).optional(),
  })
  .openapi("ThemePresetExport");

export const ApplyThemePresetResponseSchema = z
  .object({
    themeKey: z.string(),
    published: z.boolean(),
    publicationId: z.string().nullable(),
    revalidated: z.boolean(),
  })
  .openapi("ApplyThemePresetResponse");
