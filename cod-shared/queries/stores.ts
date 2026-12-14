import { and, eq, notInArray } from "drizzle-orm";
import { storeContentOverrides, storeLocales, storeSettings, storeThemeSettings, stores } from "../db/schema";
import type { AppDb } from "../db/client";
import type { LocaleRow } from "../stores/settings";
import {
  normalizeStorefrontMotionMode,
  normalizeStorefrontTemplate,
  type StorefrontMotionMode,
  type StorefrontTemplateKey,
} from "../templates/solene-3d-ring";
import { resolveNichePresetKey, type NichePresetKey } from "../templates/niche-presets";

type StoreUpdate = Partial<typeof stores.$inferInsert> & {
  storefrontTemplate?: StorefrontTemplateKey;
  storeSector?: NichePresetKey | string;
  motionMode?: StorefrontMotionMode;
};
type BatchStatement = Parameters<AppDb["batch"]>[0][number];

/** Single-tenant: returns the one store in this D1 database. */
export async function getStore(db: AppDb) {
  return db.select().from(stores).get();
}

export async function getStorePresentation(
  db: AppDb,
  storeId: string,
): Promise<{ storefrontTemplate: StorefrontTemplateKey; storeSector: NichePresetKey; motionMode: StorefrontMotionMode } | undefined> {
  const [row, storeRow] = await Promise.all([
    db
      .select({
        storefrontTemplate: storeSettings.storefrontTemplate,
        storeSector: storeSettings.storeSector,
      })
      .from(storeSettings)
      .where(eq(storeSettings.storeId, storeId))
      .get(),
    db
      .select({ themeId: stores.themeId })
      .from(stores)
      .where(eq(stores.id, storeId))
      .get(),
  ]);
  if (!row) return undefined;
  const themeKey = storeRow?.themeId || "theme-00";
  const themeSettingsRow = await db
    .select({ values: storeThemeSettings.values })
    .from(storeThemeSettings)
    .where(and(eq(storeThemeSettings.storeId, storeId), eq(storeThemeSettings.themeKey, themeKey)))
    .get();
  let parsedMotionMode: unknown;
  if (themeSettingsRow?.values) {
    try {
      const parsed = JSON.parse(themeSettingsRow.values) as Record<string, unknown>;
      parsedMotionMode = parsed.motionMode;
    } catch {
      // Ignore malformed JSON
    }
  }
  return {
    storefrontTemplate: normalizeStorefrontTemplate(row.storefrontTemplate),
    storeSector: row.storeSector ? resolveNichePresetKey(row.storeSector) : "apparel",
    motionMode: normalizeStorefrontMotionMode(parsedMotionMode),
  };
}

export async function listStoreLocales(db: AppDb, storeId: string) {
  return db
    .select({ locale: storeLocales.locale, published: storeLocales.published })
    .from(storeLocales)
    .where(eq(storeLocales.storeId, storeId))
    .all();
}

/**
 * Save the store's columns and, when `locales` is given, replace its language
 * list — in one batch, so `stores.lang` and its published row never disagree.
 * A removed language takes its theme text edits with it (FK cascade).
 */
export async function updateStore(
  db: AppDb,
  storeId: string,
  data: StoreUpdate,
  locales: readonly LocaleRow[] | null = null,
) {
  const now = new Date().toISOString();
  const { storefrontTemplate, storeSector, motionMode, ...storeData } = data;
  const statements: BatchStatement[] = [
    db.update(stores).set({ ...storeData, updatedAt: now }).where(eq(stores.id, storeId)),
  ];
  if (storefrontTemplate !== undefined || storeSector !== undefined) {
    const settingsPatch: Partial<typeof storeSettings.$inferInsert> = { updatedAt: now };
    if (storefrontTemplate !== undefined) settingsPatch.storefrontTemplate = storefrontTemplate;
    if (storeSector !== undefined) settingsPatch.storeSector = storeSector;
    statements.push(
      db
        .insert(storeSettings)
        .values({ storeId, ...settingsPatch })
        .onConflictDoUpdate({
          target: storeSettings.storeId,
          set: settingsPatch,
        }),
    );
  }
  if (motionMode !== undefined) {
    const storeRow = storeData.themeId
      ? { themeId: storeData.themeId }
      : await db.select({ themeId: stores.themeId }).from(stores).where(eq(stores.id, storeId)).get();
    const targetThemeKey = storeRow?.themeId || "theme-00";
    const existingThemeSettings = await db
      .select({ values: storeThemeSettings.values })
      .from(storeThemeSettings)
      .where(and(eq(storeThemeSettings.storeId, storeId), eq(storeThemeSettings.themeKey, targetThemeKey)))
      .get();
    let mergedValues: Record<string, unknown> = {};
    if (existingThemeSettings?.values) {
      try {
        const parsed = JSON.parse(existingThemeSettings.values);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          mergedValues = parsed as Record<string, unknown>;
        }
      } catch {
        // Ignore malformed JSON
      }
    }
    const serializedValues = JSON.stringify({
      ...mergedValues,
      motionMode: normalizeStorefrontMotionMode(motionMode),
    });
    statements.push(
      db
        .insert(storeThemeSettings)
        .values({
          storeId,
          themeKey: targetThemeKey,
          values: serializedValues,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [storeThemeSettings.storeId, storeThemeSettings.themeKey],
          set: { values: serializedValues, updatedAt: now },
        }),
    );
  }
  if (locales !== null) {
    statements.push(
      db.delete(storeLocales).where(
        and(
          eq(storeLocales.storeId, storeId),
          notInArray(storeLocales.locale, locales.map((row) => row.locale)),
        ),
      ),
      ...locales.map((row) =>
        db
          .insert(storeLocales)
          .values({ storeId, locale: row.locale, published: row.published, createdAt: now })
          .onConflictDoUpdate({
            target: [storeLocales.storeId, storeLocales.locale],
            set: { published: row.published },
          }),
      ),
    );
  }
  await db.batch(statements as [BatchStatement, ...BatchStatement[]]);
  return db.select().from(stores).where(eq(stores.id, storeId)).get();
}

/**
 * Every edit a store made to one theme's text, across its languages — the
 * storefront read. The writer is CodFlow Cloud's visual editor, outside this
 * repository.
 */
export async function listContentOverrides(db: AppDb, storeId: string, themeKey: string) {
  return db
    .select({ locale: storeContentOverrides.locale, key: storeContentOverrides.key, value: storeContentOverrides.value })
    .from(storeContentOverrides)
    .where(and(eq(storeContentOverrides.storeId, storeId), eq(storeContentOverrides.themeKey, themeKey)))
    .orderBy(storeContentOverrides.locale, storeContentOverrides.key)
    .all();
}

/**
 * A store's saved values for one theme's settings, as stored — the theme
 * reads them against its own declaration (`resolveThemeSettings` in
 * `@wocart/theme`), so a value it no longer accepts falls back to its
 * default there. `{}` when the store saved none. Written by CodFlow Cloud.
 */
export async function getThemeSettings(db: AppDb, storeId: string, themeKey: string): Promise<Record<string, unknown>> {
  const row = await db
    .select({ values: storeThemeSettings.values })
    .from(storeThemeSettings)
    .where(and(eq(storeThemeSettings.storeId, storeId), eq(storeThemeSettings.themeKey, themeKey)))
    .get();
  if (!row) return {};
  try {
    const parsed: unknown = JSON.parse(row.values);
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
