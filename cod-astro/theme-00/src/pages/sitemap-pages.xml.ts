import type { APIRoute } from "astro";

export const prerender = false;

export const GET: APIRoute = ({ locals, url }) => {
  const origin = url.origin.replace(/\/$/, "");
  const now = new Date().toISOString();
  const pages = locals.store.config.pages ?? [];
  const urls = [
    `${origin}/`,
    `${origin}/products`,
    `${origin}/policies/privacy`,
    `${origin}/policies/returns`,
    `${origin}/policies/terms`,
    `${origin}/about`,
    ...pages.map((p) => `${origin}/pages/${encodeURIComponent(p.slug)}`),
  ];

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
