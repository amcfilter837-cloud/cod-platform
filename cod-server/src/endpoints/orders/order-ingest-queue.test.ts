import { describe, expect, it, vi } from "vitest";
import {
  enqueueOrProcessOrderIngest,
  processOrderIngestBatch,
  type OrderIngestMessage,
} from "./order-ingest-queue";

describe("High-Traffic Surge Protection: FIFO Order Queue", () => {
  it("enqueues to ORDER_INGEST_QUEUE in burst mode and falls back synchronously when unbound", async () => {
    const send = vi.fn(async () => {});
    const msg: OrderIngestMessage = {
      kind: "order_ingest",
      orderId: "ord_q_1",
      orderNumber: "ORD-Q-1",
      storeId: "default",
      items: [{ itemId: "item_1", productId: "prod_1", variantId: null, quantity: 1 }],
      enqueuedAt: new Date().toISOString(),
    };

    const queued = await enqueueOrProcessOrderIngest(
      { ORDER_INGEST_QUEUE: { send } as any },
      {
        burstMode: true,
        message: msg,
        synchronousFallback: async () => ({ ok: true }),
      },
    );
    expect(queued).toEqual({
      queued: true,
      orderId: "ord_q_1",
      orderNumber: "ORD-Q-1",
    });
    expect(send).toHaveBeenCalledTimes(1);

    const fallback = await enqueueOrProcessOrderIngest(
      { ORDER_INGEST_QUEUE: undefined },
      {
        burstMode: true,
        message: msg,
        synchronousFallback: async () => ({ ok: true }),
      },
    );
    expect(fallback).toEqual({ queued: false, result: { ok: true } });
  });

  it("acks valid queue messages sequentially in FIFO order", async () => {
    const ack = vi.fn();
    const retry = vi.fn();
    const res = await processOrderIngestBatch(
      {
        queue: "codflow-order-ingest",
        messages: [
          {
            id: "m1",
            timestamp: new Date(),
            attempts: 1,
            body: {
              kind: "order_ingest",
              orderId: "ord_1",
              orderNumber: "ORD-1",
              storeId: "default",
              items: [],
              enqueuedAt: new Date().toISOString(),
            },
            ack,
            retry,
          },
        ],
        ackAll: vi.fn(),
        retryAll: vi.fn(),
      } as any,
      { DB: {} as any },
    );

    expect(res).toEqual({ processed: 1, failed: 0 });
    expect(ack).toHaveBeenCalledTimes(1);
    expect(retry).not.toHaveBeenCalled();
  });
});
