/**
 * How the editor groups this theme's words: one group per area file, in the
 * order a shopper meets them, so a key is found where its file sits. The
 * words for screen readers (`aria…`) are grouped apart, whichever file holds
 * them.
 */
import type { ContentGroup } from "@wocart/theme";
import { arCart } from "./ar/cart";
import { arContact } from "./ar/contact";
import { arCoupon } from "./ar/coupon";
import { arHome } from "./ar/home";
import { arLayout } from "./ar/layout";
import { arListing } from "./ar/listing";
import { arMisc } from "./ar/misc";
import { arOffers } from "./ar/offers";
import { arOrderForm } from "./ar/order-form";
import { arOrderSummary } from "./ar/order-summary";
import { arOtp } from "./ar/otp";
import { arProduct } from "./ar/product";
import { arReviews } from "./ar/reviews";
import { arStates } from "./ar/states";
import { arThankYou } from "./ar/thank-you";
import { arTrackOrder } from "./ar/track-order";
import { arExchange } from "./ar/exchange";
import { arWhatsappWidget } from "./ar/whatsapp-widget";
import { arSoleneMotion } from "./ar/solene-motion";
import { arVelvetBoxMotion } from "./ar/velvet-box-motion";
import { arUrbanStudioMotion } from "./ar/urban-studio-motion";
import { arVelveticaMotion } from "./ar/velvetica-motion";
import { arTrousseauMotion } from "./ar/trousseau-motion";
import { arDropsoMotion } from "./ar/dropso-motion";
import { arAppliancesMotion } from "./ar/appliances-motion";
import { arEditorialMotion } from "./ar/editorial-motion";
import { arSkincareMotion } from "./ar/skincare-motion";
import { arNailsMotion } from "./ar/nails-motion";
import { arFitnessMotion } from "./ar/fitness-motion";
import { arMaisonBentoMotion } from "./ar/maison-bento-motion";
import { arNarsAtelierMotion } from "./ar/nars-atelier-motion";
import { arStreetwear3dMotion } from "./ar/streetwear-3d-motion";
import { arFormeHoodiesMotion } from "./ar/forme-hoodies-motion";
import { arHandbagsPedestalMotion } from "./ar/handbags-pedestal-motion";
import { arEyewearOneFrameMotion } from "./ar/eyewear-one-frame-motion";
import { arSoleBentoMotion } from "./ar/sole-bento-motion";
import { arAtelierEditorialMotion } from "./ar/atelier-editorial-motion";
import { arMuseSalonMotion } from "./ar/muse-salon-motion";
import { arNarsSingleScreenMotion } from "./ar/nars-single-screen-motion";
import { arStreetwear3dSliderMotion } from "./ar/streetwear-3d-slider-motion";
import { arCosmosFootwearMotion } from "./ar/cosmos-footwear-motion";
import { arBrumeSkincareMotion } from "./ar/brume-skincare-motion";
import { enCart } from "./en/cart";
import { enContact } from "./en/contact";
import { enCoupon } from "./en/coupon";
import { enHome } from "./en/home";
import { enLayout } from "./en/layout";
import { enListing } from "./en/listing";
import { enMisc } from "./en/misc";
import { enOffers } from "./en/offers";
import { enOrderForm } from "./en/order-form";
import { enOrderSummary } from "./en/order-summary";
import { enOtp } from "./en/otp";
import { enProduct } from "./en/product";
import { enReviews } from "./en/reviews";
import { enStates } from "./en/states";
import { enThankYou } from "./en/thank-you";
import { enTrackOrder } from "./en/track-order";
import { enExchange } from "./en/exchange";
import { enWhatsappWidget } from "./en/whatsapp-widget";
import { enSoleneMotion } from "./en/solene-motion";
import { enVelvetBoxMotion } from "./en/velvet-box-motion";
import { enUrbanStudioMotion } from "./en/urban-studio-motion";
import { enVelveticaMotion } from "./en/velvetica-motion";
import { enTrousseauMotion } from "./en/trousseau-motion";
import { enDropsoMotion } from "./en/dropso-motion";
import { enAppliancesMotion } from "./en/appliances-motion";
import { enEditorialMotion } from "./en/editorial-motion";
import { enSkincareMotion } from "./en/skincare-motion";
import { enNailsMotion } from "./en/nails-motion";
import { enFitnessMotion } from "./en/fitness-motion";
import { enMaisonBentoMotion } from "./en/maison-bento-motion";
import { enNarsAtelierMotion } from "./en/nars-atelier-motion";
import { enStreetwear3dMotion } from "./en/streetwear-3d-motion";
import { enFormeHoodiesMotion } from "./en/forme-hoodies-motion";
import { enHandbagsPedestalMotion } from "./en/handbags-pedestal-motion";
import { enEyewearOneFrameMotion } from "./en/eyewear-one-frame-motion";
import { enSoleBentoMotion } from "./en/sole-bento-motion";
import { enAtelierEditorialMotion } from "./en/atelier-editorial-motion";
import { enMuseSalonMotion } from "./en/muse-salon-motion";
import { enNarsSingleScreenMotion } from "./en/nars-single-screen-motion";
import { enStreetwear3dSliderMotion } from "./en/streetwear-3d-slider-motion";
import { enCosmosFootwearMotion } from "./en/cosmos-footwear-motion";
import { enBrumeSkincareMotion } from "./en/brume-skincare-motion";
import { frCart } from "./fr/cart";
import { frContact } from "./fr/contact";
import { frCoupon } from "./fr/coupon";
import { frHome } from "./fr/home";
import { frLayout } from "./fr/layout";
import { frListing } from "./fr/listing";
import { frMisc } from "./fr/misc";
import { frOffers } from "./fr/offers";
import { frOrderForm } from "./fr/order-form";
import { frOrderSummary } from "./fr/order-summary";
import { frOtp } from "./fr/otp";
import { frProduct } from "./fr/product";
import { frReviews } from "./fr/reviews";
import { frStates } from "./fr/states";
import { frThankYou } from "./fr/thank-you";
import { frTrackOrder } from "./fr/track-order";
import { frExchange } from "./fr/exchange";
import { frWhatsappWidget } from "./fr/whatsapp-widget";
import { frSoleneMotion } from "./fr/solene-motion";
import { frVelvetBoxMotion } from "./fr/velvet-box-motion";
import { frUrbanStudioMotion } from "./fr/urban-studio-motion";
import { frVelveticaMotion } from "./fr/velvetica-motion";
import { frTrousseauMotion } from "./fr/trousseau-motion";
import { frDropsoMotion } from "./fr/dropso-motion";
import { frAppliancesMotion } from "./fr/appliances-motion";
import { frEditorialMotion } from "./fr/editorial-motion";
import { frSkincareMotion } from "./fr/skincare-motion";
import { frNailsMotion } from "./fr/nails-motion";
import { frFitnessMotion } from "./fr/fitness-motion";
import { frMaisonBentoMotion } from "./fr/maison-bento-motion";
import { frNarsAtelierMotion } from "./fr/nars-atelier-motion";
import { frStreetwear3dMotion } from "./fr/streetwear-3d-motion";
import { frFormeHoodiesMotion } from "./fr/forme-hoodies-motion";
import { frHandbagsPedestalMotion } from "./fr/handbags-pedestal-motion";
import { frEyewearOneFrameMotion } from "./fr/eyewear-one-frame-motion";
import { frSoleBentoMotion } from "./fr/sole-bento-motion";
import { frAtelierEditorialMotion } from "./fr/atelier-editorial-motion";
import { frMuseSalonMotion } from "./fr/muse-salon-motion";
import { frNarsSingleScreenMotion } from "./fr/nars-single-screen-motion";
import { frStreetwear3dSliderMotion } from "./fr/streetwear-3d-slider-motion";
import { frCosmosFootwearMotion } from "./fr/cosmos-footwear-motion";
import { frBrumeSkincareMotion } from "./fr/brume-skincare-motion";

type Packs = readonly [object, object, object];

const SCREEN_READER = /^aria[A-Z]/;

const keysOf = (packs: Packs): string[] => [...new Set(packs.flatMap((pack) => Object.keys(pack)))];

const AREAS: readonly [key: string, ar: string, fr: string, en: string, packs: Packs][] = [
  ["layout", "رأس الصفحة والتذييل", "En-tête et pied de page", "Header and footer", [arLayout, frLayout, enLayout]],
  ["home", "الصفحة الرئيسية", "Page d’accueil", "Home page", [arHome, frHome, enHome]],
  ["listing", "قوائم المنتجات", "Listes de produits", "Product lists", [arListing, frListing, enListing]],
  ["product", "صفحة المنتج", "Page produit", "Product page", [arProduct, frProduct, enProduct]],
  ["offers", "العروض", "Offres", "Offers", [arOffers, frOffers, enOffers]],
  ["reviews", "التقييمات", "Avis", "Reviews", [arReviews, frReviews, enReviews]],
  ["cart", "السلة", "Panier", "Cart", [arCart, frCart, enCart]],
  ["order-form", "استمارة الطلب", "Formulaire de commande", "Order form", [arOrderForm, frOrderForm, enOrderForm]],
  ["order-summary", "ملخص الطلب", "Récapitulatif de commande", "Order summary", [arOrderSummary, frOrderSummary, enOrderSummary]],
  ["coupon", "أكواد التخفيض", "Codes promo", "Discount codes", [arCoupon, frCoupon, enCoupon]],
  ["otp", "تأكيد رقم الهاتف", "Vérification du téléphone", "Phone verification", [arOtp, frOtp, enOtp]],
  ["thank-you", "صفحة الشكر", "Page de remerciement", "Thank-you page", [arThankYou, frThankYou, enThankYou]],
  ["track-order", "تتبّع الطلب", "Suivi de commande", "Order tracking", [arTrackOrder, frTrackOrder, enTrackOrder]],
  ["exchange", "الاستبدال والاسترجاع", "Échanges & Retours", "Exchanges & Returns", [arExchange, frExchange, enExchange]],
  ["contact", "اتصل بنا", "Contact", "Contact", [arContact, frContact, enContact]],
  ["whatsapp", "واتساب", "WhatsApp", "WhatsApp", [arWhatsappWidget, frWhatsappWidget, enWhatsappWidget]],
  ["states", "الصفحات الفارغة وصفحات الخطأ", "Pages vides et d'erreur", "Empty and error pages", [arStates, frStates, enStates]],
  ["general", "عام", "Général", "General", [arMisc, frMisc, enMisc]],
  ["solene-motion", "سولين للحركة", "Solene Motion", "Solene Motion", [arSoleneMotion, frSoleneMotion, enSoleneMotion]],
  ["velvet-box-motion", "عرض العلبة المخملية", "Écrin Velours", "Velvet Gift Box", [arVelvetBoxMotion, frVelvetBoxMotion, enVelvetBoxMotion]],
  ["urban-studio-motion", "الاستوديو الحضري", "Urban Studio", "Urban Studio", [arUrbanStudioMotion, frUrbanStudioMotion, enUrbanStudioMotion]],
  ["velvetica-motion", "ستوديو فيلفيتيكا", "Velvetica Studio", "Velvetica Studio", [arVelveticaMotion, frVelveticaMotion, enVelveticaMotion]],
  ["trousseau-motion", "أتيليه جهاز العروس", "Atelier Trousseau", "Trousseau Atelier", [arTrousseauMotion, frTrousseauMotion, enTrousseauMotion]],
  ["dropso-motion", "دروبسو", "Dropso", "Dropso", [arDropsoMotion, frDropsoMotion, enDropsoMotion]],
  ["appliances-motion", "استوديو الأجهزة والتقنية", "Studio Électroménager & Tech", "Appliances & Tech Studio", [arAppliancesMotion, frAppliancesMotion, enAppliancesMotion]],
  ["editorial-motion", "العرض التفاعلي الشامل", "Présentation Éditoriale", "Editorial Showcase", [arEditorialMotion, frEditorialMotion, enEditorialMotion]],
  ["skincare-motion", "مختبر العناية بالبشرة", "Studio Soins Visage", "Skincare Clinical Studio", [arSkincareMotion, frSkincareMotion, enSkincareMotion]],
  ["nails-motion", "أتيليه الأظافر الفاخرة", "Atelier Ongles Press-On", "Press-On Nails Atelier", [arNailsMotion, frNailsMotion, enNailsMotion]],
  ["fitness-motion", "المكملات والرياضة", "Studio Fitness & Nutrition", "Fitness & Nutrition Studio", [arFitnessMotion, frFitnessMotion, enFitnessMotion]],
  ["maison-bento-motion", "عرض ميزون بينتو", "Maison Bento", "Maison Bento", [arMaisonBentoMotion, frMaisonBentoMotion, enMaisonBentoMotion]],
  ["nars-atelier-motion", "أتيليه نارس", "Nars Atelier", "Nars Atelier", [arNarsAtelierMotion, frNarsAtelierMotion, enNarsAtelierMotion]],
  ["streetwear-3d-motion", "ستريت وير ثلاثي الأبعاد", "Streetwear 3D", "Streetwear 3D", [arStreetwear3dMotion, frStreetwear3dMotion, enStreetwear3dMotion]],
  ["forme-hoodies-motion", "فورم هوديز", "Forme Hoodies", "Forme Hoodies", [arFormeHoodiesMotion, frFormeHoodiesMotion, enFormeHoodiesMotion]],
  ["handbags-pedestal-motion", "منصة الحقائب الفاخرة", "Handbags Pedestal", "Handbags Pedestal", [arHandbagsPedestalMotion, frHandbagsPedestalMotion, enHandbagsPedestalMotion]],
  ["eyewear-one-frame-motion", "نظارات ون فريم", "Eyewear One Frame", "Eyewear One Frame", [arEyewearOneFrameMotion, frEyewearOneFrameMotion, enEyewearOneFrameMotion]],
  ["sole-bento-motion", "سول بينتو", "Sole Bento", "Sole Bento", [arSoleBentoMotion, frSoleBentoMotion, enSoleBentoMotion]],
  ["atelier-editorial-motion", "أتيليه التحريري", "Atelier Éditorial", "Atelier Editorial", [arAtelierEditorialMotion, frAtelierEditorialMotion, enAtelierEditorialMotion]],
  ["muse-salon-motion", "ميوز صالون", "Muse Salon", "Muse Salon", [arMuseSalonMotion, frMuseSalonMotion, enMuseSalonMotion]],
  ["nars-single-screen-motion", "نارس بيور ديزاير", "Nars Pure Desire", "Nars Single Screen", [arNarsSingleScreenMotion, frNarsSingleScreenMotion, enNarsSingleScreenMotion]],
  ["streetwear-3d-slider-motion", "ستريت وير 3D سلايدر", "Streetwear 3D Slider", "Streetwear 3D Slider", [arStreetwear3dSliderMotion, frStreetwear3dSliderMotion, enStreetwear3dSliderMotion]],
  ["cosmos-footwear-motion", "كوزموس للأحذية", "COSMOS Chaussures", "COSMOS Footwear", [arCosmosFootwearMotion, frCosmosFootwearMotion, enCosmosFootwearMotion]],
  ["brume-skincare-motion", "بروم للعناية بالبشرة", "BRUME Soins", "BRUME Skincare", [arBrumeSkincareMotion, frBrumeSkincareMotion, enBrumeSkincareMotion]],
];

const groups: ContentGroup[] = AREAS.map(([key, ar, fr, en, packs]) => ({
  key,
  label: { ar, fr, en },
  prefixes: keysOf(packs).filter((name) => !SCREEN_READER.test(name)),
}));

groups.push({
  key: "screen-readers",
  label: { ar: "قارئات الشاشة", fr: "Lecteurs d’écran", en: "Screen readers" },
  prefixes: AREAS.flatMap(([, , , , packs]) => keysOf(packs)).filter((name) => SCREEN_READER.test(name)),
});

/** The theme's word groups, for `defineTheme({ contentGroups })`. */
export const CONTENT_GROUPS: readonly ContentGroup[] = groups.filter((group) => group.prefixes.length > 0);
