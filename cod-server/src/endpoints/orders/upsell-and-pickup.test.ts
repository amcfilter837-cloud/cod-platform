import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { createTestD1 } from "@/test-utils/d1";
import * as schema from "@/db/schema";
import { validateAlgerianPhone } from "../../../../cod-shared/phone/algeria";
import {
  detectDuplicateSuspect,
  sendIdempotentPickupReminder,
  signUpsellToken,
  verifyUpsellToken,
} from "./upsell-and-pickup";

const T0 = "2026-11-25T00:00:00.000Z";

describe("Features 1, 2 & 3: Phone Firewall, Pixel Guard, Pickup Reminder, and Upsell Token", () => {
  let d1: Awaited<ReturnType<typeof createTestD1>>;

  beforeAll(async () => {
    d1 = await createTestD1();
  }, 120_000);

  beforeEach(async () => {
    await d1.db.delete(schema.pickupReminders).run();
    await d1.db.delete(schema.orders).run();
    await d1.db.delete(schema.customers).run();
  });

  it("normalizes +213/00213 and rejects repeated/sequential fake Algerian phone patterns", () => {
    expect(validateAlgerianPhone("+213 551 23 45 67")).toEqual({
      valid: true,
      normalized: "0551234567",
    });
    expect(validateAlgerianPhone("00213661987654")).toEqual({
      valid: true,
      normalized: "0661987654",
    });
    expect(validateAlgerianPhone("0555555555")).toEqual({
      valid: false,
      normalized: "0555555555",
      reason: "fake_pattern",
    });
    expect(validateAlgerianPhone("0612345678")).toEqual({
      valid: false,
      normalized: "0612345678",
      reason: "fake_pattern",
    });
    expect(validateAlgerianPhone("021456789")).toEqual({
      valid: false,
      normalized: "021456789",
      reason: "invalid_format",
    });
  });

  it("flags duplicate phone orders within 24h to suppress Ad Pixel firing", async () => {
    await d1.db.insert(schema.customers).values({
      id: "cust_1",
      name: "Karim",
      phone: "0551234567",
      wilaya: "Alger",
      createdAt: T0,
    });

    const firstCheck = await detectDuplicateSuspect(d1.db, { phone: "+213 551 23 45 67" });
    expect(firstCheck).toEqual({ isDuplicateSuspect: false, suppressAdPixel: false });

    await d1.db.insert(schema.orders).values({
      id: "ord_1",
      orderNumber: "ORD-1",
      customerId: "cust_1",
      customerName: "Karim",
      phone: "0551234567",
      price: 3900,
      status: "new",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const dupCheck = await detectDuplicateSuspect(d1.db, { phone: "0551234567" });
    expect(dupCheck).toEqual({ isDuplicateSuspect: true, suppressAdPixel: true });
  });

  it("sends Stop-Desk pickup reminder idempotently and verifies signed upsell tokens", async () => {
    await d1.db.insert(schema.customers).values({
      id: "cust_2",
      name: "Amine",
      phone: "0771234567",
      wilaya: "Alger",
      createdAt: T0,
    });
    await d1.db.insert(schema.orders).values({
      id: "ord_2",
      orderNumber: "ORD-2",
      customerId: "cust_2",
      customerName: "Amine",
      phone: "0771234567",
      city: "Alger Centre",
      price: 2900,
      status: "confirmed",
      createdAt: T0,
      updatedAt: T0,
    });

    const r1 = await sendIdempotentPickupReminder(d1.db, {
      orderId: "ord_2",
      trackingNumber: "YAL-999",
      deskLocation: "Yalidine Alger Centre",
    });
    expect(r1.sent).toBe(true);
    expect(r1.mapsUrl).toContain("google.com/maps/search");

    const r2 = await sendIdempotentPickupReminder(d1.db, { orderId: "ord_2" });
    expect(r2.sent).toBe(false);

    const token = await signUpsellToken("secret-key", "ord_2", 300);
    expect(await verifyUpsellToken("secret-key", token, "ord_2")).toBe(true);
    expect(await verifyUpsellToken("secret-key", token, "ord_other")).toBe(false);
  });
});
