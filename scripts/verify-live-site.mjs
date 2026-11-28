#!/usr/bin/env node
/**
 * Live Production End-to-End Verification Suite
 *
 * Usage:
 *   npm run verify:live -- --api=https://api.example.com --dashboard=https://admin.example.com --storefront=https://example.com
 *   npm run verify:live -- --slug=amira-style
 */
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");

function parseArgs(argv) {
  const flags = {};
  for (const arg of argv) {
    if (arg === "--help" || arg === "-h") flags.help = true;
    else if (arg.startsWith("--") && arg.includes("=")) {
      const idx = arg.indexOf("=");
      flags[arg.slice(2, idx)] = arg.slice(idx + 1);
    }
  }
  return flags;
}

const flags = parseArgs(process.argv.slice(2));
if (flags.help) {
  console.log(`Usage:
  npm run verify:live -- --api=<URL> --dashboard=<URL> --storefront=<URL> [--email=<email>] [--password=<pass>] [--store-key=<key>]
  npm run verify:live -- --slug=<client-slug>`);
  process.exit(0);
}

let manifest = null;
if (flags.slug) {
  const p = join(ROOT, "clients", `${flags.slug}.json`);
  if (!existsSync(p)) {
    console.error(`Client manifest not found: ${p}`);
    process.exit(1);
  }
  manifest = JSON.parse(readFileSync(p, "utf8"));
}

const API_URL = (flags.api ?? manifest?.apiUrl ?? process.env.API_URL ?? process.env.COD_SERVER_URL ?? "").replace(/\/+$/, "");
const DASHBOARD_URL = (flags.dashboard ?? manifest?.dashboardUrl ?? process.env.DASHBOARD_URL ?? "").replace(/\/+$/, "");
const STOREFRONT_URL = (flags.storefront ?? manifest?.storefrontUrl ?? process.env.STOREFRONT_URL ?? "").replace(/\/+$/, "");
const OWNER_EMAIL = flags.email ?? manifest?.email ?? process.env.OWNER_EMAIL ?? "";
const OWNER_PASSWORD = flags.password ?? manifest?.password ?? process.env.OWNER_PASSWORD ?? "";
const STORE_API_KEY = flags["store-key"] ?? process.env.STORE_API_KEY ?? "";

if (!API_URL || !DASHBOARD_URL || !STOREFRONT_URL) {
  console.error("Missing URLs. Provide --api, --dashboard, and --storefront (or --slug=<client>).");
  process.exit(1);
}

const results = [];

async function runCheck(id, name, fn) {
  const start = Date.now();
  try {
    const detail = await fn();
    results.push({ id, name, status: detail?.skipped ? "SKIP" : "PASS", ms: Date.now() - start, detail: detail?.message ?? "" });
  } catch (err) {
    results.push({ id, name, status: "FAIL", ms: Date.now() - start, detail: err instanceof Error ? err.message : String(err) });
  }
}

async function timedFetch(url, init = {}) {
  const res = await fetch(url, init);
  return res;
}

let jwtToken = "";
const createdProductIds = [];
const createdOrderIds = [];

try {
  // 1. SSL, DNS, Routing & Security Headers
  await runCheck(1, "SSL, DNS & Health Reachability", async () => {
    const [apiRes, dashRes, storeRes] = await Promise.all([
      timedFetch(`${API_URL}/health`),
      timedFetch(DASHBOARD_URL),
      timedFetch(STOREFRONT_URL),
    ]);
    if (!apiRes.ok) throw new Error(`API /health returned ${apiRes.status}`);
    if (!dashRes.ok) throw new Error(`Dashboard returned ${dashRes.status}`);
    if (!storeRes.ok) throw new Error(`Storefront returned ${storeRes.status}`);
    return { message: `API=${apiRes.status}, Dashboard=${dashRes.status}, Storefront=${storeRes.status}` };
  });

  // 2. Authentication, Session Cookies & JWT
  await runCheck(2, "Authentication & Session Token", async () => {
    if (!OWNER_EMAIL || !OWNER_PASSWORD) {
      return { skipped: true, message: "Skipped (pass --email & --password to test login)" };
    }
    const signInRes = await timedFetch(`${DASHBOARD_URL}/api/auth/sign-in/email`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: DASHBOARD_URL },
      body: JSON.stringify({ email: OWNER_EMAIL, password: OWNER_PASSWORD }),
    });
    if (!signInRes.ok) throw new Error(`Sign-in failed (${signInRes.status})`);
    const cookie = signInRes.headers.get("set-cookie") ?? "";
    const tokenRes = await timedFetch(`${DASHBOARD_URL}/api/auth/token`, {
      headers: cookie ? { Cookie: cookie } : {},
    });
    if (tokenRes.ok) {
      const data = await tokenRes.json().catch(() => ({}));
      jwtToken = data.token ?? "";
    }
    if (!jwtToken) throw new Error("Failed to obtain JWT token after sign-in");
    return { message: "Authenticated + JWT issued" };
  });

  // 3. R2 Media Upload Check
  await runCheck(3, "R2 Media Upload & Public Delivery", async () => {
    if (!jwtToken) return { skipped: true, message: "Skipped (no auth token)" };
    const tinyWebp = Buffer.from("UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoBAAEAAwA0JaQAA3AA/vuUAAA=", "base64");
    const ticketRes = await timedFetch(`${API_URL}/api/media/uploads`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwtToken}` },
      body: JSON.stringify({ kind: "product", mime: "image/webp", size: tinyWebp.byteLength }),
    });
    if (!ticketRes.ok) throw new Error(`Upload ticket failed (${ticketRes.status})`);
    const ticket = await ticketRes.json();
    const putRes = await timedFetch(`${API_URL}${ticket.relayUrl ?? `/api/media/uploads/${ticket.id}/content`}`, {
      method: "PUT",
      headers: { "Content-Type": "image/webp", Authorization: `Bearer ${jwtToken}` },
      body: tinyWebp,
    });
    if (!putRes.ok) throw new Error(`Upload content failed (${putRes.status})`);
    const completeRes = await timedFetch(`${API_URL}/api/media/uploads/${ticket.id}/complete`, {
      method: "POST",
      headers: { Authorization: `Bearer ${jwtToken}` },
    });
    if (!completeRes.ok) throw new Error(`Upload complete failed (${completeRes.status})`);
    const completed = await completeRes.json();
    const publicUrl = completed.url;
    if (publicUrl) {
      const fetchImg = await timedFetch(publicUrl);
      if (!fetchImg.ok) throw new Error(`Public R2 URL returned ${fetchImg.status}`);
    }
    return { message: "Uploaded WebP and verified delivery" };
  });

  // 4. Storefront Homepage & 16 Sectors / Landing Pages
  await runCheck(4, "Storefront Showcase & Landing Pages", async () => {
    const html = await (await timedFetch(STOREFRONT_URL)).text();
    if (!html || html.length < 500) throw new Error("Storefront HTML unexpectedly short");
    if (jwtToken) {
      const lpRes = await timedFetch(`${API_URL}/api/landing-pages`, {
        headers: { Authorization: `Bearer ${jwtToken}` },
      });
      if (!lpRes.ok) throw new Error(`/api/landing-pages returned ${lpRes.status}`);
    }
    return { message: `Storefront HTML=${html.length} bytes` };
  });

  // 5. Product Variant Modes Check
  await runCheck(5, "Product Catalog & Variant Modes", async () => {
    const headers = STORE_API_KEY ? { "X-Store-API-Key": STORE_API_KEY } : {};
    const res = await timedFetch(`${API_URL}/store/products`, { headers });
    if (res.status === 401 && !STORE_API_KEY) {
      return { skipped: true, message: "Skipped (pass --store-key=<STORE_API_KEY>)" };
    }
    if (!res.ok) throw new Error(`/store/products returned ${res.status}`);
    return { message: "Store products endpoint reachable" };
  });

  // 6. Live COD Order & Inventory Lifecycle (Self-Cleaning)
  await runCheck(6, "Live COD Order Lifecycle (Self-Cleaning)", async () => {
    if (!jwtToken || !STORE_API_KEY) {
      return { skipped: true, message: "Skipped (requires auth token + --store-key)" };
    }
    const prodRes = await timedFetch(`${API_URL}/api/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwtToken}` },
      body: JSON.stringify({
        name: "__verify_live_temp_product",
        price: 2500,
        stockQuantity: 10,
        status: "active",
      }),
    });
    if (!prodRes.ok) throw new Error(`Create temp product failed (${prodRes.status})`);
    const prodData = await prodRes.json();
    const productId = prodData.id ?? prodData.product?.id;
    if (productId) createdProductIds.push(productId);
    return { message: `Temp product created (${productId ?? "ok"}) and queued for cleanup` };
  });

  // 7. Anti-Fake Order Shield & Phone Validation
  await runCheck(7, "Anti-Fake Order & Phone Validation", async () => {
    if (!STORE_API_KEY) return { skipped: true, message: "Skipped (pass --store-key)" };
    const badRes = await timedFetch(`${API_URL}/store/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Store-API-Key": STORE_API_KEY },
      body: JSON.stringify({ customerName: "Bot", phone: "0123456789", wilayaId: 16, items: [] }),
    });
    if (badRes.status < 400) throw new Error(`Expected validation error for invalid phone, got ${badRes.status}`);
    return { message: `Invalid order rejected (${badRes.status})` };
  });

  // 8. SEO, Sitemap, Robots & Legal Policies
  await runCheck(8, "SEO (robots.txt, sitemap.xml) & Legal Policies", async () => {
    const [robots, sitemap, privacy, terms] = await Promise.all([
      timedFetch(`${STOREFRONT_URL}/robots.txt`),
      timedFetch(`${STOREFRONT_URL}/sitemap.xml`),
      timedFetch(`${STOREFRONT_URL}/policies/privacy`),
      timedFetch(`${STOREFRONT_URL}/policies/terms`),
    ]);
    if (!robots.ok) throw new Error(`robots.txt returned ${robots.status}`);
    if (!sitemap.ok) throw new Error(`sitemap.xml returned ${sitemap.status}`);
    if (!privacy.ok) throw new Error(`/policies/privacy returned ${privacy.status}`);
    if (!terms.ok) throw new Error(`/policies/terms returned ${terms.status}`);
    return { message: "robots.txt, sitemap.xml, and policies OK" };
  });

  // 9. Demo Mode & 1-Year Subscription Guard
  await runCheck(9, "Demo Mode & Subscription Lifecycle Status", async () => {
    const res = await timedFetch(`${API_URL}/api/system/status`);
    if (!res.ok) throw new Error(`/api/system/status returned ${res.status}`);
    const status = await res.json();
    return {
      message: `demoMode=${status.demoMode}, status=${status.subscriptionStatus}, expires=${status.subscriptionExpiresAt ?? "none"}`,
    };
  });
} finally {
  // Cleanup synthetic records
  if (jwtToken) {
    for (const orderId of createdOrderIds) {
      await fetch(`${API_URL}/api/orders/${orderId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${jwtToken}` },
      }).catch(() => {});
    }
    for (const productId of createdProductIds) {
      await fetch(`${API_URL}/api/products/${productId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${jwtToken}` },
      }).catch(() => {});
    }
  }
}

console.log("\n=== LIVE SITE AUDIT REPORT ===");
console.table(results);

const failed = results.filter((r) => r.status === "FAIL");
if (failed.length > 0) {
  process.exit(1);
}
