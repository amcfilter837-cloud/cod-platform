export interface Streetwear3dSliderContent {
  brandName: string;
  colorways: {
    OBSIDIAN: string;
    BONE: string;
    STONE: string;
    FOREST: string;
    SAND: string;
    CRIMSON: string;
  };
  controls: {
    previousLabel: string;
    nextLabel: string;
    sizeLabel: string;
    colorLabel: string;
    addToBagLabel: string;
    openCartLabel: string;
    closeCartLabel: string;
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

export type Streetwear3dSliderMotionStrings = {
  swsEyebrow: string;
  swsPrevSlideLabel: string;
  swsNextSlideLabel: string;
  swsSizeLabel: string;
  swsColorwayLabel: string;
  swsAddToBagLabel: string;
  swsBagDrawerTitle: string;
  swsBagEmptyLabel: string;
  swsCloseBagLabel: string;
  swsScarcityBadge: string;
};
