/**
 * Google Sheets as a Consumer Kind (Event Deliveries):
 * Automated sync of order creation, edits, and status changes
 * to Google Sheets with Algerian COD columns.
 */

import { eq } from "drizzle-orm";
import type { AttemptOutcome } from "../../../../cod-shared/events/deliveries";
import {
  GOOGLE_SHEETS_KIND,
  formatOrderToGoogleSheetsRow,
  toGoogleSheetsValues,
  type GoogleSheetsPayload,
} from "../../../../cod-shared/events/google-sheets";
import { storeGoogleSheetsConfig } from "@/db/schema";
import type { ConsumerKind } from "./kind";
import type { OrderSnapshot, ShipmentSnapshot } from "../../../../cod-shared/events/snapshots";

export const googleSheets: ConsumerKind = {
  kind: GOOGLE_SHEETS_KIND,
  cost: { external: 1, services: 2 },

  async deliver({ event, consumer, db, fetch, now }) {
    // 1. Read store Google Sheets configuration
    const config = await db
      .select()
      .from(storeGoogleSheetsConfig)
      .where(eq(storeGoogleSheetsConfig.consumerId, consumer.id))
      .get();

    if (!config || !config.webhookUrl) {
      return { kind: "skipped", reason: "Google Sheets integration is not configured with a webhook URL" };
    }

    if (!config.enabled) {
      return { kind: "skipped", reason: "Google Sheets sync is disabled in settings" };
    }

    // 2. Extract order snapshot
    const eventData = event.data as any;
    const order: OrderSnapshot | undefined = eventData?.order;
    const shipment: ShipmentSnapshot | undefined = eventData?.shipment;

    if (!order) {
      return { kind: "skipped", reason: `Event ${event.type} carries no order snapshot` };
    }

    // If status change sync is disabled and this is a status event (not order.created or order.updated)
    const isStatusEvent = event.type !== "order.created" && event.type !== "order.updated";
    if (isStatusEvent && !config.syncOnStatusChange) {
      return { kind: "skipped", reason: "Sync on status change is disabled in settings" };
    }

    // 3. Format row & payload
    const row = formatOrderToGoogleSheetsRow(order, shipment);
    const values = toGoogleSheetsValues(row);

    const payload: GoogleSheetsPayload = {
      action: "sync_order",
      event: event.type,
      timestamp: now.toISOString(),
      row,
      values,
      tabName: config.tabName || "Orders",
    };

    // 4. Send to Webhook / Apps Script
    try {
      const response = await fetch(config.webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Wocart-GoogleSheets/1.0",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        if (response.status >= 500 || response.status === 429) {
          return {
            kind: "retry",
            httpStatus: response.status,
            error: `Google Sheets endpoint returned HTTP ${response.status}`,
          };
        }
        return {
          kind: "reject",
          httpStatus: response.status,
          error: `Google Sheets endpoint rejected with HTTP ${response.status}`,
        };
      }

      // Check JSON response if any
      const bodyText = await response.text().catch(() => "");
      let parsedBody: any;
      try {
        parsedBody = JSON.parse(bodyText);
      } catch {
        parsedBody = null;
      }

      if (parsedBody && parsedBody.status === "error") {
        return {
          kind: "retry",
          error: `Apps Script error: ${parsedBody.message || "Unknown error"}`,
        };
      }

      // Update lastSyncedAt timestamp in store_google_sheets_config
      await db
        .update(storeGoogleSheetsConfig)
        .set({ lastSyncedAt: now.toISOString() })
        .where(eq(storeGoogleSheetsConfig.consumerId, consumer.id));

      return { kind: "delivered", httpStatus: response.status };
    } catch (err: any) {
      return {
        kind: "retry",
        error: err.message || String(err),
      };
    }
  },
};
