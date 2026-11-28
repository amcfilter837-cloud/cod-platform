import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { createTestD1 } from "@/test-utils/d1";
import * as schema from "@/db/schema";
import {
  buildParcelArrivalMessage,
  formatOrderProductLine,
  triggerParcelArrivalWhatsApp,
} from "./whatsapp-arrival";

const T0 = "2026-11-25T00:00:00.000Z";

describe("Rich WhatsApp Parcel Arrival Notification", () => {
  let d1: Awaited<ReturnType<typeof createTestD1>>;

  beforeAll(async () => {
    d1 = await createTestD1();
  }, 120_000);

  beforeEach(async () => {
    await d1.db.delete(schema.whatsappNotificationLogs).run();
    await d1.db.delete(schema.storeWhatsappArrivalSettings).run();
    await d1.db.delete(schema.orderProducts).run();
    await d1.db.delete(schema.orders).run();
    await d1.db.delete(schema.customers).run();
  });

  it("formats product + color + size + tracking + commune + Google Maps URL", () => {
    expect(
      formatOrderProductLine({
        productName: "حذاء",
        variantLabel: "أسود / 43",
        quantity: 1,
      }),
    ).toBe("حذاء — اللون: أسود • المقاس: 43");

    const msg = buildParcelArrivalMessage(
      {
        customerName: "أمين",
        trackingId: "EC-9482710",
        communeName: "باب الزوار",
        wilayaName: "الجزائر",
        totalDzd: 3400,
        courierName: "Ecotrack",
      },
      [{ productName: "حذاء", variantLabel: "أسود / 43", quantity: 1 }],
    );

    expect(msg).toContain("أمين");
    expect(msg).toContain("باب الزوار");
    expect(msg).toContain("حذاء — اللون: أسود • المقاس: 43");
    expect(msg).toContain("EC-9482710");
    expect(msg).toContain("3,400 دج");
    expect(msg).toContain("https://www.google.com/maps/search/?api=1&query=");
  });

  it("triggers idempotent WhatsApp arrival notification and prevents duplicate webhook spam", async () => {
    await d1.db
      .insert(schema.customers)
      .values({
        id: "cust_wa_1",
        name: "أمين بن علي",
        phone: "0550123456",
        wilaya: "الجزائر",
        createdAt: T0,
      })
      .run();

    await d1.db
      .insert(schema.orders)
      .values({
        id: "ord_wa_1",
        orderNumber: "ORD-WA-1",
        customerId: "cust_wa_1",
        customerName: "أمين بن علي",
        phone: "0550123456",
        city: "باب الزوار",
        price: 3000,
        deliveryFee: 400,
        createdAt: T0,
        updatedAt: T0,
      })
      .run();

    await d1.db
      .insert(schema.orderProducts)
      .values({
        id: "op_wa_1",
        orderId: "ord_wa_1",
        productName: "حذاء",
        variantLabel: "أسود / 43",
        quantity: 1,
        pricePerUnit: 3000,
        lineTotal: 3000,
        createdAt: T0,
      })
      .run();

    const first = await triggerParcelArrivalWhatsApp(d1.db, {
      orderId: "ord_wa_1",
      trackingId: "EC-9482710",
      courierName: "Ecotrack",
    });
    expect(first.sent).toBe(true);
    expect(first.alreadySent).toBe(false);
    expect(first.messageBody).toContain("حذاء — اللون: أسود • المقاس: 43");
    expect(first.messageBody).toContain("EC-9482710");

    // Duplicate carrier webhook does not resend
    const dup = await triggerParcelArrivalWhatsApp(d1.db, {
      orderId: "ord_wa_1",
      trackingId: "EC-9482710",
      courierName: "Ecotrack",
    });
    expect(dup.sent).toBe(false);
    expect(dup.alreadySent).toBe(true);

    const logs = await d1.db
      .select()
      .from(schema.whatsappNotificationLogs)
      .where(eq(schema.whatsappNotificationLogs.orderId, "ord_wa_1"))
      .all();
    expect(logs).toHaveLength(1);
  });
});
