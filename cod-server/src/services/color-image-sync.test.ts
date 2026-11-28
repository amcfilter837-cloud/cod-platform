import { describe, expect, it } from "vitest";
import {
  extractColorName,
  propagateColorImageToVariants,
  resolveColorImageUrl,
} from "../../../cod-shared/products/color-image-sync";

describe("Color-Swatch Image Sync", () => {
  it("extracts color names and propagates color images to all size rows sharing that color", () => {
    const rows = [
      { variations: { Color: "أسود", Size: "40" }, imageId: null, colorImageUrl: null },
      { variations: { Color: "أسود", Size: "41" }, imageId: null, colorImageUrl: null },
      { variations: { Color: "أبيض", Size: "42" }, imageId: "img_custom", colorImageUrl: "/media/custom.webp" },
    ];

    expect(extractColorName(rows[0].variations)).toBe("أسود");

    const synced = propagateColorImageToVariants(rows, {
      أسود: { imageId: "img_blk", colorImageUrl: "/media/black.webp" },
      أبيض: { imageId: "img_wht", colorImageUrl: "/media/white.webp" },
    });

    expect(synced[0].imageId).toBe("img_blk");
    expect(synced[0].colorImageUrl).toBe("/media/black.webp");
    expect(synced[1].imageId).toBe("img_blk");
    expect(synced[1].colorImageUrl).toBe("/media/black.webp");
    // Explicit override is preserved
    expect(synced[2].imageId).toBe("img_custom");
    expect(synced[2].colorImageUrl).toBe("/media/custom.webp");
  });

  it("falls back to product main image URL when color image is absent", () => {
    expect(resolveColorImageUrl("/media/red.webp", "/media/main.webp")).toBe("/media/red.webp");
    expect(resolveColorImageUrl(null, "/media/main.webp")).toBe("/media/main.webp");
    expect(resolveColorImageUrl(null, null)).toBeNull();
  });
});
