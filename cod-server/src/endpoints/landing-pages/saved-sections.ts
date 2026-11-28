/**
 * Saved Reusable Sections Library endpoints for the Visual Landing Page Builder.
 *
 * Mounted on /api/landing-pages/saved-sections via landing-pages/routes.ts.
 */
import { z } from "@hono/zod-openapi";
import { desc, eq } from "drizzle-orm";
import type { Context } from "hono";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { savedLandingSections } from "@/db/schema";
import { defineRoute } from "@/lib/route-builder";
import { NotFoundError } from "@/lib/errors/classes";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import {
  createSavedSectionSchema,
  savedSectionCategorySchema,
} from "./validation";
import type {
  BuilderBlockType,
  SavedLandingSection,
  SavedSectionCategory,
} from "../../../../cod-shared/landing-pages/builder";

const SavedSectionSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: savedSectionCategorySchema,
  blockType: z.string(),
  content: z.record(z.string(), z.any()),
  style: z.record(z.string(), z.any()).optional(),
  createdAt: z.string(),
});

function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function toDto(row: typeof savedLandingSections.$inferSelect): SavedLandingSection {
  return {
    id: row.id,
    name: row.name,
    category: row.category as SavedSectionCategory,
    blockType: row.blockType as BuilderBlockType,
    content: parseJson<Record<string, unknown>>(row.contentJson, {}),
    style: row.styleJson ? parseJson(row.styleJson, undefined) : undefined,
    createdAt: row.createdAt,
  };
}

export async function listSavedSectionsHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const category = c.req.query("category");

  const rows = category
    ? await db
        .select()
        .from(savedLandingSections)
        .where(eq(savedLandingSections.category, category as SavedSectionCategory))
        .orderBy(desc(savedLandingSections.createdAt))
        .all()
    : await db
        .select()
        .from(savedLandingSections)
        .orderBy(desc(savedLandingSections.createdAt))
        .all();

  const data = rows.map(toDto);
  return c.json({ success: true, data, count: data.length });
}

export async function createSavedSectionHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const body = createSavedSectionSchema.parse(await c.req.json());
  const id = `lsec_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
  const now = new Date().toISOString();

  await db
    .insert(savedLandingSections)
    .values({
      id,
      name: body.name,
      category: body.category,
      blockType: body.blockType,
      contentJson: JSON.stringify(body.content ?? {}),
      styleJson: body.style ? JSON.stringify(body.style) : null,
      createdAt: now,
    })
    .run();

  const created = await db
    .select()
    .from(savedLandingSections)
    .where(eq(savedLandingSections.id, id))
    .get();

  return c.json({ success: true, data: toDto(created!) }, 201);
}

export async function deleteSavedSectionHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const id = c.req.param("id") ?? "";
  const existing = await db
    .select({ id: savedLandingSections.id })
    .from(savedLandingSections)
    .where(eq(savedLandingSections.id, id))
    .get();

  if (!existing) {
    throw new NotFoundError("SavedSection", id);
  }

  await db.delete(savedLandingSections).where(eq(savedLandingSections.id, id)).run();
  return c.json({ success: true, data: null });
}

export const listSavedSectionsRoute = defineRoute({
  method: "get",
  path: "/saved-sections",
  auth: { scope: SCOPES.LANDING_PAGES_READ },
  tags: ["Landing Pages"],
  summary: "List saved reusable landing sections",
  operationId: "listSavedLandingSections",
  query: z.object({
    category: savedSectionCategorySchema.optional(),
  }),
  responses: {
    200: {
      description: "Saved sections ordered newest first",
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean(),
            data: z.array(SavedSectionSchema),
            count: z.number(),
          }),
        },
      },
    },
  },
  handler: listSavedSectionsHandler,
});

export const createSavedSectionRoute = defineRoute({
  method: "post",
  path: "/saved-sections",
  auth: { scope: SCOPES.LANDING_PAGES_MANAGE },
  tags: ["Landing Pages"],
  summary: "Save a landing page block into the reusable sections library",
  operationId: "createSavedLandingSection",
  body: createSavedSectionSchema,
  responses: {
    201: {
      description: "Saved section created",
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean(),
            data: SavedSectionSchema,
          }),
        },
      },
    },
  },
  handler: createSavedSectionHandler,
});

export const deleteSavedSectionRoute = defineRoute({
  method: "delete",
  path: "/saved-sections/{id}",
  auth: { scope: SCOPES.LANDING_PAGES_MANAGE },
  tags: ["Landing Pages"],
  summary: "Delete a saved reusable landing section",
  operationId: "deleteSavedLandingSection",
  params: z.object({ id: z.string() }),
  responses: {
    200: {
      description: "Saved section deleted",
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean(),
            data: z.null(),
          }),
        },
      },
    },
  },
  handler: deleteSavedSectionHandler,
});
