import { OpenAPIHono } from "@hono/zod-openapi";
import { asc, eq } from "drizzle-orm";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { mediaDeliveryOf } from "@/lib/media";
import { imageOf } from "../../../../cod-shared/media/views";
import {
  landingPages,
  productImages,
  products,
  stores,
} from "../../../../cod-shared/db/schema";

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const feedRouter = new OpenAPIHono<AppContext>();

feedRouter.get("/catalog.xml", async (c) => {
  const db = getDb(c.env.DB);
  const delivery = mediaDeliveryOf(c.env);

  const [store, activeProducts, images, pages] = await Promise.all([
    db.select({ name: stores.name, domain: stores.domain }).from(stores).limit(1).get(),
    db
      .select()
      .from(products)
      .where(eq(products.status, "ACTIVE"))
      .orderBy(asc(products.createdAt))
      .all(),
    db
      .select({
        productId: productImages.productId,
        mediaKey: productImages.mediaKey,
        position: productImages.position,
      })
      .from(productImages)
      .orderBy(asc(productImages.position))
      .all(),
    db
      .select({ productId: landingPages.productId, slug: landingPages.slug })
      .from(landingPages)
      .where(eq(landingPages.status, "published"))
      .all(),
  ]);

  const origin = store?.domain
    ? store.domain.startsWith("http")
      ? store.domain.replace(/\/+$/, "")
      : `https://${store.domain.replace(/\/+$/, "")}`
    : new URL(c.req.url).origin;

  const brandName = store?.name ?? "Wocart Store";

  const imageByProduct = new Map<string, string>();
  for (const img of images) {
    if (!imageByProduct.has(img.productId) && img.mediaKey) {
      const resolved = imageOf(img.mediaKey, delivery);
      if (resolved?.url) imageByProduct.set(img.productId, resolved.url);
    }
  }

  const lpByProduct = new Map<string, string>();
  for (const page of pages) {
    if (!lpByProduct.has(page.productId)) {
      lpByProduct.set(page.productId, page.slug);
    }
  }

  const itemsXml = activeProducts
    .map((product) => {
      const lpSlug = lpByProduct.get(product.id);
      const link = lpSlug
        ? `${origin}/lp/${encodeURIComponent(lpSlug)}`
        : `${origin}/products/${encodeURIComponent(product.handle)}`;
      const imageLink = imageByProduct.get(product.id) ?? "";
      const availability =
        !product.trackInventory || product.inventory > 0 ? "in_stock" : "out_of_stock";
      const description = product.metaDescription ?? product.description ?? product.name;

      return [
        "    <item>",
        `      <g:id>${escapeXml(product.id)}</g:id>`,
        `      <g:title>${escapeXml(product.name)}</g:title>`,
        `      <g:description>${escapeXml(description)}</g:description>`,
        `      <g:link>${escapeXml(link)}</g:link>`,
        `      <g:image_link>${escapeXml(imageLink)}</g:image_link>`,
        `      <g:availability>${availability}</g:availability>`,
        `      <g:price>${product.price} DZD</g:price>`,
        `      <g:brand>${escapeXml(brandName)}</g:brand>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const xml = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">`,
    `  <channel>`,
    `    <title>${escapeXml(brandName)}</title>`,
    `    <link>${escapeXml(origin)}</link>`,
    `    <description>${escapeXml(`${brandName} product catalog feed`)}</description>`,
    itemsXml,
    `  </channel>`,
    `</rss>`,
  ].join("\n");

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
});

export default feedRouter;
