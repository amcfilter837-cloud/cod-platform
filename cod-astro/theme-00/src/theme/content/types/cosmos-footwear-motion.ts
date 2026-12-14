export interface CosmosFootwearContent {
  brandName: string;
  announcementText: string;
  searchPlaceholder: string;
  allCategoriesLabel: string;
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
  sort: {
    newest: string;
    priceAsc: string;
    priceDesc: string;
  };
  actions: {
    favoritesLabel: string;
    bagLabel: string;
    addToBagLabel: string;
    closeBagLabel: string;
    bagEmptyLabel: string;
    inStockLabel: string;
    outOfStockLabel: string;
    scarcityBadge: string;
    sizeLabel: string;
    colorLabel: string;
    emptyCatalogLabel: string;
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
