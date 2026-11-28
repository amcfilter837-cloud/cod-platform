/** Routes that fill the screen on their own: the root, which only redirects, the landing-page studio, and the theme editor. */
export const FRAMELESS_PATH = /^\/(?:landing-pages\/[^/]+\/studio\/?|themes\/editor\/?|)$/;

export function isFramelessPath(pathname: string): boolean {
  return FRAMELESS_PATH.test(pathname);
}
