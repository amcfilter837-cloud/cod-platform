import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestD1 } from "@/test-utils/d1";
import * as schema from "@/db/schema";
import { canViewFinancialCosts, getStaffRolePreset } from "../../../cod-shared/rbac/staff-roles";
import { listAuditLogs, recordAuditLog, setUserStaffRole, getUserStaffRole } from "./audit-log";

describe("Staff Roles & Immutable Audit Log", () => {
  let d1: Awaited<ReturnType<typeof createTestD1>>;

  beforeAll(async () => {
    d1 = await createTestD1();
  }, 120_000);

  beforeEach(async () => {
    await d1.db.delete(schema.auditLogs).run();
    await d1.db.delete(schema.userStaffRoles).run();
  });

  it("enforces financial cost visibility per staff role", () => {
    expect(canViewFinancialCosts("owner")).toBe(true);
    expect(canViewFinancialCosts("media_buyer")).toBe(true);
    expect(canViewFinancialCosts("confirmation_agent")).toBe(false);
    expect(canViewFinancialCosts("warehouse_packer")).toBe(false);
    expect(getStaffRolePreset("confirmation_agent").scopes).toContain("orders:read");
  });

  it("records and filters immutable audit logs and persists staff roles", async () => {
    await setUserStaffRole(d1.db, "user_agent_1", "confirmation_agent");
    expect(await getUserStaffRole(d1.db, "user_agent_1")).toBe("confirmation_agent");

    await recordAuditLog(d1.db, {
      actorUserId: "user_agent_1",
      actorName: "Karim",
      action: "order.status_changed",
      targetLabel: "ORD-101",
      diffSummary: "new -> confirmed",
    });
    await recordAuditLog(d1.db, {
      actorUserId: "user_packer_1",
      actorName: "Samir",
      action: "inventory.adjusted",
      targetLabel: "Sneakers Black 42",
      diffSummary: "+20 units",
    });

    const all = await listAuditLogs(d1.db);
    expect(all).toHaveLength(2);

    const filtered = await listAuditLogs(d1.db, { action: "inventory.adjusted" });
    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.actorName).toBe("Samir");
  });
});
