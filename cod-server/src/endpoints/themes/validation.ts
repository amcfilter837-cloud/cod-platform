import { z } from "@hono/zod-openapi";
import { THEME_KEY_RE } from "../../../../cod-shared/i18n/content-overrides";
import { SaveThemeDraftBodySchema } from "@/openapi/schemas/themes";

export const themeParamSchema = z.object({
  themeId: z.string().regex(THEME_KEY_RE, "Invalid theme identifier").openapi({
    description: "Storefront theme slug, e.g. theme-00, theme-01, theme-02",
    example: "theme-01",
  }),
});

export const saveThemeDraftSchema = SaveThemeDraftBodySchema;

export const importThemePresetSchema = z.object({
  format: z.string().optional(),
  version: z.number().int().optional(),
  themeKey: z.string().regex(THEME_KEY_RE, "Invalid theme identifier").optional(),
  presetName: z.string().max(100).optional(),
  settings: z.record(z.string(), z.unknown()).optional(),
  documents: z.record(z.string(), z.unknown()).optional(),
  content: z.record(z.string(), z.record(z.string(), z.string())).optional(),
  activate: z.boolean().optional(),
  publish: z.boolean().optional(),
});
