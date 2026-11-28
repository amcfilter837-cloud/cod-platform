import { formatCurrency } from "@/theme/utils/money";
import { embeddedTemplate } from "@/theme/content/messages";

export function initCartPromo(): void {
  const promoRoot = document.querySelector<HTMLElement>("[data-cart-promo-root]");
  const toggleBtn = promoRoot?.querySelector<HTMLButtonElement>("[data-cart-promo-toggle]");
  const box = promoRoot?.querySelector<HTMLElement>("[data-cart-promo-box]");
  const input = promoRoot?.querySelector<HTMLInputElement>("[data-cart-promo-input]");
  const applyBtn = promoRoot?.querySelector<HTMLButtonElement>("[data-cart-promo-apply]");
  const statusRow = promoRoot?.querySelector<HTMLElement>("[data-cart-promo-status-row]");
  const statusEl = promoRoot?.querySelector<HTMLElement>("[data-cart-promo-status]");
  const removeBtn = promoRoot?.querySelector<HTMLButtonElement>("[data-cart-promo-remove]");
  const subtotalEl = document.getElementById("cart-subtotal");

  if (!promoRoot || !toggleBtn || !box || !input || !applyBtn || !statusRow || !statusEl || !removeBtn) {
    return;
  }

  const cur = promoRoot.dataset.currency ?? "";

  toggleBtn.addEventListener("click", () => {
    const next = box.hidden;
    box.hidden = !next;
    toggleBtn.setAttribute("aria-expanded", String(next));
    if (next) input.focus();
  });

  applyBtn.addEventListener("click", async () => {
    const code = input.value.trim().toUpperCase();
    if (!code) return;
    const rawText = subtotalEl?.textContent ?? "0";
    const subtotalDzd = Number(rawText.replace(/[^\d.]/g, "")) || 0;

    statusRow.hidden = false;
    statusEl.textContent = promoRoot.dataset.copyChecking ?? "";
    statusEl.style.color = "var(--clr-text)";
    removeBtn.hidden = true;

    try {
      const promoEndpoint = ["", "api", "promo-codes", "validate"].join("/");
      const res = await fetch(promoEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotalDzd }),
      });
      const json = await res.json();
      if (json?.success && json?.data?.valid) {
        const d = json.data;
        statusEl.style.color = "var(--clr-success)";
        statusEl.textContent = d.freeShipping
          ? (promoRoot.dataset.copyFreeShipping ?? "")
          : embeddedTemplate(promoRoot.dataset.copyApplied ?? "", { amount: formatCurrency(d.discountDzd, cur) });
        removeBtn.hidden = false;
        if (subtotalEl && typeof d.finalTotalDzd === "number") {
          subtotalEl.textContent = formatCurrency(d.finalTotalDzd, cur);
        }
        try {
          sessionStorage.setItem("theme00:promo", d.code);
        } catch {}
      } else {
        const reason = json?.data?.reason;
        statusEl.style.color = "var(--clr-error)";
        if (reason === "expired") statusEl.textContent = promoRoot.dataset.copyExpired ?? "";
        else if (reason === "max_uses_reached") statusEl.textContent = promoRoot.dataset.copyUsedUp ?? "";
        else if (reason === "min_order_not_met") {
          statusEl.textContent = embeddedTemplate(promoRoot.dataset.copyMinOrder ?? "", {
            amount: formatCurrency(json?.data?.minOrderDzd ?? 0, cur),
          });
        } else {
          statusEl.textContent = promoRoot.dataset.copyNotFound ?? promoRoot.dataset.copyRefused ?? "";
        }
      }
    } catch {
      statusEl.style.color = "var(--clr-error)";
      statusEl.textContent = promoRoot.dataset.copyRefused ?? "";
    }
  });

  removeBtn.addEventListener("click", () => {
    input.value = "";
    statusRow.hidden = true;
    removeBtn.hidden = true;
    try {
      sessionStorage.removeItem("theme00:promo");
    } catch {}
  });
}

initCartPromo();
