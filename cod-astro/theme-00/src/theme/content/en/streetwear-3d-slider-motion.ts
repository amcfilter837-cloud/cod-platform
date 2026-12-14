import type {
  Streetwear3dSliderContent,
  Streetwear3dSliderMotionStrings,
} from "../types/streetwear-3d-slider-motion";

export const streetwear3dSliderContentEn: Streetwear3dSliderContent = {
  brandName: "STREETWEAR",
  colorways: {
    OBSIDIAN: "OBSIDIAN",
    BONE: "BONE",
    STONE: "STONE",
    FOREST: "FOREST",
    SAND: "SAND",
    CRIMSON: "CRIMSON",
  },
  controls: {
    previousLabel: "Previous",
    nextLabel: "Next",
    sizeLabel: "Size",
    colorLabel: "Color",
    addToBagLabel: "ADD TO BAG",
    openCartLabel: "Shopping Bag",
    closeCartLabel: "Close Bag",
    scarcityBadge: "Limited drop available",
  },
  bundles: {
    title: "Quantity Bundles",
    inheritLabel: "Default Bundle",
    customLabel: "Custom Bundle",
    disabledLabel: "Single Item",
  },
  cod: {
    wilayaPlaceholder: "Select Wilaya (69 Wilayas)",
    communePlaceholder: "Select Commune",
    domicileLabel: "Home Delivery (Domicile)",
    stopDeskLabel: "Stop-Desk Pickup",
    currencyCode: "DZD",
    phonePlaceholder: "Phone number (05 / 06 / 07)",
    invalidPhoneMessage: "Please enter a valid 10-digit Algerian phone number",
    submitOrderLabel: "Confirm Cash on Delivery",
    postOrderSummaryTitle: "Order Summary",
  },
  quickBar: {
    homeLabel: "الرئيسية",
    contactLabel: "تواصل معنا",
  },
};

export const enStreetwear3dSliderMotion: Streetwear3dSliderMotionStrings = {
  swsEyebrow: streetwear3dSliderContentEn.brandName,
  swsPrevSlideLabel: streetwear3dSliderContentEn.controls.previousLabel,
  swsNextSlideLabel: streetwear3dSliderContentEn.controls.nextLabel,
  swsSizeLabel: streetwear3dSliderContentEn.controls.sizeLabel,
  swsColorwayLabel: streetwear3dSliderContentEn.controls.colorLabel,
  swsAddToBagLabel: streetwear3dSliderContentEn.controls.addToBagLabel,
  swsBagDrawerTitle: streetwear3dSliderContentEn.controls.openCartLabel,
  swsBagEmptyLabel: "Your bag is currently empty",
  swsCloseBagLabel: streetwear3dSliderContentEn.controls.closeCartLabel,
  swsScarcityBadge: streetwear3dSliderContentEn.controls.scarcityBadge,
};
