import { apiFetch } from "@/lib/api";
import type {
  QueueOrder,
  SubmitCallOutcomePayload,
  ConfirmationQueueStats,
} from "./types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export async function fetchNextQueueOrder(): Promise<QueueOrder | null> {
  const res = await apiFetch<ApiResponse<QueueOrder | null>>(
    "/api/orders/confirm-queue/next",
  );
  return res.data;
}

export async function submitCallOutcome(
  orderId: string,
  payload: SubmitCallOutcomePayload,
): Promise<{ ok: boolean; orderId: string; outcome: string }> {
  const res = await apiFetch<
    ApiResponse<{ ok: boolean; orderId: string; outcome: string }>
  >(`/api/orders/confirm-queue/${encodeURIComponent(orderId)}/outcome`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function releaseOrderLock(orderId: string): Promise<boolean> {
  const res = await apiFetch<ApiResponse<unknown>>(
    `/api/orders/confirm-queue/${encodeURIComponent(orderId)}/release`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    },
  );
  return res.success;
}

export async function fetchConfirmationQueueStats(): Promise<ConfirmationQueueStats> {
  const res = await apiFetch<ApiResponse<ConfirmationQueueStats>>(
    "/api/orders/confirm-queue/stats",
  );
  return res.data;
}
