import { z } from "zod";
import { MediaKeySchema } from "@/openapi/schemas/media";
import type { LandingBuilderDocument } from "../../../../cod-shared/landing-pages/builder";

export const quantityBundleTierSchema = z
  .object({
    qty: z.number().int().min(1).max(1000),
    label: z.string().max(120).optional(),
    badge: z.string().max(60).optional(),
    discountType: z.enum(["percent", "fixed", "price"]).optional(),
    discountValue: z.number().min(0).max(1_000_000).optional(),
    freeShipping: z.boolean().optional(),
  })
  .superRefine((tier, ctx) => {
    if (tier.discountType === "percent" && tier.discountValue !== undefined && tier.discountValue > 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["discountValue"],
        message: "Percentage discount cannot exceed 100",
      });
    }
  });

export const quantityBundlesConfigSchema = z.object({
  enabled: z.boolean(),
  tiers: z.array(quantityBundleTierSchema).max(20),
});

export const scarcityOfferConfigSchema = z.object({
  enabled: z.boolean(),
  stockLeft: z.number().int().min(0).max(10000).optional(),
  countdownMinutes: z.number().int().min(0).max(10080).optional(),
  label: z.string().max(200).optional(),
});

export const landingBuilderConfigSchema = z
  .object({
    quantityBundles: quantityBundlesConfigSchema.nullable().optional(),
    scarcityOffer: scarcityOfferConfigSchema.nullable().optional(),
  })
  .passthrough()
  .transform((v) => v as unknown as LandingBuilderDocument);

// Base object — no refinements so .partial() works cleanly for updates
const landingPageBaseSchema = z.object({
  name: z.string().min(2).max(200),
  slug: z
    .string()
    .regex(/^[a-z0-9-]{3,60}$/, "Slug must be 3-60 chars: lowercase letters, digits, hyphens")
    .optional(),
  productId: z.string().min(1),
  /** Pixels between stacked images — the only spacing setting. */
  imageGap: z.number().int().min(0).max(200).default(0),
  metaTitle: z.string().max(200).nullable().optional(),
  metaDescription: z.string().max(300).nullable().optional(),
  builderConfig: landingBuilderConfigSchema.nullable().optional(),
  metaPixelId: z.string().max(64).nullable().optional(),
  metaCapiToken: z.string().max(512).nullable().optional(),
  tiktokPixelId: z.string().max(64).nullable().optional(),
  tiktokAccessToken: z.string().max(512).nullable().optional(),
  navigationMode: z.enum(["full_store", "focused_funnel"]).optional(),
  showOnStoreHome: z.boolean().optional(),
  homeDisplayOrder: z.number().int().min(0).max(9999).optional(),
  sectorKey: z.string().min(2).max(64).optional(),
  stockSyncPolicy: z.enum(["realtime_variant"]).optional(),
});

export const createLandingPageSchema = landingPageBaseSchema;

export const updateLandingPageSchema = landingPageBaseSchema
  .omit({ productId: true })
  .partial();

export const reorderLandingPageImagesSchema = z.object({
  imageIds: z
    .array(z.string().min(1))
    .min(1),
});

export const saveLandingPageImageSchema = z.object({
  /** A completed upload's Media Key; its size comes from the upload. */
  mediaKey: MediaKeySchema,
  altText: z.string().nullable().optional(),
  position: z.number().int().min(1).optional(),
});

/**
 * A landing page's own Meta Pixel + Conversions API configuration.
 *
 * `conversionEvent` is required, exactly as it is for the store: which moment
 * counts as a conversion is a spend decision, and defaulting it silently would
 * have Meta optimising for something the merchant never chose.
 *
 * `accessToken` may be empty on an UPDATE — the dashboard only ever holds a
 * masked hint, so an untouched field arrives blank and the stored value is
 * kept. A CREATE with no token is refused in the handler, which is the only
 * place that knows whether a row already exists.
 */
export const landingPageTrackingSchema = z
  .object({
    pixelId: z.string().min(1).max(64),
    accessToken: z.string().max(512).optional(),
    adAccountName: z.string().max(200).nullable().optional(),
    testEventCode: z.string().max(64).nullable().optional(),
    conversionEvent: z.enum(["Lead", "Purchase", "Purchase_Confirmed", "Purchase_Delivered"]),
    testMode: z.boolean().optional(),
    enabled: z.boolean().optional(),
  })
  .superRefine((value, ctx) => {
    // Test mode with no code sends nothing to Meta's test stream and
    // everything to production measurement — the opposite of the intent.
    if (value.testMode && !value.testEventCode?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["testEventCode"],
        message: "A test event code is required while test mode is on",
      });
    }
  });

export type LandingPageTrackingInput = z.infer<typeof landingPageTrackingSchema>;

export type CreateLandingPageInput = z.infer<typeof createLandingPageSchema>;
export type UpdateLandingPageInput = z.infer<typeof updateLandingPageSchema>;
export type SaveLandingPageImageInput = z.infer<typeof saveLandingPageImageSchema>;

export const aiGenerateLandingPageSchema = z.object({
  productName: z.string().min(1).max(200),
  priceDzd: z.union([z.number(), z.string()]).optional(),
  targetAudience: z.string().max(500).optional(),
  keyBenefits: z.string().max(1000).optional(),
  dialect: z.enum(["dz_darija", "ar_fusha", "fr"]),
});

export type AiGenerateLandingPageInput = z.infer<typeof aiGenerateLandingPageSchema>;

export const savedSectionCategorySchema = z.enum([
  "trust",
  "reviews",
  "offers",
  "faq",
  "hero",
  "custom",
]);

export const createSavedSectionSchema = z.object({
  name: z.string().trim().min(1).max(120),
  category: savedSectionCategorySchema.default("custom"),
  blockType: z.enum([
    "HeroBanner",
    "ImageStack",
    "VideoEmbed",
    "ProblemSolution",
    "FeaturesGrid",
    "OfferTiers",
    "CountdownTimer",
    "ReviewsVoiceNotes",
    "FaqAccordion",
    "TrustBadges",
    "CodOrderForm",
  ]),
  content: z.record(z.string(), z.any()),
  style: z.record(z.string(), z.any()).optional(),
});

export type CreateSavedSectionInput = z.infer<typeof createSavedSectionSchema>;


