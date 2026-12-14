export interface BrumeSkincareContent {
  brandName: string;
  announcementText: string;
  header: {
    bagLabel: string;
    menuLabel: string;
  };
  slots: {
    faceSerum: string;
    faceCream: string;
    cleanser: string;
    faceMoisturizer: string;
    facialOil: string;
    bodyLotion: string;
  };
  showcase: {
    addToBagLabel: string;
    playLabel: string;
    pauseLabel: string;
    scarcityBadge: string;
  };
  drawer: {
    title: string;
    closeLabel: string;
    freeDeliveryThresholdLabel: string;
    subtotalLabel: string;
    shippingLabel: string;
    taxLabel: string;
    checkoutLabel: string;
    viewBagLabel: string;
    removeLabel: string;
    emptyCartLabel: string;
    demoCheckoutNotice: string;
  };
  editorial: {
    philosophyTitle: string;
    ingredientStandardsTitle: string;
    routineRecommendationsTitle: string;
    featuredCollectionsTitle: string;
    productInfoTitle: string;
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

export type BrumeSkincareMotionStrings = {
  brumeAnnouncementText: string;
  brumeMenuLabel: string;
  brumeSlotFaceSerum: string;
  brumeSlotFaceCream: string;
  brumeSlotCleanser: string;
  brumeSlotFaceMoisturizer: string;
  brumeSlotFacialOil: string;
  brumeSlotBodyLotion: string;
  brumeAddToBagLabel: string;
  brumePlayLabel: string;
  brumePauseLabel: string;
  brumeBagLabel: string;
  brumeCloseBagLabel: string;
  brumeViewBagLabel: string;
  brumeCheckoutLabel: string;
  brumeRemoveLabel: string;
  brumeBagEmptyLabel: string;
  brumeFreeDeliveryUnlocked: string;
  brumeFreeDeliveryRemaining: string;
  brumeDemoCheckoutDisclosure: string;
  brumeScarcityBadge: string;
  brumeSubtotalLabel: string;
  brumeShippingLabel: string;
  brumeTaxLabel: string;
  brumePhilosophyTitle: string;
  brumePhilosophyBody: string;
  brumeIngredientsTitle: string;
  brumeIngredientsBody: string;
  brumeRoutineTitle: string;
  brumeRoutineBody: string;
  brumeCollectionsTitle: string;
  brumeProductInfoTitle: string;
};
