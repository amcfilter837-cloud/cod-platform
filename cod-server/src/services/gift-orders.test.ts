import { describe, expect, it } from "vitest";
import { createTestD1 } from "@/test-utils/d1";
import { customers, orders } from "../../../cod-shared/db/schema";
import { eq } from "drizzle-orm";
import { findNicheLandingTheme } from "../../../cod-shared/templates/niche-landing-themes-6";

describe("Cosmetics & Gifts Themes + Gift Order Options", () => {
  it("registers both cosmetics and gifts themes with conversion blocks", () => {
    const cosmetics = findNicheLandingTheme("cosmetics");
    const gifts = findNicheLandingTheme("gifts");

    expect(cosmetics?.themeTokens.fontFamily).toBe("Tajawal");
    expect(cosmetics?.blocks.some((b) => b.type === "before_after")).toBe(true);
    expect(cosmetics?.blocks.some((b) => b.type === "usage_steps")).toBe(true);

    expect(gifts?.themeTokens.surfaceBg).toBe("#FDFBF7");
    expect(gifts?.blocks.some((b) => b.type === "box_contents")).toBe(true);
  });

  it("persists is_gift_order, gift_card_message, and hide_price_on_parcel in D1 orders", async () => {
    const { db } = await createTestD1();
    const now = new Date().toISOString();

    await db.insert(customers).values({
      id: "cust_gift",
      name: "Amine",
      phone: "0550112233",
      wilayaId: 16,
      wilaya: "Alger",
      createdAt: now,
    });

    await db.insert(orders).values({
      id: "ord_gift_1",
      orderNumber: "ORD-GIFT-001",
      customerId: "cust_gift",
      customerName: "Amine",
      phone: "0550112233",
      wilayaId: 16,
      price: 5500,
      deliveryFee: 500,
      codAmount: 6000,
      isGiftOrder: true,
      giftCardMessage: "عيد ميلاد سعيد!",
      hidePriceOnParcel: true,
      createdAt: now,
      updatedAt: now,
    });

    const [saved] = await db.select().from(orders).where(eq(orders.id, "ord_gift_1")).limit(1);
    expect(saved?.isGiftOrder).toBe(true);
    expect(saved?.giftCardMessage).toBe("عيد ميلاد سعيد!");
    expect(saved?.hidePriceOnParcel).toBe(true);
  }, 60_000);
});
