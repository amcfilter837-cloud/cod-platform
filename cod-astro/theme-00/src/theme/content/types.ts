/**
 * StoreFront Content Type
 *
 * One flat record composed from the per-area slices in `./types/`.
 *
 * A `type` (not an `interface`) on purpose: object-literal types get an
 * implicit index signature, so the pack is assignable to the theme contract's
 * `Record<string, string>` content without a cast (Phase 5, slice 15 §10).
 */
import type { HomeStrings } from "./types/home";
import type { LayoutStrings } from "./types/layout";
import type { OrderFormStrings } from "./types/order-form";
import type { OrderSummaryStrings } from "./types/order-summary";
import type { CouponStrings } from "./types/coupon";
import type { OtpStrings } from "./types/otp";
import type { WhatsappWidgetStrings } from "./types/whatsapp-widget";
import type { CartStrings } from "./types/cart";
import type { ReviewsStrings } from "./types/reviews";
import type { OffersStrings } from "./types/offers";
import type { ThankYouStrings } from "./types/thank-you";
import type { StatesStrings } from "./types/states";
import type { MiscStrings } from "./types/misc";
import type { ProductStrings } from "./types/product";
import type { ListingStrings } from "./types/listing";
import type { TrackOrderStrings } from "./types/track-order";
import type { ContactStrings } from "./types/contact";
import type { ExchangeStrings } from "./types/exchange";
import type { SoleneMotionStrings } from "./types/solene-motion";
import type { VelvetBoxMotionStrings } from "./types/velvet-box-motion";
import type { UrbanStudioMotionStrings } from "./types/urban-studio-motion";
import type { VelveticaMotionStrings } from "./types/velvetica-motion";
import type { TrousseauMotionStrings } from "./types/trousseau-motion";
import type { DropsoMotionStrings } from "./types/dropso-motion";
import type { AppliancesMotionStrings } from "./types/appliances-motion";
import type { EditorialMotionStrings } from "./types/editorial-motion";
import type { SkincareMotionStrings } from "./types/skincare-motion";
import type { NailsMotionStrings } from "./types/nails-motion";
import type { FitnessMotionStrings } from "./types/fitness-motion";
import type { MaisonBentoMotionStrings } from "./types/maison-bento-motion";
import type { NarsAtelierMotionStrings } from "./types/nars-atelier-motion";
import type { Streetwear3dMotionStrings } from "./types/streetwear-3d-motion";
import type { FormeHoodiesMotionStrings } from "./types/forme-hoodies-motion";
import type { HandbagsPedestalMotionStrings } from "./types/handbags-pedestal-motion";
import type { EyewearOneFrameMotionStrings } from "./types/eyewear-one-frame-motion";
import type { SoleBentoMotionStrings } from "./types/sole-bento-motion";
import type { AtelierEditorialMotionStrings } from "./types/atelier-editorial-motion";
import type { MuseSalonMotionStrings } from "./types/muse-salon-motion";
import type { NarsSingleScreenMotionStrings } from "./types/nars-single-screen-motion";
import type { Streetwear3dSliderMotionStrings } from "./types/streetwear-3d-slider-motion";
import type { CosmosFootwearMotionStrings } from "./types/cosmos-footwear-motion";
import type { BrumeSkincareMotionStrings } from "./types/brume-skincare-motion";

export type StoreFrontContent = HomeStrings &
  LayoutStrings &
  OrderFormStrings &
  OrderSummaryStrings &
  CouponStrings &
  OtpStrings &
  WhatsappWidgetStrings &
  CartStrings &
  ReviewsStrings &
  OffersStrings &
  ThankYouStrings &
  StatesStrings &
  MiscStrings &
  ProductStrings &
  ListingStrings &
  TrackOrderStrings &
  ContactStrings &
  ExchangeStrings &
  SoleneMotionStrings &
  VelvetBoxMotionStrings &
  UrbanStudioMotionStrings &
  VelveticaMotionStrings &
  TrousseauMotionStrings &
  DropsoMotionStrings &
  AppliancesMotionStrings &
  EditorialMotionStrings &
  SkincareMotionStrings &
  NailsMotionStrings &
  FitnessMotionStrings &
  MaisonBentoMotionStrings &
  NarsAtelierMotionStrings &
  Streetwear3dMotionStrings &
  FormeHoodiesMotionStrings &
  HandbagsPedestalMotionStrings &
  EyewearOneFrameMotionStrings &
  SoleBentoMotionStrings &
  AtelierEditorialMotionStrings &
  MuseSalonMotionStrings &
  NarsSingleScreenMotionStrings &
  Streetwear3dSliderMotionStrings &
  CosmosFootwearMotionStrings &
  BrumeSkincareMotionStrings;
