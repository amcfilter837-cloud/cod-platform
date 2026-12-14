import type {
  Streetwear3dSliderContent,
  Streetwear3dSliderMotionStrings,
} from "../types/streetwear-3d-slider-motion";

export const streetwear3dSliderContentFr: Streetwear3dSliderContent = {
  brandName: "FORME 3D",
  eyebrow: "HOODIE OVERSIZE ÉPAIS",
  prevSlideLabel: "Coloris précédent",
  nextSlideLabel: "Coloris suivant",
  sizeLabel: "Taille",
  colorwayLabel: "Coloris",
  addToBagLabel: "AJOUTER AU PANIER",
  bagDrawerTitle: "Panier",
  bagEmptyLabel: "Votre panier est vide",
  closeBagLabel: "Fermer",
  scarcityBadge: "Édition limitée disponible",
  colorways: {
    obsidian: "OBSIDIAN",
    bone: "BONE",
    stone: "STONE",
    forest: "FOREST",
    sand: "SAND",
    crimson: "CRIMSON",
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
  swsEyebrow: streetwear3dSliderContentFr.eyebrow,
  swsPrevSlideLabel: streetwear3dSliderContentFr.prevSlideLabel,
  swsNextSlideLabel: streetwear3dSliderContentFr.nextSlideLabel,
  swsSizeLabel: streetwear3dSliderContentFr.sizeLabel,
  swsColorwayLabel: streetwear3dSliderContentFr.colorwayLabel,
  swsAddToBagLabel: streetwear3dSliderContentFr.addToBagLabel,
  swsBagDrawerTitle: streetwear3dSliderContentFr.bagDrawerTitle,
  swsBagEmptyLabel: streetwear3dSliderContentFr.bagEmptyLabel,
  swsCloseBagLabel: streetwear3dSliderContentFr.closeBagLabel,
  swsScarcityBadge: streetwear3dSliderContentFr.scarcityBadge,
};
