import { appRequest } from "../api";
import type { GoogleSheetsSetup, GoogleSheetsSetupInput, GoogleSheetsTestResult } from "./types";

export const getGoogleSheetsApp = () => appRequest<GoogleSheetsSetup | null>("google-sheets", "", "GET");

export const saveGoogleSheetsApp = (input: GoogleSheetsSetupInput) =>
  appRequest<GoogleSheetsSetup>("google-sheets", "", "PUT", input);

export const testGoogleSheetsSync = (input?: { webhookUrl?: string; tabName?: string }) =>
  appRequest<GoogleSheetsTestResult>("google-sheets", "/test", "POST", input ?? {});
