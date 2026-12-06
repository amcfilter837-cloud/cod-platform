import { onEachPage } from "@wocart/theme/lifecycle";

type FunnelEventType = "view" | "motion_interact" | "phone_start" | "purchase";

function getCookie(name: string): string | null {
  return (
    document.cookie
      .split("; ")
      .find((r) => r.startsWith(name + "="))
      ?.split("=")[1] ?? null
  );
}

function getPublicApiBase(): string | null {
  const form = document.querySelector<HTMLFormElement>("form[data-public-api]");
  return form?.dataset.publicApi || document.body?.dataset.publicApi || null;
}

function initFunnelAndAb(): () => void {
  const aborter = new AbortController();
  const { signal } = aborter;
  const publicBase = getPublicApiBase();
  const abEl = document.querySelector<HTMLElement>("[data-template-variant]");
  const abTestId = abEl?.dataset.abTestId || null;
  const templateVariant = abEl?.dataset.templateVariant || "editorial";

  const sentEvents = new Set<FunnelEventType>();

  const emitFunnel = (eventType: FunnelEventType) => {
    if (!publicBase) return;
    if (eventType !== "purchase" && sentEvents.has(eventType)) return;
    sentEvents.add(eventType);

    void fetch(`${publicBase}/funnel-event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ab_test_id: abTestId,
        template_variant: templateVariant,
        event_type: eventType,
      }),
      keepalive: true,
    }).catch(() => {});
  };

  // 1. Emit initial page view beacon when A/B context or public API is present
  emitFunnel("view");

  // 2. Emit motion_interact on first interaction with any motion showcase
  const motionEl = document.querySelector<HTMLElement>("[data-motion-showcase]");
  if (motionEl) {
    const onMotionInteract = () => emitFunnel("motion_interact");
    motionEl.addEventListener("pointerdown", onMotionInteract, { once: true, passive: true, signal });
    motionEl.addEventListener("click", onMotionInteract, { once: true, passive: true, signal });
  }

  // 3. Emit phone_start on first input into the phone field & debounced checkout-lead capture on valid DZ phone
  const ALGERIAN_MOBILE_RE = /^(?:\+?213|0)(5|6|7)\d{8}$/;
  let leadTimer: number | undefined;
  let lastLeadSignature = "";

  const scheduleCheckoutLead = () => {
    if (!publicBase) return;
    const rawPhone = (document.getElementById("f-phone") as HTMLInputElement | null)?.value.replace(/[\s.-]/g, "") ?? "";
    if (!ALGERIAN_MOBILE_RE.test(rawPhone)) return;

    window.clearTimeout(leadTimer);
    leadTimer = window.setTimeout(() => {
      const name = (document.getElementById("f-name") as HTMLInputElement | null)?.value.trim() || null;
      const wilayaRaw = (document.getElementById("f-wilaya") as HTMLInputElement | null)?.value ?? "";
      const deliveryChecked = document.querySelector<HTMLInputElement>("[name=deliveryType]:checked")?.value;
      const totalRaw = document.getElementById("summary-total")?.textContent?.replace(/[^\d.]/g, "");
      const pricePerUnit = Number(document.querySelector<HTMLInputElement>("[name=pricePerUnit]")?.value || 0);
      const totalDzd = totalRaw ? Number(totalRaw) : pricePerUnit;

      const payload = {
        product_id: document.querySelector<HTMLInputElement>("[name=productId]")?.value || null,
        landing_page_slug: document.querySelector<HTMLInputElement>("[name=landingPageSlug]")?.value || null,
        template_variant: templateVariant || null,
        customer_name: name,
        customer_phone: rawPhone,
        wilaya_code: wilayaRaw ? wilayaRaw.padStart(2, "0") : null,
        delivery_mode: deliveryChecked === "stop_desk" ? "stop_desk" : "home",
        total_dzd: Number.isFinite(totalDzd) ? totalDzd : null,
      };
      const sig = JSON.stringify(payload);
      if (sig === lastLeadSignature) return;
      lastLeadSignature = sig;
      void fetch(`${publicBase}/checkout-lead`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: sig,
        keepalive: true,
      }).catch(() => {});
    }, 600);
  };

  const phoneInput = document.getElementById("f-phone") as HTMLInputElement | null;
  if (phoneInput) {
    phoneInput.addEventListener(
      "input",
      () => emitFunnel("phone_start"),
      { once: true, passive: true, signal },
    );
    phoneInput.addEventListener("input", scheduleCheckoutLead, { passive: true, signal });
    document.getElementById("f-name")?.addEventListener("input", scheduleCheckoutLead, { passive: true, signal });
  }

  // 4. Generate shared event_id (crypto.randomUUID()) for browser Pixel & CAPI deduplication
  const capiEventId =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  const capiInput = document.getElementById("capi-event-id-input") as HTMLInputElement | null;
  const capiSnakeInput = document.getElementById("capi-event-id-snake-input") as HTMLInputElement | null;
  if (capiInput) capiInput.value = capiEventId;
  if (capiSnakeInput) capiSnakeInput.value = capiEventId;

  const orderForm = document.querySelector<HTMLFormElement>("form[data-checkout]");
  if (orderForm) {
    orderForm.addEventListener(
      "submit",
      () => {
        if (capiInput && !capiInput.value) capiInput.value = capiEventId;
        if (capiSnakeInput && !capiSnakeInput.value) capiSnakeInput.value = capiEventId;

        emitFunnel("purchase");

        const productId = (orderForm.querySelector<HTMLInputElement>("[name=productId]")?.value ?? "").trim();
        const totalRaw = document.getElementById("summary-total")?.textContent?.replace(/[^\d.]/g, "");
        const value = totalRaw ? Number(totalRaw) : Number(orderForm.querySelector<HTMLInputElement>("[name=pricePerUnit]")?.value || 0);
        const phone = (document.getElementById("f-phone") as HTMLInputElement | null)?.value?.trim() || null;

        const ttq = (window as unknown as { ttq?: { track?: (...args: unknown[]) => void } }).ttq;
        if (ttq?.track) {
          try {
            ttq.track(
              "CompletePayment",
              {
                content_id: productId || undefined,
                value: Number.isFinite(value) ? value : 0,
                currency: "DZD",
              },
              { event_id: capiEventId },
            );
          } catch {}
        }

        if (publicBase) {
          void fetch(`${publicBase}/capi-event`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              event_name: "Purchase",
              event_id: capiEventId,
              event_source_url: window.location.href,
              value: Number.isFinite(value) ? value : 0,
              currency: "DZD",
              content_ids: productId ? [productId] : [],
              phone,
              fbc: getCookie("_fbc"),
              fbp: getCookie("_fbp"),
            }),
            keepalive: true,
          }).catch(() => {});
        }
      },
      { signal },
    );
  }

  return () => {
    window.clearTimeout(leadTimer);
    aborter.abort();
  };
}

onEachPage(initFunnelAndAb);
