interface VariantOption {
  id: string;
  title: string;
  price: number;
  stockQuantity: number;
}

interface LookupItem {
  orderItemId: string;
  productId: string | null;
  productName: string;
  variantId: string | null;
  variantLabel: string | null;
  quantity: number;
  unitPrice: number;
  availableVariants: VariantOption[];
}

interface LookupData {
  orderNumber: string;
  deliveryFee: number;
  eligible: boolean;
  ineligibleReason: string | null;
  items: LookupItem[];
  existingRequests: Array<{ id: string; type: string; status: string; newTrackingId: string | null }>;
}

const root = document.querySelector<HTMLElement>("[data-exchange-root]");
if (root) {
  const i18n = JSON.parse(root.dataset.i18n ?? "{}") as {
    currencySymbol: string;
    missingFields: string;
    notFound: string;
    notDelivered: string;
    windowExpired: string;
    currentVariant: string;
    newVariantLabel: string;
    submitBtn: string;
    submitting: string;
    submitError: string;
    statusMap: Record<string, string>;
  };

  const lookupStep = root.querySelector<HTMLElement>('[data-step="lookup"]')!;
  const formStep = root.querySelector<HTMLElement>('[data-step="form"]')!;
  const successStep = root.querySelector<HTMLElement>('[data-step="success"]')!;

  const lookupForm = root.querySelector<HTMLFormElement>("[data-lookup-form]")!;
  const lookupError = root.querySelector<HTMLElement>("[data-lookup-error]")!;
  const submitForm = root.querySelector<HTMLFormElement>("[data-submit-form]")!;
  const submitError = root.querySelector<HTMLElement>("[data-submit-error]")!;
  const submitBtn = root.querySelector<HTMLButtonElement>("[data-submit-btn]")!;
  const itemsList = root.querySelector<HTMLElement>("[data-items-list]")!;
  const orderRef = root.querySelector<HTMLElement>("[data-order-ref]")!;
  const existingWrap = root.querySelector<HTMLElement>("[data-existing-requests]")!;
  const existingList = root.querySelector<HTMLElement>("[data-existing-list]")!;
  const photoInput = root.querySelector<HTMLInputElement>("[data-photo-input]")!;
  const photosPreview = root.querySelector<HTMLElement>("[data-photos-preview]")!;
  const summaryBox = root.querySelector<HTMLElement>("[data-exchange-summary]")!;
  const priceDiffEl = root.querySelector<HTMLElement>("[data-price-diff]")!;
  const shippingFeeEl = root.querySelector<HTMLElement>("[data-shipping-fee]")!;
  const totalCollectEl = root.querySelector<HTMLElement>("[data-total-collect]")!;
  const resetBtn = root.querySelector<HTMLButtonElement>("[data-reset-btn]")!;

  let activeOrder: LookupData | null = null;
  let activePhone = "";
  let uploadedUrls: string[] = [];

  const recalcSummary = () => {
    if (!activeOrder) return;
    const typeInput = submitForm.querySelector<HTMLInputElement>('input[name="type"]:checked');
    const isExchange = (typeInput?.value ?? "exchange") === "exchange";
    summaryBox.hidden = !isExchange;

    let priceDiff = 0;
    const rows = itemsList.querySelectorAll<HTMLElement>(".exchange-item-row");
    rows.forEach((row) => {
      const check = row.querySelector<HTMLInputElement>("[data-item-check]");
      const select = row.querySelector<HTMLSelectElement>("[data-variant-select]");
      if (select) select.disabled = !isExchange || !check?.checked;
      if (isExchange && check?.checked && select && select.value) {
        const oldPrice = Number(row.dataset.unitPrice ?? "0");
        const qty = Number(row.dataset.qty ?? "1");
        const newPrice = Number(select.selectedOptions[0]?.dataset.price ?? oldPrice);
        priceDiff += (newPrice - oldPrice) * qty;
      }
    });

    const shippingFee = isExchange ? Math.max(0, activeOrder.deliveryFee || 0) : 0;
    const total = Math.max(0, priceDiff + shippingFee);
    priceDiffEl.textContent = `${priceDiff} ${i18n.currencySymbol}`;
    shippingFeeEl.textContent = `${shippingFee} ${i18n.currencySymbol}`;
    totalCollectEl.textContent = `${total} ${i18n.currencySymbol}`;
  };

  lookupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    lookupError.hidden = true;
    const fd = new FormData(lookupForm);
    const orderNumber = String(fd.get("orderNumber") ?? "").trim();
    const phone = String(fd.get("phone") ?? "").trim();
    if (!orderNumber || !phone) {
      lookupError.textContent = i18n.missingFields;
      lookupError.hidden = false;
      return;
    }

    try {
      const res = await fetch("/rma/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, phone }),
      });
      if (!res.ok) {
        lookupError.textContent = i18n.notFound;
        lookupError.hidden = false;
        return;
      }
      const json = (await res.json()) as { success: boolean; data: LookupData };
      const data = json.data;
      if (!data.eligible) {
        lookupError.textContent = data.ineligibleReason === "window_expired" ? i18n.windowExpired : i18n.notDelivered;
        lookupError.hidden = false;
        return;
      }

      activeOrder = data;
      activePhone = phone;
      orderRef.textContent = `#${data.orderNumber}`;

      if (data.existingRequests.length > 0) {
        existingWrap.hidden = false;
        existingList.innerHTML = data.existingRequests
          .map((r) => `<li>#${r.id.slice(-6)} — ${i18n.statusMap[r.status] ?? r.status}${r.newTrackingId ? ` (${r.newTrackingId})` : ""}</li>`)
          .join("");
      } else {
        existingWrap.hidden = true;
      }

      itemsList.innerHTML = data.items
        .map((item, idx) => {
          const variantOptions = item.availableVariants
            .map(
              (v) =>
                `<option value="${v.id}" data-price="${v.price}" ${v.id === item.variantId ? "selected" : ""}>${v.title} (${v.price} ${i18n.currencySymbol})</option>`,
            )
            .join("");

          return `
            <div class="exchange-item-row" data-order-item-id="${item.orderItemId}" data-unit-price="${item.unitPrice}" data-qty="${item.quantity}">
              <label style="display:flex;align-items:center;gap:0.5rem;font-weight:600;cursor:pointer;">
                <input type="checkbox" data-item-check ${idx === 0 ? "checked" : ""} />
                <span>${item.quantity}x ${item.productName}</span>
              </label>
              ${item.variantLabel ? `<span class="exchange-hint">${i18n.currentVariant}: ${item.variantLabel}</span>` : ""}
              ${
                item.availableVariants.length > 0
                  ? `<label class="exchange-field">
                      <span class="exchange-hint">${i18n.newVariantLabel}</span>
                      <select class="input" data-variant-select>${variantOptions}</select>
                    </label>`
                  : ""
              }
            </div>
          `;
        })
        .join("");

      itemsList.querySelectorAll("input, select").forEach((el) => el.addEventListener("change", recalcSummary));
      submitForm.querySelectorAll('input[name="type"]').forEach((el) => el.addEventListener("change", recalcSummary));

      recalcSummary();
      lookupStep.hidden = true;
      formStep.hidden = false;
    } catch {
      lookupError.textContent = i18n.notFound;
      lookupError.hidden = false;
    }
  });

  photoInput.addEventListener("change", async () => {
    const files = Array.from(photoInput.files ?? []).slice(0, 3 - uploadedUrls.length);
    for (const file of files) {
      const fd = new FormData();
      fd.append("file", file);
      try {
        const res = await fetch("/rma/upload", { method: "POST", body: fd });
        if (res.ok) {
          const json = (await res.json()) as { data?: { url: string } };
          if (json.data?.url) {
            uploadedUrls.push(json.data.url);
            const img = document.createElement("img");
            img.src = json.data.url;
            img.alt = "";
            photosPreview.appendChild(img);
          }
        }
      } catch {
        // Ignore failed upload
      }
    }
  });

  submitForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!activeOrder) return;
    submitError.hidden = true;
    submitBtn.disabled = true;
    submitBtn.textContent = i18n.submitting;

    const fd = new FormData(submitForm);
    const type = String(fd.get("type") ?? "exchange") as "exchange" | "return";
    const reason = String(fd.get("reason") ?? "");
    const customerNotes = String(fd.get("customerNotes") ?? "").trim() || null;

    const selectedItems: Array<{ orderItemId: string; newVariantId?: string | null; quantity: number }> = [];
    itemsList.querySelectorAll<HTMLElement>(".exchange-item-row").forEach((row) => {
      const check = row.querySelector<HTMLInputElement>("[data-item-check]");
      if (!check?.checked) return;
      const select = row.querySelector<HTMLSelectElement>("[data-variant-select]");
      selectedItems.push({
        orderItemId: row.dataset.orderItemId!,
        newVariantId: type === "exchange" ? (select?.value || null) : null,
        quantity: Number(row.dataset.qty ?? "1"),
      });
    });

    if (selectedItems.length === 0) {
      submitBtn.disabled = false;
      submitBtn.textContent = i18n.submitBtn;
      submitError.textContent = i18n.submitError;
      submitError.hidden = false;
      return;
    }

    try {
      const res = await fetch("/rma/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: activeOrder.orderNumber,
          phone: activePhone,
          type,
          reason,
          customerNotes,
          photoUrls: uploadedUrls,
          items: selectedItems,
        }),
      });
      if (!res.ok) throw new Error("submit_failed");
      const waLink = root.querySelector<HTMLAnchorElement>("[data-exchange-wa-link]");
      if (waLink && waLink.dataset.waBaseHref) {
        const prefix = waLink.dataset.waTitle ?? "";
        const selectedText = selectedItems
          .map((item) => {
            const row = itemsList.querySelector<HTMLElement>(`.exchange-item-row[data-item-id="${item.orderItemId}"]`);
            const select = row?.querySelector<HTMLSelectElement>("[data-variant-select]");
            return select?.selectedOptions[0]?.textContent?.trim() ?? "";
          })
          .filter(Boolean)
          .join(", ");
        const msg = [prefix, activeOrder.orderNumber, selectedText].filter(Boolean).join(" — ");
        try {
          const url = new URL(waLink.dataset.waBaseHref);
          url.searchParams.set("text", msg);
          waLink.href = url.toString();
        } catch {
          waLink.href = waLink.dataset.waBaseHref;
        }
      }
      formStep.hidden = true;
      successStep.hidden = false;
    } catch {
      submitError.textContent = i18n.submitError;
      submitError.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = i18n.submitBtn;
    }
  });

  resetBtn.addEventListener("click", () => {
    activeOrder = null;
    uploadedUrls = [];
    photosPreview.innerHTML = "";
    lookupForm.reset();
    submitForm.reset();
    successStep.hidden = true;
    lookupStep.hidden = false;
  });

  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    const qOrder = params.get("order")?.trim() ?? "";
    const qPhone = params.get("phone")?.trim() ?? "";
    const orderInput = lookupForm.querySelector<HTMLInputElement>('input[name="orderNumber"]');
    const phoneInput = lookupForm.querySelector<HTMLInputElement>('input[name="phone"]');
    if (orderInput && qOrder) orderInput.value = qOrder;
    if (phoneInput && qPhone) phoneInput.value = qPhone;
    if (qOrder && qPhone) {
      lookupForm.requestSubmit();
    }
  }
}
