import http from "k6/http";
import { check, sleep } from "k6";

const STOREFRONT_URL = __ENV.STOREFRONT_URL || "http://localhost:4322";
const API_URL = __ENV.API_URL || "http://localhost:8787";
const STORE_API_KEY = __ENV.STORE_API_KEY || "";
const LP_SLUG = __ENV.LP_SLUG || "promo";
const PRODUCT_ID = __ENV.PRODUCT_ID || "prod_demo";
const PRODUCT_NAME = __ENV.PRODUCT_NAME || "Demo Product";
const LOAD_TEST_TOKEN = __ENV.LOAD_TEST_TOKEN || "";

export const options = {
  stages: [
    { duration: "30s", target: 80 },
    { duration: "60s", target: 350 },
    { duration: "20s", target: 0 },
  ],
  thresholds: {
    http_req_failed: ["rate<0.005"],
    "http_req_duration{stage:landing}": ["p(95)<300"],
    "http_req_duration{stage:checkout}": ["p(95)<600"],
  },
};

function randomAlgerianPhone() {
  const prefixes = ["05", "06", "07"];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const body = String(Math.floor(10000000 + Math.random() * 89999999));
  return `${prefix}${body}`;
}

export default function () {
  // 1. Land from TikTok Ad with UTM params
  const lpRes = http.get(
    `${STOREFRONT_URL}/lp/${LP_SLUG}?utm_source=tiktok&utm_medium=paid`,
    { tags: { stage: "landing" } },
  );
  check(lpRes, { "landing page 200": (r) => r.status === 200 });

  const storeHeaders = {
    "Content-Type": "application/json",
    ...(STORE_API_KEY ? { "X-Store-API-Key": STORE_API_KEY } : {}),
  };

  // 2. Fetch Wilaya/Commune shipping rates
  const wilayaId = 16;
  const ratesRes = http.get(`${API_URL}/store/shipping-rates`, {
    headers: storeHeaders,
    tags: { stage: "shipping" },
  });
  check(ratesRes, { "shipping rates 200": (r) => r.status === 200 });

  http.get(`${API_URL}/store/communes/${wilayaId}`, {
    headers: storeHeaders,
    tags: { stage: "communes" },
  });

  // 3. Submit COD order (tagged as authorized load test in staging)
  const payload = JSON.stringify({
    productId: PRODUCT_ID,
    productName: PRODUCT_NAME,
    pricePerUnit: 2900,
    quantity: 1,
    customerName: "Amine LoadTest",
    phone: randomAlgerianPhone(),
    wilayaId,
    communeId: "1601",
    address: "Bab Ezzouar",
    deliveryType: "home",
    submissionElapsedMs: 4500,
    interactionCount: 5,
    utm_source: "tiktok",
    utm_medium: "paid",
  });

  const orderRes = http.post(`${API_URL}/store/orders`, payload, {
    headers: {
      ...storeHeaders,
      "X-Load-Test": "true",
      ...(LOAD_TEST_TOKEN ? { "X-Load-Test-Token": LOAD_TEST_TOKEN } : {}),
    },
    tags: { stage: "checkout" },
  });

  check(orderRes, {
    "order accepted (200/201)": (r) => r.status === 200 || r.status === 201,
  });

  sleep(1);
}
