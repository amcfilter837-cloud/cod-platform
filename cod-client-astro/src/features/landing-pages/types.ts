import type { LandingBuilderDocument } from "../../../../cod-shared/landing-pages/builder";

/**
 * The part of a page's tracking that a list row or a badge needs — everything
 * except the credential. Widened by `LandingPageTracking` for the edit dialog.
 */
export interface LandingPageTrackingSummary {
  pixelId: string;
  conversionEvent: "Lead" | "Purchase" | "Purchase_Confirmed" | "Purchase_Delivered";
  enabled: boolean;
  testMode: boolean;
}

export interface LandingPageImage {
  id: string;
  landingPageId: string;
  key: string;
  url: string;
  altText: string | null;
  source: "upload" | "ai";
  position: number;
  width: number | null;
  height: number | null;
  createdAt: string;
}

export type LandingPageStatus = "draft" | "published" | "archived";

export interface LandingPageProductRef {
  id: string;
  name: string;
  handle: string;
  price: number;
  inventory?: number | null;
  reservedQuantity?: number | null;
}

export interface LandingPage {
  id: string;
  slug: string;
  name: string;
  productId: string;
  status: LandingPageStatus;
  imageGap: number;
  metaTitle: string | null;
  metaDescription: string | null;
  /** Server-resolved shareable URL (store domain or deployment fallback). */
  publicUrl: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  images: LandingPageImage[];
  product: LandingPageProductRef | null;
  builderConfig?: LandingBuilderDocument | null;
  metaPixelId?: string | null;
  tiktokPixelId?: string | null;
  navigationMode?: "full_store" | "focused_funnel";
  showOnStoreHome?: boolean;
  homeDisplayOrder?: number;
  sectorKey?: string;
  stockSyncPolicy?: "realtime_variant";
}

export interface LandingPageListItem {
  id: string;
  slug: string;
  name: string;
  status: "draft" | "published" | "archived";
  productId: string;
  productName: string | null;
  productHandle: string | null;
  imageCount: number;
  publicUrl: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** This page's own pixel, or null when it inherits the store's. Never the token. */
  tracking: LandingPageTrackingSummary | null;
}

export interface CreateLandingPageInput {
  name: string;
  slug?: string;
  productId: string;
  builderConfig?: LandingBuilderDocument | null;
}

export interface UpdateLandingPageInput {
  name?: string;
  slug?: string;
  imageGap?: number;
  metaTitle?: string | null;
  metaDescription?: string | null;
  builderConfig?: LandingBuilderDocument | null;
  metaPixelId?: string | null;
  metaCapiToken?: string | null;
  tiktokPixelId?: string | null;
  tiktokAccessToken?: string | null;
  navigationMode?: "full_store" | "focused_funnel";
  showOnStoreHome?: boolean;
  homeDisplayOrder?: number;
  sectorKey?: string;
  stockSyncPolicy?: "realtime_variant";
}

/** A completed upload, by its Media Key; its size comes from the upload. */
export interface SaveLandingPageImageInput {
  mediaKey: string;
  altText?: string | null;
  position?: number;
}

/**
 * A landing page's own Meta Pixel + Conversions API configuration, which
 * REPLACES the store's for that page. Absent (null) for a page that inherits
 * the store pixel — the default for every page.
 */
export interface LandingPageTracking extends LandingPageTrackingSummary {
  id: string;
  landingPageId: string;
  adAccountName: string | null;
  /** Last four characters only — the token itself never leaves the server. */
  accessTokenMasked: string;
  testEventCode: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SaveLandingPageTrackingInput {
  pixelId: string;
  /** Required when creating; empty on an update keeps the stored token. */
  accessToken?: string;
  adAccountName?: string | null;
  testEventCode?: string | null;
  conversionEvent: "Purchase" | "Purchase_Confirmed" | "Purchase_Delivered" | "Lead";
  testMode?: boolean;
  enabled?: boolean;
}

/**
 * The most recent Conversions API attempt for an order this page produced.
 * Proof that a campaign is reporting — including Meta's own message when it
 * is not.
 */
export interface LandingPageTrackingActivity {
  eventName: string;
  stage: string;
  status: string;
  pixelId: string | null;
  error: string | null;
  sentAt: string;
}

/** What the tracking panel reads: the configuration and the proof. */
export interface LandingPageTrackingState {
  config: LandingPageTracking | null;
  lastEvent: LandingPageTrackingActivity | null;
}

export type Dialect = "dz_darija" | "ar_fusha" | "fr";

export interface AiGenerateLandingPageInput {
  productName: string;
  priceDzd?: number | string;
  targetAudience?: string;
  keyBenefits?: string;
  dialect: Dialect;
}

export interface GeneratedLandingPageDocument {
  version: 1;
  dialect: Dialect;
  productName: string;
  headline: string;
  subheadline: string;
  problemSolution: {
    problem: string;
    solution: string;
  };
  benefits: Array<{ title: string; description: string; icon?: string }>;
  urgencyOffer: {
    badge: string;
    title: string;
    timerText: string;
    discountNote: string;
    ctaButton: string;
  };
  testimonials: Array<{ name: string; location: string; rating: number; comment: string }>;
  faq: Array<{ question: string; answer: string }>;
  seo: {
    metaTitle: string;
    metaDescription: string;
  };
  sections: Array<{
    id: string;
    type: string;
    props: Record<string, unknown>;
  }>;
}

export interface AbTestFunnelMetrics {
  view: number;
  motion_interact: number;
  phone_start: number;
  purchase: number;
}

export interface AbTestItem {
  id: string;
  store_id: string;
  target_type: "storefront" | "landing_page";
  target_id: string | null;
  variant_a_template: string;
  variant_b_template: string;
  traffic_split: number;
  status: "active" | "completed";
  winner_template: string | null;
  created_at: string;
  metrics: Record<string, AbTestFunnelMetrics>;
}

export interface CreateAbTestInput {
  target_type: "storefront" | "landing_page";
  target_id?: string | null;
  variant_a_template: string;
  variant_b_template: string;
  traffic_split?: number;
}

