const DEFAULT_PROD_STOREFRONT_URL = "https://partix-storefront.amcfilter837.workers.dev";
const DEFAULT_LOCAL_STOREFRONT_URL = "http://localhost:4321";

/** Resolve the live storefront base URL from the store's custom domain or current environment. */
export function resolveStorefrontBaseUrl(domain?: string | null): string {
  const trimmed = domain?.trim();
  if (trimmed) {
    return `https://${trimmed.replace(/^https?:\/\//i, "").replace(/\/+$/, "")}`;
  }
  if (
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
  ) {
    return DEFAULT_LOCAL_STOREFRONT_URL;
  }
  return DEFAULT_PROD_STOREFRONT_URL;
}
