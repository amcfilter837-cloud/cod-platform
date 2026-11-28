import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

export const ROOT = resolve(import.meta.dirname, "..");
export const CLIENTS_DIR = join(ROOT, "clients");

export function parseArgs(argv) {
  const flags = {};
  for (const arg of argv) {
    if (arg === "--dry-run") {
      flags.dryRun = true;
    } else if (arg.startsWith("--") && arg.includes("=")) {
      const idx = arg.indexOf("=");
      flags[arg.slice(2, idx)] = arg.slice(idx + 1);
    }
  }
  return flags;
}

export function addYearsIso(baseDate, years) {
  const d = new Date(baseDate);
  d.setUTCDate(d.getUTCDate() + Math.round(years * 365));
  return d.toISOString();
}

export function generatePassword() {
  return `Wc!${randomBytes(12).toString("base64url")}`;
}

export function clientManifestPath(slug) {
  return join(CLIENTS_DIR, `${slug}.json`);
}

export function loadClientManifest(slug) {
  const p = clientManifestPath(slug);
  if (!existsSync(p)) {
    throw new Error(`Client manifest not found: ${p}`);
  }
  return JSON.parse(readFileSync(p, "utf8"));
}

export function saveClientManifest(slug, manifest) {
  mkdirSync(CLIENTS_DIR, { recursive: true });
  writeFileSync(clientManifestPath(slug), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
}

export async function callSubscriptionApi({ apiUrl, masterSecret, payload, dryRun }) {
  const endpoint = `${apiUrl.replace(/\/+$/, "")}/api/system/subscription`;
  if (dryRun) {
    console.log(`[dry-run] POST ${endpoint}`, JSON.stringify(payload));
    return { ok: true, subscription: payload };
  }
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Agency-Master-Secret": masterSecret,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Subscription API failed (${res.status}): ${text}`);
  }
  return res.json();
}

export function formatHandoverMessage(manifest) {
  const expiryDate = manifest.subscriptionExpiresAt.slice(0, 10);
  return `
==================== CLIENT HANDOVER (AR / FR) ====================
[AR]
مرحباً بك في متجرك الإلكتروني "${manifest.name}"!
- رابط المتجر: https://${manifest.domain}
- لوحة التحكم: https://admin.${manifest.domain}
- البريد الإلكتروني: ${manifest.email}
- كلمة المرور: ${manifest.password}
- تاريخ انتهاء الاشتراك السنوي: ${expiryDate}

[FR]
Bienvenue sur votre boutique "${manifest.name}" !
- Boutique : https://${manifest.domain}
- Tableau de bord : https://admin.${manifest.domain}
- E-mail : ${manifest.email}
- Mot de passe : ${manifest.password}
- Date d'expiration (1 an) : ${expiryDate}

[DNS CNAME Records]
- ${manifest.domain}       -> CNAME ${manifest.workers.storefront}.workers.dev
- www.${manifest.domain}   -> CNAME ${manifest.workers.storefront}.workers.dev
- admin.${manifest.domain} -> CNAME ${manifest.workers.dashboard}.workers.dev
- api.${manifest.domain}   -> CNAME ${manifest.workers.api}.workers.dev
===================================================================
`;
}
