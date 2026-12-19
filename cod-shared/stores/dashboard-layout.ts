import { z } from "zod";

export const DASHBOARD_LAYOUT_THEME_KEY = "dashboard_layout";

export const dashboardLayoutSchema = z.enum([
  "classic",
  "shopify",
  "etsy",
  "amazon",
  "stripe",
  "noon",
  "apple",
]);

export type DashboardLayoutMode = z.infer<typeof dashboardLayoutSchema>;

export const DEFAULT_DASHBOARD_LAYOUT: DashboardLayoutMode = "classic";

export const dashboardLayoutPayloadSchema = z.object({
  layout: dashboardLayoutSchema.default("classic"),
});

export type DashboardLayoutPayload = z.infer<typeof dashboardLayoutPayloadSchema>;

export function normalizeDashboardLayout(raw: unknown): DashboardLayoutMode {
  const parsed = dashboardLayoutSchema.safeParse(raw);
  return parsed.success ? parsed.data : DEFAULT_DASHBOARD_LAYOUT;
}
