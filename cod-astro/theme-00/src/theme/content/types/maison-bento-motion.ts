export interface MaisonBentoContent {
  brandName: string;
  searchPlaceholder: string;
  filters: {
    allCategoriesLabel: string;
    clearFiltersLabel: string;
    colorLabel: string;
    sizeLabel: string;
  };
  viewer: {
    angles: {
      front: string;
      back: string;
      side: string;
      onModel: string;
      detail: string;
    };
    favoriteLabel: string;
    addToCartLabel: string;
    scarcityBadge: string;
  };
  feedback: {
    reviewsTitle: string;
    fitFeedbackTitle: string;
    fitTrueToSize: string;
  };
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

export type MaisonBentoMotionStrings = {
  maisonBentoEyebrow: string;
  maisonBentoAngleFront: string;
  maisonBentoAngleBack: string;
  maisonBentoAngleDetail: string;
  maisonBentoAngleSide: string;
  maisonBentoAngleOnModel: string;
  maisonBentoSearchPlaceholder: string;
  maisonBentoFavoritesLabel: string;
  maisonBentoCartLabel: string;
  maisonBentoFitFeedbackLabel: string;
  maisonBentoZoomAria: string;
  maisonBentoBundleTitle: string;
  maisonBentoSummaryTitle: string;
  maisonBentoSummaryTotal: string;
  maisonBentoSummarySaved: string;
  maisonBentoOrderCta: string;
  maisonBentoCodBadge: string;
  maisonBentoCatalogTitle: string;
  maisonBentoFilterAll: string;
  maisonBentoViewProduct: string;
  maisonBentoPrevAngleAria: string;
  maisonBentoNextAngleAria: string;
  maisonBentoFitCue: string;
  maisonBentoFabricCue: string;
  maisonBentoExchangeCue: string;
};
