import type { StorefrontThemeId } from "@/theme/config";

export interface ThemeMeta {
  id: StorefrontThemeId;
  name: {
    en: string;
    fr: string;
    ar: string;
  };
  description: {
    en: string;
    fr: string;
    ar: string;
  };
  defaultPort: number;
  isActive: boolean;
}

export interface ThemeDraftParts {
  documents: Record<string, Record<string, unknown> | null>;
  settings: Record<string, unknown>;
  content: Record<string, Record<string, string>>;
}

export interface ThemeDraft {
  id: string;
  storeId: string;
  themeKey: string;
  themeVersion: string;
  name: string | null;
  revision: number;
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
  parts: ThemeDraftParts;
}

export interface SaveThemeDraftInput {
  themeVersion?: string;
  name?: string | null;
  revision: number;
  parts: {
    documents?: Record<string, Record<string, unknown> | null>;
    settings?: Record<string, unknown>;
    content?: Record<string, Record<string, string>>;
  };
}

export interface PublishThemeResult {
  publicationId: string;
  themeKey: string;
  publishedAt: string;
  revalidated: boolean;
  revalidateStatus?: string;
}

export interface ThemePublicationItem {
  id: string;
  themeKey: string;
  themeVersion: string;
  publishedAt: string;
  publishedBy: string | null;
}
