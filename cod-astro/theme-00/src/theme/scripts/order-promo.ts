import { formatCurrency } from "@/theme/utils/money";

export function initOrderPromo(): void {
  const form = document.querySelector<HTMLFormElement>("[data-checkout]");
  const couponField = form?.querySelector<HTMLElement>("[data-coupon-field]");
  const couponInput = form?.querySelector<HTMLInputElement>('input[name="couponCode"]');
  const promoHidden = form?.querySelector<HTMLInputElement>("#promo-code-input");
  const applyBtn = form?.querySelector<HTMLButtonElement>("[data-coupon-apply]");
  const removeBtn = form?.querySelector<HTMLButtonElement>("[data-coupon-remove]");
  const summaryTotal = document.getElementById("summary-total");
  const summaryCouponRow = document.getElementById("summary-coupon-row");
  const priceInput = document.getElementById("price-input") as HTMLInputElement | null;

  if (!form || !couponInput || !promoHidden || !applyBtn) return;

  applyBtn.addEventListener("click", async () => {
    const code = couponInput.value.trim().toUpperCase();
    if (!code) return;
    const subtotalDzd = Number(priceInput?.value ?? 0) || 0;
    try {
      const promoEndpoint = ["", "api", "promo-codes", "validate"].join("/");
      const res = await fetch(promoEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotalDzd }),
      });
      const json = await res.json();
      if (json?.success && json?.data?.valid) {
        promoHidden.value = json.data.code;
        const cur = couponField?.dataset.currency ?? "";
        if (summaryTotal && typeof json.data.finalTotalDzd === "number") {
          summaryTotal.textContent = formatCurrency(json.data.finalTotalDzd, cur);
        }
        if (summaryCouponRow) {
          summaryCouponRow.hidden = false;
          const labelEl = summaryCouponRow.querySelector<HTMLElement>("[data-coupon-label]");
          const amountEl = summaryCouponRow.querySelector<HTMLElement>("[data-coupon-amount]");
          if (labelEl) labelEl.textContent = json.data.code;
          if (amountEl) amountEl.textContent = formatCurrency(-json.data.discountDzd, cur);
        }
      }
    } catch {
      // Fallback to standard coupon quote flow
    }
  });

  removeBtn?.addEventListener("click", () => {
    promoHidden.value = "";
  });
}

initOrderPromo();
