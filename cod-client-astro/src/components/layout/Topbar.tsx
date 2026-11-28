import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import { Bell, BellRing, ChevronDown, LogOut, Menu, Moon, Search, Sun, UserRound, Volume2, VolumeX } from "lucide-react";
import { useIdentity } from "@/features/auth/components/RequireAuth";
import { playOrderChime } from "@/lib/order-chime";
import { authClient } from "@/lib/auth/client";
import { notify } from "@/lib/notify";
import { LOCALES, type Locale } from "@/i18n/config";
import { switchLocale, useLocale, useT } from "@/i18n/react";
import { persistTheme } from "@/theme/config";
import { useTheme } from "@/theme/react";
import {
  DropdownItem,
  DropdownLink,
  DropdownMenu,
  DropdownSeparator,
} from "@/components/ui";

function initialOf(text: string): string {
  return text.trim().charAt(0).toUpperCase() || "?";
}

/** Who is signed in, and everything about their session: profile, language, appearance, sign-out. */
export function AccountMenu({ align = "end" }: { align?: "start" | "end" }) {
  const identity = useIdentity();
  const tA = useT("auth");
  const tN = useT("navigation");
  const locale = useLocale();
  const theme = useTheme();
  const [signingOut, setSigningOut] = useState(false);
  const name = identity?.user.name || identity?.user.email || "";
  const languages: Record<Locale, string> = {
    ar: tN("language.arabic"),
    en: tN("language.english"),
    fr: tN("language.french"),
  };

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        notify.error(tA("unexpected_error"));
        return;
      }
      notify.flashSuccess(tA("sign_out_success"));
      window.location.replace("/sign-in");
    } catch {
      notify.error(tA("unexpected_error"));
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <DropdownMenu
      align={align}
      triggerLabel={tN("account.label")}
      triggerClassName="flex h-9 max-w-56 items-center gap-1.5 rounded-full bg-card ps-1 pe-2 text-foreground shadow-card transition-colors hover:bg-subtle aria-expanded:bg-subtle"
      menuClassName="w-64"
      trigger={
        <>
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand text-xs font-semibold text-brand-foreground">
            {initialOf(name)}
          </span>
          <ChevronDown size={14} aria-hidden="true" className="text-muted-foreground" />
        </>
      }
    >
      <div className="px-2 pb-2 pt-1">
        <p className="truncate text-sm font-semibold text-foreground">{identity?.user.name}</p>
        <p className="truncate text-xs text-muted-foreground">{identity?.user.email}</p>
      </div>
      <DropdownSeparator />
      <DropdownLink href="/profile">
        <UserRound aria-hidden="true" />
        {tN("account.profile")}
      </DropdownLink>
      <DropdownSeparator />
      <p className="px-2 pb-1 pt-0.5 text-xs font-medium text-muted-foreground">{tN("language.label")}</p>
      {LOCALES.map((code) => (
        <DropdownItem key={code} checked={code === locale} onClick={() => switchLocale(code)}>
          <span lang={code}>{languages[code]}</span>
        </DropdownItem>
      ))}
      <DropdownSeparator />
      <p className="px-2 pb-1 pt-0.5 text-xs font-medium text-muted-foreground">{tN("theme.label")}</p>
      <DropdownItem checked={theme === "light"} onClick={() => persistTheme("light")}>
        <Sun aria-hidden="true" />
        {tN("theme.light")}
      </DropdownItem>
      <DropdownItem checked={theme === "dark"} onClick={() => persistTheme("dark")}>
        <Moon aria-hidden="true" />
        {tN("theme.dark")}
      </DropdownItem>
      <DropdownSeparator />
      <DropdownItem onClick={() => void signOut()} disabled={signingOut}>
        <LogOut aria-hidden="true" />
        {tN("account.sign_out")}
      </DropdownItem>
    </DropdownMenu>
  );
}

function useIsMac(): boolean {
  const [mac, setMac] = useState(false);
  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.userAgent)), []);
  return mac;
}

export function GlobalSearch({ large = false }: { large?: boolean }) {
  const tN = useT("navigation");
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const mac = useIsMac();
  useHotkeys(
    "mod+k",
    (event) => {
      event.preventDefault();
      inputRef.current?.focus();
      inputRef.current?.select();
    },
    { enableOnFormTags: true },
  );

  function submit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    window.location.assign(value ? `/orders?search=${encodeURIComponent(value)}` : "/orders");
  }

  return (
    <form role="search" onSubmit={submit} className="relative w-full">
      <Search size={15} aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
      <input
        ref={inputRef}
        type="search"
        aria-label={tN("navbar.search_placeholder")}
        placeholder={tN("navbar.search_placeholder")}
        value={query}
        onChange={(event) => setQuery(event.currentTarget.value)}
        className={`peer w-full rounded-full bg-card ps-9 text-sm text-foreground shadow-card outline-none transition-shadow duration-150 placeholder:text-subtle-foreground focus:shadow-[0_0_0_1px_var(--ring),0_0_0_4px_color-mix(in_srgb,var(--ring)_15%,transparent)] ${large ? "h-10 pe-3" : "h-9 pe-14"}`}
      />
      {!large && (
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 rounded-md bg-muted px-1.5 py-px font-sans text-[11px] font-medium text-muted-foreground peer-focus:hidden"
        >
          {mac ? "⌘K" : "Ctrl K"}
        </kbd>
      )}
    </form>
  );
}

const SOUND_KEY = "codflow:order_sound_enabled";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}

function OrderAlertControls() {
  const tN = useT("navigation");
  const [soundOn, setSoundOn] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SOUND_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [pushOn, setPushOn] = useState(false);
  const lastSeenOrderIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;
    navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => setPushOn(Boolean(sub)))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!soundOn) return;
    let active = true;

    const checkLatestOrder = async () => {
      try {
        const { apiFetch } = await import("@/lib/api");
        const res = await apiFetch<{ data?: Array<{ id: string; orderNumber?: string }> }>("/api/orders?limit=1");
        const latest = res.data?.[0];
        if (!active || !latest) return;
        if (lastSeenOrderIdRef.current && lastSeenOrderIdRef.current !== latest.id) {
          playOrderChime();
          notify.success(tN("alerts.new_order_chime", { order: latest.orderNumber ?? "" }));
        }
        lastSeenOrderIdRef.current = latest.id;
      } catch {
        // Ignore transient poll errors
      }
    };

    void checkLatestOrder();
    const timer = window.setInterval(checkLatestOrder, 20000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [soundOn, tN]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    try {
      localStorage.setItem(SOUND_KEY, next ? "1" : "0");
    } catch {}
    if (next) playOrderChime();
  };

  const togglePush = async () => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      notify.error(tN("alerts.push_unsupported"));
      return;
    }
    try {
      const { apiFetch } = await import("@/lib/api");
      const reg = await navigator.serviceWorker.ready;
      const existing = await reg.pushManager.getSubscription();
      if (existing) {
        await apiFetch("/api/push/subscribe", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: existing.endpoint }),
        });
        await existing.unsubscribe();
        setPushOn(false);
        notify.success(tN("alerts.push_disabled"));
        return;
      }

      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        notify.error(tN("alerts.push_denied"));
        return;
      }

      const keyRes = await apiFetch<{ data?: { publicKey: string | null; configured: boolean } }>("/api/push/vapid-key");
      if (!keyRes.data?.configured || !keyRes.data.publicKey) {
        notify.error(tN("alerts.push_unconfigured"));
        return;
      }

      const appServerKey = urlBase64ToUint8Array(keyRes.data.publicKey);
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: appServerKey.buffer as ArrayBuffer,
      });
      const json = sub.toJSON();
      await apiFetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endpoint: sub.endpoint,
          keys: json.keys,
          deviceName: navigator.platform || "Mobile",
        }),
      });
      setPushOn(true);
      notify.success(tN("alerts.push_enabled"));
    } catch {
      notify.error(tN("alerts.push_unsupported"));
    }
  };

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={toggleSound}
        title={tN("alerts.sound_toggle")}
        aria-label={tN("alerts.sound_toggle")}
        aria-pressed={soundOn}
        className={`grid size-9 place-items-center rounded-full border transition-colors ${
          soundOn
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            : "border-transparent bg-card text-muted-foreground hover:bg-subtle hover:text-foreground"
        }`}
      >
        {soundOn ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
      </button>

      <button
        type="button"
        onClick={() => void togglePush()}
        title={tN("alerts.push_toggle")}
        aria-label={tN("alerts.push_toggle")}
        aria-pressed={pushOn}
        className={`grid size-9 place-items-center rounded-full border transition-colors ${
          pushOn
            ? "border-brand/30 bg-brand/10 text-brand"
            : "border-transparent bg-card text-muted-foreground hover:bg-subtle hover:text-foreground"
        }`}
      >
        {pushOn ? <BellRing size={16} aria-hidden="true" /> : <Bell size={16} aria-hidden="true" />}
      </button>
    </div>
  );
}

export function DashboardTopbar({ onMenu }: { onMenu?: () => void }) {
  const tN = useT("navigation");
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border/60 bg-background/80 px-4 backdrop-blur-md md:px-6">
      {onMenu && (
        <button
          type="button"
          onClick={onMenu}
          aria-label={tN("menu.open")}
          className="grid size-10 place-items-center rounded-full text-foreground transition-colors hover:bg-foreground/[0.06]"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
      )}
      <div className="hidden min-w-0 flex-1 justify-center md:flex">
        <div className="w-full max-w-md">
          <GlobalSearch />
        </div>
      </div>
      <div className="ms-auto flex shrink-0 items-center gap-2 md:ms-0">
        <OrderAlertControls />
        <AccountMenu />
      </div>
    </header>
  );
}
