import type {
  Streetwear3dSliderContent,
  Streetwear3dSliderMotionStrings,
} from "../types/streetwear-3d-slider-motion";

export const streetwear3dSliderContentAr: Streetwear3dSliderContent = {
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
    previousLabel: "السابق",
    nextLabel: "التالي",
    sizeLabel: "المقاس",
    colorLabel: "اللون",
    addToBagLabel: "ADD TO BAG",
    openCartLabel: "سلة المشتريات",
    closeCartLabel: "إغلاق السلة",
    scarcityBadge: "كمية محدودة متوفرة",
  },
  bundles: {
    title: "عروض الكميات",
    inheritLabel: "باقة افتراضية",
    customLabel: "باقة مخصصة",
    disabledLabel: "قطعة واحدة",
  },
  cod: {
    wilayaPlaceholder: "اختر الولاية (69 ولاية)",
    communePlaceholder: "اختر البلدية",
    domicileLabel: "توصيل للمنزل (Domicile)",
    stopDeskLabel: "توصيل للمكتب (Stop-Desk)",
    currencyCode: "DZD",
    phonePlaceholder: "رقم الهاتف (05 / 06 / 07)",
    invalidPhoneMessage: "يرجى إدخال رقم هاتف جزائري صحيح من 10 أرقام",
    submitOrderLabel: "تأكيد الطلب عند الاستلام",
    postOrderSummaryTitle: "ملخص طلبك",
  },
  quickBar: {
    homeLabel: "الرئيسية",
    contactLabel: "تواصل معنا",
  },
};

export const arStreetwear3dSliderMotion: Streetwear3dSliderMotionStrings = {
  swsEyebrow: streetwear3dSliderContentAr.brandName,
  swsPrevSlideLabel: streetwear3dSliderContentAr.controls.previousLabel,
  swsNextSlideLabel: streetwear3dSliderContentAr.controls.nextLabel,
  swsSizeLabel: streetwear3dSliderContentAr.controls.sizeLabel,
  swsColorwayLabel: streetwear3dSliderContentAr.controls.colorLabel,
  swsAddToBagLabel: streetwear3dSliderContentAr.controls.addToBagLabel,
  swsBagDrawerTitle: streetwear3dSliderContentAr.controls.openCartLabel,
  swsBagEmptyLabel: "سلتك فارغة حالياً",
  swsCloseBagLabel: streetwear3dSliderContentAr.controls.closeCartLabel,
  swsScarcityBadge: streetwear3dSliderContentAr.controls.scarcityBadge,
};
