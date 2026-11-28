/**
 * Ready-Made Landing Page Template Uploader & Importer (.json, .html, .zip)
 *
 * Mounted on /api/landing-pages/templates via landing-pages/routes.ts.
 */
import { z } from "@hono/zod-openapi";
import { desc, eq } from "drizzle-orm";
import { strFromU8, unzipSync } from "fflate";
import type { Context } from "hono";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { landingPageTemplates } from "@/db/schema";
import { defineRoute } from "@/lib/route-builder";
import { NotFoundError, ValidationError } from "@/lib/errors/classes";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import type {
  CustomHtmlEditableSlot,
  CustomHtmlTemplatePayload,
  LandingBuilderDocument,
  LandingPageMode,
  LandingTemplateRecord,
} from "../../../../cod-shared/landing-pages/builder";

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15MB

const MIME_BY_EXT: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  svg: "image/svg+xml",
  gif: "image/gif",
  css: "text/css",
};

const LandingTemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  mode: z.enum(["builder", "custom_html"]),
  thumbnailUrl: z.string().nullable().optional(),
  templatePayloadJson: z.string(),
  isBuiltIn: z.boolean(),
  createdAt: z.string(),
});

function toDto(row: typeof landingPageTemplates.$inferSelect): LandingTemplateRecord {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    mode: row.mode as LandingPageMode,
    thumbnailUrl: row.thumbnailUrl ?? null,
    templatePayloadJson: row.templatePayloadJson,
    isBuiltIn: Boolean(row.isBuiltIn),
    createdAt: row.createdAt,
  };
}

/**
 * Strip untrusted script tags and inline event handlers while keeping
 * layout HTML, Google Fonts <link>, and <style> blocks intact.
 */
export function sanitizeTemplateHtml(rawHtml: string): string {
  return rawHtml
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "blocked:");
}

/**
 * Inject or bind {{COD_ORDER_FORM}} inside an external HTML template.
 */
export function injectCodOrderMarker(html: string): string {
  if (html.includes("{{COD_ORDER_FORM}}")) return html;

  const placeholderRe = /<div[^>]*(?:id=["']order-form["']|data-cod-order-form)[^>]*>[\s\S]*?<\/div>/i;
  if (placeholderRe.test(html)) {
    return html.replace(placeholderRe, "{{COD_ORDER_FORM}}");
  }

  const formRe = /<form\b[^>]*>[\s\S]*?<\/form>/i;
  if (formRe.test(html)) {
    return html.replace(formRe, "{{COD_ORDER_FORM}}");
  }

  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, '\n<section id="cod-order-section">{{COD_ORDER_FORM}}</section>\n</body>');
  }
  return `${html}\n<section id="cod-order-section">{{COD_ORDER_FORM}}</section>`;
}

/**
 * Extract initial editable slots (headings, buttons, images) from HTML so
 * merchants can click-to-edit without touching code.
 */
export function extractEditableSlots(html: string): {
  html: string;
  slots: CustomHtmlEditableSlot[];
} {
  const slots: CustomHtmlEditableSlot[] = [];
  let idx = 0;

  let processed = html.replace(
    /<(h1|h2|h3|p|a|button)(\b[^>]*)>([\s\S]*?)<\/\1>/gi,
    (full, tag: string, attrs: string, inner: string) => {
      const text = inner.replace(/<[^>]+>/g, "").trim();
      if (!text || text.includes("{{COD_ORDER_FORM}}")) return full;
      if (/data-lp-slot=/i.test(attrs)) return full;
      const slotId = `slot_${++idx}`;
      const type: CustomHtmlEditableSlot["type"] = tag.toLowerCase() === "a" ? "link" : "text";
      const hrefMatch = attrs.match(/href=["']([^"']*)["']/i);
      slots.push({
        id: slotId,
        type,
        label: `${tag.toUpperCase()} — ${text.slice(0, 28)}`,
        value: text,
        href: hrefMatch?.[1],
      });
      return `<${tag}${attrs} data-lp-slot="${slotId}">${inner}</${tag}>`;
    },
  );

  processed = processed.replace(
    /<img(\b[^>]*)\bsrc=["']([^"']+)["']([^>]*)>/gi,
    (full, before: string, src: string, after: string) => {
      if (/data-lp-slot=/i.test(before + after)) return full;
      const slotId = `slot_${++idx}`;
      const altMatch = (before + after).match(/alt=["']([^"']*)["']/i);
      slots.push({
        id: slotId,
        type: "image",
        label: altMatch?.[1] ? `Image — ${altMatch[1].slice(0, 24)}` : `Image #${idx}`,
        value: src,
      });
      return `<img${before} src="${src}"${after} data-lp-slot="${slotId}">`;
    },
  );

  return { html: processed, slots: slots.slice(0, 40) };
}

function rewriteAssetRefs(input: string, urlMap: Map<string, string>): string {
  let out = input;
  for (const [relPath, liveUrl] of urlMap.entries()) {
    const clean = relPath.replace(/^\.?\//, "");
    const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(?:\\./|/)?${escaped}`, "g");
    out = out.replace(re, liveUrl);
  }
  return out;
}

export async function listLandingTemplatesHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const rows = await db
    .select()
    .from(landingPageTemplates)
    .orderBy(desc(landingPageTemplates.createdAt))
    .all();

  const data = rows.map(toDto);
  return c.json({ success: true, data, count: data.length });
}

export async function uploadLandingTemplateHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const formData = await c.req.formData();
  const file = formData.get("file");
  const rawName = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "custom").trim() || "custom";

  if (!file || !(file instanceof File)) {
    throw new ValidationError("Missing template file");
  }
  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new ValidationError("Template file must be between 1 byte and 15MB");
  }

  const fileName = file.name.toLowerCase();
  const id = `lptpl_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
  const name = rawName || file.name.replace(/\.(json|html|htm|zip)$/i, "");
  const now = new Date().toISOString();

  // Case A: Native .json builder template
  if (fileName.endsWith(".json")) {
    const text = await file.text();
    let parsed: LandingBuilderDocument;
    try {
      parsed = JSON.parse(text) as LandingBuilderDocument;
    } catch {
      throw new ValidationError("Invalid JSON template file");
    }
    if (!parsed || !parsed.pageDesign || !Array.isArray(parsed.blocks)) {
      throw new ValidationError("JSON template must include pageDesign and blocks[]");
    }

    await db
      .insert(landingPageTemplates)
      .values({
        id,
        name,
        category,
        mode: "builder",
        thumbnailUrl: null,
        templatePayloadJson: JSON.stringify({ ...parsed, mode: "builder" }),
        isBuiltIn: false,
        createdAt: now,
      })
      .run();

    const created = await db
      .select()
      .from(landingPageTemplates)
      .where(eq(landingPageTemplates.id, id))
      .get();

    return c.json({ success: true, data: toDto(created!) }, 201);
  }

  // Case B: .html or .zip web template
  let rawHtml = "";
  let combinedCss = "";
  const urlMap = new Map<string, string>();
  let firstImageUrl: string | null = null;

  if (fileName.endsWith(".html") || fileName.endsWith(".htm")) {
    rawHtml = await file.text();
  } else if (fileName.endsWith(".zip")) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const entries = unzipSync(bytes);

    let htmlEntryKey: string | null = null;
    for (const key of Object.keys(entries)) {
      const lower = key.toLowerCase();
      if (lower.endsWith("index.html")) {
        htmlEntryKey = key;
        break;
      }
      if (!htmlEntryKey && (lower.endsWith(".html") || lower.endsWith(".htm"))) {
        htmlEntryKey = key;
      }
    }
    if (!htmlEntryKey) {
      throw new ValidationError("ZIP archive must contain an index.html file");
    }
    rawHtml = strFromU8(entries[htmlEntryKey]!);

    for (const [entryPath, entryBytes] of Object.entries(entries)) {
      if (entryPath.endsWith("/") || entryPath.startsWith("__MACOSX")) continue;
      const ext = entryPath.split(".").pop()?.toLowerCase() ?? "";
      if (ext === "css") {
        combinedCss += `\n${strFromU8(entryBytes)}`;
        continue;
      }
      const mime = MIME_BY_EXT[ext];
      if (!mime || !c.env.MEDIA_BUCKET) continue;

      const r2Key = `lp-templates/${id}/${entryPath.replace(/^\/+/, "")}`;
      await c.env.MEDIA_BUCKET.put(r2Key, entryBytes, {
        httpMetadata: { contentType: mime },
      });
      const liveUrl = `/media/${r2Key}`;
      urlMap.set(entryPath, liveUrl);
      if (!firstImageUrl && mime.startsWith("image/")) {
        firstImageUrl = liveUrl;
      }
    }
  } else {
    throw new ValidationError("Supported template formats: .json, .html, .zip");
  }

  // Extract inline <style> tags into combinedCss and rewrite asset URLs
  const styleMatches = [...rawHtml.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)];
  for (const m of styleMatches) {
    if (m[1]) combinedCss += `\n${m[1]}`;
  }
  const bodyMatch = rawHtml.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const bodyHtml = bodyMatch?.[1] ?? rawHtml.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");

  const rewrittenHtml = rewriteAssetRefs(bodyHtml, urlMap);
  const rewrittenCss = rewriteAssetRefs(combinedCss, urlMap);
  const sanitizedHtml = injectCodOrderMarker(sanitizeTemplateHtml(rewrittenHtml));
  const { html: slottedHtml, slots } = extractEditableSlots(sanitizedHtml);

  const payload: CustomHtmlTemplatePayload = {
    html: slottedHtml,
    css: rewrittenCss,
    editableSlots: slots,
    overrides: {},
  };

  await db
    .insert(landingPageTemplates)
    .values({
      id,
      name,
      category,
      mode: "custom_html",
      thumbnailUrl: firstImageUrl,
      templatePayloadJson: JSON.stringify(payload),
      isBuiltIn: false,
      createdAt: now,
    })
    .run();

  const created = await db
    .select()
    .from(landingPageTemplates)
    .where(eq(landingPageTemplates.id, id))
    .get();

  return c.json({ success: true, data: toDto(created!) }, 201);
}

export async function deleteLandingTemplateHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const id = c.req.param("id") ?? "";
  const existing = await db
    .select({ id: landingPageTemplates.id, isBuiltIn: landingPageTemplates.isBuiltIn })
    .from(landingPageTemplates)
    .where(eq(landingPageTemplates.id, id))
    .get();

  if (!existing) {
    throw new NotFoundError("LandingTemplate", id);
  }

  await db.delete(landingPageTemplates).where(eq(landingPageTemplates.id, id)).run();
  return c.json({ success: true, data: null });
}

export const listLandingTemplatesRoute = defineRoute({
  method: "get",
  path: "/templates",
  auth: { scope: SCOPES.LANDING_PAGES_READ },
  tags: ["Landing Pages"],
  summary: "List uploaded landing page templates (.json and custom HTML/ZIP)",
  operationId: "listLandingPageTemplates",
  responses: {
    200: {
      description: "Uploaded templates ordered newest first",
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean(),
            data: z.array(LandingTemplateSchema),
            count: z.number(),
          }),
        },
      },
    },
  },
  handler: listLandingTemplatesHandler,
});

export const uploadLandingTemplateRoute = defineRoute({
  method: "post",
  path: "/templates/upload",
  auth: { scope: SCOPES.LANDING_PAGES_MANAGE },
  tags: ["Landing Pages"],
  summary: "Upload a ready-made landing page template (.json, .html, or .zip)",
  operationId: "uploadLandingPageTemplate",
  responses: {
    201: {
      description: "Template imported and stored",
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean(),
            data: LandingTemplateSchema,
          }),
        },
      },
    },
  },
  handler: uploadLandingTemplateHandler,
});

export const deleteLandingTemplateRoute = defineRoute({
  method: "delete",
  path: "/templates/{id}",
  auth: { scope: SCOPES.LANDING_PAGES_MANAGE },
  tags: ["Landing Pages"],
  summary: "Delete an uploaded landing page template",
  operationId: "deleteLandingPageTemplate",
  params: z.object({ id: z.string() }),
  responses: {
    200: {
      description: "Template deleted",
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean(),
            data: z.null(),
          }),
        },
      },
    },
  },
  handler: deleteLandingTemplateHandler,
});
