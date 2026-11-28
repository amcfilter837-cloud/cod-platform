export function initVariantDepletionGuard(): void {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>(".variant-opt[data-option]")];
  if (buttons.length === 0) return;

  function syncDisabledStates() {
    for (const btn of buttons) {
      const state = btn.dataset.state;
      const isSoldOut = state === "sold_out" || state === "unavailable";
      btn.disabled = isSoldOut;
      btn.setAttribute("aria-disabled", String(isSoldOut));
    }
  }

  // Auto-select first available in-stock option if current selection is sold out
  const selectedSoldOut = buttons.find(
    (b) => b.classList.contains("is-selected") && (b.dataset.state === "sold_out" || b.dataset.state === "unavailable")
  );
  if (selectedSoldOut) {
    const optName = selectedSoldOut.dataset.option;
    const firstAvailable = buttons.find(
      (b) => b.dataset.option === optName && b.dataset.state !== "sold_out" && b.dataset.state !== "unavailable"
    );
    firstAvailable?.click();
  }

  syncDisabledStates();

  document.addEventListener("click", (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest(".variant-opt[data-option]")) {
      window.setTimeout(syncDisabledStates, 0);
    }
  });
}

initVariantDepletionGuard();
