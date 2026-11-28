import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { signIn } from "@/test-utils/sign-in";
import { OpenAPIHono } from "@hono/zod-openapi";
import type { AppContext } from "@/types";
import { errorHandler } from "@/middleware/error";
import { openApiValidationHook } from "@/openapi/validation-hook";
import { createTestD1, type TestD1 } from "@/test-utils/d1";
import { TEST_MEDIA_VARS } from "@/test-utils/media";
import landingPagesRouter from "./routes";
import { generateFallbackCopy } from "./ai-generate";

let d1: TestD1;
let app: OpenAPIHono<AppContext>;

beforeAll(async () => {
  d1 = await createTestD1();

  app = new OpenAPIHono<AppContext>({ defaultHook: openApiValidationHook });
  app.use("*", async (c, next) => {
    c.env = { DB: d1.raw, MEDIA_BUCKET: d1.bucket, ...TEST_MEDIA_VARS } as never;
    signIn(c, {
      id: "admin_user_001",
      email: "admin@example.com",
      name: "Admin User",
      role: "admin",
      status: "active",
      apiKey: "cod_admin_key",
      scopes: ["*"],
    } as any);
    await next();
  });
  app.onError(errorHandler);
  app.route("/api/landing-pages", landingPagesRouter);
}, 120_000);

afterAll(async () => {
  await d1?.dispose();
});

describe("AI Landing Page Copy & Layout Generator", () => {
  describe("Pure Template Engine & Schema Validation", () => {
    it("generates structured Algerian Darija COD copy and layout", () => {
      const result = generateFallbackCopy({
        productName: "سيروم الوجه الطبيعي",
        priceDzd: 3800,
        targetAudience: "النساء اللواتي يعانين من جفاف البشرة",
        keyBenefits: "ترطيب عميق، نضارة فورية، مكونات طبيعية 100%",
        dialect: "dz_darija",
      });

      expect(result.version).toBe(1);
      expect(result.dialect).toBe("dz_darija");
      expect(result.productName).toBe("سيروم الوجه الطبيعي");
      expect(result.headline).toContain("سيروم الوجه الطبيعي");
      expect(result.subheadline).toContain("النساء اللواتي يعانين من جفاف البشرة");
      expect(result.problemSolution.problem).toBeTruthy();
      expect(result.problemSolution.solution).toBeTruthy();
      expect(result.benefits).toHaveLength(4);
      expect(result.benefits[0].title).toBeTruthy();
      expect(result.benefits[0].description).toBeTruthy();
      expect(result.urgencyOffer.badge).toBeTruthy();
      expect(result.urgencyOffer.title).toContain("3800 دج");
      expect(result.testimonials.length).toBeGreaterThanOrEqual(3);
      expect(result.testimonials[0].location).toContain("الجزائر العاصمة");
      expect(result.faq.length).toBeGreaterThanOrEqual(3);
      expect(result.seo.metaTitle).toBeTruthy();
      expect(result.seo.metaDescription).toBeTruthy();
      expect(result.sections.length).toBeGreaterThanOrEqual(5);
    });

    it("generates structured French e-commerce copy and layout", () => {
      const result = generateFallbackCopy({
        productName: "Montre Connectée Sport",
        priceDzd: 4900,
        targetAudience: "Sportifs et amateurs de fitness",
        keyBenefits: "Batterie 14 jours, étanche IP68, suivi cardiaque",
        dialect: "fr",
      });

      expect(result.version).toBe(1);
      expect(result.dialect).toBe("fr");
      expect(result.headline).toContain("Montre Connectée Sport");
      expect(result.urgencyOffer.title).toContain("4900 DZD");
      expect(result.benefits).toHaveLength(4);
      expect(result.testimonials[0].location).toBe("Alger");
    });

    it("generates structured Arabic Fusha copy and layout", () => {
      const result = generateFallbackCopy({
        productName: "عسل السدر الملكي الفاخر",
        priceDzd: 6500,
        targetAudience: "محبي الأغذية الطبيعية والمقويات الصحية",
        keyBenefits: "طبيعي ونقي 100%، مفحوص مخبرياً",
        dialect: "ar_fusha",
      });

      expect(result.version).toBe(1);
      expect(result.dialect).toBe("ar_fusha");
      expect(result.headline).toContain("عسل السدر الملكي الفاخر");
      expect(result.benefits).toHaveLength(4);
    });
  });

  describe("POST /api/landing-pages/ai-generate Endpoint", () => {
    it("successfully generates structured landing page document in Darija", async () => {
      const res = await app.request("/api/landing-pages/ai-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: "خلاط كهربائي محمول",
          priceDzd: 2900,
          targetAudience: "العاملين والطلاب",
          keyBenefits: "شحن USB، محمول وخفيف الوزن",
          dialect: "dz_darija",
        }),
      });

      expect(res.status).toBe(200);
      const json: any = await res.json();
      expect(json.success).toBe(true);
      expect(json.data.productName).toBe("خلاط كهربائي محمول");
      expect(json.data.headline).toContain("خلاط كهربائي محمول");
      expect(json.data.benefits).toHaveLength(4);
      expect(json.data.urgencyOffer.title).toContain("2900 دج");
      expect(json.data.seo.metaTitle).toBeTruthy();
    });

    it("rejects request without productName with 400", async () => {
      const res = await app.request("/api/landing-pages/ai-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dialect: "dz_darija",
        }),
      });

      expect(res.status).toBe(400);
    });

    it("rejects invalid dialect with 400", async () => {
      const res = await app.request("/api/landing-pages/ai-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: "Test Product",
          dialect: "es_spanish",
        }),
      });

      expect(res.status).toBe(400);
    });
  });
});
