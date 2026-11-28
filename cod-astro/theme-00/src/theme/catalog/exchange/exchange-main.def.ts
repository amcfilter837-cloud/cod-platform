import { defineComponent } from "@wocart/theme";
import { FIELD, GROUP, SECTION } from "../labels";
import { copyOverrides, schemeField, styleField } from "../shared";
import ExchangeMain from "@/theme/components/exchange/ExchangeMain.astro";

export const exchangeMain = defineComponent({
  type: "exchange-main",
  capabilities: { surfaces: ["exchange"] },
  component: ExchangeMain,
  label: SECTION.exchangeMain,
  group: GROUP.store,
  placement: "section",
  fields: [
    { key: "exchangeTitle", kind: "text", label: FIELD.title, contentKey: "exchangeTitle" },
    { key: "exchangeIntro", kind: "textarea", label: FIELD.intro, contentKey: "exchangeIntro" },
    schemeField(),
    styleField({ spacing: { paddingBlockStart: { base: "s7", lg: "s9" }, paddingBlockEnd: { base: "s8", lg: "s10" } }, size: { width: { base: "narrow" } } }),
  ],
  load: async ({ context, props }) => ({ content: copyOverrides(context.content, props) }),
});
