// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const server = vi.hoisted(() => ({
  pending: {
    summary: {
      totalPendingShipments: 2,
      totalPendingCod: 11000,
      totalEstimatedShippingFees: 1200,
      totalEstimatedReturnFees: 250,
      totalExpectedNetPayout: 9550,
      totalExpectedNetProfit: 4500,
      carrierCount: 1,
    },
    carriers: [
      {
        companyId: "yal",
        companyName: "Yalidine",
        companyNameAr: "ياليدين",
        companyCode: "yalidine",
        deliveredCount: 1,
        returnedCount: 1,
        totalCount: 2,
        totalCodAmount: 6500,
        totalShippingFees: 600,
        totalReturnFees: 250,
        expectedNetPayout: 5650,
        expectedNetProfit: 2500,
        aging: {
          current: { count: 1, codAmount: 4500, netPayout: 4250 },
          overdue7: { count: 1, codAmount: 6500, netPayout: 5650 },
          overdue14: { count: 0, codAmount: 0, netPayout: 0 },
          overdue30: { count: 0, codAmount: 0, netPayout: 0 },
        },
        shipments: [
          {
            shipmentId: "sh_1",
            orderId: "ord_1",
            orderNumber: "ORD-1001",
            customerName: "Mohamed",
            phone: "0550123456",
            companyId: "yal",
            companyName: "Yalidine",
            companyCode: "yalidine",
            trackingNumber: "YAL-1001",
            carrierParcelId: "YAL-1001",
            deliveryType: "home",
            status: "delivered",
            eventDate: "2026-11-10T10:00:00Z",
            ageDays: 6,
            codAmount: 6500,
            shippingCost: 600,
            returnFee: 0,
            productPrice: 6000,
            cogs: 2900,
            expectedNetPayout: 5900,
            expectedNetProfit: 2500,
          },
        ],
      },
    ],
  },
  settlements: {
    kpis: {
      totalBatches: 1,
      totalSettledAmount: 25000,
      totalShippingFees: 3000,
      totalReturnFees: 500,
      totalCarrierFees: 250,
      totalNetPayout: 21250,
      totalNetProfit: 10000,
      totalDiscrepancies: 0,
    },
    settlements: [
      {
        id: "cstl_1",
        companyId: "yal",
        companyName: "Yalidine",
        companyCode: "yalidine",
        reference: "YAL-BATCH-001",
        status: "settled",
        totalExpectedAmount: 25000,
        totalSettledAmount: 25000,
        totalShippingFees: 3000,
        totalReturnFees: 500,
        totalCarrierFees: 250,
        netPayout: 21250,
        totalCogs: 8000,
        netProfit: 10000,
        shipmentCount: 5,
        discrepancyCount: 0,
        settledAt: "2026-11-15T12:00:00Z",
        note: null,
        createdBy: "Admin",
        createdAt: "2026-11-15T12:00:00Z",
        updatedAt: "2026-11-15T12:00:00Z",
      },
    ],
  },
  calls: [] as Array<{ method: string; path: string; body?: unknown }>,
}));

vi.mock("@/lib/api", () => ({
  ApiError: class extends Error {},
  apiFetch: vi.fn(async (path: string, init: RequestInit = {}) => {
    const method = init.method ?? "GET";
    const body = init.body ? JSON.parse(String(init.body)) : undefined;
    server.calls.push({ method, path, ...(body === undefined ? {} : { body }) });

    if (method === "GET" && path.startsWith("/api/shipments/reconciliation/pending")) {
      return { success: true, data: server.pending };
    }
    if (method === "GET" && path.startsWith("/api/shipments/reconciliation/settlements")) {
      return { success: true, data: server.settlements };
    }
    if (method === "POST" && path === "/api/shipments/reconciliation/settlements") {
      return {
        success: true,
        data: {
          settlement: {
            id: "cstl_new",
            reference: body.reference,
            status: "settled",
            netPayout: 5900,
            netProfit: 2500,
          },
          items: [],
        },
      };
    }
    throw new Error(`unexpected ${method} ${path}`);
  }),
}));

const notifications = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("@/lib/notify", () => ({ notify: notifications }));
vi.mock("@/features/auth/components/RequireAuth", () => ({
  RequireAuth: ({ children }: { children: unknown }) => children,
}));

import ReconciliationPageApp from "./ReconciliationPageApp";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let host: HTMLDivElement;

beforeEach(() => {
  window.localStorage.setItem("locale", "en");
  server.calls = [];
  notifications.success.mockClear();
  notifications.error.mockClear();
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = "";
});

const settle = async () => {
  for (let i = 0; i < 5; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });
  }
};

describe("ReconciliationPageApp", () => {
  it("renders KPI cards, pending remittances, and carrier aging breakdown", async () => {
    await act(async () => {
      root.render(<ReconciliationPageApp />);
    });
    await settle();

    expect(document.body.textContent).toContain("COD Cash Reconciliation");
    expect(document.body.textContent).toContain("Pending at Carriers");
    expect(document.body.textContent).toContain("Yalidine");
    expect(document.body.textContent).toContain("YAL-1001");
    expect(document.body.textContent).toContain("6,500 DZD");
  });

  it("switches to settlement history tab and displays past batches", async () => {
    await act(async () => {
      root.render(<ReconciliationPageApp />);
    });
    await settle();

    const historyTab = Array.from(host.querySelectorAll("button")).find(
      (b) => b.textContent?.includes("Settlement History") || b.textContent?.includes("History"),
    );
    expect(historyTab).toBeDefined();

    await act(async () => {
      historyTab?.click();
    });
    await settle();

    expect(document.body.textContent).toContain("YAL-BATCH-001");
    expect(document.body.textContent).toContain("21,250 DZD");
  });
});
