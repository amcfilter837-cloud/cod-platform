/** The Google Sheets App's setup. Absent (null) until it is set up. */
export interface GoogleSheetsSetup {
  consumerId: string;
  webhookUrl: string | null;
  sheetId: string | null;
  tabName: string;
  enabled: boolean;
  syncOnStatusChange: boolean;
  lastSyncedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GoogleSheetsSetupInput {
  webhookUrl: string;
  sheetId?: string | null;
  tabName?: string;
  enabled?: boolean;
  syncOnStatusChange?: boolean;
}

export interface GoogleSheetsTestResult {
  success: boolean;
  message: string;
  httpStatus: number;
}
