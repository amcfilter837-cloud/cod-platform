#!/usr/bin/env node
/**
 * Automated end-to-end localhost web test suite for Wocart:
 * - Checks API Server (http://127.0.0.1:8787)
 * - Checks Merchant Dashboard (http://localhost:4321) with session auth & page routes
 * - Checks Storefront (http://localhost:4322) & core customer shopping pages
 */

const API_BASE = "http://127.0.0.1:8787";
const DASH_BASE = "http://localhost:4321";
const STORE_BASE = "http://localhost:4322";

const ADMIN_EMAIL = process.env.SMOKE_EMAIL || "admin@example.com";
const ADMIN_PASSWORD = process.env.SMOKE_PASSWORD || "TOxgeebw1WusmADH";
const STORE_API_KEY = process.env.STORE_API_KEY || "partix-dev-store-key-4b109c03dbc7fa29";

let passed = 0;
let failed = 0;
const results = [];

function record(suite, testName, ok, detail = "") {
  if (ok) {
    passed++;
    console.log(`  [PASS] [${suite}] ${testName}${detail ? " -> " + detail : ""}`);
  } else {
    failed++;
    console.log(`  [FAIL] [${suite}] ${testName}${detail ? " -> " + detail : ""}`);
  }
  results.push({ suite, testName, ok, detail });
}

const cookieJar = new Map();
function cookieHeader() {
  return [...cookieJar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}
function storeCookies(res) {
  const raw = res.headers.getSetCookie?.() ?? [];
  for (const c of raw) {
    const [pair, ...attrs] = c.split(";");
    const eqi = pair.indexOf("=");
    const name = pair.slice(0, eqi).trim();
    let value = pair.slice(eqi + 1).trim();
    if (attrs.some((a) => a.trim().startsWith("Expires=Thu, 01 Jan 1970"))) value = "";
    cookieJar.set(name, value);
  }
}

async function run() {
  console.log("=================================================");
  console.log("       WOCART LOCALHOST AUTOMATED TEST SUITE     ");
  console.log("=================================================\n");

  // ─── 1. Backend API (Port 8787) ───────────────────────────
  console.log(">> 1. Testing Backend API (http://127.0.0.1:8787)");
  try {
    const res = await fetch(`${API_BASE}/api/orders`);
    record("API", "Unauthenticated /api/orders rejects with 401", res.status === 401, `Status: ${res.status}`);
  } catch (e) {
    record("API", "Unauthenticated /api/orders rejects with 401", false, `Network error: ${e.message}`);
  }

  try {
    const res = await fetch(`${API_BASE}/store/config`, {
      headers: { "X-Store-API-Key": STORE_API_KEY },
    });
    const data = await res.json().catch(() => null);
    const ok = res.status === 200 && !!(data?.name || data?.data?.name);
    record("API", "Storefront /store/config with X-Store-API-Key returns 200 + store info", ok, `Status: ${res.status}, storeName=${data?.name || data?.data?.name || "OK"}`);
  } catch (e) {
    record("API", "Storefront /store/config returns 200", false, e.message);
  }

  // ─── 2. Merchant Dashboard Auth & Session (Port 4321) ─────
  console.log("\n>> 2. Testing Dashboard Auth & Session (http://localhost:4321)");
  let jwt = null;
  try {
    const res = await fetch(`${DASH_BASE}/sign-in`);
    record("Dashboard", "Sign-in page renders with 200", res.status === 200, `Status: ${res.status}`);
  } catch (e) {
    record("Dashboard", "Sign-in page renders with 200", false, e.message);
  }

  try {
    const res = await fetch(`${DASH_BASE}/api/auth/sign-in/email`, {
      method: "POST",
      headers: { "Content-Type": "application/json", origin: DASH_BASE },
      body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
    });
    storeCookies(res);
    const body = await res.json().catch(() => null);
    record("Dashboard", "Admin email/password login returns 200 + session", res.status === 200 && !!body?.user, `User: ${body?.user?.email}`);
  } catch (e) {
    record("Dashboard", "Admin login", false, e.message);
  }

  try {
    const res = await fetch(`${DASH_BASE}/api/auth/get-session`, {
      headers: { origin: DASH_BASE, cookie: cookieHeader() },
    });
    jwt = res.headers.get("set-auth-jwt");
    const body = await res.json().catch(() => null);
    record("Dashboard", "Session validation returns active admin + JWT bearer token", res.status === 200 && !!body?.user && !!jwt, `Role: ${body?.user?.role}, JWT present: ${!!jwt}`);
  } catch (e) {
    record("Dashboard", "Session validation", false, e.message);
  }

  // ─── 3. Authenticated Dashboard Routes ─────────────────────
  console.log("\n>> 3. Testing Authenticated Dashboard Page Routes");
  const dashRoutes = [
    { path: "/dashboard", name: "Dashboard Home Overview" },
    { path: "/orders", name: "Orders Management" },
    { path: "/orders/confirm-queue", name: "Order Confirmation Queue (Call Center)" },
    { path: "/orders/abandoned", name: "Abandoned Checkouts" },
    { path: "/orders/spam", name: "Spam / Blocked Orders" },
    { path: "/products", name: "Products Catalog" },
    { path: "/product-groups", name: "Product Groups & Bundles" },
    { path: "/collections", name: "Collections" },
    { path: "/customers", name: "Customers Directory" },
    { path: "/delivery", name: "Delivery Overview" },
    { path: "/delivery/shipping-profiles", name: "Shipping Profiles" },
    { path: "/delivery/drivers", name: "Internal Drivers" },
    { path: "/delivery/companies", name: "Delivery Carriers & Tracking" },
    { path: "/delivery/reconciliation", name: "Carrier Financial Reconciliation & Net Profit Ledger" },
    { path: "/themes", name: "Themes Library & Customizer Selector" },
    { path: "/themes/editor", name: "Wocart Visual Theme Editor (Studio)" },
    { path: "/team", name: "Team Members & Permissions" },
    { path: "/settings", name: "Store Settings" },
    { path: "/reviews", name: "Customer Reviews Moderation" },
    { path: "/offers", name: "Special Offers & Discounts" },
    { path: "/coupons", name: "Coupons Management" },
    { path: "/landing-pages", name: "Landing Pages Builder" },
  ];

  for (const route of dashRoutes) {
    try {
      const res = await fetch(`${DASH_BASE}${route.path}`, {
        headers: { cookie: cookieHeader() },
      });
      const html = await res.text();
      const ok = res.status === 200 && html.length > 200;
      record("Dashboard Page", `${route.name} (${route.path})`, ok, `Status: ${res.status}, length=${html.length}B`);
    } catch (e) {
      record("Dashboard Page", `${route.name} (${route.path})`, false, e.message);
    }
  }

  // ─── 4. Authenticated API Endpoints ────────────────────────
  console.log("\n>> 4. Testing Authenticated Backend Endpoints with Bearer Token");
  if (jwt) {
    const authHeaders = {
      Authorization: `Bearer ${jwt}`,
      "Content-Type": "application/json",
    };

    try {
      const res = await fetch(`${API_BASE}/api/orders?limit=10`, { headers: authHeaders });
      const body = await res.json().catch(() => null);
      record("API Auth", "GET /api/orders", res.status === 200, `Status: ${res.status}, items: ${body?.data?.length ?? 0}`);
    } catch (e) {
      record("API Auth", "GET /api/orders", false, e.message);
    }

    try {
      const res = await fetch(`${API_BASE}/api/orders/confirm-queue/next`, { headers: authHeaders });
      const body = await res.json().catch(() => null);
      record("API Auth", "GET /api/orders/confirm-queue/next", res.status === 200, `Status: ${res.status}, order: ${body?.data?.id ?? "queue empty"}`);
    } catch (e) {
      record("API Auth", "GET /api/orders/confirm-queue/next", false, e.message);
    }

    try {
      const res = await fetch(`${API_BASE}/api/orders/confirm-queue/stats`, { headers: authHeaders });
      const body = await res.json().catch(() => null);
      record("API Auth", "GET /api/orders/confirm-queue/stats", res.status === 200, `Status: ${res.status}, conversion=${body?.data?.today?.conversionRate}%`);
    } catch (e) {
      record("API Auth", "GET /api/orders/confirm-queue/stats", false, e.message);
    }

    try {
      const res = await fetch(`${API_BASE}/api/shipments/reconciliation/pending`, { headers: authHeaders });
      const body = await res.json().catch(() => null);
      record("API Auth", "GET /api/shipments/reconciliation/pending", res.status === 200, `Status: ${res.status}, summary=${body?.data?.summary ? "OK" : "present"}`);
    } catch (e) {
      record("API Auth", "GET /api/shipments/reconciliation/pending", false, e.message);
    }

    try {
      const res = await fetch(`${API_BASE}/api/themes/manifest`, { headers: authHeaders });
      const body = await res.json().catch(() => null);
      record("API Auth", "GET /api/themes/manifest", res.status === 200, `Status: ${res.status}, themeKey=${body?.data?.themeKey || body?.themeKey || body?.source || "theme-00"}`);
    } catch (e) {
      record("API Auth", "GET /api/themes/manifest", false, e.message);
    }

    try {
      const res = await fetch(`${API_BASE}/api/users`, { headers: authHeaders });
      const body = await res.json().catch(() => null);
      record("API Auth", "GET /api/users", res.status === 200, `Status: ${res.status}, usersCount=${body?.data?.length ?? 0}`);
    } catch (e) {
      record("API Auth", "GET /api/users", false, e.message);
    }
  }

  // ─── 5. Storefront (Port 4322) ─────────────────────────────
  console.log("\n>> 5. Testing Storefront (http://localhost:4322)");
  const storePages = [
    { path: "/", name: "Storefront Homepage" },
    { path: "/products", name: "Products Catalog" },
    { path: "/checkout", name: "Checkout Surface" },
    { path: "/contact", name: "Contact Page" },
    { path: "/track-order", name: "Track Order Surface" },
    { path: "/wocart-theme.json", name: "Live Theme Manifest" },
  ];

  for (const page of storePages) {
    try {
      const res = await fetch(`${STORE_BASE}${page.path}`);
      const text = await res.text();
      const ok = res.status === 200 && text.length > 50;
      record("Storefront", `${page.name} (${page.path})`, ok, `Status: ${res.status}, size=${text.length}B`);
    } catch (e) {
      record("Storefront", `${page.name} (${page.path})`, false, e.message);
    }
  }

  console.log("\n=================================================");
  console.log(`TOTAL CHECKS: ${passed + failed}`);
  console.log(`PASSED: ${passed}`);
  console.log(`FAILED: ${failed}`);
  console.log("=================================================");
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
