import { sequence } from "astro:middleware";
import { getActionContext } from "astro:actions";
import { createStorefrontMiddleware } from "@wocart/storefront/astro";
import { STORE, storeContext } from "@/theme/runtime/store";
import { PREVIEW } from "@/theme/sdk";

const storefrontMiddleware = createStorefrontMiddleware({
  ...STORE,
  preview: PREVIEW,
  context: storeContext,
  getActionContext,
});

const seoRedirectMiddleware = async (
  context: Parameters<typeof storefrontMiddleware>[0],
  next: Parameters<typeof storefrontMiddleware>[1]
) => {
  const response = await next();
  if (response.status !== 404) return response;

  try {
    const apiUrl = import.meta.env.COD_SERVER_URL ?? import.meta.env.PUBLIC_API_URL ?? "";
    const apiKey = import.meta.env.COD_STORE_API_KEY ?? "";
    if (!apiUrl) return response;
    const res = await fetch(
      `${apiUrl.replace(/\/$/, "")}/store/seo/resolve-redirect?path=${encodeURIComponent(context.url.pathname)}`,
      { headers: apiKey ? { "X-Store-API-Key": apiKey } : undefined }
    );
    if (res.ok) {
      const json = (await res.json()) as { data?: { target?: string | null } };
      const target = json?.data?.target;
      if (target) {
        return new Response(null, {
          status: 301,
          headers: { Location: target },
        });
      }
    }
  } catch {
    // Keep 404 on lookup failure
  }
  return response;
};

export const onRequest = sequence(storefrontMiddleware, seoRedirectMiddleware);
