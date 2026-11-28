/**
 * One checkout, one order: every order form on the page (`form[data-checkout]`)
 * carries the SDK's checkout key, so a double click, a refresh or a retry is
 * answered with the order already placed instead of placing it again.
 *
 * Also attaches the storefront Anti-Fake-Order Shield heuristics:
 * - formLoadedAt + pointer/touch/key interaction counter
 * - deterministic deviceHash
 * - real-time Algerian name & phone guard
 * - inline OTP verification helper (`POST /store/orders/:id/verify-otp`)
 */

import { bindCheckoutKey } from "@wocart/storefront";
import { onEachPage } from "@wocart/theme/lifecycle";

const JUNK_NAMES = new Set([
  "test",
  "tester",
  "azerty",
  "qwerty",
  "asdf",
  "asdfg",
  "aaa",
  "bbb",
  "zzz",
  "xxx",
  "fake",
  "spam",
  "admin",
  "user",
  "client",
  "none",
  "null",
  "123",
  "1234",
  "12345",
  "123456",
  "تست",
  "تجربة",
]);

export function isValidStorefrontName(raw: string): boolean {
  const clean = (raw ?? "").trim().replace(/\s+/g, " ");
  if (clean.length < 2) return false;
  if (JUNK_NAMES.has(clean.toLowerCase())) return false;
  if (/^\d+$/.test(clean)) return false;
  if (/(.)\1{3,}/u.test(clean)) return false;
  return true;
}

export function isValidStorefrontAlgerianPhone(raw: string): boolean {
  const digits = (raw ?? "").replace(/[\s\-().]/g, "");
  let local = digits;
  if (local.startsWith("+213")) local = `0${local.slice(4)}`;
  else if (local.startsWith("00213")) local = `0${local.slice(5)}`;
  else if (local.startsWith("213") && local.length === 12) local = `0${local.slice(3)}`;
  if (!/^0[567]\d{8}$/.test(local)) return false;
  const body = local.slice(2);
  if (/^(\d)\1{7}$/.test(body)) return false;
  if (body === "12345678" || body === "87654321" || body === "01234567") return false;
  return true;
}

async function computeDeviceHash(): Promise<string> {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  const raw = `${navigator.userAgent}|${screen.width}x${screen.height}|${tz}`;
  if (crypto?.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 31 + raw.charCodeAt(i)) | 0;
  }
  return `dev_${Math.abs(hash).toString(16)}`;
}

function setFormHiddenInput(form: HTMLFormElement, name: string, value: string): void {
  let el = form.querySelector<HTMLInputElement>(`input[type="hidden"][name="${name}"]`);
  if (!el) {
    el = document.createElement("input");
    el.type = "hidden";
    el.name = name;
    form.appendChild(el);
  }
  el.value = value;
}

export async function verifyInlineOrderOtp(
  apiBaseUrl: string,
  orderId: string,
  code: string,
): Promise<{ ok: boolean }> {
  const res = await fetch(`${apiBaseUrl}/store/orders/${encodeURIComponent(orderId)}/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });
  return { ok: res.ok };
}

export function bindCheckoutForms(root: ParentNode = document): () => void {
  const unbinds: Array<() => void> = [];

  for (const form of Array.from(root.querySelectorAll<HTMLFormElement>("form[data-checkout]"))) {
    const unbindKey = bindCheckoutKey(form);
    const aborter = new AbortController();
    const { signal } = aborter;
    const formLoadedAt = Date.now();
    let interactionCount = 0;
    let deviceHash = "";

    void computeDeviceHash().then((h) => {
      deviceHash = h;
    });

    const bump = () => {
      interactionCount += 1;
    };
    form.addEventListener("pointerdown", bump, { passive: true, signal });
    form.addEventListener("touchstart", bump, { passive: true, signal });
    form.addEventListener("keydown", bump, { passive: true, signal });
    window.addEventListener("scroll", bump, { passive: true, signal });

    form.addEventListener(
      "submit",
      (event) => {
        const nameInput = form.querySelector<HTMLInputElement>('input[name="customerName"]');
        if (nameInput && !isValidStorefrontName(nameInput.value)) {
          nameInput.setCustomValidity(nameInput.dataset.invalidNameMsg || "Invalid name");
          nameInput.reportValidity();
          event.preventDefault();
          return;
        }
        nameInput?.setCustomValidity("");

        const phoneInput = form.querySelector<HTMLInputElement>('input[name="phone"]');
        if (phoneInput && !isValidStorefrontAlgerianPhone(phoneInput.value)) {
          phoneInput.setCustomValidity(phoneInput.dataset.invalidPhoneMsg || "Invalid phone");
          phoneInput.reportValidity();
          event.preventDefault();
          return;
        }
        phoneInput?.setCustomValidity("");

        setFormHiddenInput(form, "submissionElapsedMs", String(Math.max(0, Date.now() - formLoadedAt)));
        setFormHiddenInput(form, "interactionCount", String(interactionCount));
        if (deviceHash) setFormHiddenInput(form, "deviceHash", deviceHash);
      },
      { signal },
    );

    unbinds.push(() => {
      unbindKey();
      aborter.abort();
    });
  }

  return () => unbinds.forEach((unbind) => unbind());
}

onEachPage(() => bindCheckoutForms());
