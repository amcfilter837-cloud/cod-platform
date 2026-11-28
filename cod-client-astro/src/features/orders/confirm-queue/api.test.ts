import { beforeEach, describe, expect, it, vi } from "vitest";

const seam = vi.hoisted(() => ({ apiFetch: vi.fn() }));
vi.mock("@/lib/api", () => ({ apiFetch: seam.apiFetch }));

import {
  fetchNextQueueOrder,
  submitCallOutcome,
  releaseOrderLock,
  fetchConfirmationQueueStats,
} from "./api";

describe("Confirmation Queue Client API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches the next queued order", async () => {
    seam.apiFetch.mockResolvedValue({
      success: true,
      data: {
        id: "ord_1",
        orderNumber: "ORD-101",
        customerName: "Mohamed Benali",
        phone: "0555987654",
        price: 3200,
        status: "new",
        callAttemptsCount: 0,
        customerTrust: {
          totalOrders: 1,
          deliveredOrders: 0,
          cancelledOrders: 0,
          unreachableOrders: 0,
          trustScore: "new",
          summaryText: "عميل جديد لأول مرة",
        },
      },
    });

    const res = await fetchNextQueueOrder();
    expect(seam.apiFetch).toHaveBeenCalledWith("/api/orders/confirm-queue/next");
    expect(res?.id).toBe("ord_1");
    expect(res?.customerTrust?.trustScore).toBe("new");
  });

  it("submits call outcome with payload", async () => {
    seam.apiFetch.mockResolvedValue({
      success: true,
      data: { ok: true, orderId: "ord_1", outcome: "confirmed" },
    });

    const res = await submitCallOutcome("ord_1", {
      outcome: "confirmed",
      notes: "Customer confirmed delivery to Bab Ezzouar",
      address: "Cite 5 Juillet",
      deliveryType: "home",
    });

    expect(seam.apiFetch).toHaveBeenCalledWith(
      "/api/orders/confirm-queue/ord_1/outcome",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          outcome: "confirmed",
          notes: "Customer confirmed delivery to Bab Ezzouar",
          address: "Cite 5 Juillet",
          deliveryType: "home",
        }),
      },
    );
    expect(res.outcome).toBe("confirmed");
  });

  it("releases lease lock on an order", async () => {
    seam.apiFetch.mockResolvedValue({
      success: true,
      message: "Order lock released",
    });

    const success = await releaseOrderLock("ord_1");
    expect(seam.apiFetch).toHaveBeenCalledWith(
      "/api/orders/confirm-queue/ord_1/release",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      },
    );
    expect(success).toBe(true);
  });

  it("fetches agent confirmation stats and queue depth", async () => {
    seam.apiFetch.mockResolvedValue({
      success: true,
      data: {
        agent: {
          id: "staff_1",
          name: "Samira",
          commissionPerConfirmed: 100,
          commissionPerDelivered: 150,
        },
        today: {
          callsCount: 15,
          confirmedCount: 10,
          cancelledCount: 2,
          conversionRate: 67,
          earnedCommission: 1000,
        },
        month: {
          confirmedCount: 120,
          deliveredCount: 85,
          earnedCommission: 24750,
        },
        queue: {
          pendingTotal: 25,
          callbacksDue: 3,
          newUncalled: 18,
        },
      },
    });

    const stats = await fetchConfirmationQueueStats();
    expect(seam.apiFetch).toHaveBeenCalledWith("/api/orders/confirm-queue/stats");
    expect(stats.today.confirmedCount).toBe(10);
    expect(stats.today.earnedCommission).toBe(1000);
    expect(stats.queue.pendingTotal).toBe(25);
  });
});
