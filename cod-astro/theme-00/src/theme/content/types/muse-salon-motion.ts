export interface MuseSalonContent {
  brandName: string;
  nav: {
    hair: string;
    manicure: string;
    pedicure: string;
    makeup: string;
    brows: string;
    lashes: string;
    skincare: string;
    specialists: string;
    portfolio: string;
    reviews: string;
    contacts: string;
  };
  serviceMeta: {
    durationLabel: string;
    specialistLabel: string;
    galleryLabel: string;
    bookNowLabel: string;
    scarcityBadge: string;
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

export type MuseSalonMotionStrings = {
  museSalonEyebrow: string;
  museSalonTabHair: string;
  museSalonTabManicure: string;
  museSalonTabPedicure: string;
  museSalonTabMakeup: string;
  museSalonTabBrows: string;
  museSalonTabLashes: string;
  museSalonTabSkincare: string;
  museSalonTabSpecialists: string;
  museSalonTabPortfolio: string;
  museSalonTabReviews: string;
  museSalonTabContacts: string;
  museSalonDurationLabel: string;
  museSalonDefaultDuration: string;
  museSalonSpecialistLabel: string;
  museSalonToneLabel: string;
  museSalonScarcityBadge: string;
  museSalonScarcityCountdownLabel: string;
  museSalonBundlesTitle: string;
  museSalonBundleSavePrefix: string;
  museSalonBundlePopular: string;
  museSalonBundleFreeShipping: string;
  museSalonBookCta: string;
  museSalonCodNote: string;
  museSalonPrevAngleAria: string;
  museSalonNextAngleAria: string;
  museSalonAngleResult: string;
  museSalonAngleProcess: string;
  museSalonAngleDetail: string;
  museSalonSpecialistsNote: string;
  museSalonPortfolioNote: string;
  museSalonReviewsNote: string;
  museSalonContactsNote: string;
};
