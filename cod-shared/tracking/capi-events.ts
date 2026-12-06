import { z } from "zod";

export const CAPI_DEDUP_EVENTS = [
  "ViewContent",
  "InitiateCheckout",
  "Purchase",
] as const;

export type CapiDedupEventName = (typeof CAPI_DEDUP_EVENTS)[number];

export function buildCapiEventId(
  eventName: CapiDedupEventName | "Lead",
  entityId?: string,
): string {
  const base = entityId?.trim() || crypto.randomUUID();
  return `${eventName.toLowerCase()}_${base}`;
}

export const capiRelayEventSchema = z.object({
  event_name: z.enum(CAPI_DEDUP_EVENTS),
  event_id: z.string().min(1).max(128),
  event_source_url: z.string().url().max(1000).optional(),
  landing_page_id: z.string().max(120).optional(),
  content_ids: z.array(z.string().max(200)).max(50).optional(),
  value: z.number().nonnegative().optional(),
  currency: z.string().max(10).default("DZD"),
  phone: z.string().max(30).optional(),
  email: z.string().email().max(254).optional(),
  fbc: z.string().max(500).optional(),
  fbp: z.string().max(500).optional(),
  ttclid: z.string().max(500).optional(),
});
