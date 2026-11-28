import type { APIRoute } from "astro";
import { catalogPaths, sitemapXml } from "@/theme/sdk";

export const prerender = false;

export const GET: APIRoute = async ({ locals, url }) => {
  const { client, config, routing } = locals.store;
  const paths = await catalogPaths(client, config);
  const xml = sitemapXml(paths, routing, url.origin);
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
};
