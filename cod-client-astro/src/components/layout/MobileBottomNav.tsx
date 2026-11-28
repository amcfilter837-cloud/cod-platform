import { useEffect, useState } from "react";
import {
  BarChart3,
  FolderKanban,
  Home,
  LayoutGrid,
  Moon,
  Package,
  Plus,
  Rocket,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Sun,
  Tag,
  Users,
  X,
} from "lucide-react";
import { useT } from "@/i18n/react";
import { getOrderStageCounts } from "@/features/orders/api";
import { viewCounts } from "@/features/orders/model";

function isActivePath(currentPath: string, target: string): boolean {
  const clean = currentPath.replace(/\/+$/, "") || "/";
  if (target === "/dashboard") return clean === "/dashboard" || clean === "/";
  if (target === "/orders") return clean === "/orders" || clean.startsWith("/orders/");
  if (target === "/products/stock") return clean === "/products/stock";
  return clean === target;
}

export function MobileBottomNav({ currentPath }: { currentPath: string }) {
  const tN = useT("navigation");
  const [pendingCount, setPendingCount] = useState(0);
  const [sheet, setSheet] = useState<"none" | "create" | "hub">("none");
  const [darkMode, setDarkMode] = useState(() =>
    typeof document !== "undefined" ? document.documentElement.classList.contains("dark") : false
  );

  useEffect(() => {
    let alive = true;
    getOrderStageCounts()
      .then((counts) => {
        if (alive) setPendingCount(viewCounts(counts).to_confirm);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [currentPath]);

  function toggleDarkMode() {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  }

  const homeActive = isActivePath(currentPath, "/dashboard");
  const ordersActive = isActivePath(currentPath, "/orders");
  const stockActive = isActivePath(currentPath, "/products/stock");

  const createActions = [
    { href: "/landing-pages/new", icon: Rocket, label: tN("bottom_nav.create_landing") },
    { href: "/products/new", icon: Package, label: tN("bottom_nav.create_product") },
    { href: "/products/stock", icon: FolderKanban, label: tN("bottom_nav.create_stock") },
    { href: "/orders/new", icon: ShoppingBag, label: tN("bottom_nav.create_order") },
  ];

  const hubLinks = [
    { href: "/landing-pages", icon: Rocket, label: tN("bottom_nav.hub_landings") },
    { href: "/collections", icon: FolderKanban, label: tN("bottom_nav.hub_categories") },
    { href: "/analytics/profit", icon: BarChart3, label: tN("bottom_nav.hub_analytics") },
    { href: "/marketing/coupons", icon: Tag, label: tN("bottom_nav.hub_coupons") },
    { href: "/analytics/wilaya-shield", icon: ShieldAlert, label: tN("bottom_nav.hub_shield") },
    { href: "/team", icon: Users, label: tN("bottom_nav.hub_team") },
    { href: "/settings", icon: Settings, label: tN("bottom_nav.hub_settings") },
  ];

  return (
    <>
      <nav
        aria-label={tN("bottom_nav.aria_label")}
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 items-end border-t border-border bg-card/95 px-1 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
      >
        <a
          href="/dashboard"
          aria-current={homeActive ? "page" : undefined}
          className={`relative flex min-h-11 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
            homeActive ? "text-[#1B4332] dark:text-primary" : "text-muted-foreground"
          }`}
        >
          {homeActive && <span className="absolute top-0 h-0.5 w-6 rounded-full bg-[#1B4332] dark:bg-primary" />}
          <Home size={22} strokeWidth={homeActive ? 2.25 : 1.75} className={homeActive ? "fill-current/15" : ""} aria-hidden="true" />
          <span className="truncate">{tN("bottom_nav.home")}</span>
        </a>

        <a
          href="/orders"
          aria-current={ordersActive ? "page" : undefined}
          className={`relative flex min-h-11 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
            ordersActive ? "text-[#1B4332] dark:text-primary" : "text-muted-foreground"
          }`}
        >
          {ordersActive && <span className="absolute top-0 h-0.5 w-6 rounded-full bg-[#1B4332] dark:bg-primary" />}
          <span className="relative inline-flex">
            <ShoppingBag size={22} strokeWidth={ordersActive ? 2.25 : 1.75} className={ordersActive ? "fill-current/15" : ""} aria-hidden="true" />
            {pendingCount > 0 && (
              <span className="absolute -top-1.5 -end-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white tabular-nums">
                {pendingCount > 99 ? "99+" : pendingCount}
              </span>
            )}
          </span>
          <span className="truncate">{tN("bottom_nav.orders")}</span>
        </a>

        <div className="flex items-center justify-center">
          <button
            type="button"
            aria-label={tN("bottom_nav.quick_create")}
            onClick={() => setSheet((prev) => (prev === "create" ? "none" : "create"))}
            className="flex size-12 -translate-y-3.5 items-center justify-center rounded-full bg-[#1B4332] text-white shadow-lg ring-4 ring-card transition-transform active:scale-95"
          >
            <Plus size={24} strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>

        <a
          href="/products/stock"
          aria-current={stockActive ? "page" : undefined}
          className={`relative flex min-h-11 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
            stockActive ? "text-[#1B4332] dark:text-primary" : "text-muted-foreground"
          }`}
        >
          {stockActive && <span className="absolute top-0 h-0.5 w-6 rounded-full bg-[#1B4332] dark:bg-primary" />}
          <Package size={22} strokeWidth={stockActive ? 2.25 : 1.75} className={stockActive ? "fill-current/15" : ""} aria-hidden="true" />
          <span className="truncate">{tN("bottom_nav.inventory")}</span>
        </a>

        <button
          type="button"
          onClick={() => setSheet((prev) => (prev === "hub" ? "none" : "hub"))}
          className={`relative flex min-h-11 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
            sheet === "hub" ? "text-[#1B4332] dark:text-primary" : "text-muted-foreground"
          }`}
        >
          <LayoutGrid size={22} strokeWidth={sheet === "hub" ? 2.25 : 1.75} aria-hidden="true" />
          <span className="truncate">{tN("bottom_nav.more")}</span>
        </button>
      </nav>

      {sheet !== "none" && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            aria-hidden="true"
            onClick={() => setSheet("none")}
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
          />
          <div
            role="dialog"
            aria-modal="true"
            className="absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-border bg-card p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-foreground">
                {sheet === "create" ? tN("bottom_nav.quick_create") : tN("bottom_nav.hub_title")}
              </h2>
              <button
                type="button"
                aria-label={tN("menu.close")}
                onClick={() => setSheet("none")}
                className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {sheet === "create" ? (
              <div className="grid grid-cols-2 gap-2.5">
                {createActions.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setSheet("none")}
                      className="flex min-h-16 flex-col items-start justify-center gap-1.5 rounded-xl border border-border bg-background p-3 text-xs font-semibold text-foreground hover:border-primary"
                    >
                      <Icon size={20} className="text-[#1B4332] dark:text-primary" aria-hidden="true" />
                      <span>{item.label}</span>
                    </a>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[60dvh] overflow-y-auto">
                {hubLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setSheet("none")}
                      className="flex min-h-11 items-center gap-3 rounded-xl border border-border/60 bg-background px-3 py-2 text-sm font-medium text-foreground hover:border-primary"
                    >
                      <Icon size={18} className="text-muted-foreground" aria-hidden="true" />
                      <span>{item.label}</span>
                    </a>
                  );
                })}
                <button
                  type="button"
                  onClick={toggleDarkMode}
                  className="flex min-h-11 w-full items-center justify-between rounded-xl border border-border/60 bg-background px-3 py-2 text-sm font-medium text-foreground"
                >
                  <span className="flex items-center gap-3">
                    {darkMode ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
                    <span>{tN("bottom_nav.dark_mode")}</span>
                  </span>
                  <span className="text-xs text-muted-foreground">{darkMode ? "ON" : "OFF"}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
