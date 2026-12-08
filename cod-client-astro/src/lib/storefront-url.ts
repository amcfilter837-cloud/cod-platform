const DEFAULT_PROD_STOREFRONT_URL = "https://partix-storefront.amcfilter837.workers.dev";

/** Resolve the live storefront base URL from the store's custom domain or current environment. */
export function resolveStorefrontBaseUrl(domain?: string | null, localPort = 4321): string {
  const trimmed = domain?.trim();
  if (trimmed) {
    return `https://${trimmed.replace(/^https?:\/\//i, "").replace(/\/+$/, "")}`;
  }
  if (import.meta.env.DEV) {
    return `http://localhost:${localPort}`;
  }
  return DEFAULT_PROD_STOREFRONT_URL;
}
