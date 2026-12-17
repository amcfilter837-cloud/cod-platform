/**
 * Content pack types - order-form (split from types.ts).
 *
 * Groups: order-form.
 */

export type OrderFormStrings = {
  orderCta: string;
  orderCtaSubtext: string;
  formTitle: string;
  formDeliverySection: string;
  formNameLabel: string;
  formPhoneLabel: string;
  formPhoneInvalid: string;
  formWilayaLabel: string;
  formCommuneLabel: string;
  formCommunePlaceholder: string;
  formCommuneLoading: string;
  formCommuneDisabled: string;
  formAddressLabel: string;
  formAddressPlaceholder: string;
  formDeliveryLabel: string;
  formHomeDelivery: string;
  formStopDesk: string;
  formNotesLabel: string;
  formNotesPlaceholder: string;
  /** Email row — rendered only when the merchant enables the field. */
  formEmailLabel: string;
  formEmailPlaceholder: string;
  /** Shown under a required dropdown the shopper submitted without answering. */
  formRequiredField: string;
  /** Shown above the form when the order could not be sent and nothing in it is to blame. */
  formSubmitFailed: string;
  /** The same, with the reference the shopper can quote to the store: `{reference}`. */
  formSubmitFailedReference: string;
  /** Under a field the server refused for a reason the shopper can fix by checking it. */
  formFieldInvalid: string;
  /** Above the form when fields are marked to fix. */
  formFixFields: string;
  /** A product is not available in the quantity asked; the named form takes `{product}`. */
  formOutOfStock: string;
  formOutOfStockNamed: string;
  /** A product can no longer be ordered; the named form takes `{product}`. */
  formProductUnavailable: string;
  formProductUnavailableNamed: string;
  /** The store does not deliver this way to this place. */
  formDeliveryUnavailable: string;
  /** The bot check did not finish or expired. */
  formBotCheckFailed: string;
  /** The phone code is missing, wrong or expired. */
  formPhoneNotVerified: string;
  formSubmit: string;
  formSubmitWithTotal: string;
  formSubmitting: string;
  formConfirmNote: string;
  stepCustomerInfo: string;
  stepDeliveryInfo: string;
  stepOrderSummary: string;
  formNoPrepayPromise: string;
  sizeGuideBtn: string;
  sizeGuideTitle: string;
  sizeGuideNote: string;
  sizeGuideMen: string;
  sizeGuideWomen: string;
  sizeGuideKids: string;
  sizeGuideShoes: string;
  lpBestSellerPill: string;
  lpSavePrefix: string;
  lpValueDelivery: string;
  lpValueCod: string;
  lpValueExchange: string;
  lpBundleOne: string;
  lpBundleTwo: string;
  lpBundleTwoBadge: string;
  lpBundleThree: string;
  lpBundleThreeBadge: string;
  lpScarcityText: string;
  lpCompareTitle: string;
  lpCompareUs: string;
  lpCompareOthers: string;
  lpBoxSpecsTitle: string;
  lpRatingSummaryTitle: string;
  lpVerifiedBuyer: string;
  lpShareLabel: string;
  lpStickyOrderNow: string;
  lpTrustCod: string;
  lpTrustInspect: string;
  lpTrustConfirm24h: string;
  summaryUnitPriceLabel: string;
  summaryOfferDiscountLabel: string;
  railEyebrow: string;
  railHeadline: string;
  railFabricDefault: string;
  railQuickViewOrderCta: string;
  railQuickViewAddCart: string;
  railQuickViewOutOfStock: string;
  railBackToRail: string;
  railColorVariantsLabel: string;
  railShopCollectionCta: string;
  railPiecesUnit: string;
  railSwipeFrontHint: string;
  railSwipeBackHint: string;
  railAddingLabel: string;
  railAddedLabel: string;
  railChestLabel: string;
  railLengthLabel: string;
  railUnitCm: string;
  auraStageEyebrow: string;
  auraStageHeadline: string;
  auraModeLineup: string;
  auraModeSolo: string;
  auraAutoPlayOn: string;
  auraAutoPlayOff: string;
  auraOrderCta: string;
  auraPrevAria: string;
  auraNextAria: string;
  lookbookTitle: string;
  lookbookSubtitle: string;
  lookbookPrefix: string;
  lookbookInThisLook: string;
  lookbookOrderBundleCta: string;
  lookbookPrevAria: string;
  lookbookNextAria: string;
  staircaseViewDetails: string;
  staircasePrevAria: string;
  staircaseNextAria: string;
  staircaseCloseQuickShop: string;
  staircaseSizeLabel: string;
  staircaseSpecsToggle: string;
  staircaseOrderCta: string;
  lpScarcityDefaultLabel: string;
  lpScarcityEndsIn: string;
  codConfirmTitle: string;
  codConfirmSubtitle: string;
  codConfirmOrderRef: string;
  codConfirmWilaya: string;
  codConfirmDeliveryMode: string;
  codConfirmOptions: string;
  codConfirmTotal: string;
  codConfirmOrderAnother: string;
  codConfirmBackToStore: string;
  lpHeroOrderCta: string;
  formHomeDeliverySub: string;
  formStopDeskSub: string;
  deliveryWilayaHint: string;
  lpStoryEyebrow: string;
  lpStoryTitle: string;
  lpStoryProblemBadge: string;
  lpStoryProblemTitle: string;
  lpStoryProblemDesc: string;
  lpStorySolutionBadge: string;
  lpStorySolutionTitle: string;
  lpStorySolutionDesc: string;
  lpBenefit1Title: string;
  lpBenefit1Desc: string;
  lpBenefit2Title: string;
  lpBenefit2Desc: string;
  lpBenefit3Title: string;
  lpBenefit3Desc: string;
  lpGuaranteeTitle: string;
  lpGuaranteeSubtitle: string;
  lpGuaranteeCodTitle: string;
  lpGuaranteeCodDesc: string;
  lpGuaranteeCallTitle: string;
  lpGuaranteeCallDesc: string;
  lpGuaranteePolicyTitle: string;
  lpGuaranteePolicyDesc: string;
  lpGuaranteePolicyLink: string;
  lpObjectionFaqTitle: string;
  lpFaqCodQ: string;
  lpFaqCodA: string;
  lpFaqDeliveryQ: string;
  lpFaqDeliveryA: string;
  lpFaqConfirmQ: string;
  lpFaqConfirmA: string;
  lpFaqPolicyQ: string;
  lpFaqPolicyA: string;
  waOrderCta: string;
  waOrderGreeting: string;
  waOrderProductLabel: string;
  waOrderBundleLabel: string;
  waOrderDeliveryLabel: string;
  waOrderWilayaLabel: string;
  waOrderTotalLabel: string;
};
