import { desc, eq } from "drizzle-orm";
import type { AppDb } from "@/db";
import { auditLogs, userStaffRoles } from "../../../cod-shared/db/schema";
import type { StaffRoleKey } from "../../../cod-shared/rbac/staff-roles";

export type AuditAction =
  | "order.deleted"
  | "order.status_changed"
  | "inventory.adjusted"
  | "product.price_changed"
  | "settings.updated";

export async function recordAuditLog(
  db: AppDb,
  params: {
    actorUserId: string;
    actorName: string;
    action: AuditAction | string;
    targetLabel: string;
    diffSummary: string;
  },
): Promise<{ id: string }> {
  const id = `aud_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
  await db
    .insert(auditLogs)
    .values({
      id,
      actorUserId: params.actorUserId,
      actorName: params.actorName,
      action: params.action,
      targetLabel: params.targetLabel,
      diffSummary: params.diffSummary,
      createdAt: new Date().toISOString(),
    })
    .run();
  return { id };
}

export async function listAuditLogs(
  db: AppDb,
  params: { action?: string; limit?: number } = {},
) {
  const limit = Math.min(200, Math.max(1, params.limit ?? 50));
  if (params.action && params.action !== "all") {
    return db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.action, params.action))
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit)
      .all();
  }
  return db
    .select()
    .from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit)
    .all();
}

export async function getUserStaffRole(
  db: AppDb,
  userId: string,
): Promise<StaffRoleKey> {
  const row = await db
    .select()
    .from(userStaffRoles)
    .where(eq(userStaffRoles.userId, userId))
    .get();
  return (row?.staffRole as StaffRoleKey) ?? "owner";
}

export async function setUserStaffRole(
  db: AppDb,
  userId: string,
  staffRole: StaffRoleKey,
): Promise<{ userId: string; staffRole: StaffRoleKey }> {
  const now = new Date().toISOString();
  await db
    .insert(userStaffRoles)
    .values({ userId, staffRole, updatedAt: now })
    .onConflictDoUpdate({
      target: userStaffRoles.userId,
      set: { staffRole, updatedAt: now },
    })
    .run();
  return { userId, staffRole };
}
