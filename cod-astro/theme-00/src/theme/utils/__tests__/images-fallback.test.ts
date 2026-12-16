import { describe, expect, it, vi } from "vitest";

vi.mock("@/theme/sdk", () => ({
  storeServerUrl: () => "https://partix-server.amcfilter837.workers.dev",
}));

import { resolveSafeMediaUrl } from "../images";

describe("resolveSafeMediaUrl", () => {
  it("resolves relative /media/ paths against the store server origin", () => {
    expect(resolveSafeMediaUrl("/media/stores/s1/shoe.webp")).toBe(
      "https://partix-server.amcfilter837.workers.dev/media/stores/s1/shoe.webp",
    );
  });

  it("preserves full https URLs and trims whitespace", () => {
    expect(resolveSafeMediaUrl("  https://pub-bbc5c639f00f4f19beea45a4c6b67610.r2.dev/a.webp  ")).toBe(
      "https://pub-bbc5c639f00f4f19beea45a4c6b67610.r2.dev/a.webp",
    );
    expect(resolveSafeMediaUrl("")).toBe("");
  });
});
