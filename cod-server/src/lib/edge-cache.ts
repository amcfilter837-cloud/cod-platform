export const PUBLIC_API_CACHE_CONTROL =
  "public, max-age=60, s-maxage=3600, stale-while-revalidate=86400";
export const PUBLIC_API_CDN_CACHE_CONTROL =
  "public, max-age=3600, stale-while-revalidate=86400";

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
