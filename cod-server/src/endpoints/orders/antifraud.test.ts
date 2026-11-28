import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { createTestD1 } from "@/test-utils/d1";
import * as schema from "@/db/schema";
import {
  computeOrderRiskScore,
  validateCustomerName,
} from "../../../../cod-shared/orders/antifraud";
import {
  approveQuarantinedOrderHandler,
  autoBlacklistOnRetour,
  evaluateOrderAntifraud,
  hashValue,
  rejectAndBlacklistOrderHandler,
  verifyOrderOtpHandler,
} from "./antifraud";

const T0 = "2026-11-25T00:00:00.000Z";

describe("Anti-Fake-Order Shield (6 layers)", () => {
  let d1: Awaited<ReturnType<typeof createTestD1>>;

  beforeAll(async () => {
    d1 = await createTestD1();
  }, 120_000);

  beforeEach(async () => {
    await d1.db.delete(schema.orderBlacklist).run();
    await d1.db.delete(schema.storeAntifraudSettings).run();
    await d1.db.delete(schema.shipments).run();
    await d1.db.delete(schema.orders).run();
    await d1.db.delete(schema.customers).run();
  });

  it("Layer 1 & 2: detects junk names and silent honeypot/speed bots without touching D1", async () => {
    expect(validateCustomerName("azerty").valid).toBe(false);
    expect(validateCustomerName("aaaa").valid).toBe(false);
    expect(validateCustomerName("Amine Benali").valid).toBe(true);

    const botRes = await evaluateOrderAntifraud(d1.db as any, {
      storeId: "default",
      phone: "0550123456",
      customerName: "Amine",
      honeypotValue: "https://spam.example.com",
    });
    expect(botRes.syntheticBotTrap).toBe(true);
    expect(botRes.fakeOrderNumber).toMatch(/^ORD-99\d{6}$/);
    expect(botRes.pixelDispatched).toBe(false);

    const speedBotRes = await evaluateOrderAntifraud(d1.db as any, {
      storeId: "default",
      phone: "0550123456",
      customerName: "Amine",
      submissionElapsedMs: 900,
      interactionCount: 0,
    });
    expect(speedBotRes.syntheticBotTrap).toBe(true);
  });

  it("Layer 3 & 4: computes risk score, quarantines >= 45, and suppresses pixel dispatch", async () => {
    const scoreResult = computeOrderRiskScore({
      priorRetourCount: 1,
      hasDuplicate24h: true,
      countryCode: "FR",
      submissionElapsedMs: 2500,
      customerName: "test",
    });
    expect(scoreResult.score).toBe(100);
    expect(scoreResult.reasons).toEqual([
      "prior_retour",
      "duplicate_24h",
      "non_dz_ip",
      "fast_submission",
      "suspicious_name",
    ]);

    const now = new Date().toISOString();
    await d1.db
      .insert(schema.customers)
      .values({
        id: "cust-1",
        name: "Karim",
        phone: "0550112233",
        wilaya: "Alger",
        createdAt: T0,
      })
      .run();
    await d1.db
      .insert(schema.orders)
      .values({
        id: "ord-prev",
        orderNumber: "ORD-1",
        customerId: "cust-1",
        customerName: "Karim",
        phone: "0550112233",
        price: 2500,
        createdAt: now,
        updatedAt: now,
      })
      .run();
    await d1.db
      .insert(schema.deliveryCompanies)
      .values({
        id: "comp-1",
        name: "Yalidine",
        nameAr: "ياليدين",
        code: "yalidine-test",
        createdAt: T0,
        updatedAt: T0,
      })
      .onConflictDoNothing()
      .run();
    await d1.db
      .insert(schema.shipments)
      .values({
        id: "ship-1",
        orderId: "ord-prev",
        kind: "carrier",
        companyId: "comp-1",
        handoffState: "accepted",
        carrierParcelId: "parcel-1",
        deliveryType: "home",
        codAmount: 2500,
        returnedAt: now,
        revision: "rev-1",
        createdAt: now,
        updatedAt: now,
      })
      .run();

    const evalRes = await evaluateOrderAntifraud(d1.db as any, {
      storeId: "default",
      phone: "0550112233",
      customerName: "Karim",
      submissionElapsedMs: 5000,
      interactionCount: 4,
    });

    // prior_retour (+35) + duplicate_24h (+40) = 75 -> quarantined & OTP required & pixel suppressed
    expect(evalRes.riskScore).toBe(75);
    expect(evalRes.isQuarantined).toBe(true);
    expect(evalRes.requiresOtp).toBe(true);
    expect(evalRes.pixelDispatched).toBe(false);
  });

  it("Layer 5 & 6: auto-blacklists on retour threshold and approves/rejects quarantined orders", async () => {
    const now = new Date().toISOString();
    await d1.db
      .insert(schema.customers)
      .values({
        id: "cust-2",
        name: "Fake Buyer",
        phone: "0661998877",
        wilaya: "Alger",
        createdAt: T0,
      })
      .run();

    await d1.db
      .insert(schema.deliveryCompanies)
      .values({
        id: "comp-1",
        name: "Yalidine",
        nameAr: "ياليدين",
        code: "yalidine-test",
        createdAt: T0,
        updatedAt: T0,
      })
      .onConflictDoNothing()
      .run();

    for (let i = 1; i <= 3; i++) {
      await d1.db
        .insert(schema.orders)
        .values({
          id: `ord-r-${i}`,
          orderNumber: `ORD-R-${i}`,
          customerId: "cust-2",
          customerName: "Fake Buyer",
          phone: "0661998877",
          price: 3000,
          createdAt: now,
          updatedAt: now,
        })
        .run();
      await d1.db
        .insert(schema.shipments)
        .values({
          id: `ship-r-${i}`,
          orderId: `ord-r-${i}`,
          kind: "carrier",
          companyId: "comp-1",
          handoffState: "accepted",
          carrierParcelId: `parcel-r-${i}`,
          deliveryType: "home",
          codAmount: 3000,
          returnedAt: now,
          revision: `rev-r-${i}`,
          createdAt: now,
          updatedAt: now,
        })
        .run();
    }

    const autoRes = await autoBlacklistOnRetour(d1.db as any, {
      phone: "0661998877",
      storeId: "default",
    });
    expect(autoRes.blacklisted).toBe(true);
    expect(autoRes.retourCount).toBe(3);

    const blockedEval = await evaluateOrderAntifraud(d1.db as any, {
      storeId: "default",
      phone: "0661998877",
      customerName: "Fake Buyer",
      submissionElapsedMs: 6000,
      interactionCount: 5,
    });
    expect(blockedEval.blockedByBlacklist).toBe(true);

    // Quarantined order approval + OTP + reject-blacklist handlers
    await d1.db
      .insert(schema.customers)
      .values({
        id: "cust-3",
        name: "Real Buyer",
        phone: "0770112233",
        wilaya: "Alger",
        createdAt: T0,
      })
      .run();
    await d1.db
      .insert(schema.orders)
      .values({
        id: "ord-q1",
        orderNumber: "ORD-Q1",
        customerId: "cust-3",
        customerName: "Real Buyer",
        phone: "0770112233",
        price: 4000,
        isQuarantined: true,
        suppressAdPixel: true,
        pixelDispatched: false,
        createdAt: now,
        updatedAt: now,
      })
      .run();

    const app = new Hono<any>();
    app.use("*", async (c, next) => {
      c.env = { DB: d1.raw } as any;
      await next();
    });
    app.post("/:id/approve-quarantined", approveQuarantinedOrderHandler);
    app.post("/:id/reject-blacklist", rejectAndBlacklistOrderHandler);
    app.post("/:id/verify-otp", verifyOrderOtpHandler);

    const approveRes = await app.request("/ord-q1/approve-quarantined", { method: "POST" });
    expect(approveRes.status).toBe(200);
    const q1Row = await d1.db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.id, "ord-q1"))
      .get();
    expect(q1Row?.isQuarantined).toBe(false);
    expect(q1Row?.pixelDispatched).toBe(true);
    expect(q1Row?.suppressAdPixel).toBe(false);

    // Verify OTP
    const otpRes = await app.request("/ord-q1/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: "1234" }),
    });
    expect(otpRes.status).toBe(200);
    const otpRow = await d1.db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.id, "ord-q1"))
      .get();
    expect(otpRow?.otpVerified).toBe(true);

    // Reject & Blacklist another order
    await d1.db
      .insert(schema.customers)
      .values({
        id: "cust-4",
        name: "Spammer",
        phone: "0559887766",
        wilaya: "Alger",
        createdAt: T0,
      })
      .run();
    await d1.db
      .insert(schema.orders)
      .values({
        id: "ord-q2",
        orderNumber: "ORD-Q2",
        customerId: "cust-4",
        customerName: "Spammer",
        phone: "0559887766",
        price: 4000,
        isQuarantined: true,
        createdAt: now,
        updatedAt: now,
      })
      .run();

    const rejectRes = await app.request("/ord-q2/reject-blacklist", { method: "POST" });
    expect(rejectRes.status).toBe(200);
    const expectedHash = await hashValue("0559887766");
    const blRow = await d1.db
      .select()
      .from(schema.orderBlacklist)
      .where(eq(schema.orderBlacklist.valueHash, expectedHash))
      .get();
    expect(blRow).toBeTruthy();
  });
});
