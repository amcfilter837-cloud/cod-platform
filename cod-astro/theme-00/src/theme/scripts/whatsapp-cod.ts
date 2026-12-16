import { buildWhatsAppCodHref } from "@/theme/utils/whatsapp";

function syncWhatsAppCodLink(btn: HTMLAnchorElement): void {
  const form = btn.closest("form");
  if (!form) return;
  const phoneDigits = btn.dataset.waPhone ?? "";
  if (!phoneDigits) return;

  const selectedVariants = Array.from(form.querySelectorAll<HTMLElement>(".variant-opt.is-selected"))
    .map((el) => el.dataset.value?.trim() || el.textContent?.trim() || "")
    .filter(Boolean);

  const qtyChecked = form.querySelector<HTMLInputElement>('input[name="quantity"]:checked');
  const qtyInput = qtyChecked ?? form.querySelector<HTMLInputElement>('input[name="quantity"]');
  const qtyLabel = qtyChecked?.closest("label")?.textContent?.trim().replace(/\s+/g, " ") || qtyInput?.value || "1";

  const deliveryChecked = form.querySelector<HTMLInputElement>('input[name="deliveryType"]:checked');
  const deliveryMethod =
    deliveryChecked?.closest("label")?.querySelector(".delivery-face-head")?.textContent?.trim() ||
    deliveryChecked?.value ||
    "";

  const wilayaSelect = form.querySelector<HTMLSelectElement>("#f-wilaya");
  const wilayaText = wilayaSelect?.selectedOptions?.[0]?.textContent?.trim() || "";
  const communeSelect = form.querySelector<HTMLSelectElement>("#f-commune");
  const communeText = communeSelect?.value ? communeSelect.selectedOptions?.[0]?.textContent?.trim() || "" : "";

  const customerName = form.querySelector<HTMLInputElement>("#f-name")?.value?.trim() || "";
  const customerPhone = form.querySelector<HTMLInputElement>("#f-phone")?.value?.trim() || "";
  const totalText = form.querySelector<HTMLElement>("[data-total]")?.textContent?.trim() || "";

  btn.href = buildWhatsAppCodHref({
    phoneDigits,
    greeting: btn.dataset.waGreeting ?? "",
    productLabel: btn.dataset.waProductLabel ?? "",
    productName: btn.dataset.waProductName ?? "",
    variantLabel: selectedVariants.join(" / "),
    bundleLabel: btn.dataset.waBundleLabel ?? "",
    quantityText: qtyLabel,
    deliveryLabel: btn.dataset.waDeliveryLabel ?? "",
    deliveryMethod,
    wilayaLabel: btn.dataset.waWilayaLabel ?? "",
    wilayaText: wilayaSelect?.value ? wilayaText : "",
    communeText,
    customerName,
    customerPhone,
    totalLabel: btn.dataset.waTotalLabel ?? "",
    totalText,
  });
}

function bindWhatsAppCodButtons(): void {
  const buttons = document.querySelectorAll<HTMLAnchorElement>("[data-wa-cod-order]");
  for (const btn of buttons) {
    if (btn.dataset.waBound === "true") continue;
    btn.dataset.waBound = "true";
    btn.addEventListener("click", () => syncWhatsAppCodLink(btn));
    btn.addEventListener("pointerdown", () => syncWhatsAppCodLink(btn));
  }
}

bindWhatsAppCodButtons();
document.addEventListener("astro:page-load", bindWhatsAppCodButtons);
