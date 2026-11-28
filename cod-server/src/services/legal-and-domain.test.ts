import { describe, expect, it } from "vitest";
import { createTestD1 } from "@/test-utils/d1";
import { stores } from "../../../cod-shared/db/schema";
import {
  generateAlgerianCodPolicies,
  getStoreLegalSettings,
  upsertStoreLegalSettings,
} from "@/services/legal-and-domain";

describe("Legal Policies & Custom Domain Settings", () => {
  it("generates Meta/TikTok-compliant bilingual Algerian COD policies", () => {
    const policies = generateAlgerianCodPolicies({
      storeName: "Alger Shop",
      contactPhone: "0551234567",
      contactEmail: "hello@algershop.dz",
      businessAddress: "Hydra, Alger",
      returnWindowDays: 7,
    });

    expect(policies.privacyPolicy).toContain("Alger Shop");
    expect(policies.privacyPolicy).toContain("0551234567");
    expect(policies.returnExchangePolicy).toContain("7");
    expect(policies.termsOfService).toContain("Cash on Delivery");
    expect(policies.aboutUs).toContain("Hydra, Alger");
  });

  it("reads and updates store_settings in D1", async () => {
    const { db } = await createTestD1();
    const now = new Date().toISOString();
    await db.insert(stores).values({
      id: "store_1",
      name: "Test Store",
      createdAt: now,
      updatedAt: now,
    });
    const initial = await getStoreLegalSettings(db);
    expect(initial).not.toBeNull();
    expect(initial?.returnWindowDays).toBe(7);

    const updated = await upsertStoreLegalSettings(db, {
      contactPhone: "0661000000",
      contactEmail: "support@wocart.dz",
      customDomain: "shop.example.dz",
      domainStatus: "ssl_active",
      returnWindowDays: 14,
    });

    expect(updated?.contactPhone).toBe("0661000000");
    expect(updated?.customDomain).toBe("shop.example.dz");
    expect(updated?.domainStatus).toBe("ssl_active");
    expect(updated?.returnWindowDays).toBe(14);
  }, 60_000);
});
