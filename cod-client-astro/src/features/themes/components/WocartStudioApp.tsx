import { useCallback, useEffect, useState } from "react";
import { StudioHeader, type StudioLocale, type ViewportMode, type PreviewMode } from "./StudioHeader";
import { StudioSectionsTree, type StudioSectionInstance } from "./StudioSectionsTree";
import { StudioInspector } from "./StudioInspector";
import { StudioPreviewCanvas } from "./StudioPreviewCanvas";
import {
  getThemeDraft,
  getThemeManifest,
  saveThemeDraft,
  publishThemeDraft,
} from "../api";
import { STOREFRONT_THEME_REGISTRY, DEFAULT_STOREFRONT_THEME, type StorefrontThemeId } from "@/theme/config";
import { getMyStore } from "@/features/settings/api";
import {
  DEFAULT_STOREFRONT_TEMPLATE,
  normalizeStorefrontTemplate,
  type StorefrontTemplateKey,
} from "../../../../../cod-shared/templates/solene-3d-ring";
import { notify } from "@/lib/notify";
import { resolveStorefrontBaseUrl } from "@/lib/storefront-url";
import { useT } from "@/i18n/react";
import { Loader2 } from "lucide-react";
import { RequireAuth } from "@/features/auth/components/RequireAuth";

function WocartStudioContent() {
  const t = useT("themes");

  // Read theme from URL query param e.g. /themes/editor?theme=theme-01
  const [themeId] = useState<StorefrontThemeId>(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search).get("theme");
      if (p && p in STOREFRONT_THEME_REGISTRY) return p as StorefrontThemeId;
    }
    return DEFAULT_STOREFRONT_THEME;
  });

  const [isLoading, setIsLoading] = useState(true);
  const [manifest, setManifest] = useState<any>(null);
  const [surface, setSurface] = useState<string>("home");
  const [locale, setLocale] = useState<StudioLocale>("ar");
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [previewMode, setPreviewMode] = useState<PreviewMode>("edit");
  const [activeTab, setActiveTab] = useState<"sections" | "settings">("sections");

  // Sections states
  const [headerSections, setHeaderSections] = useState<StudioSectionInstance[]>([]);
  const [sections, setSections] = useState<StudioSectionInstance[]>([]);
  const [footerSections, setFooterSections] = useState<StudioSectionInstance[]>([]);
  const [themeSettings, setThemeSettings] = useState<Record<string, any>>({});
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);

  // Draft revision & states
  const [storefrontTemplate, setStorefrontTemplate] = useState<StorefrontTemplateKey>(DEFAULT_STOREFRONT_TEMPLATE);
  const [storeDomain, setStoreDomain] = useState<string | null>(null);
  const [revision, setRevision] = useState<number>(0);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Undo / Redo history for page sections
  const [history, setHistory] = useState<StudioSectionInstance[][]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  // Storefront base URL for preview
  const meta = STOREFRONT_THEME_REGISTRY[themeId] || STOREFRONT_THEME_REGISTRY[DEFAULT_STOREFRONT_THEME];
  const storefrontUrl = resolveStorefrontBaseUrl(storeDomain, meta.defaultPort);

  // Initial data loading
  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setIsLoading(true);
      try {
        const [{ manifest: mf }, draftData, store] = await Promise.all([
          getThemeManifest(themeId),
          getThemeDraft(themeId),
          getMyStore().catch(() => null),
        ]);

        if (cancelled) return;

        if (store) {
          setStorefrontTemplate(normalizeStorefrontTemplate(store.storefrontTemplate));
          setStoreDomain(store.domain ?? null);
        }

        setManifest(mf);

        if (draftData) {
          setRevision(draftData.revision ?? 0);
          setThemeSettings(draftData.parts?.settings || {});

          // Resolve Header area
          const headerDoc = draftData.parts?.documents?.["area:header"];
          if (headerDoc && Array.isArray(headerDoc.sections)) {
            setHeaderSections(headerDoc.sections);
          } else {
            setHeaderSections([
              { id: "announcement", type: "announcement-bar", props: {} },
              { id: "header", type: "header", props: {} },
            ]);
          }

          // Resolve Footer area
          const footerDoc = draftData.parts?.documents?.["area:footer"];
          if (footerDoc && Array.isArray(footerDoc.sections)) {
            setFooterSections(footerDoc.sections);
          } else {
            setFooterSections([{ id: "footer", type: "footer", props: {} }]);
          }

          // Resolve surface document
          const doc = draftData.parts?.documents?.[surface];
          if (doc && Array.isArray(doc.sections)) {
            setSections(doc.sections);
          } else {
            // Fallback to manifest default surface document
            const defaultDoc = mf?.surfaces?.find((s: any) => s.id === surface)?.default;
            if (defaultDoc && Array.isArray(defaultDoc.sections)) {
              setSections(defaultDoc.sections);
            } else {
              setSections([]);
            }
          }
        }
      } catch {
        // Fallback to default
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, [themeId, surface]);

  // Push to history on user change
  const pushSectionsChange = useCallback(
    (newSections: StudioSectionInstance[]) => {
      setSections(newSections);
      setHasUnsavedChanges(true);

      setHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        return [...sliced, newSections];
      });
      setHistoryIndex((prev) => prev + 1);
    },
    [historyIndex],
  );

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex((prev) => prev - 1);
      setSections(history[historyIndex - 1]);
      setHasUnsavedChanges(true);
    }
  }, [historyIndex, history]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex((prev) => prev + 1);
      setSections(history[historyIndex + 1]);
      setHasUnsavedChanges(true);
    }
  }, [historyIndex, history]);

  // Section actions
  const handleToggleVisibility = useCallback(
    (id: string) => {
      pushSectionsChange(
        sections.map((s) => (s.id === id ? { ...s, hidden: !s.hidden } : s)),
      );
    },
    [sections, pushSectionsChange],
  );

  const handleDuplicateSection = useCallback(
    (id: string) => {
      const idx = sections.findIndex((s) => s.id === id);
      if (idx === -1) return;
      const target = sections[idx];
      const copy: StudioSectionInstance = {
        ...target,
        id: `${target.type}-${Date.now()}`,
      };
      const next = [...sections];
      next.splice(idx + 1, 0, copy);
      pushSectionsChange(next);
      setSelectedSectionId(copy.id);
    },
    [sections, pushSectionsChange],
  );

  const handleRemoveSection = useCallback(
    (id: string) => {
      pushSectionsChange(sections.filter((s) => s.id !== id));
      if (selectedSectionId === id) setSelectedSectionId(null);
    },
    [sections, selectedSectionId, pushSectionsChange],
  );

  const handleAddSection = useCallback(
    (type: string) => {
      const newInstance: StudioSectionInstance = {
        id: `${type}-${Date.now()}`,
        type,
        props: {},
      };
      pushSectionsChange([...sections, newInstance]);
      setSelectedSectionId(newInstance.id);
    },
    [sections, pushSectionsChange],
  );

  const handleUpdateSectionProps = useCallback(
    (sectionId: string, updatedProps: Record<string, any>) => {
      // Check if it belongs to header, page, or footer
      if (sections.some((s) => s.id === sectionId)) {
        pushSectionsChange(
          sections.map((s) => (s.id === sectionId ? { ...s, props: updatedProps } : s)),
        );
      } else if (headerSections.some((s) => s.id === sectionId)) {
        setHeaderSections((prev) =>
          prev.map((s) => (s.id === sectionId ? { ...s, props: updatedProps } : s)),
        );
        setHasUnsavedChanges(true);
      } else if (footerSections.some((s) => s.id === sectionId)) {
        setFooterSections((prev) =>
          prev.map((s) => (s.id === sectionId ? { ...s, props: updatedProps } : s)),
        );
        setHasUnsavedChanges(true);
      }
    },
    [sections, headerSections, footerSections, pushSectionsChange],
  );

  // Add a block to a repeatable list inside a section
  const handleAddBlock = useCallback(
    (sectionId: string, listKey: string) => {
      const target = sections.find((s) => s.id === sectionId);
      if (!target) return;
      const currentList = Array.isArray(target.props?.[listKey]) ? target.props[listKey] : [];
      const newBlock = { id: `block-${Date.now()}`, props: { title: t("studio.new_item"), question: t("studio.new_question") } };
      handleUpdateSectionProps(sectionId, {
        ...(target.props || {}),
        [listKey]: [...currentList, newBlock],
      });
    },
    [sections, handleUpdateSectionProps],
  );

  // Remove a block from a repeatable list inside a section
  const handleRemoveBlock = useCallback(
    (sectionId: string, listKey: string, blockIndex: number) => {
      const target = sections.find((s) => s.id === sectionId);
      if (!target || !Array.isArray(target.props?.[listKey])) return;
      const nextList = [...target.props[listKey]];
      nextList.splice(blockIndex, 1);
      handleUpdateSectionProps(sectionId, {
        ...(target.props || {}),
        [listKey]: nextList,
      });
    },
    [sections, handleUpdateSectionProps],
  );

  // Save Draft
  const handleSaveDraft = async () => {
    setIsSaving(true);
    try {
      const res = await saveThemeDraft(themeId, {
        revision,
        parts: {
          documents: {
            [surface]: {
              version: 1,
              surface,
              sections,
            },
            "area:header": {
              version: 1,
              surface: "area:header",
              sections: headerSections,
            },
            "area:footer": {
              version: 1,
              surface: "area:footer",
              sections: footerSections,
            },
          },
          settings: themeSettings,
        },
      });
      setRevision(res.revision);
      setHasUnsavedChanges(false);
      notify.success(t("studio.saved"));
    } catch (err: any) {
      notify.error(err?.message || t("studio.saving"));
    } finally {
      setIsSaving(false);
    }
  };

  // Publish Draft
  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      // First save draft
      await saveThemeDraft(themeId, {
        revision,
        parts: {
          documents: {
            [surface]: {
              version: 1,
              surface,
              sections,
            },
            "area:header": {
              version: 1,
              surface: "area:header",
              sections: headerSections,
            },
            "area:footer": {
              version: 1,
              surface: "area:footer",
              sections: footerSections,
            },
          },
          settings: themeSettings,
        },
      });

      // Then publish
      await publishThemeDraft(themeId);
      setHasUnsavedChanges(false);
      notify.success(t("studio.published_success"));
    } catch (err: any) {
      notify.error(err?.message || t("studio.publishing"));
    } finally {
      setIsPublishing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="font-medium text-sm text-muted-foreground">{t("studio.title")}…</p>
        </div>
      </div>
    );
  }

  // Find the selected section in page, header, or footer
  const selectedSection =
    sections.find((s) => s.id === selectedSectionId) ||
    headerSections.find((s) => s.id === selectedSectionId) ||
    footerSections.find((s) => s.id === selectedSectionId) ||
    null;

  const manifestComponent = selectedSection && manifest?.components ? manifest.components[selectedSection.type] : null;

  const currentThemeMeta = STOREFRONT_THEME_REGISTRY[themeId] || STOREFRONT_THEME_REGISTRY[DEFAULT_STOREFRONT_THEME];
  const themeName = currentThemeMeta.name[locale] || currentThemeMeta.name.en;

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background text-foreground select-none">
      {/* 1. Top Studio Toolbar */}
      <StudioHeader
        themeName={themeName}
        themeId={themeId}
        surface={surface}
        onSurfaceChange={(s) => {
          setSurface(s);
          setSelectedSectionId(null);
        }}
        locale={locale}
        onLocaleChange={setLocale}
        viewport={viewport}
        onViewportChange={setViewport}
        previewMode={previewMode}
        onPreviewModeChange={setPreviewMode}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onUndo={handleUndo}
        onRedo={handleRedo}
        isSaving={isSaving}
        isPublishing={isPublishing}
        hasUnsavedChanges={hasUnsavedChanges}
        onSaveDraft={handleSaveDraft}
        onPublish={handlePublish}
      />

      {/* 2. Main Workbench Work Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Sections & Blocks Tree */}
        <StudioSectionsTree
          activeTab={activeTab}
          onTabChange={setActiveTab}
          headerSections={headerSections}
          sections={sections}
          footerSections={footerSections}
          selectedSectionId={selectedSectionId}
          onSelectSection={(id) => {
            setSelectedSectionId(id);
            if (id) setActiveTab("sections");
          }}
          onReorderSections={pushSectionsChange}
          onToggleSectionVisibility={handleToggleVisibility}
          onDuplicateSection={handleDuplicateSection}
          onRemoveSection={handleRemoveSection}
          onAddSection={handleAddSection}
          onAddBlock={handleAddBlock}
          onRemoveBlock={handleRemoveBlock}
          manifestComponents={manifest?.components || {}}
        />

        {/* Center: Live Preview Canvas */}
        <StudioPreviewCanvas
          storefrontUrl={storefrontUrl}
          themeId={themeId}
          storefrontTemplate={storefrontTemplate}
          surface={surface}
          locale={locale}
          viewport={viewport}
          previewMode={previewMode}
          draftDocument={{
            version: 1,
            surface,
            sections,
          }}
          themeSettings={themeSettings}
          selectedSectionId={selectedSectionId}
          onSelectSection={(id) => {
            setSelectedSectionId(id);
            if (id) setActiveTab("sections");
          }}
          revision={revision}
        />

        {/* Right: Dynamic Inspector & Settings */}
        <StudioInspector
          activeTab={activeTab}
          selectedSection={selectedSection}
          manifestComponent={manifestComponent}
          onUpdateSectionProps={handleUpdateSectionProps}
          onCloseSection={() => setSelectedSectionId(null)}
          onRemoveSection={handleRemoveSection}
          locale={locale}
          themeSettings={themeSettings}
          onUpdateThemeSettings={(settings) => {
            setThemeSettings(settings);
            setHasUnsavedChanges(true);
          }}
        />
      </div>
    </div>
  );
}

export function WocartStudioApp() {
  return (
    <RequireAuth>
      <WocartStudioContent />
    </RequireAuth>
  );
}
