import { z } from "zod";
import { validateAlgerianPhone } from "../phone/algeria";

export const AB_TEST_TARGET_TYPES = ["storefront", "landing_page"] as const;
export type AbTestTargetType = (typeof AB_TEST_TARGET_TYPES)[number];

export const AB_TEST_STATUSES = ["active", "completed"] as const;
export type AbTestStatus = (typeof AB_TEST_STATUSES)[number];

export const FUNNEL_EVENT_TYPES = [
  "view",
  "motion_interact",
  "phone_start",
  "purchase",
] as const;
export type FunnelEventType = (typeof FUNNEL_EVENT_TYPES)[number];

export const createAbTestSchema = z.object({
  target_type: z.enum(AB_TEST_TARGET_TYPES),
  target_id: z.string().max(200).nullable().optional(),
  variant_a_template: z.string().min(1).max(120),
  variant_b_template: z.string().min(1).max(120),
  traffic_split: z.number().int().min(1).max(99).default(50),
  status: z.enum(AB_TEST_STATUSES).default("active").optional(),
  winner_template: z.string().max(120).nullable().optional(),
});

export const funnelEventSchema = z.object({
  store_id: z.string().max(120).optional(),
  ab_test_id: z.string().max(120).nullable().optional(),
  template_variant: z.string().min(1).max(120),
  event_type: z.enum(FUNNEL_EVENT_TYPES),
});

export const checkoutLeadSchema = z.object({
  store_id: z.string().max(120).optional(),
  product_id: z.string().max(200).nullable().optional(),
  landing_page_slug: z.string().max(120).nullable().optional(),
  template_variant: z.string().max(120).nullable().optional(),
  customer_name: z.string().max(120).nullable().optional(),
  customer_phone: z.string().min(9).max(30).refine(
    (val) => validateAlgerianPhone(val).valid,
    "Invalid Algerian mobile phone number (must start with 05, 06, or 07)",
  ),
  wilaya_code: z.string().max(10).nullable().optional(),
  delivery_mode: z.enum(["home", "stop_desk"]).nullable().optional(),
  total_dzd: z.number().nonnegative().nullable().optional(),
});
