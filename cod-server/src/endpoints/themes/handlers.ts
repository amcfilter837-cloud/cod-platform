import type { Context } from "hono";
import type { AppContext, Env } from "@/types";
import { getDb } from "@/db";
import { getStore, getStorePresentation } from "../../../../cod-shared/queries/stores";
import {
  STOREFRONT_THEMES,
  STOREFRONT_THEME_REGISTRY,
  isStorefrontTheme,
  DEFAULT_STOREFRONT_THEME,
  type StorefrontThemeId,
} from "../../../../cod-shared/themes/registry";
import {
  getThemeDraft,
  saveThemeDraft,
  publishThemeDraft,
  getLiveThemeState,
  listThemePublications,
  type SaveThemeDraftInput,
} from "../../../../cod-shared/queries/themes";
import {
  normalizeStorefrontMotionMode,
  normalizeStorefrontTemplate,
} from "../../../../cod-shared/templates/solene-3d-ring";
import { resolveNichePresetKey } from "../../../../cod-shared/templates/niche-presets";
import { getUnifiedTemplatesCatalog } from "../../../../cod-shared/templates/unified-catalog";
import { NotFoundError, ValidationError } from "@/lib/errors/classes";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

function resolveStorefrontOrigins(env: Env, themeId: string): string[] {
  const list: string[] = [];
  if (env.STOREFRONT_URL) {
    try {
      list.push(new URL(env.STOREFRONT_URL).origin);
    } catch {
      // Fallback below
    }
  }
  const meta = isStorefrontTheme(themeId) ? STOREFRONT_THEME_REGISTRY[themeId] : undefined;
  const defaultPort = meta?.defaultPort ?? 4322;
  list.push(`http://localhost:${defaultPort}`);
  if (defaultPort !== 4322) list.push("http://localhost:4322");
  if (defaultPort !== 4321) list.push("http://localhost:4321");
  return [...new Set(list)];
}

function resolveStorefrontOrigin(env: Env, themeId: string): string {
  const origins = resolveStorefrontOrigins(env, themeId);
  return origins[0] || "http://localhost:4322";
}

async function mintRevalidateToken(
  aud: string,
  theme: string,
  privateKeyJwk?: string,
): Promise<string | null> {
  if (!privateKeyJwk) return null;
  try {
    const jwk = JSON.parse(privateKeyJwk);
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "Ed25519" }, false, ["sign"]);
    const now = Math.floor(Date.now() / 1000);
    const header = { alg: "EdDSA", typ: "JWT" };
    const payload = {
      aud,
      theme,
      use: "revalidate",
      iat: now,
      exp: now + 300,
    };
    const b64 = (obj: unknown) =>
      btoa(JSON.stringify(obj))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
    const data = new TextEncoder().encode(`${b64(header)}.${b64(payload)}`);
    const sig = await crypto.subtle.sign({ name: "Ed25519" }, key, data);
    const sigStr = btoa(String.fromCharCode(...new Uint8Array(sig)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    return `${b64(header)}.${b64(payload)}.${sigStr}`;
  } catch {
    return null;
  }
}

async function triggerStorefrontRevalidation(
  env: Env,
  themeId: string,
): Promise<{ ok: boolean; status: string }> {
  const origin = resolveStorefrontOrigin(env, themeId);
  const token = await mintRevalidateToken(origin, themeId, (env as any).WOCART_PREVIEW_PRIVATE_KEY);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${origin}/wocart-revalidate`, {
      method: "POST",
      headers,
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (res.ok) {
      return { ok: true, status: `Revalidation received (${res.status})` };
    }
    return { ok: false, status: `Storefront returned status ${res.status}` };
  } catch (err) {
    return {
      ok: false,
      status: err instanceof Error ? err.message : "Storefront unreachable",
    };
  }
}

function getUserId(c: Context<AppContext>): string | null {
  const user = (c as any).get?.("user");
  if (!user) return null;
  if (typeof user === "string") return user;
  if (typeof user === "object" && "id" in user && typeof (user as any).id === "string") {
    return (user as any).id;
  }
  return null;
}

/**
 * List all available storefront themes and mark which one is currently active.
 */
export async function listThemes(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const store = await getStore(db);
  const activeThemeId = store?.themeId || DEFAULT_STOREFRONT_THEME;

  const themes = STOREFRONT_THEMES.map((id) => {
    const meta = STOREFRONT_THEME_REGISTRY[id];
    return {
      id,
      name: meta.name,
      description: meta.description,
      defaultPort: meta.defaultPort,
      isActive: id === activeThemeId,
    };
  });

  const presentation =
    store?.id && typeof getStorePresentation === "function"
      ? await getStorePresentation(db, store.id)
      : undefined;
  const activeStorefrontTemplate = normalizeStorefrontTemplate(presentation?.storefrontTemplate);
  const activeStoreSector = resolveNichePresetKey(presentation?.storeSector);
  const activeMotionMode = normalizeStorefrontMotionMode(presentation?.motionMode);
  const catalog = getUnifiedTemplatesCatalog();

  return c.json(
    {
      success: true,
      data: themes,
      activeThemeId,
      activeStorefrontTemplate,
      activeStoreSector,
      activeMotionMode,
      catalog,
    },
    200,
  );
}

/**
 * Get the current active theme, its live state, and any open working draft.
 */
export async function getActiveTheme(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const store = await getStore(db);
  if (!store) throw new NotFoundError("Store not found");

  const themeId = (store.themeId as StorefrontThemeId) || DEFAULT_STOREFRONT_THEME;
  const meta = STOREFRONT_THEME_REGISTRY[themeId] || STOREFRONT_THEME_REGISTRY[DEFAULT_STOREFRONT_THEME];

  const [liveState, draft] = await Promise.all([
    getLiveThemeState(db, store.id, themeId),
    getThemeDraft(db, store.id, themeId),
  ]);

  return c.json(
    {
      success: true,
      data: {
        themeId,
        meta,
        live: liveState,
        draft,
      },
    },
    200,
  );
}

/**
 * Fetch a theme's wocart-theme.json manifest.
 * Tries live storefront URL first, falls back to pre-built dist artifact.
 */
export async function getThemeManifest(c: Context<AppContext>) {
  const paramTheme = c.req.param("themeId");
  const db = getDb(c.env.DB);
  const store = await getStore(db);

  const rawTheme = store?.themeId;
  const currentTheme =
    rawTheme && isStorefrontTheme(rawTheme)
      ? rawTheme
      : (rawTheme === "theme01" ? "theme-01" : DEFAULT_STOREFRONT_THEME);

  const themeId =
    paramTheme && isStorefrontTheme(paramTheme)
      ? paramTheme
      : currentTheme;

  // 1. Try fetching from live storefront origins
  const origins = resolveStorefrontOrigins(c.env, themeId);
  for (const origin of origins) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 1500);
      const res = await fetch(`${origin}/wocart-theme.json`, { signal: controller.signal });
      clearTimeout(timeout);
      if (res.ok) {
        const manifest = await res.json();
        return c.json({ success: true, data: manifest, source: "storefront-live" }, 200);
      }
    } catch {
      // Ignore fetch error and proceed to next candidate
    }
  }

  // 2. Fallback to dist/client/wocart-theme.json on disk
  const cwd = typeof process !== "undefined" && process.cwd ? process.cwd() : "";
  const candidates = [
    resolve(cwd, `../cod-astro/${themeId}/dist/client/wocart-theme.json`),
    resolve(cwd, `cod-astro/${themeId}/dist/client/wocart-theme.json`),
  ];

  for (const candidate of candidates) {
    if (candidate && existsSync(candidate)) {
      try {
        const text = readFileSync(candidate, "utf8");
        const manifest = JSON.parse(text);
        return c.json({ success: true, data: manifest, source: "dist-artifact" }, 200);
      } catch {
        // Continue loop
      }
    }
  }

  throw new NotFoundError(`Theme manifest not found for ${themeId}. Please build or start the theme.`);
}

/**
 * Get the current draft configuration for a theme.
 */
export async function getThemeDraftHandler(c: Context<AppContext>) {
  const themeId = c.req.param("themeId");
  if (!isStorefrontTheme(themeId)) {
    throw new ValidationError(`Unknown storefront theme: ${themeId}`);
  }

  const db = getDb(c.env.DB);
  const store = await getStore(db);
  if (!store) throw new NotFoundError("Store not found");

  let draft = await getThemeDraft(db, store.id, themeId);

  // If no draft exists yet, initialize a starter draft representation from live state
  if (!draft) {
    const liveState = await getLiveThemeState(db, store.id, themeId);
    draft = {
      id: `draft_${crypto.randomUUID().replace(/-/g, "")}`,
      storeId: store.id,
      themeKey: themeId,
      themeVersion: "1.0.0",
      name: null,
      revision: 0,
      createdBy: null,
      updatedBy: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      parts: {
        documents: liveState.documents as Record<string, Record<string, unknown> | null>,
        settings: liveState.settings,
        content: liveState.content,
      },
    };
  }

  return c.json({ success: true, data: draft }, 200);
}

/**
 * Save draft theme configuration with optimistic concurrency locking.
 */
export async function saveThemeDraftHandler(c: Context<AppContext>) {
  const themeId = c.req.param("themeId");
  if (!isStorefrontTheme(themeId)) {
    throw new ValidationError(`Unknown storefront theme: ${themeId}`);
  }

  const body = (await c.req.json()) as SaveThemeDraftInput;
  const db = getDb(c.env.DB);
  const store = await getStore(db);
  if (!store) throw new NotFoundError("Store not found");

  const userId = getUserId(c);
  const saved = await saveThemeDraft(db, store.id, themeId, {
    ...body,
    userId,
  });

  return c.json({ success: true, data: saved }, 200);
}

/**
 * Publish the active draft to live tables and trigger storefront revalidation.
 */
export async function publishThemeDraftHandler(c: Context<AppContext>) {
  const themeId = c.req.param("themeId");
  if (!isStorefrontTheme(themeId)) {
    throw new ValidationError(`Unknown storefront theme: ${themeId}`);
  }

  const db = getDb(c.env.DB);
  const store = await getStore(db);
  if (!store) throw new NotFoundError("Store not found");

  const userId = getUserId(c);
  const publishResult = await publishThemeDraft(db, store.id, themeId, userId);

  // Trigger storefront cache revalidation
  const revalidation = await triggerStorefrontRevalidation(c.env, themeId);

  return c.json(
    {
      success: true,
      data: {
        publicationId: publishResult.publicationId,
        themeKey: publishResult.themeKey,
        publishedAt: publishResult.publishedAt,
        revalidated: revalidation.ok,
        revalidateStatus: revalidation.status,
      },
    },
    200,
  );
}

/**
 * List publication history for a theme.
 */
export async function listThemePublicationsHandler(c: Context<AppContext>) {
  const themeId = c.req.param("themeId");
  if (!isStorefrontTheme(themeId)) {
    throw new ValidationError(`Unknown storefront theme: ${themeId}`);
  }

  const db = getDb(c.env.DB);
  const store = await getStore(db);
  if (!store) throw new NotFoundError("Store not found");

  const publications = await listThemePublications(db, store.id, themeId);
  return c.json({ success: true, data: publications }, 200);
}

/**
 * Trigger manual revalidation on the storefront.
 */
export async function revalidateStorefrontHandler(c: Context<AppContext>) {
  const themeId = c.req.param("themeId");
  if (!isStorefrontTheme(themeId)) {
    throw new ValidationError(`Unknown storefront theme: ${themeId}`);
  }

  const revalidation = await triggerStorefrontRevalidation(c.env, themeId);
  return c.json(
    {
      success: true,
      data: {
        revalidated: revalidation.ok,
        status: revalidation.status,
      },
    },
    200,
  );
}

/**
 * Switch the store's active storefront theme and trigger cache revalidation.
 */
export async function activateTheme(c: Context<AppContext>) {
  const themeId = c.req.param("themeId");
  if (!isStorefrontTheme(themeId)) {
    throw new ValidationError(`Unknown storefront theme: ${themeId}`);
  }

  const db = getDb(c.env.DB);
  const store = await getStore(db);
  if (!store) throw new NotFoundError("Store not found");

  const { updateStore } = await import("../../../../cod-shared/queries/stores");
  await updateStore(db, store.id, { themeId });

  const revalidation = await triggerStorefrontRevalidation(c.env, themeId);

  return c.json(
    {
      success: true,
      data: {
        activeThemeId: themeId,
        revalidated: revalidation.ok,
        revalidateStatus: revalidation.status,
      },
      message: `Theme ${themeId} is now active`,
    },
    200,
  );
}

/**
 * Export theme setup as a .wocart-theme.json preset.
 */
export async function exportThemePreset(c: Context<AppContext>) {
  const themeId = c.req.param("themeId");
  if (!isStorefrontTheme(themeId)) {
    throw new ValidationError(`Unknown storefront theme: ${themeId}`);
  }

  const db = getDb(c.env.DB);
  const store = await getStore(db);
  if (!store) throw new NotFoundError("Store not found");

  const draft = await getThemeDraft(db, store.id, themeId);
  const liveState = await getLiveThemeState(db, store.id, themeId);

  const preset = {
    format: "wocart-theme-preset",
    version: 1,
    themeKey: themeId,
    exportedAt: new Date().toISOString(),
    presetName: `${store.name || "store"}-${themeId}-preset`,
    settings: (draft?.parts?.settings ?? liveState.settings) || {},
    documents: (draft?.parts?.documents ?? liveState.documents) || {},
    content: (draft?.parts?.content ?? liveState.content) || {},
  };

  return c.json({ success: true, data: preset }, 200);
}

/**
 * Import and apply a .wocart-theme.json preset.
 */
export async function importThemePreset(c: Context<AppContext>) {
  const themeId = c.req.param("themeId");
  if (!isStorefrontTheme(themeId)) {
    throw new ValidationError(`Unknown storefront theme: ${themeId}`);
  }

  const body = (await c.req.json()) as any;
  const db = getDb(c.env.DB);
  const store = await getStore(db);
  if (!store) throw new NotFoundError("Store not found");

  const userId = getUserId(c);

  // 1. If activate is requested, switch active theme
  if (body.activate) {
    const { updateStore } = await import("../../../../cod-shared/queries/stores");
    await updateStore(db, store.id, { themeId });
  }

  // 2. Save draft
  const draft = await getThemeDraft(db, store.id, themeId);
  const currentRevision = draft?.revision ?? 0;
  await saveThemeDraft(db, store.id, themeId, {
    revision: currentRevision,
    name: body.presetName ?? `Preset applied on ${new Date().toISOString()}`,
    parts: {
      documents: body.documents || {},
      settings: body.settings || {},
      content: body.content || {},
    },
    userId,
  });

  // 3. Publish if requested (default true)
  let publishResult: any = null;
  if (body.publish !== false) {
    publishResult = await publishThemeDraft(db, store.id, themeId, userId);
  }

  // 4. Trigger storefront revalidation
  const revalidation = await triggerStorefrontRevalidation(c.env, themeId);

  return c.json(
    {
      success: true,
      data: {
        themeKey: themeId,
        published: !!publishResult,
        publicationId: publishResult?.publicationId ?? null,
        revalidated: revalidation.ok,
      },
      message: "Theme preset applied successfully",
    },
    200,
  );
}
