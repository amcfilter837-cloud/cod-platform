import { getDb } from "@/db";
import type { Env } from "@/types/env";
import { reserveOrderStock, type StockOrderLine } from "@/services/inventory";

export interface OrderIngestMessage {
  kind: "order_ingest";
  orderId: string;
  orderNumber: string;
  storeId: string;
  items: StockOrderLine[];
  enqueuedAt: string;
}

export async function enqueueOrProcessOrderIngest<T>(
  env: Pick<Env, "ORDER_INGEST_QUEUE">,
  params: {
    burstMode: boolean;
    message: OrderIngestMessage;
    synchronousFallback: () => Promise<T>;
  },
): Promise<{ queued: true; orderId: string; orderNumber: string } | { queued: false; result: T }> {
  if (params.burstMode && env.ORDER_INGEST_QUEUE) {
    await env.ORDER_INGEST_QUEUE.send(params.message);
    return {
      queued: true,
      orderId: params.message.orderId,
      orderNumber: params.message.orderNumber,
    };
  }
  const result = await params.synchronousFallback();
  return { queued: false, result };
}

/**
 * Sequential FIFO consumer for burst order ingestion.
 * Reserves stock idempotently via `reserveOrderStock` (`reserve:${orderId}:${itemId}`).
 */
export async function processOrderIngestBatch(
  batch: MessageBatch<OrderIngestMessage>,
  env: Pick<Env, "DB">,
): Promise<{ processed: number; failed: number }> {
  const db = getDb(env.DB);
  let processed = 0;
  let failed = 0;

  for (const msg of batch.messages) {
    try {
      if (msg.body?.kind === "order_ingest" && msg.body.items?.length) {
        await reserveOrderStock(db, {
          orderId: msg.body.orderId,
          items: msg.body.items,
        });
      }
      msg.ack();
      processed++;
    } catch {
      msg.retry();
      failed++;
    }
  }

  return { processed, failed };
}
