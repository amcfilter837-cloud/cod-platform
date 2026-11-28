import { desc, eq } from "drizzle-orm";
import type { AppDb } from "../../../cod-shared/db/client";
import { seoSlugRedirects, stores, storeSettings } from "../../../cod-shared/db/schema";

export type RedirectEntityType = "product" | "category" | "landing_page";

export async function recordSlugRedirect(
  db: AppDb,
  input: { oldPath: string; newPath: string; entityType: RedirectEntityType }
) {
  const oldPath = input.oldPath.trim();
  const newPath = input.newPath.trim();
  if (!oldPath || !newPath || oldPath === newPath) return null;

  const existing = await db
    .select()
    .from(seoSlugRedirects)
    .where(eq(seoSlugRedirects.oldPath, oldPath))
    .limit(1);

  if (existing[0]) {
    await db
      .update(seoSlugRedirects)
      .set({ newPath, entityType: input.entityType })
      .where(eq(seoSlugRedirects.id, existing[0].id));
    return { ...existing[0], newPath, entityType: input.entityType };
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  await db.insert(seoSlugRedirects).values({
    id,
    oldPath,
    newPath,
    entityType: input.entityType,
    createdAt,
  });

  return { id, oldPath, newPath, entityType: input.entityType, createdAt };
}

export async function resolveSlugRedirect(db: AppDb, path: string): Promise<string | null> {
  const normalized = path.trim();
  if (!normalized) return null;
  const [row] = await db
    .select()
    .from(seoSlugRedirects)
    .where(eq(seoSlugRedirects.oldPath, normalized))
    .limit(1);
  return row?.newPath ?? null;
}

export async function listSlugRedirects(db: AppDb) {
  return db.select().from(seoSlugRedirects).orderBy(desc(seoSlugRedirects.createdAt));
}

export async function deleteSlugRedirect(db: AppDb, id: string): Promise<boolean> {
  const res = await db.delete(seoSlugRedirects).where(eq(seoSlugRedirects.id, id)).run();
  return (res.meta?.changes ?? 0) > 0;
}

export async function getStoreSeoConfig(db: AppDb) {
  const [store] = await db.select().from(stores).limit(1);
  if (!store) return null;

  const [settings] = await db
    .select()
    .from(storeSettings)
    .where(eq(storeSettings.storeId, store.id))
    .limit(1);

  let indexnowApiKey = settings?.indexnowApiKey ?? null;
  if (!indexnowApiKey) {
    indexnowApiKey = crypto.randomUUID();
    if (settings) {
      await db
        .update(storeSettings)
        .set({ indexnowApiKey })
        .where(eq(storeSettings.storeId, store.id));
    }
  }

  return {
    storeId: store.id,
    storeName: store.name,
    domain: settings?.customDomain ?? store.domain ?? null,
    siteMetaTitle: settings?.siteMetaTitle ?? store.metaTitle ?? store.name,
    siteMetaDescription: settings?.siteMetaDescription ?? store.metaDescription ?? "",
    googleSiteVerification: settings?.googleSiteVerification ?? "",
    defaultOgImageUrl: settings?.defaultOgImageUrl ?? "",
    autoFaqSchemaEnabled: settings?.autoFaqSchemaEnabled ?? true,
    indexnowApiKey,
  };
}

export async function updateStoreSeoConfig(
  db: AppDb,
  input: Partial<{
    siteMetaTitle: string | null;
    siteMetaDescription: string | null;
    googleSiteVerification: string | null;
    defaultOgImageUrl: string | null;
    autoFaqSchemaEnabled: boolean;
  }>
) {
  const [store] = await db.select().from(stores).limit(1);
  if (!store) return null;

  const now = new Date().toISOString();
  const [existing] = await db
    .select()
    .from(storeSettings)
    .where(eq(storeSettings.storeId, store.id))
    .limit(1);

  if (!existing) {
    await db.insert(storeSettings).values({
      storeId: store.id,
      siteMetaTitle: input.siteMetaTitle ?? store.metaTitle ?? store.name,
      siteMetaDescription: input.siteMetaDescription ?? store.metaDescription ?? "",
      googleSiteVerification: input.googleSiteVerification ?? "",
      defaultOgImageUrl: input.defaultOgImageUrl ?? "",
      autoFaqSchemaEnabled: input.autoFaqSchemaEnabled ?? true,
      indexnowApiKey: crypto.randomUUID(),
      updatedAt: now,
    });
  } else {
    await db
      .update(storeSettings)
      .set({
        ...(input.siteMetaTitle !== undefined ? { siteMetaTitle: input.siteMetaTitle } : {}),
        ...(input.siteMetaDescription !== undefined ? { siteMetaDescription: input.siteMetaDescription } : {}),
        ...(input.googleSiteVerification !== undefined
          ? { googleSiteVerification: input.googleSiteVerification }
          : {}),
        ...(input.defaultOgImageUrl !== undefined ? { defaultOgImageUrl: input.defaultOgImageUrl } : {}),
        ...(input.autoFaqSchemaEnabled !== undefined
          ? { autoFaqSchemaEnabled: input.autoFaqSchemaEnabled }
          : {}),
        updatedAt: now,
      })
      .where(eq(storeSettings.storeId, store.id));
  }

  return getStoreSeoConfig(db);
}

/**
 * Non-blocking helper that notifies IndexNow & Google Sitemap Ping when a
 * product or landing page is published/updated.
 */
export async function notifySearchEngines(input: {
  domain: string;
  urls: string[];
  indexNowKey?: string | null;
}) {
  const host = input.domain.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  if (!host || input.urls.length === 0) return { notified: false };

  const tasks: Promise<unknown>[] = [];

  if (input.indexNowKey) {
    tasks.push(
      fetch("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          host,
          key: input.indexNowKey,
          urlList: input.urls,
        }),
      }).catch(() => undefined)
    );
  }

  const sitemapUrl = `https://${host}/sitemap.xml`;
  tasks.push(
    fetch(`https://www.google.com/ping?sitemap=${encodeURIComponent(sitemapUrl)}`).catch(() => undefined)
  );

  await Promise.allSettled(tasks);
  return { notified: true };
}
