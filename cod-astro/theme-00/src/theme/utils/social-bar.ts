import type { StoreConfig } from "@wocart/storefront";
import type { LayoutStrings } from "@/theme/content/types/layout";

export type SocialPlatform =
  | "whatsapp"
  | "facebook"
  | "instagram"
  | "tiktok"
  | "youtube"
  | "snapchat"
  | "x"
  | "telegram";

export interface ResolvedSocialLink {
  key: SocialPlatform;
  label: string;
  href: string;
}

type ConfigWithSocial = StoreConfig & {
  whatsappNumber?: string | null;
  facebookUrl?: string | null;
  instagramUrl?: string | null;
  tiktokUrl?: string | null;
  youtubeUrl?: string | null;
  snapchatUrl?: string | null;
  xUrl?: string | null;
  telegramUrl?: string | null;
  social?: Partial<Record<SocialPlatform | `${SocialPlatform}Url`, string | null>>;
};

function cleanUrl(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  return trimmed;
}

function toWhatsappHref(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  if (/^https?:\/\/wa\.me\//i.test(trimmed)) return trimmed;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 6 ? `https://wa.me/${digits}` : null;
}

export function resolveSocialBarLinks(
  config: StoreConfig,
  content: Pick<
    LayoutStrings,
    | "socialWhatsapp"
    | "socialFacebook"
    | "socialInstagram"
    | "socialTiktok"
    | "socialYoutube"
    | "socialSnapchat"
    | "socialX"
    | "socialTelegram"
  >,
  fallbackWhatsappHref?: string | null,
): ResolvedSocialLink[] {
  const cfg = config as ConfigWithSocial;
  const social = cfg.social ?? {};

  const candidates: Array<{ key: SocialPlatform; label: string; href: string | null }> = [
    {
      key: "whatsapp",
      label: content.socialWhatsapp,
      href:
        cleanUrl(fallbackWhatsappHref) ??
        toWhatsappHref(social.whatsappUrl ?? social.whatsapp ?? cfg.whatsappNumber),
    },
    {
      key: "facebook",
      label: content.socialFacebook,
      href: cleanUrl(social.facebookUrl ?? social.facebook ?? cfg.facebookUrl),
    },
    {
      key: "instagram",
      label: content.socialInstagram,
      href: cleanUrl(social.instagramUrl ?? social.instagram ?? cfg.instagramUrl),
    },
    {
      key: "tiktok",
      label: content.socialTiktok,
      href: cleanUrl(social.tiktokUrl ?? social.tiktok ?? cfg.tiktokUrl),
    },
    {
      key: "youtube",
      label: content.socialYoutube,
      href: cleanUrl(social.youtubeUrl ?? social.youtube ?? cfg.youtubeUrl),
    },
    {
      key: "snapchat",
      label: content.socialSnapchat,
      href: cleanUrl(social.snapchatUrl ?? social.snapchat ?? cfg.snapchatUrl),
    },
    {
      key: "x",
      label: content.socialX,
      href: cleanUrl(social.xUrl ?? social.x ?? cfg.xUrl),
    },
    {
      key: "telegram",
      label: content.socialTelegram,
      href: cleanUrl(social.telegramUrl ?? social.telegram ?? cfg.telegramUrl),
    },
  ];

  return candidates.filter((item): item is ResolvedSocialLink => Boolean(item.href));
}
