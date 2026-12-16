/**
 * The theme's ONE image binding: the SDK's helpers, at the sizes this theme
 * shows, taking the store's media delivery (`Astro.locals.store.config.media`).
 *
 * - **Server-only callers.** Pages and components pass the request's config;
 *   browser scripts never import this module.
 * - **A photo that cannot be resized keeps its URL** (a `direct` delivery,
 *   local development): callers never branch on it.
 * - **One binding point.** A size missing here is added here, not rebuilt in
 *   a component.
 */
import { mediaImageSrcset, mediaImageUrl, pictureOf, type MediaDelivery, type PickedImage, type Picture } from "@wocart/storefront";

const THUMBNAIL = { width: 80, height: 80, fit: "cover", format: "auto", quality: 80 } as const;
const QUALITY = 82;
const DEFAULT_MEDIA_SERVER = "https://partix-server.amcfilter837.workers.dev";

export function resolveSafeMediaUrl(src: string, media?: MediaDelivery): string {
  const trimmed = src.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/media/")) {
    const mediaOrigin =
      media && "origin" in media && typeof (media as { origin?: unknown }).origin === "string"
        ? (media as { origin: string }).origin.replace(/\/+$/, "")
        : "";
    if (mediaOrigin.startsWith("http")) {
      return mediaOrigin.endsWith("/media")
        ? `${mediaOrigin}${trimmed.slice("/media".length)}`
        : `${mediaOrigin}${trimmed}`;
    }
    const envOrigin =
      (typeof process !== "undefined" && process.env?.COD_SERVER_URL
        ? process.env.COD_SERVER_URL
        : DEFAULT_MEDIA_SERVER
      ).replace(/\/+$/, "");
    return `${envOrigin}${trimmed}`;
  }
  return trimmed;
}

/** A photo at a width, in its own shape. */
export const imageSource = (src: string, media: MediaDelivery, width: number): string => {
  const safeSrc = resolveSafeMediaUrl(src, media);
  return mediaImageUrl(safeSrc, { width, fit: "scale-down", format: "auto", quality: QUALITY }, media) ?? safeSrc;
};

export const MOBILE_DESKTOP_WIDTHS = [420, 900] as const;

/** The same photo at several widths, so a phone downloads a phone-sized file; undefined when it cannot be resized. */
export const imageSrcset = (src: string, media: MediaDelivery, widths: readonly number[]): string | undefined =>
  mediaImageSrcset(src, widths, { delivery: media, quality: QUALITY }) ?? undefined;

/** 4G-first responsive srcset (420w mobile, 900w desktop) with format=auto WebP/AVIF negotiation. */
export const responsiveSrcset4G = (src: string, media: MediaDelivery): string | undefined =>
  imageSrcset(src, media, MOBILE_DESKTOP_WIDTHS);

/** Complete 4G-optimized <img> attributes for above-the-fold hero or below-the-fold lazy media. */
export const responsiveImageProps = (
  src: string,
  media: MediaDelivery,
  options: { priority?: "hero" | "lazy"; sizes?: string } = {},
) => {
  const isHero = options.priority === "hero";
  return {
    src: imageSource(src, media, 900),
    srcset: responsiveSrcset4G(src, media),
    sizes: options.sizes ?? "(max-width: 640px) 420px, 900px",
    decoding: "async" as const,
    ...(isHero ? { fetchpriority: "high" as const, loading: "eager" as const } : { loading: "lazy" as const }),
  };
};

/** A product's cart thumbnail. */
export const thumbnailImage = (src: string, media: MediaDelivery): string => {
  const safeSrc = resolveSafeMediaUrl(src, media);
  return mediaImageUrl(safeSrc, THUMBNAIL, media) ?? safeSrc;
};

/**
 * An image the merchant chose in the editor, ready to show: an `image` field
 * stores the image's Media Key, never a URL; this gives its URL, alt text and
 * `object-position` from its focal point.
 */
export const pickedPicture = (image: PickedImage | null | undefined, media: MediaDelivery): Picture | null => pictureOf(image, media);
