export interface ColorSelectedDetail {
  colorName: string;
  colorImageUrl: string | null;
}

const COLOR_OPT_RE = /color|colour|couleur|\u0644\u0648\u0646|\u0627\u0644\u0644\u0648\u0646/i;

export function initColorSwatchSync(): void {
  const previewBox = document.querySelector<HTMLElement>("[data-selected-color-preview]");
  const previewImg = previewBox?.querySelector<HTMLImageElement>("[data-selected-color-img]");
  const previewName = previewBox?.querySelector<HTMLElement>("[data-selected-color-name]");
  const mainImg = document.querySelector<HTMLImageElement>(
    "[data-main-product-image], .gallery-main img, .product-gallery img"
  );
  const defaultMainSrc = mainImg?.getAttribute("src") ?? "";

  document.addEventListener("click", (event) => {
    const target = event.target as HTMLElement | null;
    const btn = target?.closest<HTMLElement>("[data-option], [data-color-swatch]");
    if (!btn) return;

    const optionName = btn.dataset.option ?? "";
    if (optionName && !COLOR_OPT_RE.test(optionName)) return;

    const colorName = (btn.dataset.value ?? btn.dataset.colorName ?? "").trim();
    if (!colorName) return;

    const colorImageUrl = (btn.dataset.colorImage ?? "").trim() || null;
    window.dispatchEvent(
      new CustomEvent<ColorSelectedDetail>("cod:color-selected", {
        detail: { colorName, colorImageUrl },
      })
    );
  });

  window.addEventListener("cod:color-selected", ((event: CustomEvent<ColorSelectedDetail>) => {
    const { colorName, colorImageUrl } = event.detail;
    const nextSrc = colorImageUrl || defaultMainSrc;

    if (mainImg && nextSrc && mainImg.getAttribute("src") !== nextSrc) {
      mainImg.style.transition = "opacity 180ms ease";
      mainImg.style.opacity = "0.25";
      window.setTimeout(() => {
        mainImg.setAttribute("src", nextSrc);
        mainImg.style.opacity = "1";
      }, 90);
    }

    if (previewBox && previewName) {
      previewBox.hidden = false;
      previewName.textContent = colorName;
      if (previewImg) {
        if (nextSrc) {
          previewImg.src = nextSrc;
          previewImg.hidden = false;
        } else {
          previewImg.hidden = true;
        }
      }
    }
  }) as EventListener);
}

initColorSwatchSync();
