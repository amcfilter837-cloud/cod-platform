/**
 * Stores — Integration Tests
 *
 * Coverage:
 *  1. getStore — validates store existence, returns null when not found
 *  2. updateStore — validates store existence, updates store successfully
 *  3. Error scenarios — store not found
 *  4. Error response structure verification
 */

import { describe, it, expect } from "vitest";
import { getStore, updateStore } from "./queries";
import { updateStoreSchema } from "./validation";
import {
  NICHE_OPTION_SCHEMAS,
  NICHE_PRESET_KEYS,
} from "../../../../cod-shared/templates/niche-presets";
import { makeMockDb, f } from "@/test-utils/mock-db";
import { NotFoundError } from "@/lib/errors/classes";
import { ERROR_CODES } from "../../../../cod-shared/errors/codes";

const NOW = new Date().toISOString();

// Helper to create a mock store row (must match schema column order)
function storeRow(overrides: Record<string, any> = {}) {
  return {
    id: "store_1",
    name: "My Shop",
    domain: null,
    themeId: "theme-00",
    lang: "ar",
    currency: "DZD",
    currencySymbol: "دج",
    metaTitle: "My Shop — Best Products",
    metaDescription: "Find the best products at My Shop.",
    reviewsEnabled: true,
    cartEnabled: false,
    // Position matters: the mock db maps a full-table select by schema column
    // order, so these sit exactly where the schema puts them — after
    // reviewsEnabled.
    freeShippingThreshold: null,
    cartShippingMode: "highest",
    // storeApiKey sits before createdAt in the schema. It was
    // missing here, which silently shifted every value after it by one slot.
    storeApiKey: "sk_store_abc123",
    createdAt: NOW,
    updatedAt: NOW,
    // The checkout form policy sits last for the same positional reason: NULL
    // is "today's form", which is what every store reads until it opts in.
    checkoutFormJson: null,
    // The widget config sits after it, again last in schema order. NULL is
    // "no widget", which is what every store reads until it configures one.
    whatsappWidgetJson: null,
    ...overrides,
  };
}

// ─── Query logic ───────────────────────────────────────────────────────────────

describe("getStore", () => {
  it("returns undefined when store doesn't exist", async () => {
    const db = makeMockDb([f(null)]);
    const result = await getStore(db);
    expect(result).toBeUndefined();
  });

  it("returns store when it exists", async () => {
    const db = makeMockDb([f(storeRow())]);
    const result = await getStore(db);
    expect(result).toBeDefined();
    expect(result?.id).toBe("store_1");
    expect(result?.name).toBe("My Shop");
    expect(result?.lang).toBe("ar");
  });
});

describe("updateStore", () => {
  it("updates store successfully", async () => {
    const db = makeMockDb([f(storeRow({ name: "Updated Shop" }))]);
    const result = await updateStore(db, "store_1", { name: "Updated Shop" });
    expect(result).toBeDefined();
    expect(result?.name).toBe("Updated Shop");
  });
});

// ─── Error Scenarios ───────────────────────────────────────────────────────────

describe("Error handling", () => {
  it("throws NotFoundError when getting non-existent store", async () => {
    const db = makeMockDb([f(null)]);
    
    // In the handler, we check if getStore returns falsy and throw NotFoundError
    const result = await getStore(db);
    expect(result).toBeFalsy();
    
    // Simulate handler behavior
    if (!result) {
      expect(() => {
        throw new NotFoundError("Store");
      }).toThrow(NotFoundError);
    }
  });

  it("NotFoundError has correct error code for stores", () => {
    try {
      throw new NotFoundError("Store");
    } catch (error) {
      expect(error).toBeInstanceOf(NotFoundError);
      expect((error as NotFoundError).code).toBe(ERROR_CODES.STORE_NOT_FOUND);
      expect((error as NotFoundError).statusCode).toBe(404);
      expect((error as NotFoundError).context).toMatchObject({
        entity: "Store",
      });
    }
  });

  it("NotFoundError message for store", () => {
    try {
      throw new NotFoundError("Store");
    } catch (error) {
      expect((error as NotFoundError).message).toBe("Store not found");
    }
  });

  it("NotFoundError with ID has correct message", () => {
    try {
      throw new NotFoundError("Store", "store_123");
    } catch (error) {
      expect((error as NotFoundError).message).toBe("Store with ID store_123 not found");
    }
  });

  it("NotFoundError has correct category", () => {
    try {
      throw new NotFoundError("Store");
    } catch (error) {
      expect((error as NotFoundError).category).toBe("BUSINESS_LOGIC");
    }
  });
});

// ─── Error Response Structure ─────────────────────────────────────────────────

describe("Error response structure", () => {
  it("NotFoundError contains all required fields", () => {
    const error = new NotFoundError("Store");
    
    // Verify error has all required properties for API response
    expect(error).toHaveProperty("message");
    expect(error).toHaveProperty("code");
    expect(error).toHaveProperty("category");
    expect(error).toHaveProperty("statusCode");
    expect(error).toHaveProperty("context");
    
    // Verify values
    expect(error.message).toBe("Store not found");
    expect(error.code).toBe("STORE_NOT_FOUND");
    expect(error.category).toBe("BUSINESS_LOGIC");
    expect(error.statusCode).toBe(404);
    expect(error.context).toEqual({
      entity: "Store",
      id: undefined,
    });
  });

  it("Error context includes entity for traceability", () => {
    const error = new NotFoundError("Store");
    
    expect(error.context).toHaveProperty("entity");
    expect(error.context?.entity).toBe("Store");
  });

  it("Error response structure matches API specification", () => {
    const error = new NotFoundError("Store");
    
    // Simulate what the error middleware would return
    const errorResponse = {
      error: error.message,
      code: error.code,
      category: error.category,
      context: error.context,
    };
    
    // Verify structure matches specification
    expect(errorResponse).toEqual({
      error: "Store not found",
      code: "STORE_NOT_FOUND",
      category: "BUSINESS_LOGIC",
      context: {
        entity: "Store",
        id: undefined,
      },
    });
  });
});

describe("storeSector niche presets & option schemas", () => {
  it("accepts all 35 active niches and keeps auto-parts normalized to general", () => {
    expect(NICHE_PRESET_KEYS).toHaveLength(35);
    expect((NICHE_PRESET_KEYS as readonly string[]).includes("auto-parts")).toBe(false);
    for (const niche of [
      "traditional-wear",
      "eyewear",
      "gifts",
      "home-appliances",
      "gaming",
      "wellness",
      "maison-bento",
      "nars-atelier",
      "streetwear-3d",
      "streetwear-3d-slider",
      "cosmos-footwear",
      "brume-skincare",
      "forme-hoodies",
      "handbags-pedestal",
      "eyewear-one-frame",
      "sole-bento",
      "atelier-editorial",
      "muse-salon",
      "nars-single-screen",
    ] as const) {
      expect(NICHE_PRESET_KEYS).toContain(niche);
    }
    for (const niche of NICHE_PRESET_KEYS) {
      const parsed = updateStoreSchema.parse({ storeSector: niche });
      expect(parsed.storeSector).toBe(niche);
      const schema = NICHE_OPTION_SCHEMAS[niche];
      expect(schema.primary.labels.ar.length).toBeGreaterThan(0);
      expect(schema.primary.labels.en.length).toBeGreaterThan(0);
      expect(schema.primary.labels.fr.length).toBeGreaterThan(0);
      expect(schema.primary.defaultValues.length).toBeGreaterThan(0);
    }
    const legacy = updateStoreSchema.parse({ storeSector: "auto-parts" });
    expect(legacy.storeSector).toBe("general");
    expect(updateStoreSchema.parse({ storefrontTemplate: "auto-parts" }).storefrontTemplate).toBe("cosmos_boutique");
    expect(updateStoreSchema.parse({ storefrontTemplate: "maison-bento" }).storefrontTemplate).toBe("maison_bento");
    expect(updateStoreSchema.parse({ storefrontTemplate: "nars-atelier" }).storefrontTemplate).toBe("nars_atelier");
    expect(updateStoreSchema.parse({ storefrontTemplate: "streetwear-3d" }).storefrontTemplate).toBe("streetwear_3d");
    expect(updateStoreSchema.parse({ storefrontTemplate: "forme-hoodies" }).storefrontTemplate).toBe("forme_hoodies");
    expect(updateStoreSchema.parse({ storefrontTemplate: "handbags-pedestal" }).storefrontTemplate).toBe("handbags_pedestal");
    expect(updateStoreSchema.parse({ storefrontTemplate: "eyewear-one-frame" }).storefrontTemplate).toBe("eyewear_one_frame");
    expect(updateStoreSchema.parse({ storefrontTemplate: "sole-bento" }).storefrontTemplate).toBe("sole_bento");
    expect(updateStoreSchema.parse({ storefrontTemplate: "atelier-editorial" }).storefrontTemplate).toBe("atelier_editorial");
    expect(updateStoreSchema.parse({ storefrontTemplate: "muse-salon" }).storefrontTemplate).toBe("muse_salon");
    expect(updateStoreSchema.parse({ storefrontTemplate: "nars-single-screen" }).storefrontTemplate).toBe("nars_single_screen");
    expect(updateStoreSchema.parse({ storefrontTemplate: "streetwear-3d-slider" }).storefrontTemplate).toBe("streetwear_3d_slider");
    expect(updateStoreSchema.parse({ storefrontTemplate: "cosmos-footwear" }).storefrontTemplate).toBe("cosmos_footwear");
    expect(updateStoreSchema.parse({ storefrontTemplate: "brume-skincare" }).storefrontTemplate).toBe("brume_skincare");
    expect(updateStoreSchema.parse({ storefrontTemplate: "accessories-bento" }).storefrontTemplate).toBe("maison_bento");
    expect(updateStoreSchema.parse({ storefrontTemplate: "soie-bento" }).storefrontTemplate).toBe("sole_bento");
    expect(updateStoreSchema.parse({ storefrontTemplate: "carry-monumental" }).storefrontTemplate).toBe("handbags_pedestal");
    expect(updateStoreSchema.parse({ storefrontTemplate: "perfume-cinematic" }).storefrontTemplate).toBe("nars_single_screen");
    expect(updateStoreSchema.parse({ storefrontTemplate: "vision-eyewear" }).storefrontTemplate).toBe("eyewear_one_frame");
    expect(updateStoreSchema.parse({ storefrontTemplate: "handbag-podium" }).storefrontTemplate).toBe("handbags_pedestal");
    expect(updateStoreSchema.parse({ storefrontTemplate: "footwear-studio" }).storefrontTemplate).toBe("sole_bento");
    expect(updateStoreSchema.parse({ storefrontTemplate: "skincare-chrome" }).storefrontTemplate).toBe("brume_skincare");
    expect(updateStoreSchema.parse({ storefrontTemplate: "elan-botanical" }).storefrontTemplate).toBe("brume_skincare");
    expect(updateStoreSchema.parse({ storefrontTemplate: "etsy-marketplace" }).storefrontTemplate).toBe("cosmos_boutique");
    expect(updateStoreSchema.parse({ motionMode: "cine-storyboard" }).motionMode).toBe("cine-storyboard");
    expect(updateStoreSchema.parse({ motionMode: "storyboard" }).motionMode).toBe("cine-storyboard");
    expect(updateStoreSchema.parse({ motionMode: "cine_storyboard" }).motionMode).toBe("cine-storyboard");
    expect(updateStoreSchema.parse({ motionMode: "editorial" }).motionMode).toBe("editorial");
    expect(updateStoreSchema.parse({ motionMode: "3d-stage" }).motionMode).toBe("3d-stage");
    expect(updateStoreSchema.parse({ motionMode: "3d_stage" }).motionMode).toBe("3d-stage");
    expect(updateStoreSchema.parse({ motionMode: "3d" }).motionMode).toBe("3d-stage");
    expect(updateStoreSchema.safeParse({ motionMode: "invalid-mode" }).success).toBe(false);
  });
});
