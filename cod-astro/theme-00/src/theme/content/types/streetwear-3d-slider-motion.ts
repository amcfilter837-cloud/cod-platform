export interface Streetwear3dSliderContent {
  brandName: string;
  eyebrow: string;
  prevSlideLabel: string;
  nextSlideLabel: string;
  sizeLabel: string;
  colorwayLabel: string;
  addToBagLabel: string;
  bagDrawerTitle: string;
  bagEmptyLabel: string;
  closeBagLabel: string;
  scarcityBadge: string;
  colorways: {
    obsidian: string;
    bone: string;
    stone: string;
    forest: string;
    sand: string;
    crimson: string;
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
