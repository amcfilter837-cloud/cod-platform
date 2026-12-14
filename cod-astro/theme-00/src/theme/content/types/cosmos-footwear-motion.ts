export interface CosmosFootwearContent {
  brandFallbackName: string;
  announcementFallback: string;
  header: {
    searchPlaceholder: string;
    accountLabel: string;
    favoritesLabel: string;
    cartLabel: string;
  };
  megaMenu: {
    men: string;
    women: string;
    kids: string;
    sneakers: string;
    boots: string;
    classicShoes: string;
    sandals: string;
    newArrivals: string;
    sale: string;
  };
  sections: {
    featuredCollectionsTitle: string;
    newArrivalsTitle: string;
    bestSellersTitle: string;
    discountedTitle: string;
    seasonalCollectionsTitle: string;
  };
  product: {
    colorLabel: string;
    sizeLabel: string;
    inStockLabel: string;
    outOfStockLabel: string;
    addToCartLabel: string;
    favoriteToggleLabel: string;
    sortLabel: string;
    filterResetLabel: string;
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

export type CosmosFootwearMotionStrings = {
  cfAnnouncementText: string;
  cfSearchPlaceholder: string;
  cfAllCategoriesLabel: string;
  cfMenuMen: string;
  cfMenuWomen: string;
  cfMenuKids: string;
  cfMenuSneakers: string;
  cfMenuBoots: string;
  cfMenuClassicShoes: string;
  cfMenuSandals: string;
  cfMenuNewArrivals: string;
  cfMenuSale: string;
  cfSortNewest: string;
  cfSortPriceAsc: string;
  cfSortPriceDesc: string;
  cfFavoritesLabel: string;
  cfBagLabel: string;
  cfAddToBagLabel: string;
  cfCloseBagLabel: string;
  cfBagEmptyLabel: string;
  cfInStockLabel: string;
  cfOutOfStockLabel: string;
  cfScarcityBadge: string;
  cfSizeLabel: string;
  cfColorLabel: string;
  cfEmptyCatalogLabel: string;
};
