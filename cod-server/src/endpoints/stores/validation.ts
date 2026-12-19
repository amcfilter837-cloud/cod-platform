import { z } from "zod";
import { STORE_LOCALES } from "../../../../cod-shared/i18n/locales";
import {
  STOREFRONT_MOTION_MODES,
  STOREFRONT_TEMPLATES,
  type StorefrontMotionMode,
} from "../../../../cod-shared/templates/solene-3d-ring";

const MOTION_MODE_ALIASES: Record<string, StorefrontMotionMode> = {
  "cine-storyboard": "cine-storyboard",
  storyboard: "cine-storyboard",
  cine_storyboard: "cine-storyboard",
  editorial: "editorial",
  "3d-stage": "3d-stage",
  "3d_stage": "3d-stage",
  "3d": "3d-stage",
};
import { NICHE_PRESET_KEYS, resolveNichePresetKey } from "../../../../cod-shared/templates/niche-presets";

const STOREFRONT_TEMPLATE_ALIASES: Record<string, (typeof STOREFRONT_TEMPLATES)[number]> = {
  hale: "hale_editorial_tryon",
  "vitrine-360-showroom": "vitrine_360_showroom",
  "vitrine-360": "vitrine_360_showroom",
  "solene-3d-ring-lookbook": "solene_3d_ring",
  "solene-3d-ring": "solene_3d_ring",
  "urban-studio-editorial": "urban_studio_editorial",
  "urban-studio": "urban_studio_editorial",
  "velvetica-dark-lookbook": "velvetica_dark_lookbook",
  velvetica: "velvetica_dark_lookbook",
  "dropso-editorial-dtc": "dropso_editorial_dtc",
  dropso: "dropso_editorial_dtc",
  "maison-bento": "maison_bento",
  maison: "maison_bento",
  "nars-atelier": "nars_atelier",
  nars: "nars_atelier",
  beauty: "nars_atelier",
  "brume-skincare": "brume_skincare",
  brume_skincare: "brume_skincare",
  brume: "brume_skincare",
  "accessories-bento": "maison_bento",
  accessories_bento: "maison_bento",
  "gifts-atelier": "dropso_editorial_dtc",
  gifts_atelier: "dropso_editorial_dtc",
  "watches-chronograph": "solene_3d_ring",
  watches_chronograph: "solene_3d_ring",
  "eyewear-optical": "eyewear_one_frame",
  eyewear_optical: "eyewear_one_frame",
  "bento-handbag": "handbags_pedestal",
  bento_handbag: "handbags_pedestal",
  "form-minimal": "forme_hoodies",
  form_minimal: "forme_hoodies",
  "velvetica-luxury": "velvetica_dark_lookbook",
  velvetica_luxury: "velvetica_dark_lookbook",
  "dropso-street": "dropso_editorial_dtc",
  dropso_street: "dropso_editorial_dtc",
  "soie-bento": "sole_bento",
  soie_bento: "sole_bento",
  "carry-monumental": "handbags_pedestal",
  carry_monumental: "handbags_pedestal",
  "perfume-cinematic": "nars_single_screen",
  perfume_cinematic: "nars_single_screen",
  "vision-eyewear": "eyewear_one_frame",
  vision_eyewear: "eyewear_one_frame",
  "handbag-podium": "handbags_pedestal",
  handbag_podium: "handbags_pedestal",
  "footwear-studio": "sole_bento",
  footwear_studio: "sole_bento",
  "skincare-chrome": "brume_skincare",
  skincare_chrome: "brume_skincare",
  "elan-botanical": "brume_skincare",
  elan_botanical: "brume_skincare",
  "etsy-marketplace": "cosmos_boutique",
  etsy_marketplace: "cosmos_boutique",
  "cosmos-footwear": "cosmos_footwear",
  cosmos_footwear: "cosmos_footwear",
  "streetwear-3d-slider": "streetwear_3d_slider",
  streetwear_3d_slider: "streetwear_3d_slider",
  "streetwear-3d": "streetwear_3d",
  streetwear: "streetwear_3d",
  "casual-streetwear": "streetwear_3d",
  "forme-hoodies": "forme_hoodies",
  forme: "forme_hoodies",
  hoodies: "forme_hoodies",
  hoodie: "forme_hoodies",
  "handbags-pedestal": "handbags_pedestal",
  handbags: "handbags_pedestal",
  handbag: "handbags_pedestal",
  "eyewear-one-frame": "eyewear_one_frame",
  eyewear_one_frame: "eyewear_one_frame",
  "one-frame": "eyewear_one_frame",
  "sole-bento": "sole_bento",
  sole_bento: "sole_bento",
  sole: "sole_bento",
  "atelier-editorial": "atelier_editorial",
  atelier_editorial: "atelier_editorial",
  atelier: "atelier_editorial",
  "muse-salon": "muse_salon",
  muse_salon: "muse_salon",
  muse: "muse_salon",
  "nars-single-screen": "nars_single_screen",
  nars_single_screen: "nars_single_screen",
  "cosmos-boutique": "cosmos_boutique",
  "auto-motion": "auto_motion",
  "auto-parts": "cosmos_boutique",
  auto_parts: "cosmos_boutique",
};
import { THEME_KEY_RE } from "../../../../cod-shared/i18n/content-overrides";
import { MediaKeySchema } from "@/openapi/schemas/media";

const storeLocale = z.enum(STORE_LOCALES);

/**
 * The store's whole language list. Each language once; whether the primary is
 * in it and published is checked against the primary the save leaves behind
 * (`planStoreLanguages`), since `lang` may change in the same save.
 */
const storeLanguages = z
  .array(z.object({ locale: storeLocale, published: z.boolean() }))
  .min(1)
  .max(STORE_LOCALES.length)
  .refine((rows) => new Set(rows.map((row) => row.locale)).size === rows.length, {
    message: "Each language may appear once",
  });


export const updateStoreSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  /** The storefront theme slug (e.g. theme-00, theme-01, theme-02, theme-03, theme-04, theme-05). */
  themeId: z.string().regex(THEME_KEY_RE, "Invalid theme identifier").optional(),
  storefrontTemplate: z
    .preprocess(
      (v) => (typeof v === "string" && v in STOREFRONT_TEMPLATE_ALIASES ? STOREFRONT_TEMPLATE_ALIASES[v] : v),
      z.enum(STOREFRONT_TEMPLATES),
    )
    .optional(),
  storeSector: z
    .preprocess(
      (v) => (typeof v === "string" ? resolveNichePresetKey(v) : v),
      z.enum(NICHE_PRESET_KEYS),
    )
    .optional(),
  motionMode: z
    .preprocess(
      (v) => {
        if (typeof v !== "string") return v;
        const normalized = v.trim().toLowerCase();
        return normalized in MOTION_MODE_ALIASES ? MOTION_MODE_ALIASES[normalized] : normalized;
      },
      z.enum(STOREFRONT_MOTION_MODES),
    )
    .optional(),
  /** The logo's Media Key, from a completed upload; null removes it. */
  logoKey: MediaKeySchema.nullable().optional(),
  /**
   * The storefront's custom domain (e.g. "demo.codflow.store"). Merchants
   * connect their own domain and set it here; landing page links and share
   * URLs are built from it. No scheme — https is always assumed. null clears
   * it (links fall back to the deployment's storefront URL or relative paths).
   */
  domain: z
    .string()
    .regex(/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/i, "Domain must be a valid hostname like example.com or store.example.com")
    .max(200)
    .nullable()
    .optional(),
  /** The primary language. Changing it alone also adds and publishes it. */
  lang: storeLocale.optional(),
  /** Replaces the store's languages; must publish the primary. */
  languages: storeLanguages.optional(),
  currencySymbol: z.string().min(1).max(10).optional(),
  metaTitle: z.string().max(200).nullable().optional(),
  metaDescription: z.string().max(500).nullable().optional(),
  /** The share image's Media Key, from a completed upload; null removes it. */
  ogImageKey: MediaKeySchema.nullable().optional(),
  /**
   * Shopping cart opt-in. Strictly boolean: a form posting the string "false"
   * is truthy in JS, so the schema is what has to refuse it. Omit the field to
   * leave the setting unchanged; null is not a way to say "off".
   */
  cartEnabled: z.boolean().optional(),
  /**
   * Order subtotal (DZD) at or above which delivery is free.
   * null turns the feature OFF. A minimum of 1 is deliberate: 0 would mean
   * every order ships free, which is a different intention and must be
   * expressed by setting the threshold to 1, not by a value that reads as
   * "unset". Guarding it here keeps the ambiguity out of the database.
   */
  freeShippingThreshold: z
    .number()
    .int()
    .min(1, "Threshold must be at least 1 DZD — use null to turn it off")
    .max(10_000_000)
    .nullable()
    .optional(),
  /** Which rate a basket spanning several shipping profiles pays. */
  cartShippingMode: z.enum(["highest", "default_profile"]).optional(),

  /** WhatsApp number for direct chat links. */
  whatsappNumber: z.string().max(30).optional(),
  /** Facebook page URL. */
  facebookUrl: z.string().url().max(500).optional(),
  /** Instagram profile URL. */
  instagramUrl: z.string().url().max(500).optional(),
  /** TikTok URL. */
  tiktokUrl: z.string().url().max(500).optional(),
  /** Support phone for storefront support pages. */
  supportPhone: z.string().max(30).optional(),
});

export type UpdateStoreInput = z.infer<typeof updateStoreSchema>;
