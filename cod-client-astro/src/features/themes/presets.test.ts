import { describe, expect, it, vi } from "vitest";

vi.mock("astro:env/client", () => ({ PUBLIC_API_URL: "https://api.test" }));

import {
  INDUSTRY_PRESETS,
  parseThemePresetFile,
  type ThemeExportFile,
} from "./presets";

describe("Theme Presets & Export/Import", () => {
  it("defines 5 complete industry presets matching the 5 specialized themes", () => {
    expect(INDUSTRY_PRESETS).toHaveLength(5);

    const themeKeys = INDUSTRY_PRESETS.map((p) => p.themeKey);
    expect(themeKeys).toEqual([
      "theme-01",
      "theme-02",
      "theme-03",
      "theme-04",
      "theme-05",
    ]);

    for (const preset of INDUSTRY_PRESETS) {
      expect(preset.name.ar).toBeTruthy();
      expect(preset.name.fr).toBeTruthy();
      expect(preset.name.en).toBeTruthy();
      expect(preset.description.ar).toBeTruthy();
      expect(preset.previewColors.length).toBeGreaterThanOrEqual(3);
      expect(preset.headingFont).toBeTruthy();
      expect(preset.bodyFont).toBeTruthy();
      expect(preset.documents.home).toBeDefined();
      expect(preset.documents.home.sections.length).toBeGreaterThan(0);
      expect(preset.settings.primaryColor).toBeTruthy();
    }
  });

  it("parses and validates a valid .wocart-theme.json preset file", async () => {
    const validPayload: ThemeExportFile = {
      format: "wocart-theme-preset",
      version: 1,
      themeKey: "theme-02",
      exportedAt: new Date().toISOString(),
      presetName: "Tech Store Preset",
      settings: { primaryColor: "#0f172a" },
      documents: { home: { version: 1, surface: "home", sections: [] } },
    };

    const mockFile = {
      name: "my-store-theme-02.wocart-theme.json",
      text: async () => JSON.stringify(validPayload),
    } as unknown as File;

    const parsed = await parseThemePresetFile(mockFile);
    expect(parsed.format).toBe("wocart-theme-preset");
    expect(parsed.themeKey).toBe("theme-02");
    expect(parsed.presetName).toBe("Tech Store Preset");
    expect(parsed.settings.primaryColor).toBe("#0f172a");
  });

  it("rejects an invalid preset file format", async () => {
    const invalidFile = {
      name: "corrupted.json",
      text: async () => JSON.stringify({ something: "else" }),
    } as unknown as File;

    await expect(parseThemePresetFile(invalidFile)).rejects.toThrow();
  });
});
