import { readFileSync } from "node:fs";
import path from "node:path";
import { strFromU8, unzipSync } from "fflate";
import { describe, expect, it } from "vitest";
import {
  extractEditableSlots,
  injectCodOrderMarker,
  sanitizeTemplateHtml,
} from "./templates";

const ROOT = path.resolve(process.cwd(), "..");

describe("Ready-made landing page template importer", () => {
  it("validates winning-product-template.wocart-lp.json builder schema", () => {
    const raw = readFileSync(
      path.join(ROOT, "winning-product-template.wocart-lp.json"),
      "utf8",
    );
    const parsed = JSON.parse(raw) as {
      mode: string;
      pageDesign: { fontFamilyAr: string; colors: { primaryButton: string } };
      blocks: Array<{ id: string; type: string }>;
    };

    expect(parsed.mode).toBe("builder");
    expect(parsed.pageDesign.fontFamilyAr).toBe("IBM Plex Sans Arabic");
    expect(parsed.pageDesign.colors.primaryButton).toBe("#059669");
    expect(parsed.blocks).toHaveLength(9);
    expect(parsed.blocks.map((b) => b.type)).toContain("CodOrderForm");
  });

  it("extracts, sanitizes, and slots cod-custom-html-template.zip", () => {
    const zipBytes = readFileSync(
      "C:/Users/dell/.gemini/antigravity/brain/0256716e-2c44-4fa0-aee9-cecb5dd4940e/.user_uploaded/media_1795557017473_b252fcfe.zip",
    );
    const entries = unzipSync(new Uint8Array(zipBytes));
    expect(Object.keys(entries)).toEqual([
      "index.html",
      "style.css",
      "assets/product-hero.svg",
    ]);

    const rawHtml = strFromU8(entries["index.html"]!);
    const bodyMatch = rawHtml.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
    const bodyHtml = bodyMatch?.[1] ?? rawHtml;

    const cleanHtml = injectCodOrderMarker(sanitizeTemplateHtml(bodyHtml));
    expect(cleanHtml).toContain("{{COD_ORDER_FORM}}");
    expect(cleanHtml).not.toMatch(/<script/i);

    const { html, slots } = extractEditableSlots(cleanHtml);
    expect(slots.length).toBeGreaterThan(3);
    expect(slots.some((s) => s.type === "image" && s.value.includes("assets/product-hero.svg"))).toBe(true);
    expect(html).toContain('data-lp-slot="slot_1"');
  });
});
