import type { APIRoute } from "astro";
import { getProductListView, storefrontPath, type ProductList } from "@wocart/storefront";
import { imageSource } from "@/theme/utils/images";

export const prerender = false;

const MAX_FEED_PAGES = 50;
const XML_HEADER = '<?xml version="1.0" encoding="UTF-8"?>';

const escapeXml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const stripHtml = (value: string): string =>
  value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

const absoluteUrl = (pathOrUrl: string, origin: string): string => {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const cleanOrigin = origin.replace(/\/$/, "");
  const cleanPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${cleanOrigin}${cleanPath}`;
};

export const GET: APIRoute = async ({ locals, url }) => {
  const { client, config, href } = locals.store;
  const origin = url.origin.replace(/\/$/, "");
  const storeName = config.name || "Store";
  const defaultCurrency = config.currency || "DZD";

  const products: ProductList[] = [];
  const pageSize = 99;
  for (let page = 0; page < MAX_FEED_PAGES; page++) {
    const result = await client.products.page({ limit: pageSize, offset: page * pageSize }).catch(() => null);
    if (!result || result.items.length === 0) break;
    products.push(...result.items);
    if (!result.hasNext) break;
  }

  const itemsXml = products
    .map((product) => {
      const view = getProductListView(product);
      const currency = (product.currency || defaultCurrency).toUpperCase();
      const hasSale = view.hasDiscount && view.comparePrice != null && view.comparePrice > view.basePrice;
      const regularPrice = hasSale && view.comparePrice != null ? view.comparePrice : view.basePrice;
      const availability = view.isOutOfStock ? "out of stock" : "in stock";
      const link = absoluteUrl(href(storefrontPath("product", { handle: product.handle })), origin);
      const rawDesc = product.descriptionPlain || product.metaDescription || stripHtml(product.description ?? "") || product.name;
      const description = rawDesc.slice(0, 5000);
      const coverUrl = product.coverImage?.url
        ? absoluteUrl(imageSource(product.coverImage.url, config.media, 1200), origin)
        : "";

      const lines = [
        "    <item>",
        `      <g:id>${escapeXml(product.id)}</g:id>`,
        `      <g:title>${escapeXml(product.name.slice(0, 150))}</g:title>`,
        `      <g:description>${escapeXml(description)}</g:description>`,
        `      <g:link>${escapeXml(link)}</g:link>`,
        ...(coverUrl ? [`      <g:image_link>${escapeXml(coverUrl)}</g:image_link>`] : []),
        `      <g:availability>${availability}</g:availability>`,
        "      <g:condition>new</g:condition>",
        `      <g:price>${regularPrice} ${escapeXml(currency)}</g:price>`,
        ...(hasSale ? [`      <g:sale_price>${view.basePrice} ${escapeXml(currency)}</g:sale_price>`] : []),
        `      <g:brand>${escapeXml(storeName)}</g:brand>`,
        "    </item>",
      ];
      return lines.join("\n");
    })
    .join("\n");

  const xml = [
    XML_HEADER,
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    "  <channel>",
    `    <title>${escapeXml(storeName)}</title>`,
    `    <link>${escapeXml(origin)}</link>`,
    `    <description>${escapeXml(`${storeName} product catalog feed`)}</description>`,
    ...(itemsXml ? [itemsXml] : []),
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
};
