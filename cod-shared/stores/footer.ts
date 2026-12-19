import { z } from "zod";

export const FOOTER_THEME_KEY = "footer_builder";

export const localizedTextSchema = z.object({
  ar: z.string().max(300).default(""),
  en: z.string().max(300).default(""),
  fr: z.string().max(300).default(""),
});

export type LocalizedFooterText = z.infer<typeof localizedTextSchema>;

export const footerLinkSchema = z.object({
  id: z.string().min(1).max(64),
  label: localizedTextSchema,
  href: z.string().max(500).default("/"),
  openInNewTab: z.boolean().default(false),
  visible: z.boolean().default(true),
});

export type FooterLink = z.infer<typeof footerLinkSchema>;

export const footerColumnSchema = z.object({
  id: z.string().min(1).max(64),
  title: localizedTextSchema,
  order: z.number().int().min(0).max(99).default(0),
  visible: z.boolean().default(true),
  links: z.array(footerLinkSchema).max(20).default([]),
});

export type FooterColumn = z.infer<typeof footerColumnSchema>;

export const footerSocialLinksSchema = z.object({
  whatsapp: z.string().max(500).default(""),
  facebook: z.string().max(500).default(""),
  instagram: z.string().max(500).default(""),
  tiktok: z.string().max(500).default(""),
  youtube: z.string().max(500).default(""),
  snapchat: z.string().max(500).default(""),
  x: z.string().max(500).default(""),
  telegram: z.string().max(500).default(""),
});

export type FooterSocialLinks = z.infer<typeof footerSocialLinksSchema>;

export const footerContactSchema = z.object({
  phone: z.string().max(64).default(""),
  email: z.string().max(160).default(""),
  address: z.string().max(300).default(""),
  workingHours: z.string().max(200).default(""),
  copyright: localizedTextSchema.default({ ar: "", en: "", fr: "" }),
  showExchangeLink: z.boolean().default(true),
  exchangeLinkHref: z.string().max(300).default("/exchange"),
});

export type FooterContactConfig = z.infer<typeof footerContactSchema>;

export const footerConfigSchema = z.object({
  enabled: z.boolean().default(true),
  columnsCount: z.number().int().min(1).max(4).default(3),
  showLogo: z.boolean().default(true),
  showDescription: z.boolean().default(true),
  showLanguageCurrency: z.boolean().default(true),
  showSocialBar: z.boolean().default(true),
  columns: z.array(footerColumnSchema).max(8).default([]),
  contact: footerContactSchema.default({
    phone: "",
    email: "",
    address: "",
    workingHours: "",
    copyright: { ar: "", en: "", fr: "" },
    showExchangeLink: true,
    exchangeLinkHref: "/exchange",
  }),
  social: footerSocialLinksSchema.default({
    whatsapp: "",
    facebook: "",
    instagram: "",
    tiktok: "",
    youtube: "",
    snapchat: "",
    x: "",
    telegram: "",
  }),
});

export type FooterConfig = z.infer<typeof footerConfigSchema>;

export const DEFAULT_FOOTER_CONFIG: FooterConfig = {
  enabled: true,
  columnsCount: 3,
  showLogo: true,
  showDescription: true,
  showLanguageCurrency: true,
  showSocialBar: true,
  columns: [
    {
      id: "col_shop",
      title: { ar: "المتجر", en: "Shop", fr: "Boutique" },
      order: 0,
      visible: true,
      links: [
        {
          id: "lnk_home",
          label: { ar: "الرئيسية", en: "Home", fr: "Accueil" },
          href: "/",
          openInNewTab: false,
          visible: true,
        },
        {
          id: "lnk_exchange",
          label: {
            ar: "طلب تبديل المنتج",
            en: "Exchange Request",
            fr: "Demande d'échange",
          },
          href: "/exchange",
          openInNewTab: false,
          visible: true,
        },
      ],
    },
    {
      id: "col_policies",
      title: { ar: "السياسات", en: "Policies", fr: "Politiques" },
      order: 1,
      visible: true,
      links: [
        {
          id: "lnk_privacy",
          label: { ar: "سياسة الخصوصية", en: "Privacy Policy", fr: "Confidentialité" },
          href: "/policies/privacy",
          openInNewTab: false,
          visible: true,
        },
        {
          id: "lnk_returns",
          label: {
            ar: "سياسة الاستبدال والاسترجاع",
            en: "Returns & Exchanges",
            fr: "Retours et échanges",
          },
          href: "/policies/returns",
          openInNewTab: false,
          visible: true,
        },
        {
          id: "lnk_terms",
          label: { ar: "شروط الاستخدام", en: "Terms of Service", fr: "Conditions" },
          href: "/policies/terms",
          openInNewTab: false,
          visible: true,
        },
      ],
    },
  ],
  contact: {
    phone: "",
    email: "",
    address: "",
    workingHours: "",
    copyright: {
      ar: "جميع الحقوق محفوظة.",
      en: "All rights reserved.",
      fr: "Tous droits réservés.",
    },
    showExchangeLink: true,
    exchangeLinkHref: "/exchange",
  },
  social: {
    whatsapp: "",
    facebook: "",
    instagram: "",
    tiktok: "",
    youtube: "",
    snapchat: "",
    x: "",
    telegram: "",
  },
};

export function normalizeFooterConfig(raw: unknown): FooterConfig {
  const parsed = footerConfigSchema.safeParse(raw);
  if (!parsed.success) {
    return DEFAULT_FOOTER_CONFIG;
  }
  const sortedColumns = [...parsed.data.columns].sort((a, b) => a.order - b.order);
  return {
    ...parsed.data,
    columns: sortedColumns.map((col, idx) => ({ ...col, order: idx })),
  };
}

export function getActiveFooterSocialEntries(
  social: FooterSocialLinks,
): Array<{ key: keyof FooterSocialLinks; href: string }> {
  const keys: Array<keyof FooterSocialLinks> = [
    "whatsapp",
    "facebook",
    "instagram",
    "tiktok",
    "youtube",
    "snapchat",
    "x",
    "telegram",
  ];
  const entries: Array<{ key: keyof FooterSocialLinks; href: string }> = [];
  for (const key of keys) {
    const value = social[key]?.trim();
    if (!value) continue;
    if (key === "whatsapp" && !/^https?:\/\//i.test(value)) {
      const digits = value.replace(/\D/g, "");
      if (digits.length >= 6) entries.push({ key, href: `https://wa.me/${digits}` });
      continue;
    }
    entries.push({ key, href: value });
  }
  return entries;
}
