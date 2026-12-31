import { describe, expect, it } from "vitest";
import {
  THEMES_34_BINDINGS,
  ALL_THEME_CHECKOUT_BINDINGS,
  resolveThemeCheckoutBinding,
} from "@/theme/showcases/registry-34";
import {
  buildWilayaOptions,
  computeCheckoutTotals,
  DEFAULT_DOMICILE_FEE_DZD,
  DEFAULT_STOP_DESK_FEE_DZD,
  getActionBarLabels,
  getCheckoutLabels,
  getProviderModalLabels,
  normalizeCheckoutPhone,
  pxBuildCartStorageKey,
  pxUpsertCartItem,
  validateCheckoutInput,
  type CheckoutOrderItem,
} from "@/theme/showcases/checkout-types";
import { THEME_REGISTRY } from "@/theme/registry/theme-registry";
import { assertAll34ThemesCodBound } from "@/theme/registry/assertCodBindings";
import {
  ALLOW_CURRENCY_SWITCH,
  enforceDzdCurrency,
  formatDzd,
  STORE_CURRENCY,
} from "@/theme/utils/formatDzd";

describe("Shared Checkout Contract — 34-theme registry", () => {
  it("registers all 34 themes (theme-01..theme-34) plus theme-00", () => {
    expect(THEMES_34_BINDINGS).toHaveLength(34);
    expect(ALL_THEME_CHECKOUT_BINDINGS).toHaveLength(35);

    const ids = new Set(THEMES_34_BINDINGS.map((t) => t.id));
    for (let i = 1; i <= 34; i += 1) {
      const id = `theme-${String(i).padStart(2, "0")}`;
      expect(ids.has(id)).toBe(true);
      expect(THEME_REGISTRY[id]).toBeDefined();
    }
  });

  it("resolves dir and locale overrides cleanly for RTL, LTR, and 3D themes", () => {
    expect(resolveThemeCheckoutBinding("theme-30").dir).toBe("rtl");
    expect(resolveThemeCheckoutBinding("theme-30", "fr", "ltr").dir).toBe("ltr");
    expect(resolveThemeCheckoutBinding("theme-10").locale).toBe("ar");
    expect(resolveThemeCheckoutBinding("theme-22").dir).toBe("ltr");
    expect(resolveThemeCheckoutBinding("unknown-theme").id).toBe("theme-00");
  });
});

describe("Shared Checkout Contract — 69 wilayas & communes", () => {
  it("builds all 69 Algerian wilayas with non-empty commune lists", () => {
    const wilayas = buildWilayaOptions(undefined, "ar");
    expect(wilayas).toHaveLength(69);
    expect(wilayas[0]?.code).toBe("01");
    expect(wilayas[68]?.code).toBe("69");

    const algiers = wilayas.find((w) => w.code === "16");
    expect(algiers).toBeDefined();
    expect(algiers!.communes.length).toBeGreaterThan(30);
    expect(algiers!.domicileFee).toBeGreaterThan(0);
    expect(algiers!.stopDeskFee).toBeGreaterThan(0);
  });

  it("applies custom store shipping rates when provided", () => {
    const wilayas = buildWilayaOptions(
      { "16": { home: 500, stopDesk: 300 } },
      "fr",
    );
    const algiers = wilayas.find((w) => w.code === "16")!;
    expect(algiers.domicileFee).toBe(500);
    expect(algiers.stopDeskFee).toBe(300);
  });

  it("falls back to default fees instead of 0 DA when rates are unset or zero", () => {
    const wilayas = buildWilayaOptions(
      { "16": { home: 0, stopDesk: 0 } },
      "ar",
    );
    const algiers = wilayas.find((w) => w.code === "16")!;
    expect(algiers.domicileFee).toBe(DEFAULT_DOMICILE_FEE_DZD);
    expect(algiers.stopDeskFee).toBe(DEFAULT_STOP_DESK_FEE_DZD);
  });

  it("exposes localized action bar labels for ar, fr, and en", () => {
    expect(getActionBarLabels("ar").orderNow).toBe("اطلب الآن");
    expect(getActionBarLabels("fr").orderNow).toBe("Commander");
    expect(getActionBarLabels("en").orderNow).toBe("Order now");
  });

  it("enforces DZD-only currency across all 34 themes and theme-00", () => {
    expect(STORE_CURRENCY).toBe("DZD");
    expect(ALLOW_CURRENCY_SWITCH).toBe(false);
    expect(enforceDzdCurrency("USD")).toBe("DZD");
    expect(enforceDzdCurrency("EUR")).toBe("DZD");
    for (const binding of ALL_THEME_CHECKOUT_BINDINGS) {
      expect(binding.currency).toBe("DZD");
      expect(binding.allowCurrencySwitch).toBe(false);
    }
    expect(formatDzd(4500, "ar")).toContain("د.ج");
    expect(formatDzd(4500, "fr")).toContain("DA");
    expect(formatDzd(4500, "en")).toContain("DA");
  });

  it("passes assertAll34ThemesCodBound for THEME_REGISTRY", () => {
    const ids = Object.keys(THEME_REGISTRY).filter((id) => id !== "theme-00");
    const result = assertAll34ThemesCodBound(ids);
    expect(result.ok).toBe(true);
    expect(result.missing).toEqual([]);
    expect(result.nonDzd).toEqual([]);
  });

  it("upserts DZD cart items, builds scoped storage keys, and exposes provider modal labels", () => {
    expect(pxBuildCartStorageKey("my-store", "theme-15")).toBe(
      "partix_cart_dzd_my-store_theme-15",
    );
    const first = pxUpsertCartItem<CheckoutOrderItem>(
      [],
      { productId: "p1", title: "Serum", variant: "30ml", unitPriceDzd: 2500 },
      2,
    );
    expect(first).toHaveLength(1);
    expect(first[0]?.qty).toBe(2);

    const second = pxUpsertCartItem(
      first,
      { productId: "p1", title: "Serum", variant: "30ml", unitPriceDzd: 2600 },
      1,
    );
    expect(second).toHaveLength(1);
    expect(second[0]?.qty).toBe(3);
    expect(second[0]?.unitPriceDzd).toBe(2600);

    expect(getProviderModalLabels("ar").modalTitle).toContain("DZD");
    expect(getProviderModalLabels("fr").modalTitle).toContain("DZD");
    expect(getProviderModalLabels("en").modalTitle).toContain("DZD");
  });
});

describe("Shared Checkout Contract — single delivery fee & validation", () => {
  const sampleItems: CheckoutOrderItem[] = [
    { productId: "p1", title: "Item A", unitPriceDzd: 4500, qty: 2 },
    { productId: "p2", title: "Item B", unitPriceDzd: 3000, qty: 1 },
  ];

  it("charges strictly ONE shipping fee regardless of item count or quantity", () => {
    const wilayas = buildWilayaOptions({ "16": { home: 600, stopDesk: 400 } });
    const algiers = wilayas.find((w) => w.code === "16")!;

    const home = computeCheckoutTotals(sampleItems, algiers, "domicile");
    expect(home.subtotalDzd).toBe(12000);
    expect(home.shippingFeeDzd).toBe(600);
    expect(home.totalDzd).toBe(12600);

    const desk = computeCheckoutTotals(sampleItems, algiers, "stop_desk");
    expect(desk.subtotalDzd).toBe(12000);
    expect(desk.shippingFeeDzd).toBe(400);
    expect(desk.totalDzd).toBe(12400);
  });

  it("normalizes valid Algerian mobiles and rejects invalid numbers", () => {
    expect(normalizeCheckoutPhone("0550 12 34 56")).toBe("0550123456");
    expect(normalizeCheckoutPhone("+213661234567")).toBe("0661234567");
    expect(normalizeCheckoutPhone("0770123456")).toBe("0770123456");
    expect(normalizeCheckoutPhone("0211234567")).toBeNull();
    expect(normalizeCheckoutPhone("05501234")).toBeNull();
  });

  it("requires address for domicile and allows empty address for stop_desk", () => {
    const labels = getCheckoutLabels("ar");
    const homeMissing = validateCheckoutInput({
      fullName: "Amine",
      phone: "0550123456",
      wilayaCode: "16",
      commune: "Hydra",
      address: "",
      deliveryMode: "domicile",
      requiresAddressForStopDesk: false,
      labels,
    });
    expect(homeMissing.ok).toBe(false);

    const deskOk = validateCheckoutInput({
      fullName: "Amine",
      phone: "0550123456",
      wilayaCode: "16",
      commune: "Hydra",
      address: "",
      deliveryMode: "stop_desk",
      requiresAddressForStopDesk: false,
      labels,
    });
    expect(deskOk.ok).toBe(true);
  });
});
