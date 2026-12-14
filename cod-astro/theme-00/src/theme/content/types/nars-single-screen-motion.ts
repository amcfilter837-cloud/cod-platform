export interface NarsSingleScreenContent {
  brandName: string;
  nav: {
    shopLabel: string;
    detailsDrawerLabel: string;
    cartDrawerLabel: string;
  };
  product: {
    shadeLabel: string;
    primaryCtaLabel: string;
    galleryTitle: string;
    scarcityBadge: string;
  };
  drawers: {
    detailsTitle: string;
    cartTitle: string;
    checkoutTitle: string;
    demoCheckoutNotice: string;
    closeLabel: string;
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

export type NarsSingleScreenMotionStrings = {
  narsSingleBrandTagline: string;
  narsSingleNavDetails: string;
  narsSingleNavCart: string;
  narsSingleShadeLabel: string;
  narsSinglePrimaryCta: string;
  narsSingleAddToCart: string;
  narsSingleGalleryTitle: string;
  narsSingleDetailsDrawerTitle: string;
  narsSingleCartDrawerTitle: string;
  narsSingleCheckoutDrawerTitle: string;
  narsSingleDemoCheckoutNotice: string;
  narsSingleEmptyCart: string;
  narsSingleProceedCheckout: string;
  narsSingleScarcityBadge: string;
  narsSingleScarcityCountdownLabel: string;
  narsSingleBundlesTitle: string;
  narsSingleBundleSavePrefix: string;
  narsSingleBundlePopular: string;
  narsSingleBundleFreeShipping: string;
  narsSingleCodNote: string;
  narsSingleCloseAria: string;
  narsSingleSpecFinishLabel: string;
  narsSingleSpecFinishValue: string;
  narsSingleSpecFormulaLabel: string;
  narsSingleSpecFormulaValue: string;
  narsSingleSpecDeliveryLabel: string;
  narsSingleSpecDeliveryValue: string;
  narsSingleDemoNamePlaceholder: string;
  narsSingleDemoPhonePlaceholder: string;
  narsSingleDemoConfirmBtn: string;
  narsSingleDemoConfirmedMsg: string;
};
