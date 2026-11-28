import { getDb } from "@/db";
import {
  sweepPendingToAbandoned,
  sweepAbandonedWhatsAppRecovery,
} from "../../../cod-shared/queries/abandoned-orders";
import type { Env } from "@/types";

export async function sweepAbandonedOrders(env: Env): Promise<void> {
  const db = getDb(env.DB);
  const count = await sweepPendingToAbandoned(db);
  console.log(`[cron:sweep-abandoned] swept ${count} pending → abandoned`);

  const baseUrl = env.STOREFRONT_URL || "https://store.wocart.store";
  const recoveredCount = await sweepAbandonedWhatsAppRecovery(db, baseUrl);
  if (recoveredCount > 0) {
    console.log(`[cron:sweep-abandoned] sent ${recoveredCount} WhatsApp recovery messages`);
  }
}
