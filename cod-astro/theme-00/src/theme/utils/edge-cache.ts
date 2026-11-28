export const STOREFRONT_CACHE_CONTROL =
  "public, max-age=60, s-maxage=3600, stale-while-revalidate=86400";
export const STOREFRONT_CDN_CACHE_CONTROL =
  "public, max-age=3600, stale-while-revalidate=86400";

export function applyStorefrontEdgeCache(
  response: { headers: Headers },
  tags: string[] = [],
  preview = false,
): void {
  if (preview) {
    response.headers.set("Cache-Control", "private, no-store");
    return;
  }
  response.headers.set("Cache-Control", STOREFRONT_CACHE_CONTROL);
  response.headers.set("CDN-Cache-Control", STOREFRONT_CDN_CACHE_CONTROL);
  if (tags.length > 0) {
    response.headers.set("Cache-Tag", tags.join(","));
  }
}
