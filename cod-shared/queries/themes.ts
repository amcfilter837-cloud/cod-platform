/**
 * Theme Customization, Drafts and Publications Queries (ADR 0010, Phase 6).
 *
 * Implements the database queries for:
 * - Loading and saving drafts with optimistic locking (revision)
 * - Publishing drafts to live production tables (page_documents, store_theme_settings, store_content_overrides)
 * - Recording publication snapshots in theme_publications
 * - Querying live theme configuration and publication history
 */
import { and, desc, eq } from "drizzle-orm";
import type { AppDb } from "../db/client";
import {
  pageDocuments,
  storeContentOverrides,
  storeThemeSettings,
  themeDraftParts,
  themeDrafts,
  themePublications,
  stores,
} from "../db/schema";
import { type StoreLocale } from "../i18n/locales";
import { THEME_DRAFT_CHANGED, type ThemeDraftPartKind, type ThemePart } from "../themes/drafts";
import { isStorefrontTheme, type StorefrontThemeId } from "../themes/registry";

export interface ThemeDraftPartsData {
  documents: Record<string, Record<string, unknown> | null>;
  settings: Record<string, unknown>;
  content: Record<string, Record<string, string>>;
}

export interface StoredThemeDraft {
  id: string;
  storeId: string;
  themeKey: string;
  themeVersion: string;
  name: string | null;
  revision: number;
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
  parts: ThemeDraftPartsData;
}

export interface SaveThemeDraftInput {
  themeVersion?: string;
  name?: string | null;
  /** The revision the editor saw. Must be matched or incremented. */
  revision: number;
  parts: {
    documents?: Record<string, Record<string, unknown> | null>;
    settings?: Record<string, unknown>;
    content?: Record<string, Record<string, string>>;
  };
  userId?: string | null;
}

/**
 * Get active draft and all its parts for a store and theme.
 */
export async function getThemeDraft(
  db: AppDb,
  storeId: string,
  themeKey: string,
): Promise<StoredThemeDraft | null> {
  const draft = await db
    .select()
    .from(themeDrafts)
    .where(and(eq(themeDrafts.storeId, storeId), eq(themeDrafts.themeKey, themeKey)))
    .orderBy(desc(themeDrafts.updatedAt))
    .limit(1)
    .get();

  if (!draft) return null;

  const partsRows = await db
    .select()
    .from(themeDraftParts)
    .where(eq(themeDraftParts.draftId, draft.id))
    .all();

  const documents: Record<string, Record<string, unknown> | null> = {};
  let settings: Record<string, unknown> = {};
  const content: Record<string, Record<string, string>> = {};

  for (const row of partsRows) {
    if (row.kind === "document") {
      documents[row.key] = row.value ? (JSON.parse(row.value) as Record<string, unknown>) : null;
    } else if (row.kind === "settings") {
      settings = row.value ? (JSON.parse(row.value) as Record<string, unknown>) : {};
    } else if (row.kind === "content") {
      content[row.key] = row.value ? (JSON.parse(row.value) as Record<string, string>) : {};
    }
  }

  return {
    ...draft,
    parts: {
      documents,
      settings,
      content,
    },
  };
}

/**
 * Save or update a theme draft with optimistic concurrency control.
 */
export async function saveThemeDraft(
  db: AppDb,
  storeId: string,
  themeKey: string,
  input: SaveThemeDraftInput,
): Promise<StoredThemeDraft> {
  const now = new Date().toISOString();
  const themeVersion = input.themeVersion ?? "1.0.0";

  let existing = await db
    .select()
    .from(themeDrafts)
    .where(and(eq(themeDrafts.storeId, storeId), eq(themeDrafts.themeKey, themeKey)))
    .orderBy(desc(themeDrafts.updatedAt))
    .limit(1)
    .get();

  let draftId: string;
  let newRevision: number;

  if (!existing) {
    draftId = `draft_${crypto.randomUUID().replace(/-/g, "")}`;
    newRevision = 0;

    await db
      .insert(themeDrafts)
      .values({
        id: draftId,
        storeId,
        themeKey,
        themeVersion,
        name: input.name ?? null,
        revision: newRevision,
        createdBy: input.userId ?? null,
        updatedBy: input.userId ?? null,
        createdAt: now,
        updatedAt: now,
      })
      .run();
  } else {
    draftId = existing.id;
    newRevision = input.revision + 1;

    // Use update statement that triggers theme_drafts_revision_moves_by_one if stale
    await db
      .update(themeDrafts)
      .set({
        themeVersion,
        name: input.name !== undefined ? input.name : existing.name,
        revision: newRevision,
        updatedBy: input.userId ?? existing.updatedBy,
        updatedAt: now,
      })
      .where(and(eq(themeDrafts.id, draftId), eq(themeDrafts.revision, input.revision)))
      .run();
  }

  // Save draft parts
  if (input.parts.documents) {
    for (const [surface, doc] of Object.entries(input.parts.documents)) {
      const val = doc ? JSON.stringify(doc) : null;
      await db
        .insert(themeDraftParts)
        .values({
          draftId,
          kind: "document",
          key: surface,
          value: val,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [themeDraftParts.draftId, themeDraftParts.kind, themeDraftParts.key],
          set: {
            value: val,
            updatedAt: now,
          },
        })
        .run();
    }
  }

  if (input.parts.settings !== undefined) {
    const val = JSON.stringify(input.parts.settings);
    await db
      .insert(themeDraftParts)
      .values({
        draftId,
        kind: "settings",
        key: "",
        value: val,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [themeDraftParts.draftId, themeDraftParts.kind, themeDraftParts.key],
        set: {
          value: val,
          updatedAt: now,
        },
      })
      .run();
  }

  if (input.parts.content) {
    for (const [locale, texts] of Object.entries(input.parts.content)) {
      const val = JSON.stringify(texts);
      await db
        .insert(themeDraftParts)
        .values({
          draftId,
          kind: "content",
          key: locale,
          value: val,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [themeDraftParts.draftId, themeDraftParts.kind, themeDraftParts.key],
          set: {
            value: val,
            updatedAt: now,
          },
        })
        .run();
    }
  }

  const result = await getThemeDraft(db, storeId, themeKey);
  if (!result) {
    throw new Error("Failed to load saved theme draft");
  }
  return result;
}

export interface PublishResult {
  publicationId: string;
  themeKey: string;
  publishedAt: string;
  state: ThemePart[];
}

/**
 * Publish the active draft for a theme into the live production tables.
 */
export async function publishThemeDraft(
  db: AppDb,
  storeId: string,
  themeKey: string,
  publishedBy?: string | null,
): Promise<PublishResult> {
  const draft = await db
    .select()
    .from(themeDrafts)
    .where(and(eq(themeDrafts.storeId, storeId), eq(themeDrafts.themeKey, themeKey)))
    .orderBy(desc(themeDrafts.updatedAt))
    .limit(1)
    .get();

  if (!draft) {
    throw new Error(`No draft found to publish for theme ${themeKey}`);
  }

  const partsRows = await db
    .select()
    .from(themeDraftParts)
    .where(eq(themeDraftParts.draftId, draft.id))
    .all();

  const now = new Date().toISOString();

  // Apply each part to production tables
  for (const part of partsRows) {
    if (part.kind === "document") {
      if (part.value === null) {
        await db
          .delete(pageDocuments)
          .where(
            and(
              eq(pageDocuments.storeId, storeId),
              eq(pageDocuments.themeKey, themeKey),
              eq(pageDocuments.surface, part.key),
            ),
          )
          .run();
      } else {
        const docId = `pd-${storeId}-${themeKey}-${part.key}`;
        await db
          .insert(pageDocuments)
          .values({
            id: docId,
            storeId,
            themeKey,
            surface: part.key,
            document: part.value,
            createdAt: now,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [pageDocuments.storeId, pageDocuments.themeKey, pageDocuments.surface],
            set: {
              document: part.value,
              updatedAt: now,
            },
          })
          .run();
      }
    } else if (part.kind === "settings") {
      if (part.value) {
        await db
          .insert(storeThemeSettings)
          .values({
            storeId,
            themeKey,
            values: part.value,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [storeThemeSettings.storeId, storeThemeSettings.themeKey],
            set: {
              values: part.value,
              updatedAt: now,
            },
          })
          .run();
      }
    } else if (part.kind === "content") {
      if (part.value) {
        const locale = part.key as StoreLocale;
        const textMap = JSON.parse(part.value) as Record<string, string>;
        for (const [key, value] of Object.entries(textMap)) {
          await db
            .insert(storeContentOverrides)
            .values({
              storeId,
              themeKey,
              locale,
              key,
              value,
              updatedAt: now,
            })
            .onConflictDoUpdate({
              target: [
                storeContentOverrides.storeId,
                storeContentOverrides.themeKey,
                storeContentOverrides.locale,
                storeContentOverrides.key,
              ],
              set: {
                value,
                updatedAt: now,
              },
            })
            .run();
        }
      }
    }
  }

  // Create publication snapshot
  const publicationId = `pub_${crypto.randomUUID().replace(/-/g, "")}`;
  const publicationState: ThemePart[] = partsRows.map((p) => ({
    kind: p.kind as ThemeDraftPartKind,
    key: p.key,
    value: p.value ? (JSON.parse(p.value) as Record<string, unknown>) : null,
  }));

  await db
    .insert(themePublications)
    .values({
      id: publicationId,
      storeId,
      themeKey,
      themeVersion: draft.themeVersion,
      draftId: draft.id,
      state: JSON.stringify(publicationState),
      publishedBy: publishedBy ?? null,
      publishedAt: now,
    })
    .run();

  // Delete draft (cascades to theme_draft_parts)
  await db
    .delete(themeDrafts)
    .where(eq(themeDrafts.id, draft.id))
    .run();

  return {
    publicationId,
    themeKey,
    publishedAt: now,
    state: publicationState,
  };
}

/**
 * Get the live production state for a theme (documents, settings, content overrides).
 */
export async function getLiveThemeState(
  db: AppDb,
  storeId: string,
  themeKey: string,
) {
  const [docs, settingsRow, contentRows] = await Promise.all([
    db
      .select({ surface: pageDocuments.surface, document: pageDocuments.document })
      .from(pageDocuments)
      .where(and(eq(pageDocuments.storeId, storeId), eq(pageDocuments.themeKey, themeKey)))
      .all(),
    db
      .select({ values: storeThemeSettings.values })
      .from(storeThemeSettings)
      .where(and(eq(storeThemeSettings.storeId, storeId), eq(storeThemeSettings.themeKey, themeKey)))
      .get(),
    db
      .select({
        locale: storeContentOverrides.locale,
        key: storeContentOverrides.key,
        value: storeContentOverrides.value,
      })
      .from(storeContentOverrides)
      .where(and(eq(storeContentOverrides.storeId, storeId), eq(storeContentOverrides.themeKey, themeKey)))
      .all(),
  ]);

  const documents: Record<string, unknown> = {};
  for (const d of docs) {
    try {
      documents[d.surface] = JSON.parse(d.document);
    } catch {
      documents[d.surface] = null;
    }
  }

  let settings: Record<string, unknown> = {};
  if (settingsRow?.values) {
    try {
      settings = JSON.parse(settingsRow.values);
    } catch {
      settings = {};
    }
  }

  const content: Record<string, Record<string, string>> = {};
  for (const c of contentRows) {
    if (!content[c.locale]) content[c.locale] = {};
    content[c.locale][c.key] = c.value;
  }

  return {
    themeKey,
    documents,
    settings,
    content,
  };
}

/**
 * List publications history for a theme.
 */
export async function listThemePublications(
  db: AppDb,
  storeId: string,
  themeKey: string,
  limit = 20,
) {
  const rows = await db
    .select()
    .from(themePublications)
    .where(and(eq(themePublications.storeId, storeId), eq(themePublications.themeKey, themeKey)))
    .orderBy(desc(themePublications.publishedAt))
    .limit(limit)
    .all();

  return rows.map((r) => ({
    id: r.id,
    storeId: r.storeId,
    themeKey: r.themeKey,
    themeVersion: r.themeVersion,
    draftId: r.draftId,
    publishedBy: r.publishedBy,
    publishedAt: r.publishedAt,
    state: JSON.parse(r.state) as ThemePart[],
  }));
}
