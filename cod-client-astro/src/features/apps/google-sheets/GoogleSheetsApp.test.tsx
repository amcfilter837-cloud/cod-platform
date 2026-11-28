// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const server = vi.hoisted(() => ({
  config: null as null | Record<string, unknown>,
  testResponse: { success: true, message: "Sample row sent", httpStatus: 200 } as Record<string, unknown>,
  calls: [] as Array<{ method: string; path: string; body?: unknown }>,
}));

vi.mock("@/lib/api", () => ({
  ApiError: class extends Error {},
  apiFetch: vi.fn(async (path: string, init: RequestInit = {}) => {
    const method = init.method ?? "GET";
    const body = init.body ? JSON.parse(String(init.body)) : undefined;
    server.calls.push({ method, path, ...(body === undefined ? {} : { body }) });

    if (method === "GET" && path === "/api/apps/google-sheets") {
      return { success: true, data: server.config };
    }
    if (method === "PUT" && path === "/api/apps/google-sheets") {
      server.config = {
        consumerId: "google-sheets",
        webhookUrl: body.webhookUrl,
        sheetId: null,
        tabName: body.tabName ?? "Orders",
        enabled: body.enabled ?? true,
        syncOnStatusChange: body.syncOnStatusChange ?? true,
        lastSyncedAt: null,
        createdAt: "2026-11-16T12:00:00Z",
        updatedAt: "2026-11-16T12:00:00Z",
      };
      return { success: true, data: server.config };
    }
    if (method === "POST" && path === "/api/apps/google-sheets/test") {
      return { success: true, data: server.testResponse };
    }
    throw new Error(`unexpected ${method} ${path}`);
  }),
}));

const notifications = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("@/lib/notify", () => ({ notify: notifications }));

import GoogleSheetsApp from "./GoogleSheetsApp";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let host: HTMLDivElement;

beforeEach(() => {
  window.localStorage.setItem("locale", "en");
  server.config = {
    consumerId: "google-sheets",
    webhookUrl: "https://script.google.com/macros/s/AKfycbxTest/exec",
    sheetId: null,
    tabName: "Orders",
    enabled: true,
    syncOnStatusChange: true,
    lastSyncedAt: "2026-11-16T10:00:00Z",
    createdAt: "2026-11-16T08:00:00Z",
    updatedAt: "2026-11-16T08:00:00Z",
  };
  server.calls = [];
  notifications.success.mockClear();
  notifications.error.mockClear();
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = "";
});

const settle = async () => {
  for (let i = 0; i < 5; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });
  }
};

describe("GoogleSheetsApp component", () => {
  it("renders configuration and Google Apps Script walkthrough", async () => {
    const onSaved = vi.fn();
    await act(async () => {
      root.render(<GoogleSheetsApp canManage={true} onSaved={onSaved} />);
    });
    await settle();

    expect(document.body.textContent).toContain("Google Sheets Sync");
    expect(document.body.textContent).toContain("Google Apps Script Template");
    expect(document.body.textContent).toContain("doPost(e)");

    const input = host.querySelector<HTMLInputElement>('input[type="url"]');
    expect(input?.value).toBe("https://script.google.com/macros/s/AKfycbxTest/exec");
  });

  it("triggers test connection and displays success notification", async () => {
    const onSaved = vi.fn();
    await act(async () => {
      root.render(<GoogleSheetsApp canManage={true} onSaved={onSaved} />);
    });
    await settle();

    const testBtn = Array.from(host.querySelectorAll<HTMLButtonElement>("button")).find(
      (b) => b.textContent?.includes("Send Test Row") || b.textContent?.includes("Test"),
    );
    expect(testBtn).toBeDefined();

    await act(async () => {
      testBtn?.click();
    });
    await settle();

    const testCall = server.calls.find((c) => c.method === "POST" && c.path === "/api/apps/google-sheets/test");
    expect(testCall).toBeDefined();
    expect(document.body.textContent).toContain("Connection successful");
  });

  it("saves updated configuration when Save is clicked", async () => {
    const onSaved = vi.fn();
    await act(async () => {
      root.render(<GoogleSheetsApp canManage={true} onSaved={onSaved} />);
    });
    await settle();

    const saveBtn = Array.from(host.querySelectorAll<HTMLButtonElement>("button")).find(
      (b) => b.textContent?.includes("Save") || b.textContent?.includes("حفظ") || b.textContent?.includes("Enregistrer"),
    );
    expect(saveBtn).toBeDefined();

    await act(async () => {
      saveBtn?.click();
    });
    await settle();

    const putCall = server.calls.find((c) => c.method === "PUT" && c.path === "/api/apps/google-sheets");
    expect(putCall).toBeDefined();
    expect(putCall?.body).toEqual({
      webhookUrl: "https://script.google.com/macros/s/AKfycbxTest/exec",
      tabName: "Orders",
      enabled: true,
      syncOnStatusChange: true,
    });
    expect(onSaved).toHaveBeenCalled();
  });
});
