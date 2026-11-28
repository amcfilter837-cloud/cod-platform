import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import { Button } from "@/components/ui";
import { useT } from "@/i18n/react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "codflow:pwa_banner_dismissed";

export function PwaInstallBanner() {
  const tN = useT("navigation");
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIosSafari, setIsIosSafari] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISS_KEY) === "1") return;
      const isStandalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      if (isStandalone) return;

      const ua = window.navigator.userAgent;
      const ios = /iPhone|iPad|iPod/.test(ua) && !/CriOS|FxiOS/.test(ua);
      if (ios) {
        setIsIosSafari(true);
        setDismissed(false);
      }
    } catch {
      return;
    }

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setDismissed(false);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (dismissed || (!deferredPrompt && !isIosSafari)) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {}
  };

  const install = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const res = await deferredPrompt.userChoice;
    if (res.outcome === "accepted") dismiss();
    setDeferredPrompt(null);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-brand/5 px-4 py-2.5 text-xs md:px-6">
      <div className="flex items-center gap-2.5 text-foreground">
        <Download size={16} className="shrink-0 text-brand" aria-hidden="true" />
        <div>
          <span className="font-semibold">{tN("pwa.install_title")}</span>
          {isIosSafari ? (
            <span className="ms-2 inline-flex items-center gap-1 text-muted-foreground">
              {tN("pwa.ios_hint")} <Share size={13} className="inline" aria-hidden="true" />
            </span>
          ) : (
            <span className="ms-2 text-muted-foreground">{tN("pwa.install_desc")}</span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {deferredPrompt && (
          <Button size="sm" onClick={() => void install()}>
            {tN("pwa.install_btn")}
          </Button>
        )}
        <button
          type="button"
          onClick={dismiss}
          aria-label={tN("pwa.dismiss")}
          className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
