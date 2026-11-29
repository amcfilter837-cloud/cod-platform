import type { Context, Next } from "hono";

export const PUBLIC_API_CACHE_CONTROL =
  "public, max-age=60, s-maxage=3600, stale-while-revalidate=86400";
export const PUBLIC_API_CDN_CACHE_CONTROL =
  "public, max-age=3600, stale-while-revalidate=86400";
export const EDGE_SWR_CACHE_CONTROL =
  "public, s-maxage=60, stale-while-revalidate=300";

function getDefaultCache(): Cache | null {
  try {
    const c = (globalThis as { caches?: { default?: Cache } }).caches?.default;
    return c ?? null;
  } catch {
    return null;
  }
}

export async function edgeCacheMiddleware(c: Context, next: Next) {
  if (c.req.method !== "GET") return next();
  const cache = getDefaultCache();
  if (!cache) return next();

  const cacheKey = new Request(c.req.url, { method: "GET" });
  const hit = await cache.match(cacheKey).catch(() => null);
  if (hit) {
    const res = new Response(hit.body, hit);
    res.headers.set("X-Edge-Cache", "HIT");
    return res;
  }

  await next();

  if (c.res.status === 200) {
    const resToCache = c.res.clone();
    resToCache.headers.set("Cache-Control", EDGE_SWR_CACHE_CONTROL);
    resToCache.headers.set("X-Edge-Cache", "MISS");
    try {
      c.executionCtx?.waitUntil(cache.put(cacheKey, resToCache).catch(() => {}));
    } catch {
      void cache.put(cacheKey, resToCache).catch(() => {});
    }
  }
}

export async function purgeEdgeCacheUrls(urls: string[]): Promise<number> {
  const cache = getDefaultCache();
  if (!cache || urls.length === 0) return 0;
  let purged = 0;
  for (const url of urls) {
    const ok = await cache.delete(new Request(url, { method: "GET" })).catch(() => false);
    if (ok) purged += 1;
  }
  return purged;
}

export async function purgeStorefrontCacheTags(
  tags: string[],
  env?: { CF_ZONE_ID?: string; CF_API_TOKEN?: string },
): Promise<{ purged: boolean; tags: string[] }> {
  if (!tags.length || !env?.CF_ZONE_ID || !env?.CF_API_TOKEN) {
    return { purged: false, tags };
  }
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/zones/${encodeURIComponent(env.CF_ZONE_ID)}/purge_cache`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.CF_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ tags }),
    },
  );
  return { purged: res.ok, tags };
}
