export interface BrumeSkincareContent {
  brandName: string;
  announcementText: string;
  menuLabel: string;
  slots: {
    faceSerum: string;
    faceCream: string;
    cleanser: string;
    faceMoisturizer: string;
    facialOil: string;
    bodyLotion: string;
  };
  controls: {
    addToBagLabel: string;
    playLabel: string;
    pauseLabel: string;
    bagLabel: string;
    closeBagLabel: string;
    viewBagLabel: string;
    checkoutLabel: string;
    removeLabel: string;
    bagEmptyLabel: string;
    freeDeliveryUnlocked: string;
    freeDeliveryRemaining: string;
    demoCheckoutDisclosure: string;
    scarcityBadge: string;
    subtotalLabel: string;
    shippingLabel: string;
    taxLabel: string;
  };
  editorial: {
    philosophyTitle: string;
    philosophyBody: string;
    ingredientsTitle: string;
    ingredientsBody: string;
    routineTitle: string;
    routineBody: string;
    collectionsTitle: string;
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
