/**
 * Browser-side shopping cart (S9) — the theme's ONE basket binding.
 *
 * The basket is a *wish*, not a fact. It lives in this browser and nowhere
 * else: the only facts are the catalog price and the stock count, which the
 * server re-reads at checkout whatever this file claims.
 *
 * Persistence, sanitising, duplicate merging, the line and quantity caps,
 * cross-tab notifications and the `items[]` wire projection are all
 * `@wocart/storefront`'s `createBasketStore` — this module binds exactly one
 * store per tab and re-exports the names the theme's scripts already import.
 * A rule about baskets therefore has one definition, in the SDK, and one
 * place to change it; the S9 gate forbids re-deriving any of it here.
 *
 * Defensive by contract, still: the SDK's store degrades a broken/blocked
 * localStorage to "no cart", never to a broken storefront, and without a
 * `window` (SSR, tests) it falls back to memory.
 */
import {
  MAX_BASKET_LINES,
  MAX_BASKET_LINE_QUANTITY,
  basketLineKey,
  createBasketStore,
  toOrderItems as projectOrderItems,
  type BasketLine,
  type BasketSelectionLine,
  type CreateOrderVariantSelection,
} from "@wocart/storefront";

export { MAX_BASKET_LINES, MAX_BASKET_LINE_QUANTITY };
export type { BasketLine, BasketSelectionLine };

const store = createBasketStore();

function resolveTenantId(): string {
  if (typeof document !== "undefined") {
    const raw =
      document.body?.dataset.tenantId ||
      document.getElementById("cart-root")?.dataset.tenantId ||
      window.location.hostname ||
      "default";
    return raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_");
  }
  return "default";
}

export function tenantCartStorageKey(): string {
  return `partix_cart_${resolveTenantId()}`;
}

function mirrorTenantCart(lines: BasketLine[]): void {
  if (typeof window === "undefined") return;
  try {
    const key = tenantCartStorageKey();
    if (lines.length === 0) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(lines));
    }
  } catch {
    // Ignore storage quota/privacy failures; SDK store remains authoritative.
  }
}

export function syncTenantCartMirror(): void {
  mirrorTenantCart(getCart());
}

type Listener = (lines: BasketLine[]) => void;

/** Same identity rule the server uses: product AND variant. */
export function lineKey(productId: string, variantId: string | null): string {
  return basketLineKey(productId, variantId);
}

/** A snapshot, not the store's own array — callers cannot mutate the basket by accident. */
export function getCart(): BasketLine[] {
  return [...store.getLines()];
}

/** Whether the cart can persist at all. The UI hides itself when it cannot. */
export function isCartAvailable(): boolean {
  return store.isPersistent();
}

export function cartCount(lines: BasketLine[] = getCart()): number {
  return lines.reduce((total, line) => total + line.quantity, 0);
}

export function cartSubtotal(lines: BasketLine[] = getCart()): number {
  return lines.reduce((total, line) => total + line.unitPrice * line.quantity, 0);
}

/** Returns the resulting cart so callers can render without a second read. */
export function addLine(line: BasketLine): BasketLine[] {
  const next = [...store.addLine(line)];
  mirrorTenantCart(next);
  return next;
}

/** An offer chosen piece by piece: one line per variant, all of them or none. Returns the resulting cart. */
export function addSelections(line: BasketSelectionLine, selections: readonly CreateOrderVariantSelection[]): BasketLine[] {
  const next = [...store.addSelections(line, selections)];
  mirrorTenantCart(next);
  return next;
}

export function setQuantity(key: string, quantity: number): BasketLine[] {
  const next = [...store.setQuantity(key, quantity)];
  mirrorTenantCart(next);
  return next;
}

export function removeLine(key: string): BasketLine[] {
  const next = [...store.removeLine(key)];
  mirrorTenantCart(next);
  return next;
}

export function clearCart(): BasketLine[] {
  const next = [...store.clear()];
  mirrorTenantCart(next);
  return next;
}

/**
 * Subscribe to cart changes, including changes made in another tab.
 *
 * Returns an unsubscribe function. The store re-reads storage on the browser's
 * `storage` event, which only fires in OTHER tabs — exactly what keeps a
 * second tab's badge honest.
 */
export function subscribe(listener: Listener): () => void {
  return store.subscribe((lines) => listener([...lines]));
}

/** The wire shape POST /store/cart/validate and the order form both expect. */
export function toOrderItems(lines: BasketLine[] = getCart()) {
  return projectOrderItems(lines);
}
