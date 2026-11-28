import { apiFetch } from "@/lib/api";

export type BroadcastSegment = "delivered_buyers" | "repeat_vips" | "wilaya" | "abandoned_unrecovered";
export type BroadcastChannel = "whatsapp" | "sms";
export type BroadcastStatus = "draft" | "sending" | "completed" | "failed";

export interface MarketingBroadcastRow {
  id: string;
  name: string;
  segment: BroadcastSegment;
  wilayaId: number | null;
  channel: BroadcastChannel;
  messageTemplate: string;
  couponId: string | null;
  couponCode: string | null;
  discountPercent: number;
  totalRecipients: number;
  sentCount: number;
  failedCount: number;
  status: BroadcastStatus;
  createdAt: string;
  completedAt: string | null;
}

export async function previewBroadcastAudience(segment: BroadcastSegment, wilayaId?: number) {
  const qs = new URLSearchParams({ segment });
  if (wilayaId) qs.set("wilayaId", String(wilayaId));
  return apiFetch<{ success: boolean; data: { count: number; sample: Array<{ name: string; phone: string }> } }>(
    `/api/marketing/broadcasts/preview?${qs}`,
  );
}

export async function listBroadcasts() {
  return apiFetch<{ success: boolean; data: MarketingBroadcastRow[] }>("/api/marketing/broadcasts");
}

export async function createBroadcast(payload: {
  name: string;
  segment: BroadcastSegment;
  wilayaId?: number | null;
  channel: BroadcastChannel;
  messageTemplate: string;
  attachCoupon: boolean;
  discountPercent?: number;
}) {
  return apiFetch<{ success: boolean; data: MarketingBroadcastRow }>("/api/marketing/broadcasts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
