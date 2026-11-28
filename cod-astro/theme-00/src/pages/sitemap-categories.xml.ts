import type { APIRoute } from "astro";
import { catalogPaths } from "@/theme/sdk";

export const prerender = false;

export const GET: APIRoute = async ({ locals, url }) => {
  const origin = url.origin.replace(/\/$/, "");
  const now = new Date().toISOString();
  const paths = await catalogPaths(locals.store.client, locals.store.config);
  const categoryPaths = paths.filter((p) => p.startsWith("/collections/") || p.startsWith("/category/"));
  const urls = categoryPaths.map((p) => `${origin}${p}`);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (loc) => `  <url>
    <loc>${loc}</loc>
    <lastmod>${now}</lastmod>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
};
