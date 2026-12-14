export interface SoleBentoContent {
  brandName: string;
  searchPlaceholder: string;
  favoritesLabel: string;
  cartLabel: string;
  sizeLabel: string;
  colorLabel: string;
  angleLabels: {
    front: string;
    back: string;
    onModel: string;
    macro: string;
  };
  fullscreenLabel: string;
  exitFullscreenLabel: string;
  expandSpecsLabel: string;
  reviewsTabLabel: string;
  scarcityBadge: string;
  bundles: {
    title: string;
    inheritLabel: string;
    customLabel: string;
    disabledLabel: string;
  };
  cod: {
    wilayaPlaceholder: string;
    communePlaceholder: string;
    domicileLabel: string;
    stopDeskLabel: string;
    currencyCode: "DZD";
    phonePlaceholder: string;
    invalidPhoneMessage: string;
    submitOrderLabel: string;
    postOrderSummaryTitle: string;
  };
  quickBar: {
    homeLabel: string;
    contactLabel: string;
  };
}

export type SoleBentoMotionStrings = {
  soleBentoNavSearchPlaceholder: string;
  soleBentoNavFavoritesLabel: string;
  soleBentoNavOrderBtn: string;
  soleBentoEyebrow: string;
  soleBentoRatingLabel: string;
  soleBentoReviewsTrigger: string;
  soleBentoColorwayLabel: string;
  soleBentoSizeLabel: string;
  soleBentoBundleTitle: string;
  soleBentoBundleSavePrefix: string;
  soleBentoBundleFreeShipping: string;
  soleBentoBundlePopular: string;
  soleBentoSpecsToggle: string;
  soleBentoSpecUpperLabel: string;
  soleBentoSpecUpperValue: string;
  soleBentoSpecSoleLabel: string;
  soleBentoSpecSoleValue: string;
  soleBentoSpecWeightLabel: string;
  soleBentoSpecWeightValue: string;
  soleBentoSpecOriginLabel: string;
  soleBentoSpecOriginValue: string;
  soleBentoOrderCta: string;
  soleBentoCodBadge: string;
  soleBentoAngleSide: string;
  soleBentoAngleThreeQuarter: string;
  soleBentoAngleHeel: string;
  soleBentoAngleMacro: string;
  soleBentoMacroZoomOn: string;
  soleBentoMacroZoomOff: string;
  soleBentoFullscreenOpen: string;
  soleBentoFullscreenClose: string;
  soleBentoPrevAngleAria: string;
  soleBentoNextAngleAria: string;
  soleBentoCarouselTitle: string;
  soleBentoFilterAll: string;
  soleBentoNoMatches: string;
  soleBentoReviewsDrawerTitle: string;
  soleBentoReviewsEmpty: string;
  soleBentoReviewsCloseAria: string;
  soleBentoScarcityDefaultBadge: string;
  soleBentoScarcityCountdownLabel: string;
  soleBentoFavoriteToggleAria: string;
};
