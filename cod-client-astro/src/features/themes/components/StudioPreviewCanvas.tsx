import { useEffect, useRef, useState } from "react";
import type { ViewportMode, PreviewMode } from "./StudioHeader";
import { Loader2, RefreshCw } from "lucide-react";
import { useT } from "@/i18n/react";
import {
  STOREFRONT_TEMPLATE_REGISTRY,
  type StorefrontTemplateKey,
} from "../../../../../cod-shared/templates/solene-3d-ring";

export interface StudioPreviewCanvasProps {
  storefrontUrl: string;
  themeId: string;
  storefrontTemplate?: StorefrontTemplateKey;
  surface: string;
  locale: string;
  viewport: ViewportMode;
  previewMode?: PreviewMode;
  draftDocument: any;
  themeSettings: Record<string, any>;
  selectedSectionId: string | null;
  onSelectSection: (id: string | null) => void;
  revision?: number;
}

export function StudioPreviewCanvas({
  storefrontUrl,
  themeId,
  storefrontTemplate,
  surface,
  locale,
  viewport,
  previewMode = "edit",
  draftDocument,
  themeSettings,
  selectedSectionId,
  onSelectSection,
  revision = 0,
}: StudioPreviewCanvasProps) {
  const t = useT("themes");
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [iframeKey, setIframeKey] = useState(0);

  const templateParam = storefrontTemplate
    ? STOREFRONT_TEMPLATE_REGISTRY[storefrontTemplate]?.previewParam
    : undefined;

  // Derive preview URL
  const previewUrl = `${storefrontUrl}/wocart-preview?surface=${encodeURIComponent(
    surface,
  )}&locale=${encodeURIComponent(locale)}&theme=${encodeURIComponent(themeId)}${
    templateParam ? `&template=${encodeURIComponent(templateParam)}` : ""
  }`;

  // Handle incoming postMessages from PreviewBridge.astro
  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      const data = event.data;
      if (!data || typeof data !== "object") return;
      if (data.source !== "wocart-preview") return;

      if (data.type === "ready") {
        setIsLoading(false);
        // Sync mode (edit vs interactive) with bridge
        iframeRef.current?.contentWindow?.postMessage(
          { source: "wocart-editor", version: 1, type: "mode", mode: previewMode },
          "*",
        );
      } else if (data.type === "select" && data.id) {
        // Section clicked directly inside iframe
        onSelectSection(data.id);
      } else if (data.type === "rendered") {
        setIsLoading(false);
      }
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onSelectSection, previewMode]);

  // Sync previewMode (edit vs interactive) whenever it changes
  useEffect(() => {
    if (!iframeRef.current?.contentWindow) return;
    iframeRef.current.contentWindow.postMessage(
      {
        source: "wocart-editor",
        version: 1,
        type: "mode",
        mode: previewMode,
      },
      "*",
    );
  }, [previewMode]);

  // Transmit real-time draft changes without reloading iframe
  useEffect(() => {
    if (!iframeRef.current?.contentWindow) return;

    const draft = {
      surface,
      locale,
      document: draftDocument,
      settings: themeSettings,
    };

    iframeRef.current.contentWindow.postMessage(
      {
        source: "wocart-editor",
        version: 1,
        type: "render",
        draft,
        revision,
      },
      "*",
    );
  }, [draftDocument, themeSettings, surface, locale, revision]);

  // Scroll to selected section in the iframe
  useEffect(() => {
    if (!iframeRef.current?.contentWindow || !selectedSectionId) return;

    iframeRef.current.contentWindow.postMessage(
      {
        source: "wocart-editor",
        version: 1,
        type: "scroll-to",
        id: selectedSectionId,
      },
      "*",
    );
  }, [selectedSectionId]);

  return (
    <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-muted/40 p-2 sm:p-4">
      {/* Loading overlay */}
      {isLoading && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-background/50 backdrop-blur-2xs">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground shadow-sm">
            <Loader2 className="size-4 animate-spin text-primary" />
            <span>{t("studio.loading_preview")}</span>
          </div>
        </div>
      )}

      {/* Viewport Frame Container */}
      <div
        className={`relative flex items-center justify-center transition-all duration-300 ${
          viewport === "desktop"
            ? "size-full"
            : viewport === "tablet"
            ? "h-[94%] max-h-[1024px] w-[768px] rounded-2xl border-8 border-slate-800 bg-background shadow-2xl overflow-hidden"
            : "h-[844px] max-h-[96%] w-[390px] rounded-[48px] border-[10px] border-slate-900 bg-background shadow-2xl overflow-hidden flex flex-col"
        }`}
      >
        {/* Mobile Device Notch / Dynamic Island */}
        {viewport === "mobile" && (
          <div className="absolute top-2 z-30 flex h-6 w-full items-center justify-center pointer-events-none">
            <div className="h-4 w-24 rounded-full bg-slate-900 flex items-center justify-end px-2">
              <div className="size-2 rounded-full bg-slate-800/80" />
            </div>
          </div>
        )}

        <iframe
          key={iframeKey}
          ref={iframeRef}
          src={previewUrl}
          title={t("studio.storefront_preview")}
          onLoad={() => setIsLoading(false)}
          className="size-full border-0 bg-background"
        />

        {/* Mobile Home Bar Indicator */}
        {viewport === "mobile" && (
          <div className="absolute bottom-1 z-30 flex h-4 w-full items-center justify-center pointer-events-none">
            <div className="h-1 w-28 rounded-full bg-slate-800/60" />
          </div>
        )}
      </div>

      {/* Floating Refresh Preview Button */}
      <div className="absolute bottom-4 end-4 z-20">
        <button
          type="button"
          onClick={() => {
            setIsLoading(true);
            setIframeKey((k) => k + 1);
          }}
          className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-md transition-all hover:bg-muted hover:text-foreground"
          title={t("studio.reload_preview")}
        >
          <RefreshCw className="size-4" />
        </button>
      </div>
    </div>
  );
}
