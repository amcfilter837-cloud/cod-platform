import { appRequest } from "../api";
import type {
  TestWhatsAppInput,
  TestWhatsAppResponse,
  WhatsAppAutomationConfig,
  WhatsAppWidgetResponse,
} from "./types";

export const getWhatsAppButtonApp = () => appRequest<WhatsAppWidgetResponse>("whatsapp-button", "", "GET");

export const saveWhatsAppButtonApp = (payload: Record<string, unknown>) => appRequest<WhatsAppWidgetResponse>("whatsapp-button", "", "PUT", payload);

export const getWhatsAppAutomationApp = () =>
  appRequest<WhatsAppAutomationConfig>("whatsapp-button", "/automation", "GET");

export const saveWhatsAppAutomationApp = (payload: Partial<WhatsAppAutomationConfig>) =>
  appRequest<WhatsAppAutomationConfig>("whatsapp-button", "/automation", "PUT", payload);

export const testWhatsAppMessageApp = (payload: TestWhatsAppInput) =>
  appRequest<TestWhatsAppResponse>("whatsapp-button", "/test", "POST", payload);
