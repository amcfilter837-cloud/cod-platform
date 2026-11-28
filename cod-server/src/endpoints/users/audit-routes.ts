import { z } from "@hono/zod-openapi";
import type { Context } from "hono";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { defineRoute } from "@/lib/route-builder";
import { STAFF_ROLE_KEYS, type StaffRoleKey } from "../../../../cod-shared/rbac/staff-roles";
import {
  getUserStaffRole,
  listAuditLogs,
  recordAuditLog,
  setUserStaffRole,
} from "@/services/audit-log";

export async function listAuditLogsHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const action = c.req.query("action");
  const limit = Number(c.req.query("limit") ?? 50);
  const rows = await listAuditLogs(db, { action, limit });
  return c.json({ success: true, data: rows }, 200);
}

const staffRoleSchema = z.object({
  staffRole: z.enum(STAFF_ROLE_KEYS),
});

export async function getStaffRoleHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const userId = c.req.param("id")!;
  const staffRole = await getUserStaffRole(db, userId);
  return c.json({ success: true, data: { userId, staffRole } }, 200);
}

export async function updateStaffRoleHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const userId = c.req.param("id")!;
  const body = ((c.req as any).valid?.("json") ??
    staffRoleSchema.parse(await c.req.json())) as z.infer<typeof staffRoleSchema>;
  const data = await setUserStaffRole(db, userId, body.staffRole as StaffRoleKey);
  await recordAuditLog(db, {
    actorUserId: "admin",
    actorName: "Owner",
    action: "settings.updated",
    targetLabel: userId,
    diffSummary: `staff_role -> ${body.staffRole}`,
  });
  return c.json({ success: true, data }, 200);
}

export const listAuditLogsRoute = defineRoute({
  method: "get",
  path: "/audit-logs",
  auth: "admin",
  tags: ["Users"],
  summary: "List immutable staff activity audit logs",
  operationId: "listAuditLogs",
  responses: { 200: { description: "Audit log rows" } },
  handler: listAuditLogsHandler,
});

export const getStaffRoleRoute = defineRoute({
  method: "get",
  path: "/{id}/staff-role",
  auth: "admin",
  tags: ["Users"],
  summary: "Get staff role preset for a team member",
  operationId: "getUserStaffRole",
  params: z.object({ id: z.string().min(1) }),
  responses: { 200: { description: "Staff role" } },
  handler: getStaffRoleHandler,
});

export const updateStaffRoleRoute = defineRoute({
  method: "put",
  path: "/{id}/staff-role",
  auth: "admin",
  tags: ["Users"],
  summary: "Assign a staff role preset to a team member",
  operationId: "updateUserStaffRole",
  params: z.object({ id: z.string().min(1) }),
  body: staffRoleSchema,
  responses: { 200: { description: "Updated staff role" } },
  handler: updateStaffRoleHandler,
});
