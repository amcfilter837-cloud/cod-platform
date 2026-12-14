import type {
  Streetwear3dSliderContent,
  Streetwear3dSliderMotionStrings,
} from "../types/streetwear-3d-slider-motion";

export const streetwear3dSliderContentFr: Streetwear3dSliderContent = {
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
    previousLabel: "Précédent",
    nextLabel: "Suivant",
    sizeLabel: "Taille",
    colorLabel: "Couleur",
    addToBagLabel: "ADD TO BAG",
    openCartLabel: "Panier",
    closeCartLabel: "Fermer le panier",
    scarcityBadge: "Édition limitée disponible",
  },
  bundles: {
    title: "Offres par quantité",
    inheritLabel: "Offre par défaut",
    customLabel: "Offre personnalisée",
    disabledLabel: "À l'unité",
  },
  cod: {
    wilayaPlaceholder: "Choisir la Wilaya (69 Wilayas)",
    communePlaceholder: "Choisir la Commune",
    domicileLabel: "Livraison à domicile (Domicile)",
    stopDeskLabel: "Point relais / Stop-Desk",
    currencyCode: "DZD",
    phonePlaceholder: "Téléphone (05 / 06 / 07)",
    invalidPhoneMessage: "Veuillez saisir un numéro algérien valide à 10 chiffres",
    submitOrderLabel: "Confirmer la commande COD",
    postOrderSummaryTitle: "Récapitulatif de commande",
  },
  quickBar: {
    homeLabel: "الرئيسية",
    contactLabel: "تواصل معنا",
  },
};

export const frStreetwear3dSliderMotion: Streetwear3dSliderMotionStrings = {
  swsEyebrow: streetwear3dSliderContentFr.brandName,
  swsPrevSlideLabel: streetwear3dSliderContentFr.controls.previousLabel,
  swsNextSlideLabel: streetwear3dSliderContentFr.controls.nextLabel,
  swsSizeLabel: streetwear3dSliderContentFr.controls.sizeLabel,
  swsColorwayLabel: streetwear3dSliderContentFr.controls.colorLabel,
  swsAddToBagLabel: streetwear3dSliderContentFr.controls.addToBagLabel,
  swsBagDrawerTitle: streetwear3dSliderContentFr.controls.openCartLabel,
  swsBagEmptyLabel: "Votre panier est vide",
  swsCloseBagLabel: streetwear3dSliderContentFr.controls.closeCartLabel,
  swsScarcityBadge: streetwear3dSliderContentFr.controls.scarcityBadge,
};
