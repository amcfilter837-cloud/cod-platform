export interface StorefrontHomeSectionsLocale {
  nicheFilter: {
    eyebrow: string;
    allLabel: string;
    labels: Record<string, string>;
  };
  categoriesSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    allLabel: string;
    countSuffix: string;
  };
  bestSellersSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    addToBagLabel: string;
    quickOrderLabel: string;
    currencyCode: "DZD";
    bundleBadgeLabel: string;
  };
  emptyStoreBanner: {
    title: string;
    description: string;
    ctaLabel: string;
  };
}
