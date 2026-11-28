/** Every Consumer Kind this platform version can deliver to, by `event_consumers.kind`. */

import type { ConsumerKinds } from "./kind";
import { META_CAPI_KIND, metaCapi } from "./meta-capi";
import { WEBHOOK_KIND } from "../../../../cod-shared/events/webhooks";
import { webhook } from "./webhook";
import { TELEGRAM_KIND } from "../../../../cod-shared/events/telegram";
import { telegram } from "./telegram";
import { GOOGLE_SHEETS_KIND } from "../../../../cod-shared/events/google-sheets";
import { googleSheets } from "./google-sheets";
import { WHATSAPP_KIND } from "../../../../cod-shared/whatsapp-automation/model";
import { whatsappConsumer } from "./whatsapp";
import { TIKTOK_CAPI_KIND, tiktokCapi } from "./tiktok-capi";
import { SNAPCHAT_CAPI_KIND, snapchatCapi } from "./snapchat-capi";
import { WEB_PUSH_KIND, webPushConsumer } from "./web-push";

export const CONSUMER_KINDS: ConsumerKinds = {
  [META_CAPI_KIND]: metaCapi,
  [WEBHOOK_KIND]: webhook,
  [TELEGRAM_KIND]: telegram,
  [GOOGLE_SHEETS_KIND]: googleSheets,
  [WHATSAPP_KIND]: whatsappConsumer,
  [TIKTOK_CAPI_KIND]: tiktokCapi,
  [SNAPCHAT_CAPI_KIND]: snapchatCapi,
  [WEB_PUSH_KIND]: webPushConsumer,
};
