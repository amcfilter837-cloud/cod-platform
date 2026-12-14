import { describe, it, expect, beforeEach, vi } from "vitest";
import { signIn } from "@/test-utils/sign-in";
import { OpenAPIHono } from "@hono/zod-openapi";
import type { AppContext } from "@/types";
import { errorHandler } from "@/middleware/error";
import { openApiValidationHook } from "@/openapi/validation-hook";
import themesRouter from "./routes";
import * as storesQueries from "../../../../cod-shared/queries/stores";
import * as themesQueries from "../../../../cod-shared/queries/themes";

const mockDb = {
  select: vi.fn(),
} as any;

vi.mock("@/db", () => ({
  getDb: vi.fn(() => mockDb),
}));

vi.mock("../../../../cod-shared/queries/stores", () => ({
  getStore: vi.fn(),
  getStorePresentation: vi.fn(),
  updateStore: vi.fn(),
}));

vi.mock("../../../../cod-shared/queries/themes", () => ({
  getThemeDraft: vi.fn(),
  saveThemeDraft: vi.fn(),
  publishThemeDraft: vi.fn(),
  getLiveThemeState: vi.fn(),
  listThemePublications: vi.fn(),
}));

const NOW = new Date().toISOString();

describe("Themes router", () => {
  let app: OpenAPIHono<AppContext>;

  beforeEach(() => {
    app = new OpenAPIHono<AppContext>({ defaultHook: openApiValidationHook });
    app.use("*", async (c, next) => {
      c.env = { DB: mockDb } as any;
      signIn(c, {
        id: "admin_user_001",
        email: "admin@example.com",
        name: "Admin User",
        role: "admin",
        status: "active",
        apiKey: null,
        createdAt: NOW,
        updatedAt: NOW,
      } as any);
      await next();
    });
    app.onError(errorHandler);
    app.route("/api/themes", themesRouter);
    vi.clearAllMocks();
  });

  describe("GET /api/themes", () => {
    it("returns 200 with list of themes and marks active theme", async () => {
      vi.mocked(storesQueries.getStore).mockResolvedValue({
        id: "store_1",
        themeId: "theme-01",
      } as any);

      const res = await app.request("/api/themes");
      expect(res.status).toBe(200);

      const body: any = await res.json();
      expect(body.success).toBe(true);
      expect(body.activeThemeId).toBe("theme-01");
      expect(body.data).toHaveLength(6);

      const theme01 = body.data.find((t: any) => t.id === "theme-01");
      expect(theme01.isActive).toBe(true);
      expect(theme01.name.en).toContain("Fashion");

      const theme00 = body.data.find((t: any) => t.id === "theme-00");
      expect(theme00.isActive).toBe(false);

      expect(Array.isArray(body.catalog)).toBe(true);
      expect(body.catalog.slice(0, 5).map((e: any) => e.id)).toEqual([
        "template:brume_skincare",
        "template:cosmos_footwear",
        "template:streetwear_3d_slider",
        "template:maison_bento",
        "template:nars_single_screen",
      ]);
      expect(body.catalog.slice(0, 5).map((e: any) => e.stagePreset)).toEqual([
        "brume-skincare",
        "cosmos-footwear",
        "streetwear-3d-slider",
        "maison-bento",
        "nars-single-screen",
      ]);
      const ids = body.catalog.map((e: any) => e.id);
      expect(ids).toContain("template:maison_bento");
      expect(ids).toContain("template:nars_atelier");
      expect(ids).toContain("template:streetwear_3d");
      expect(ids).toContain("template:forme_hoodies");
      expect(ids).toContain("niche:forme-hoodies");
      expect(ids).toContain("template:handbags_pedestal");
      expect(ids).toContain("niche:handbags-pedestal");
      expect(ids).toContain("template:eyewear_one_frame");
      expect(ids).toContain("niche:eyewear-one-frame");
      expect(ids).toContain("template:sole_bento");
      expect(ids).toContain("niche:sole-bento");
      expect(ids).toContain("template:atelier_editorial");
      expect(ids).toContain("niche:atelier-editorial");
      expect(ids).toContain("template:muse_salon");
      expect(ids).toContain("niche:muse-salon");
      expect(ids).toContain("template:nars_single_screen");
      expect(ids).toContain("niche:nars-single-screen");
      expect(JSON.stringify(body.catalog).toLowerCase()).not.toContain("auto-parts");

      const formeEntry = body.catalog.find((e: any) => e.id === "template:forme_hoodies");
      expect(formeEntry).toBeDefined();
      expect(formeEntry.stagePreset).toBe("forme-hoodies");
      expect(formeEntry.motionComponent).toBe("FormeHoodiesMotion");
      expect(formeEntry.previewQuery).toBe("?template=forme-hoodies");
      expect(formeEntry.linkedNiches).toEqual(["forme-hoodies", "apparel", "streetwear-3d"]);
      expect(formeEntry.swatches).toEqual([
        "#111111",
        "#F7F6F3",
        "#A8A29E",
        "#2E4233",
        "#C2B29F",
        "#8B1E24",
      ]);
      expect(formeEntry.optionSchema.secondary.defaultValues).toEqual([
        "OBSIDIAN",
        "BONE",
        "STONE",
        "FOREST",
        "SAND",
        "CRIMSON",
      ]);

      const handbagsEntry = body.catalog.find((e: any) => e.id === "template:handbags_pedestal");
      expect(handbagsEntry).toBeDefined();
      expect(handbagsEntry.stagePreset).toBe("handbags-pedestal");
      expect(handbagsEntry.motionComponent).toBe("HandbagsPedestalMotion");
      expect(handbagsEntry.previewQuery).toBe("?template=handbags-pedestal");
      expect(handbagsEntry.linkedNiches).toEqual(["handbags-pedestal", "accessories", "apparel"]);
      expect(handbagsEntry.swatches).toEqual([
        "#F5EFE6",
        "#FFFDF9",
        "#C46D45",
        "#1F1A17",
        "#E6D8C5",
        "#8C4A2B",
      ]);
      expect(handbagsEntry.optionSchema.primary.defaultValues).toEqual(["Mini", "Medium", "Tote"]);
      expect(handbagsEntry.optionSchema.secondary.defaultValues).toEqual([
        "IVORY",
        "TERRACOTTA",
        "SAND",
        "ESPRESSO",
        "TAUPE",
        "NOIR",
      ]);

      const handbagsNiche = body.catalog.find((e: any) => e.id === "niche:handbags-pedestal");
      expect(handbagsNiche).toBeDefined();
      expect(handbagsNiche.linkedTemplate).toBe("handbags_pedestal");
      expect(handbagsNiche.stagePreset).toBe("handbags-pedestal");
      expect(handbagsNiche.previewQuery).toBe("?niche=handbags-pedestal");

      const eyewearEntry = body.catalog.find((e: any) => e.id === "template:eyewear_one_frame");
      expect(eyewearEntry).toBeDefined();
      expect(eyewearEntry.stagePreset).toBe("eyewear-one-frame");
      expect(eyewearEntry.motionComponent).toBe("EyewearOneFrameMotion");
      expect(eyewearEntry.previewQuery).toBe("?template=eyewear-one-frame");
      expect(eyewearEntry.linkedNiches).toEqual(["eyewear-one-frame", "eyewear", "accessories", "apparel"]);

      const eyewearNiche = body.catalog.find((e: any) => e.id === "niche:eyewear-one-frame");
      expect(eyewearNiche).toBeDefined();
      expect(eyewearNiche.linkedTemplate).toBe("eyewear_one_frame");
      expect(eyewearNiche.stagePreset).toBe("eyewear-one-frame");
      expect(eyewearNiche.previewQuery).toBe("?niche=eyewear-one-frame");
    });

    it("returns activeStorefrontTemplate, activeStoreSector, and activeMotionMode from store presentation", async () => {
      vi.mocked(storesQueries.getStore).mockResolvedValue({
        id: "store_1",
        themeId: "theme-00",
      } as any);
      vi.mocked(storesQueries.getStorePresentation).mockResolvedValue({
        storefrontTemplate: "streetwear_3d",
        storeSector: "streetwear-3d",
        motionMode: "3d-stage",
      });

      const res = await app.request("/api/themes");
      expect(res.status).toBe(200);

      const body: any = await res.json();
      expect(body.activeStorefrontTemplate).toBe("streetwear_3d");
      expect(body.activeStoreSector).toBe("streetwear-3d");
      expect(body.activeMotionMode).toBe("3d-stage");
    });
  });

  describe("GET /api/themes/active", () => {
    it("returns active theme details and live configuration", async () => {
      vi.mocked(storesQueries.getStore).mockResolvedValue({
        id: "store_1",
        themeId: "theme-02",
      } as any);

      vi.mocked(themesQueries.getLiveThemeState).mockResolvedValue({
        themeKey: "theme-02",
        documents: { home: { sections: [] } },
        settings: { primaryColor: "#0284c7" },
        content: { ar: { heroTitle: "عروض الأجهزة التقنية" } },
      } as any);

      vi.mocked(themesQueries.getThemeDraft).mockResolvedValue(null);

      const res = await app.request("/api/themes/active");
      expect(res.status).toBe(200);

      const body: any = await res.json();
      expect(body.success).toBe(true);
      expect(body.data.themeId).toBe("theme-02");
      expect(body.data.live.settings.primaryColor).toBe("#0284c7");
      expect(body.data.draft).toBeNull();
    });
  });

  describe("GET /api/themes/:themeId/manifest", () => {
    it("returns theme manifest for theme-00", async () => {
      vi.mocked(storesQueries.getStore).mockResolvedValue({
        id: "store_1",
        themeId: "theme-00",
      } as any);

      const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response(JSON.stringify({ key: "theme-00", contractVersion: 1 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );

      try {
        const res = await app.request("/api/themes/theme-00/manifest");
        expect(res.status).toBe(200);

        const body: any = await res.json();
        expect(body.success).toBe(true);
        expect(body.data.key).toBe("theme-00");
        expect(body.data.contractVersion).toBe(1);
      } finally {
        fetchSpy.mockRestore();
      }
    });
  });

  describe("GET /api/themes/:themeId/draft", () => {
    it("returns draft when one exists", async () => {
      vi.mocked(storesQueries.getStore).mockResolvedValue({
        id: "store_1",
        themeId: "theme-01",
      } as any);

      vi.mocked(themesQueries.getThemeDraft).mockResolvedValue({
        id: "draft_123",
        storeId: "store_1",
        themeKey: "theme-01",
        themeVersion: "1.0.0",
        name: "Test Draft",
        revision: 2,
        createdBy: "admin_user_001",
        updatedBy: "admin_user_001",
        createdAt: NOW,
        updatedAt: NOW,
        parts: {
          documents: { home: { sections: [] } },
          settings: { radius: "8px" },
          content: { fr: { "home.hero.title": "Nouvelle Collection" } },
        },
      });

      const res = await app.request("/api/themes/theme-01/draft");
      expect(res.status).toBe(200);

      const body: any = await res.json();
      expect(body.success).toBe(true);
      expect(body.data.id).toBe("draft_123");
      expect(body.data.revision).toBe(2);
      expect(body.data.parts.settings.radius).toBe("8px");
    });
  });

  describe("PUT /api/themes/:themeId/draft", () => {
    it("saves draft parts and returns updated draft", async () => {
      vi.mocked(storesQueries.getStore).mockResolvedValue({
        id: "store_1",
        themeId: "theme-01",
      } as any);

      vi.mocked(themesQueries.saveThemeDraft).mockResolvedValue({
        id: "draft_123",
        storeId: "store_1",
        themeKey: "theme-01",
        themeVersion: "1.0.0",
        name: "Saved Draft",
        revision: 1,
        createdBy: "admin_user_001",
        updatedBy: "admin_user_001",
        createdAt: NOW,
        updatedAt: NOW,
        parts: {
          documents: { home: { sections: [{ type: "hero" }] } },
          settings: { primaryColor: "#111827" },
          content: { en: { "home.hero.title": "Summer Drop" } },
        },
      });

      const res = await app.request("/api/themes/theme-01/draft", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          revision: 0,
          name: "Saved Draft",
          parts: {
            settings: { primaryColor: "#111827" },
          },
        }),
      });

      expect(res.status).toBe(200);
      const body: any = await res.json();
      expect(body.success).toBe(true);
      expect(body.data.revision).toBe(1);
      expect(themesQueries.saveThemeDraft).toHaveBeenCalled();
    });
  });

  describe("POST /api/themes/:themeId/publish", () => {
    it("publishes draft and dispatches storefront revalidation", async () => {
      vi.mocked(storesQueries.getStore).mockResolvedValue({
        id: "store_1",
        themeId: "theme-01",
      } as any);

      vi.mocked(themesQueries.publishThemeDraft).mockResolvedValue({
        publicationId: "pub_999",
        themeKey: "theme-01",
        publishedAt: NOW,
        state: [],
      });

      const res = await app.request("/api/themes/theme-01/publish", {
        method: "POST",
      });

      expect(res.status).toBe(200);
      const body: any = await res.json();
      expect(body.success).toBe(true);
      expect(body.data.publicationId).toBe("pub_999");
      expect(body.data.themeKey).toBe("theme-01");
      expect(themesQueries.publishThemeDraft).toHaveBeenCalledWith(
        mockDb,
        "store_1",
        "theme-01",
        "admin_user_001",
      );
    });
  });

  describe("GET /api/themes/:themeId/publications", () => {
    it("returns publication history", async () => {
      vi.mocked(storesQueries.getStore).mockResolvedValue({
        id: "store_1",
        themeId: "theme-01",
      } as any);

      vi.mocked(themesQueries.listThemePublications).mockResolvedValue([
        {
          id: "pub_1",
          storeId: "store_1",
          themeKey: "theme-01",
          themeVersion: "1.0.0",
          draftId: "draft_1",
          publishedBy: "admin_user_001",
          publishedAt: NOW,
          state: [],
        },
      ]);

      const res = await app.request("/api/themes/theme-01/publications");
      expect(res.status).toBe(200);

      const body: any = await res.json();
      expect(body.success).toBe(true);
      expect(body.data).toHaveLength(1);
      expect(body.data[0].id).toBe("pub_1");
    });
  });

  describe("POST /api/themes/:themeId/activate", () => {
    it("updates store themeId and returns success", async () => {
      vi.mocked(storesQueries.getStore).mockResolvedValue({
        id: "store_1",
        themeId: "theme-00",
      } as any);

      const res = await app.request("/api/themes/theme-02/activate", {
        method: "POST",
      });
      expect(res.status).toBe(200);

      const body: any = await res.json();
      expect(body.success).toBe(true);
      expect(body.data.activeThemeId).toBe("theme-02");
      expect(storesQueries.updateStore).toHaveBeenCalledWith(
        mockDb,
        "store_1",
        { themeId: "theme-02" },
      );
    });
  });

  describe("GET /api/themes/:themeId/preset", () => {
    it("exports theme preset payload", async () => {
      vi.mocked(storesQueries.getStore).mockResolvedValue({
        id: "store_1",
        name: "My Store",
        themeId: "theme-01",
      } as any);

      vi.mocked(themesQueries.getLiveThemeState).mockResolvedValue({
        themeKey: "theme-01",
        documents: { home: { sections: [] } },
        settings: { primaryColor: "#111827" },
        content: {},
      } as any);

      vi.mocked(themesQueries.getThemeDraft).mockResolvedValue(null);

      const res = await app.request("/api/themes/theme-01/preset");
      expect(res.status).toBe(200);

      const body: any = await res.json();
      expect(body.success).toBe(true);
      expect(body.data.format).toBe("wocart-theme-preset");
      expect(body.data.themeKey).toBe("theme-01");
      expect(body.data.settings.primaryColor).toBe("#111827");
    });
  });

  describe("POST /api/themes/:themeId/preset", () => {
    it("imports and applies theme preset", async () => {
      vi.mocked(storesQueries.getStore).mockResolvedValue({
        id: "store_1",
        themeId: "theme-00",
      } as any);

      vi.mocked(themesQueries.getThemeDraft).mockResolvedValue(null);
      vi.mocked(themesQueries.saveThemeDraft).mockResolvedValue({} as any);
      vi.mocked(themesQueries.publishThemeDraft).mockResolvedValue({
        publicationId: "pub_preset_1",
        themeKey: "theme-01",
        publishedAt: NOW,
        state: [],
      });

      const res = await app.request("/api/themes/theme-01/preset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          format: "wocart-theme-preset",
          version: 1,
          themeKey: "theme-01",
          presetName: "Fashion Import",
          settings: { primaryColor: "#111827" },
          documents: { home: { sections: [] } },
          activate: true,
          publish: true,
        }),
      });

      expect(res.status).toBe(200);
      const body: any = await res.json();
      expect(body.success).toBe(true);
      expect(body.data.published).toBe(true);
      expect(storesQueries.updateStore).toHaveBeenCalledWith(
        mockDb,
        "store_1",
        { themeId: "theme-01" },
      );
      expect(themesQueries.saveThemeDraft).toHaveBeenCalled();
      expect(themesQueries.publishThemeDraft).toHaveBeenCalled();
    });
  });
});
