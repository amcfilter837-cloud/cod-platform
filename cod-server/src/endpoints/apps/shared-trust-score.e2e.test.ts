/**
 * Shared COD Trust Score & Phone Reputation Tests (ADR 0027)
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq, sql } from "drizzle-orm";
import { createTestD1, type TestD1 } from "@/test-utils/d1";
import { ADMIN, apiAs, staff, type Api } from "@/test-utils/api";
import * as schema from "@/db/schema";
import {
  hashPhone,
  computeTrustScore,
  recordPhoneReputationEvent,
  getPhoneTrustScore,
  getBatchPhoneTrustScores,
} from "../../../../cod-shared/order-screening/reputation";
import appsRouter from "./routes";
import ordersRouter from "../orders/routes";

let d1: TestD1;
let admin: Api;
const T = "2026-11-22T10:00:00.000Z";
const STORE = "s1";
const PHONE_TRUSTED = "0550112233";
const PHONE_RISKY = "0660445566";
const PHONE_NEW = "0770998877";

const routers = { "/api/apps": appsRouter, "/api/orders": ordersRouter };

beforeAll(async () => {
  d1 = await createTestD1();
  admin = apiAs(d1, ADMIN, routers);
}, 120_000);

afterAll(async () => d1?.dispose());

beforeEach(async () => {
  for (const table of [
    "phone_reputation_hashes",
    "order_attempts",
    "order_rules",
    "store_order_protection_config",
    "orders",
    "customers",
    "stores",
  ]) {
    await d1.db.run(sql.raw(`DELETE FROM ${table}`));
  }
  await d1.db.insert(schema.stores).values({ id: STORE, name: "Boutique", lang: "fr", createdAt: T, updatedAt: T });
});

describe("Privacy-preserving Phone Hashing", () => {
  it("normalizes Algerian phone numbers and generates deterministic SHA-256 hashes", async () => {
    const hash1 = await hashPhone("0550112233");
    const hash2 = await hashPhone("+213 550 11 22 33");
    const hash3 = await hashPhone("00213550112233");

    expect(hash1).toBeDefined();
    expect(hash1).toMatch(/^[a-f0-9]{64}$/);
    expect(hash1).toBe(hash2);
    expect(hash1).toBe(hash3);
  });

  it("never stores plaintext phone numbers in the shared reputation table", async () => {
    await recordPhoneReputationEvent(d1.db, PHONE_TRUSTED, "delivered", T);

    const rows = await d1.db.all<{ phone_sha256_hash: string }>(
      sql.raw("SELECT * FROM phone_reputation_hashes")
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].phone_sha256_hash).toMatch(/^[a-f0-9]{64}$/);
    expect(JSON.stringify(rows)).not.toContain(PHONE_TRUSTED);
  });
});

describe("Trust Score & Risk Tier Calculations", () => {
  it("returns tier 'new' when customer has no delivery history", () => {
    const score = computeTrustScore("hash1", null);
    expect(score.tier).toBe("new");
    expect(score.deliveryRate).toBeNull();
    expect(score.returnRate).toBeNull();
    expect(score.recommendedAction).toBe("accept");
  });

  it("returns tier 'trusted' when customer has high delivery rate", () => {
    const score = computeTrustScore("hash2", {
      totalDeliveredCount: 9,
      totalReturnedCount: 1,
      totalCancelledCount: 0,
      lastEventAt: T,
    });
    expect(score.tier).toBe("trusted");
    expect(score.deliveryRate).toBe(90);
    expect(score.returnRate).toBe(10);
    expect(score.recommendedAction).toBe("accept");
  });

  it("returns tier 'high_risk' when return rate exceeds 40% with multiple returns", () => {
    const score = computeTrustScore("hash3", {
      totalDeliveredCount: 2,
      totalReturnedCount: 3,
      totalCancelledCount: 1,
      lastEventAt: T,
    });
    expect(score.tier).toBe("high_risk");
    expect(score.returnRate).toBe(60);
    expect(score.deliveryRate).toBe(40);
    expect(score.recommendedAction).toBe("require_otp");
  });
});

describe("Atomic Reputation Milestones & API Query", () => {
  it("atomically increments delivered, returned, and cancelled counters", async () => {
    await recordPhoneReputationEvent(d1.db, PHONE_RISKY, "delivered", T);
    await recordPhoneReputationEvent(d1.db, PHONE_RISKY, "returned", T);
    await recordPhoneReputationEvent(d1.db, PHONE_RISKY, "returned", T);
    await recordPhoneReputationEvent(d1.db, PHONE_RISKY, "cancelled", T);

    const score = await getPhoneTrustScore(d1.db, PHONE_RISKY);
    expect(score.totalDelivered).toBe(1);
    expect(score.totalReturned).toBe(2);
    expect(score.totalCancelled).toBe(1);
    expect(score.tier).toBe("high_risk");
    expect(score.returnRate).toBe(67); // 2 / (1 + 2) = 66.6% -> 67%
  });

  it("exposes trust score via GET /api/apps/order-protection/trust-score/:phone", async () => {
    await recordPhoneReputationEvent(d1.db, PHONE_TRUSTED, "delivered", T);
    await recordPhoneReputationEvent(d1.db, PHONE_TRUSTED, "delivered", T);

    const res = await admin.get(`/api/apps/order-protection/trust-score/${PHONE_TRUSTED}`);
    expect(res.status).toBe(200);
    const body = res.body;
    expect(body.success).toBe(true);
    expect(body.data.tier).toBe("trusted");
    expect(body.data.deliveryRate).toBe(100);
    expect(body.data.totalDelivered).toBe(2);
  });

  it("batch fetches multiple trust scores efficiently", async () => {
    await recordPhoneReputationEvent(d1.db, PHONE_TRUSTED, "delivered", T);
    await recordPhoneReputationEvent(d1.db, PHONE_RISKY, "returned", T);

    const map = await getBatchPhoneTrustScores(d1.db, [PHONE_TRUSTED, PHONE_RISKY, PHONE_NEW]);
    expect(map.size).toBe(3);
    expect(map.get(PHONE_TRUSTED)?.tier).toBe("trusted");
    expect(map.get(PHONE_RISKY)?.totalReturned).toBe(1);
    expect(map.get(PHONE_NEW)?.tier).toBe("new");
  });
});
