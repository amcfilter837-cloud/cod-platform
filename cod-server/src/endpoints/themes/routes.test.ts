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
