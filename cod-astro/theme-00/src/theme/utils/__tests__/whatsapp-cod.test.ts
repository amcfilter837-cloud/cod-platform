import { describe, expect, it } from "vitest";
import { buildWhatsAppCodHref, extractWhatsAppPhone } from "../whatsapp";

describe("WhatsApp COD link builder", () => {
  it("extracts digits from wa.me URL and builds structured COD message", () => {
    const phone = extractWhatsAppPhone("https://wa.me/213555123456?text=Hello");
    expect(phone).toBe("213555123456");

    const href = buildWhatsAppCodHref({
      phoneDigits: phone,
      greeting: "Hello, I would like to place a Cash on Delivery order:",
      productLabel: "Product",
      productName: "Cashmere Coat",
      variantLabel: "Black / M",
      bundleLabel: "Quantity / Bundle",
      quantityText: "2 pcs",
      deliveryLabel: "Delivery",
      deliveryMethod: "Domicile",
      wilayaLabel: "Wilaya",
      wilayaText: "16 · Alger",
      communeText: "Hydra",
      customerName: "Amine",
      customerPhone: "0555123456",
      totalLabel: "Total",
      totalText: "24 500 DZD",
    });

    expect(href.startsWith("https://wa.me/213555123456?text=")).toBe(true);
    const decoded = decodeURIComponent(href.split("?text=")[1] ?? "");
    expect(decoded).toContain("Cashmere Coat (Black / M)");
    expect(decoded).toContain("Quantity / Bundle: 2 pcs");
    expect(decoded).toContain("Delivery: Domicile");
    expect(decoded).toContain("Wilaya: 16 · Alger - Hydra");
    expect(decoded).toContain("Amine / 0555123456");
    expect(decoded).toContain("Total: 24 500 DZD");
  });
});
