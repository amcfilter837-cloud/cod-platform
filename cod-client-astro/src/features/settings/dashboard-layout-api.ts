import { apiFetch } from "@/lib/api";
import {
  DEFAULT_DASHBOARD_LAYOUT,
  normalizeDashboardLayout,
  type DashboardLayoutMode,
} from "../../../../cod-shared/stores/dashboard-layout";

export type { DashboardLayoutMode };

export const DASHBOARD_LAYOUT_STORAGE_KEY = "partix:dashboard_layout";

export function readCachedDashboardLayout(): DashboardLayoutMode {
  if (typeof window === "undefined") return DEFAULT_DASHBOARD_LAYOUT;
  try {
    return normalizeDashboardLayout(window.localStorage.getItem(DASHBOARD_LAYOUT_STORAGE_KEY));
  } catch {
    return DEFAULT_DASHBOARD_LAYOUT;
  }
}

export function applyDashboardLayout(layout: DashboardLayoutMode): void {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.dashboardLayout = layout;
  }
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(DASHBOARD_LAYOUT_STORAGE_KEY, layout);
    } catch {
      // Ignore storage quota / privacy mode errors.
    }
  }
}

export async function getDashboardLayout(): Promise<DashboardLayoutMode> {
  const res = await apiFetch<{ success: boolean; data: { layout: DashboardLayoutMode } }>(
    "/api/settings/dashboard-layout",
  );
  const layout = normalizeDashboardLayout(res.data?.layout);
  applyDashboardLayout(layout);
  return layout;
}

export async function saveDashboardLayout(layout: DashboardLayoutMode): Promise<DashboardLayoutMode> {
  const res = await apiFetch<{ success: boolean; data: { layout: DashboardLayoutMode } }>(
    "/api/settings/dashboard-layout",
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ layout }),
    },
  );
  const next = normalizeDashboardLayout(res.data?.layout);
  applyDashboardLayout(next);
  return next;
}
