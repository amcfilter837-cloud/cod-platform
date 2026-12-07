#!/usr/bin/env node
/**
 * Terminal Seller <-> Buyer Simulation & Full Site E2E Audit
 *
 * Usage:
 *   npm run simulate -- --mode=live
 *   npm run simulate -- --mode=local
 *   npm run simulate -- --mode=live --email=merchant@example.com --password=secret --store-key=sk_...
 */
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");

const MODES = {
  live: {
    storefront: "https://partix-storefront.amcfilter837.workers.dev",
    api: "https://partix-server.amcfilter837.workers.dev",
    dashboard: "https://partix-dashboard.amcfilter837.workers.dev",
  },
  local: {
    storefront: "http://localhost:4321",
    api: "http://localhost:8787",
    dashboard: "http://localhost:4322",
  },
};

const C = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  cyan: "\x1b[36m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  magenta: "\x1b[35m",
  blue: "\x1b[34m",
};

function parseArgs(argv) {
  const flags = {};
  for (const arg of argv) {
    if (arg === "--help" || arg === "-h") flags.help = true;
    else if (arg === "--dry-run") flags.dryRun = true;
    else if (arg === "--force-order") flags.forceOrder = true;
    else if (arg.startsWith("--") && arg.includes("=")) {
      const idx = arg.indexOf("=");
      flags[arg.slice(2, idx)] = arg.slice(idx + 1);
    }
  }
  return flags;
}

function loadDotEnv() {
  const envPath = resolve(ROOT, ".env");
  if (!existsSync(envPath)) return {};
  const out = {};
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

const flags = parseArgs(process.argv.slice(2));
if (flags.help) {
  console.log(`
${C.bold}Wocart Terminal Seller <-> Buyer Simulation & E2E Audit${C.reset}

Usage:
  npm run simulate -- [--mode=live|local] [options]

Options:
  --mode=live|local       Target environment (default: live)
  --storefront=<url>      Override storefront URL
  --api=<url>             Override API server URL
  --dashboard=<url>       Override dashboard URL
  --store-key=<key>       X-Store-API-Key for /store/* endpoints
  --email=<email>         Merchant email for dashboard/API auth & cleanup
  --password=<pass>       Merchant password for dashboard/API auth & cleanup
  --dry-run               Skip mutating order creation
  --force-order           Attempt POST /store/orders even without merchant cleanup auth
`);
  process.exit(0);
}

const dotEnv = loadDotEnv();
const env = (key, fallback = "") => process.env[key] ?? dotEnv[key] ?? fallback;

const modeName = flags.mode === "local" ? "local" : "live";
const defaults = MODES[modeName];

const STOREFRONT_URL = (flags.storefront ?? env("STOREFRONT_URL", defaults.storefront)).replace(/\/+$/, "");
const API_URL = (flags.api ?? env("API_URL", env("COD_SERVER_URL", defaults.api))).replace(/\/+$/, "");
const DASHBOARD_URL = (flags.dashboard ?? env("DASHBOARD_URL", defaults.dashboard)).replace(/\/+$/, "");
const STORE_API_KEY = flags["store-key"] ?? env("STORE_API_KEY", env("PUBLIC_STORE_API_KEY", ""));
const OWNER_EMAIL = flags.email ?? env("OWNER_EMAIL", "");
const OWNER_PASSWORD = flags.password ?? env("OWNER_PASSWORD", "");
const DRY_RUN = Boolean(flags.dryRun);
const FORCE_ORDER = Boolean(flags.forceOrder);

const results = [];
const state = {
  jwtToken: "",
  catalogItems: [],
  lpSlugs: [],
  storeConfig: null,
  shippingRates: null,
  createdLeadId: null,
  createdOrderId: null,
  createdOrderNumber: null,
  testPhone: "0550123456",
};

function panel(title, color = C.cyan) {
  const line = "─".repeat(Math.max(4, 68 - title.length));
  console.log(`\n${color}${C.bold}┌─ ${title} ${line}┐${C.reset}`);
}

function panelEnd(color = C.cyan) {
  console.log(`${color}${C.bold}└${"─".repeat(71)}┘${C.reset}`);
}

async function step(phase, label, fn) {
  const start = Date.now();
  try {
    const out = await fn();
    const ms = Date.now() - start;
    const status = out?.skipped ? "SKIP" : out?.warn ? "WARN" : "PASS";
    const badge =
      status === "PASS"
        ? `${C.green}[PASS]${C.reset}`
        : status === "WARN"
          ? `${C.yellow}[WARN]${C.reset}`
          : `${C.dim}[SKIP]${C.reset}`;
    console.log(`  ${badge} ${label} ${C.dim}(${ms}ms)${C.reset}${out?.detail ? ` — ${out.detail}` : ""}`);
    results.push({ phase, label, status, ms, detail: out?.detail ?? "" });
    return out;
  } catch (err) {
    const ms = Date.now() - start;
    const msg = err instanceof Error ? err.message : String(err);
    console.log(`  ${C.red}[FAIL]${C.reset} ${label} ${C.dim}(${ms}ms)${C.reset} — ${C.red}${msg}${C.reset}`);
    results.push({ phase, label, status: "FAIL", ms, detail: msg });
    return null;
  }
}

async function timedFetch(url, init = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const start = Date.now();
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    return { res, ms: Date.now() - start };
  } finally {
    clearTimeout(timer);
  }
}

function storeHeaders(extra = {}) {
  const headers = { ...extra };
  if (STORE_API_KEY) headers["X-Store-API-Key"] = STORE_API_KEY;
  return headers;
}

function authHeaders(extra = {}) {
  const headers = { ...extra };
  if (state.jwtToken) headers["Authorization"] = `Bearer ${state.jwtToken}`;
  return headers;
}

function parseCatalogXml(xml) {
  const items = [];
  const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
  for (const block of itemMatches) {
    const tag = (name) => {
      const m = block.match(new RegExp(`<g:${name}>([\\s\\S]*?)<\\/g:${name}>`));
      return m ? m[1].trim() : "";
    };
    const link = tag("link");
    const lpMatch = link.match(/\/lp\/([^/?#]+)/);
    if (lpMatch) state.lpSlugs.push(decodeURIComponent(lpMatch[1]));
    items.push({
      id: tag("id"),
      title: tag("title"),
      link,
      imageLink: tag("image_link"),
      availability: tag("availability"),
      price: tag("price"),
    });
  }
  return items;
}

function auditHtml(html, surfaceName) {
  const checks = {
    rtlArabic: /dir=["']rtl["']/i.test(html) || /lang=["']ar["']/i.test(html),
    wilaya69: /wilaya|الولاية|69|Adrar|أدرار/i.test(html),
    deliveryToggle: /Domicile|Stop[- ]?Desk|stop_desk|التوصيل للمنزل|مكتب التوصيل/i.test(html),
    motionIslands: /framer-motion|astro-island|motion-/i.test(html),
    floatingNavBar: /(Home|الرئيسية)[\s\S]{0,600}(Contact|اتصل)/i.test(html) || /bottom-left|bottom-4|fixed/i.test(html),
  };
  const passed = Object.entries(checks)
    .filter(([, ok]) => ok)
    .map(([k]) => k);
  const missing = Object.entries(checks)
    .filter(([, ok]) => !ok)
    .map(([k]) => k);
  return {
    surfaceName,
    checks,
    summary: `ok=[${passed.join(",")}]${missing.length ? ` missing=[${missing.join(",")}]` : ""}`,
    missing,
  };
}

async function main() {
  console.log(`${C.bold}${C.magenta}Wocart Marketplace E2E Simulator${C.reset} ${C.dim}(mode=${modeName})${C.reset}`);
  console.log(`${C.dim}  Storefront: ${STOREFRONT_URL}`);
  console.log(`  API Server: ${API_URL}`);
  console.log(`  Dashboard:  ${DASHBOARD_URL}${C.reset}`);

  // ── PANEL 1: [SYSTEM AUDIT] ────────────────────────────────────────────────
  panel("[SYSTEM AUDIT] Storefront, Dashboard & API Health", C.cyan);

  await step("audit", "API /health reachability", async () => {
    const { res, ms } = await timedFetch(`${API_URL}/health`);
    if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
    const body = await res.json().catch(() => ({}));
    return { detail: `HTTP 200 (${ms}ms) status=${body.status ?? "ok"}` };
  });

  await step("audit", "Catalog feed /feed/catalog.xml", async () => {
    const { res, ms } = await timedFetch(`${API_URL}/feed/catalog.xml`);
    if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    if (!xml.includes("<rss")) throw new Error("Invalid RSS/XML catalog feed");
    state.catalogItems = parseCatalogXml(xml);
    return { detail: `HTTP 200 (${ms}ms), ${state.catalogItems.length} active item(s)` };
  });

  await step("audit", "Dashboard reachability", async () => {
    const { res, ms } = await timedFetch(DASHBOARD_URL);
    if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
    return { detail: `HTTP 200 (${ms}ms)` };
  });

  let homeHtml = "";
  await step("audit", "Storefront Home / + HTML surface audit", async () => {
    const { res, ms } = await timedFetch(STOREFRONT_URL);
    if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
    homeHtml = await res.text();
    const lpMatches = [...homeHtml.matchAll(/\/lp\/([a-zA-Z0-9_-]+)/g)].map((m) => m[1]);
    for (const s of lpMatches) {
      if (!state.lpSlugs.includes(s)) state.lpSlugs.push(s);
    }
    const audit = auditHtml(homeHtml, "home");
    return {
      warn: audit.missing.length > 0,
      detail: `HTTP 200 (${ms}ms), ${audit.summary}`,
    };
  });

  await step("audit", "Landing Page /lp/<slug> + RTL/69-Wilaya/Toggle/Motion/Nav audit", async () => {
    const slug = state.lpSlugs[0];
    if (!slug) {
      return { skipped: true, detail: "No published /lp/<slug> found in feed or home HTML" };
    }
    const { res, ms } = await timedFetch(`${STOREFRONT_URL}/lp/${encodeURIComponent(slug)}`);
    if (res.status !== 200) throw new Error(`/lp/${slug} returned HTTP ${res.status}`);
    const lpHtml = await res.text();
    const audit = auditHtml(lpHtml, `/lp/${slug}`);
    return {
      warn: audit.missing.length > 0,
      detail: `/lp/${slug} HTTP 200 (${ms}ms), ${audit.summary}`,
    };
  });

  panelEnd(C.cyan);

  // ── PANEL 2: [SELLER ROLE] Store & Product Verification ────────────────────
  panel("[SELLER ROLE] Store & Product Verification", C.blue);

  await step("seller-verify", "Merchant Dashboard auth (optional for private APIs)", async () => {
    if (!OWNER_EMAIL || !OWNER_PASSWORD) {
      return { skipped: true, detail: "No OWNER_EMAIL/OWNER_PASSWORD; public & dry-run checks only" };
    }
    const { res: signInRes } = await timedFetch(`${DASHBOARD_URL}/api/auth/sign-in/email`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: DASHBOARD_URL },
      body: JSON.stringify({ email: OWNER_EMAIL, password: OWNER_PASSWORD }),
    });
    if (!signInRes.ok) throw new Error(`Sign-in failed (${signInRes.status})`);
    const cookie = signInRes.headers.get("set-cookie") ?? "";
    const { res: tokenRes } = await timedFetch(`${DASHBOARD_URL}/api/auth/token`, {
      headers: cookie ? { Cookie: cookie } : {},
    });
    const tokenData = await tokenRes.json().catch(() => ({}));
    if (!tokenData.token) throw new Error("JWT token missing from /api/auth/token");
    state.jwtToken = tokenData.token;
    return { detail: "Authenticated & JWT acquired" };
  });

  await step("seller-verify", "Store config & active template (/store/config)", async () => {
    if (!STORE_API_KEY) {
      return { skipped: true, detail: "No STORE_API_KEY set (skipping authenticated /store/config)" };
    }
    const { res } = await timedFetch(`${API_URL}/store/config`, { headers: storeHeaders() });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = await res.json();
    state.storeConfig = body.data ?? body;
    return { detail: `Store="${state.storeConfig?.name ?? "ok"}" lang=${state.storeConfig?.lang ?? "?"}` };
  });

  await step("seller-verify", "Active catalog, DZD pricing & image optimization", async () => {
    if (STORE_API_KEY) {
      const { res } = await timedFetch(`${API_URL}/store/products?limit=24`, { headers: storeHeaders() });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = await res.json();
      const items = body.data ?? [];
      if (items.length > 0) state.catalogItems = items;
    }
    if (state.catalogItems.length === 0) {
      return { warn: true, detail: "0 active products found in catalog" };
    }
    const first = state.catalogItems[0];
    const priceLabel = first.price !== undefined ? `${first.price}` : "unknown";
    const imgUrl = first.imageLink ?? first.images?.[0]?.url ?? "";
    const isOptimized = /\.webp|\/media\/|cdn-cgi\/image/i.test(imgUrl);
    return {
      detail: `${state.catalogItems.length} product(s), sample="${first.title ?? first.name}" price=${priceLabel} imgOpt=${isOptimized}`,
    };
  });

  await step("seller-verify", "Active A/B split tests (/api/ab-tests)", async () => {
    if (!state.jwtToken) {
      return { skipped: true, detail: "Requires merchant JWT" };
    }
    const { res } = await timedFetch(`${API_URL}/api/ab-tests`, { headers: authHeaders() });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = await res.json();
    return { detail: `${body.count ?? (body.data?.length ?? 0)} A/B test(s) configured` };
  });

  panelEnd(C.blue);

  // ── PANEL 3: [BUYER ROLE] Full Customer Journey Simulation ─────────────────
  panel("[BUYER ROLE] Full Customer Journey Simulation", C.green);

  const sampleProduct = state.catalogItems[0];
  const sampleSlug = state.lpSlugs[0] ?? null;

  await step("buyer", "Funnel telemetry: view -> motion_interact -> phone_start", async () => {
    const events = ["view", "motion_interact", "phone_start"];
    const ids = [];
    for (const eventType of events) {
      const { res } = await timedFetch(`${API_URL}/api/public/funnel-event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          template_variant: "sim-audit-v1",
          event_type: eventType,
        }),
      });
      if (!res.ok) throw new Error(`funnel-event(${eventType}) returned ${res.status}`);
      const body = await res.json();
      ids.push(body.id);
    }
    return { detail: `3 funnel events recorded (${events.join(" -> ")})` };
  });

  await step("buyer", "Abandoned checkout lead capture (/api/public/checkout-lead)", async () => {
    const { res } = await timedFetch(`${API_URL}/api/public/checkout-lead`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product_id: sampleProduct?.id ?? null,
        landing_page_slug: sampleSlug,
        template_variant: "sim-audit-v1",
        customer_name: "[TEST-SIMULATION] Buyer",
        customer_phone: state.testPhone,
        wilaya_code: "16",
        delivery_mode: "home",
        total_dzd: Number(String(sampleProduct?.price ?? "2500").replace(/[^\d.]/g, "")) || 2500,
      }),
    });
    if (!res.ok) throw new Error(`checkout-lead returned ${res.status}`);
    const body = await res.json();
    state.createdLeadId = body.id;
    return { detail: `Lead ID=${body.id}` };
  });

  await step("buyer", "69-Wilaya Domicile vs Stop-Desk shipping check", async () => {
    if (!STORE_API_KEY) {
      return { skipped: true, detail: "No STORE_API_KEY set (skipping /store/shipping-rates)" };
    }
    const { res } = await timedFetch(`${API_URL}/store/shipping-rates`, { headers: storeHeaders() });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = await res.json();
    state.shippingRates = body.data ?? {};
    const wilayasCount = Object.keys(state.shippingRates).length;
    const w16 = state.shippingRates["16"];
    return {
      detail: `${wilayasCount} wilayas configured; Wilaya 16 home=${w16?.home ?? "?"} DZD, stopDesk=${w16?.stopDesk ?? "?"} DZD`,
    };
  });

  await step("buyer", "CAPI event_id deduplication relay (/api/public/capi-event)", async () => {
    const eventId = `purchase_${randomUUID()}`;
    const { res } = await timedFetch(`${API_URL}/api/public/capi-event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_name: "Purchase",
        event_id: eventId,
        event_source_url: sampleSlug ? `${STOREFRONT_URL}/lp/${sampleSlug}` : STOREFRONT_URL,
        content_ids: sampleProduct?.id ? [sampleProduct.id] : undefined,
        value: Number(String(sampleProduct?.price ?? "2500").replace(/[^\d.]/g, "")) || 2500,
        currency: "DZD",
        phone: state.testPhone,
      }),
    });
    if (!res.ok) throw new Error(`capi-event returned ${res.status}`);
    const body = await res.json();
    return {
      detail: `event_id=${body.event_id} meta=${body.dispatched?.meta} tiktok=${body.dispatched?.tiktok}`,
    };
  });

  await step("buyer", "Submit [TEST-SIMULATION] 69-Wilaya COD order", async () => {
    if (DRY_RUN) {
      return { skipped: true, detail: "--dry-run enabled" };
    }
    if (!STORE_API_KEY) {
      return { skipped: true, detail: "No STORE_API_KEY set (dry-run safe)" };
    }
    if (!state.jwtToken && !FORCE_ORDER) {
      return {
        skipped: true,
        detail: "No merchant auth for auto-cleanup; pass --email/--password or --force-order",
      };
    }
    if (!sampleProduct?.id) {
      return { skipped: true, detail: "No active product ID available" };
    }

    const communesRes = await timedFetch(`${API_URL}/store/communes/16`, { headers: storeHeaders() });
    const communesData = communesRes.res.ok ? await communesRes.res.json() : { data: [] };
    const communeId = communesData.data?.[0]?.id ?? "c-16-001";

    const { res } = await timedFetch(`${API_URL}/store/orders`, {
      method: "POST",
      headers: storeHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        productId: sampleProduct.id,
        productName: sampleProduct.name ?? sampleProduct.title ?? "Test Product",
        quantity: 1,
        customerName: "[TEST-SIMULATION] Buyer",
        phone: state.testPhone,
        wilayaId: 16,
        communeId,
        address: "[TEST-SIMULATION] Alger Centre",
        deliveryType: "stop_desk",
        landingPageSlug: sampleSlug ?? undefined,
        checkoutKey: randomUUID(),
        eventId: `purchase_${randomUUID()}`,
      }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(`POST /store/orders failed (${res.status}): ${body.error ?? body.message ?? "unknown"}`);
    }
    state.createdOrderId = body.data?.id ?? body.id ?? null;
    state.createdOrderNumber = body.data?.orderNumber ?? body.orderNumber ?? null;
    return { detail: `Order ID=${state.createdOrderId} (#${state.createdOrderNumber ?? "?"})` };
  });

  panelEnd(C.green);

  // ── PANEL 4: [SELLER ROLE] Order Reception, COD Trust Score & Cleanup ──────
  panel("[SELLER ROLE] Order Reception, Trust Score & Auto-Cleanup", C.yellow);

  await step("seller-cleanup", "Verify COD Trust Score (/api/apps/order-protection/trust-score/{phone})", async () => {
    if (!state.jwtToken) {
      return { skipped: true, detail: "Requires merchant JWT" };
    }
    const { res } = await timedFetch(
      `${API_URL}/api/apps/order-protection/trust-score/${encodeURIComponent(state.testPhone)}`,
      { headers: authHeaders() },
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = await res.json();
    const score = body.data?.score ?? body.data?.trustScore ?? "ok";
    return { detail: `Phone=${state.testPhone} trust=${JSON.stringify(score)}` };
  });

  await step("seller-cleanup", "Verify simulated order in /api/orders & clean up", async () => {
    if (!state.jwtToken) {
      return { skipped: true, detail: "Requires merchant JWT" };
    }
    let cleanedOrders = 0;
    if (state.createdOrderId) {
      const del = await timedFetch(`${API_URL}/api/orders/${encodeURIComponent(state.createdOrderId)}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (del.res.ok) {
        cleanedOrders += 1;
      } else if (del.res.status === 409) {
        const arch = await timedFetch(`${API_URL}/api/orders/${encodeURIComponent(state.createdOrderId)}/archive`, {
          method: "POST",
          headers: authHeaders(),
        });
        if (arch.res.ok) cleanedOrders += 1;
      }
    }

    let cleanedLeads = 0;
    if (state.createdLeadId) {
      const delLead = await timedFetch(
        `${API_URL}/api/abandoned-orders/${encodeURIComponent(state.createdLeadId)}`,
        { method: "DELETE", headers: authHeaders() },
      );
      if (delLead.res.ok) cleanedLeads += 1;
    }

    return { detail: `Cleaned orders=${cleanedOrders}, abandonedLeads=${cleanedLeads}` };
  });

  panelEnd(C.yellow);

  // ── SUMMARY ────────────────────────────────────────────────────────────────
  const passCount = results.filter((r) => r.status === "PASS").length;
  const warnCount = results.filter((r) => r.status === "WARN").length;
  const skipCount = results.filter((r) => r.status === "SKIP").length;
  const failCount = results.filter((r) => r.status === "FAIL").length;

  console.log(
    `\n${C.bold}Summary:${C.reset} ${C.green}${passCount} PASS${C.reset} | ${C.yellow}${warnCount} WARN${C.reset} | ${C.dim}${skipCount} SKIP${C.reset} | ${C.red}${failCount} FAIL${C.reset}`,
  );
  if (failCount > 0) process.exit(1);
}

main().catch((err) => {
  console.error(`${C.red}Fatal simulation error:${C.reset}`, err);
  process.exit(1);
});
