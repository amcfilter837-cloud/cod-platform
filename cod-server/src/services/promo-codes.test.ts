import { describe, expect, it } from "vitest";
import { createTestD1 } from "@/test-utils/d1";
import {
  computePromoDiscount,
  createPromoCode,
  incrementPromoUsageAtomic,
  listPromoCodesWithStats,
  validatePromoCode,
} from "@/services/promo-codes";

describe("Influencer Promo Codes & Attribution", () => {
  it("computes percentage, fixed_dzd, and free_shipping discounts accurately", () => {
    expect(computePromoDiscount("percentage", 15, 4000, 600)).toEqual({
      discountDzd: 600,
      freeShipping: false,
      finalSubtotalDzd: 3400,
      finalTotalDzd: 4000,
    });
    expect(computePromoDiscount("fixed_dzd", 5000, 3000, 500)).toEqual({
      discountDzd: 3000,
      freeShipping: false,
      finalSubtotalDzd: 0,
      finalTotalDzd: 500,
    });
    expect(computePromoDiscount("free_shipping", 0, 3000, 700)).toEqual({
      discountDzd: 0,
      freeShipping: true,
      finalSubtotalDzd: 3000,
      finalTotalDzd: 3000,
    });
  });

  it("validates promo codes, enforces usage limits atomically, and aggregates stats", async () => {
    const { db } = await createTestD1();

    const created = await createPromoCode(db, {
      code: "sarah10",
      influencerName: "Sarah DZ",
      discountType: "percentage",
      discountValue: 10,
      minOrderDzd: 2000,
      maxUses: 1,
    });

    expect(created?.code).toBe("SARAH10");

    const tooLow = await validatePromoCode(db, {
      code: "SARAH10",
      subtotalDzd: 1500,
      deliveryFee: 500,
    });
    expect(tooLow).toEqual({ valid: false, reason: "min_order_not_met", minOrderDzd: 2000 });

    const ok = await validatePromoCode(db, {
      code: "SARAH10",
      subtotalDzd: 5000,
      deliveryFee: 500,
    });
    expect(ok.valid).toBe(true);
    if (ok.valid) {
      expect(ok.discountDzd).toBe(500);
      expect(ok.finalTotalDzd).toBe(5000);
    }

    const firstInc = await incrementPromoUsageAtomic(db, created!.id);
    const secondInc = await incrementPromoUsageAtomic(db, created!.id);
    expect(firstInc).toBe(true);
    expect(secondInc).toBe(false);

    const stats = await listPromoCodesWithStats(db);
    expect(stats).toHaveLength(1);
    expect(stats[0]).toMatchObject({
      code: "SARAH10",
      influencerName: "Sarah DZ",
      usedCount: 1,
      deliveredOrdersCount: 0,
      totalSalesDzd: 0,
    });
  }, 60_000);
});
