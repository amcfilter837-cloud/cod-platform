import { defineTheme, type PageData, type SurfaceSpec } from "@wocart/theme";
import { SURFACE } from "../labels";
import { THEME_KEY } from "../../key";
import { THEME_VERSION } from "../../version";
import exchangeDocument from "../../pages/exchange.page.json";
import { exchangeMain } from "../exchange/exchange-main.def";
import { faq } from "../home/faq.def";
import { whatsappCta } from "../home/whatsapp-cta.def";

export const exchangeSurface: SurfaceSpec = {
  key: "exchange",
  label: SURFACE.exchange,
  document: exchangeDocument as PageData,
  required: [{ type: "exchange-main", min: 1, max: 1 }],
};

export const exchangeCatalog = defineTheme({
  key: THEME_KEY,
  version: THEME_VERSION,
  surfaces: [exchangeSurface],
  components: {
    "exchange-main": exchangeMain,
    faq,
    "whatsapp-cta": whatsappCta,
  },
});
