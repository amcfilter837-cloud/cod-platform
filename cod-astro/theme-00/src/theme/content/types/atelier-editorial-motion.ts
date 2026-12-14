export interface AtelierEditorialContent {
  brandName: string;
  modes: {
    editorialLabel: string;
    collectionLabel: string;
  };
  searchPlaceholder: string;
  filterAllLabel: string;
  favoritesLabel: string;
  cartLabel: string;
  colorLabel: string;
  angleLabels: {
    silhouette: string;
    leatherTexture: string;
    craftsmanship: string;
    interior: string;
    onModel: string;
  };
  editorialStoryLabel: string;
  detailsAccordionLabel: string;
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

export type AtelierEditorialMotionStrings = {
  atelierEditorialEyebrow: string;
  atelierEditorialModeEditorial: string;
  atelierEditorialModeCollection: string;
  atelierEditorialSearchPlaceholder: string;
  atelierEditorialFavoritesLabel: string;
  atelierEditorialFavoriteToggleAria: string;
  atelierEditorialAngleTexture: string;
  atelierEditorialAngleCraft: string;
  atelierEditorialAngleInterior: string;
  atelierEditorialAngleModel: string;
  atelierEditorialPrevAngleAria: string;
  atelierEditorialNextAngleAria: string;
  atelierEditorialColorwayLabel: string;
  atelierEditorialFormatLabel: string;
  atelierEditorialBundleTitle: string;
  atelierEditorialBundleSavePrefix: string;
  atelierEditorialBundleFreeShipping: string;
  atelierEditorialBundlePopular: string;
  atelierEditorialScarcityDefaultBadge: string;
  atelierEditorialScarcityCountdownLabel: string;
  atelierEditorialCraftToggle: string;
  atelierEditorialCraftLeatherLabel: string;
  atelierEditorialCraftLeatherValue: string;
  atelierEditorialCraftHardwareLabel: string;
  atelierEditorialCraftHardwareValue: string;
  atelierEditorialCraftLiningLabel: string;
  atelierEditorialCraftLiningValue: string;
  atelierEditorialCraftDeliveryLabel: string;
  atelierEditorialCraftDeliveryValue: string;
  atelierEditorialOrderCta: string;
  atelierEditorialCodNote: string;
  atelierEditorialCollectionTitle: string;
  atelierEditorialFilterAll: string;
  atelierEditorialNoMatches: string;
  atelierEditorialInspectCta: string;
};
