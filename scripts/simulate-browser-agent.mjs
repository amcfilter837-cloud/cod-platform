const STOREFRONT_URL = 'https://partix-storefront.amcfilter837.workers.dev/';
const DASHBOARD_URL = 'https://partix-dashboard.amcfilter837.workers.dev/';

let chromium;
try {
  const pw = await import('playwright');
  chromium = pw.chromium;
} catch {
  console.error('Playwright is missing. Install it with:\nnpm i -D playwright && npx playwright install chromium');
  process.exit(1);
}

class AgentAbortedError extends Error {
  constructor() {
    super('Agent aborted by user');
    this.name = 'AgentAbortedError';
  }
}

let browser = null;
let context = null;
let aborted = false;
let closing = false;

async function closeSafely() {
  if (closing) return;
  closing = true;
  try {
    if (context) await context.close().catch(() => {});
  } finally {
    context = null;
  }
  try {
    if (browser) await browser.close().catch(() => {});
  } finally {
    browser = null;
  }
}

function checkAborted() {
  if (aborted) {
    throw new AgentAbortedError();
  }
}

process.on('SIGINT', async () => {
  aborted = true;
  console.log('\n[STOP] Agent Browser stopped by user (SIGINT) / تم إيقاف Agent Browser بواسطة المستخدم');
  await closeSafely();
  process.exit(0);
});

try {
  try {
    browser = await chromium.launch({
      headless: false,
      slowMo: 350,
      args: ['--start-maximized'],
    });
  } catch (err) {
    const msg = String(err?.message || err);
    if (msg.includes('Executable') || msg.includes('playwright install') || msg.includes('browserType.launch')) {
      console.error('Chromium is not installed or failed to launch. Run:\nnpm i -D playwright && npx playwright install chromium');
      process.exit(1);
    }
    browser = await chromium.launch({ headless: false, slowMo: 350 });
  }

  context = await browser.newContext({ viewport: null });
  const page = await context.newPage();

  await page.exposeFunction('__partixStopAgent', async () => {
    aborted = true;
    console.log('[STOP] Agent Browser stopped by user / تم إيقاف Agent Browser بواسطة المستخدم');
    await closeSafely();
  });

  await page.addInitScript(() => {
    const mountStopBar = () => {
      if (document.getElementById('partix-agent-stop-bar')) return;
      const bar = document.createElement('div');
      bar.id = 'partix-agent-stop-bar';
      bar.dir = 'rtl';
      Object.assign(bar.style, {
        position: 'fixed',
        top: '14px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: '2147483647',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '10px 16px',
        backgroundColor: '#DC2626',
        color: '#FFFFFF',
        borderRadius: '9999px',
        boxShadow: '0 10px 25px rgba(220, 38, 38, 0.45)',
        fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
        fontSize: '14px',
        fontWeight: '600',
        border: '2px solid rgba(255,255,255,0.28)',
      });

      const status = document.createElement('span');
      status.id = 'partix-agent-status';
      status.textContent = window.__PARTIX_AGENT_STATUS__ || 'جاري تشغيل Agent Browser...';
      Object.assign(status.style, {
        backgroundColor: 'rgba(0, 0, 0, 0.25)',
        padding: '4px 10px',
        borderRadius: '9999px',
        fontSize: '13px',
        whiteSpace: 'nowrap',
      });

      const btn = document.createElement('button');
      btn.id = 'partix-agent-stop-btn';
      btn.type = 'button';
      btn.textContent = '■ إيقاف Agent Browser';
      Object.assign(btn.style, {
        backgroundColor: '#991B1B',
        color: '#FFFFFF',
        border: '1px solid rgba(255,255,255,0.45)',
        borderRadius: '9999px',
        padding: '6px 14px',
        fontSize: '13px',
        fontWeight: '700',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
      });

      btn.addEventListener('click', async () => {
        window.__PARTIX_AGENT_STOP__ = true;
        status.textContent = 'تم إيقاف المحاكاة...';
        btn.disabled = true;
        btn.style.opacity = '0.7';
        if (typeof window.__partixStopAgent === 'function') {
          await window.__partixStopAgent();
        }
      });

      bar.appendChild(status);
      bar.appendChild(btn);
      (document.body || document.documentElement).appendChild(bar);
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mountStopBar, { once: true });
    } else {
      mountStopBar();
    }
  });

  const updateStatus = async (text) => {
    checkAborted();
    await page.evaluate((msg) => {
      window.__PARTIX_AGENT_STATUS__ = msg;
      const el = document.getElementById('partix-agent-status');
      if (el) el.textContent = msg;
    }, text).catch(() => {});
  };

  checkAborted();
  console.log('[Step 1] Opening Storefront:', STOREFRONT_URL);
  await page.goto(STOREFRONT_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await updateStatus('الخطوة 1: فحص شريط الرئيسية وتواصل معنا');
  checkAborted();

  const navCheck = await page.evaluate(() => {
    const bodyText = document.body?.innerText || '';
    return {
      hasHome: bodyText.includes('الرئيسية') || bodyText.includes('Home'),
      hasContact: bodyText.includes('تواصل معنا') || bodyText.includes('Contact'),
    };
  });
  console.log('[Step 1] Floating Home & Contact bar check:', navCheck);

  const productLink = page.locator('a[href*="/product"], a[href*="/products"], a[href*="showcase="]').first();
  if ((await productLink.count()) > 0) {
    await productLink.click().catch(() => {});
    await page.waitForLoadState('domcontentloaded').catch(() => {});
  } else {
    await page.goto(`${STOREFRONT_URL}?showcase=footwear`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  }
  checkAborted();

  await updateStatus('الخطوة 2: التفاعل مع العرض ونموذج الطلب (69 ولاية)');
  console.log('[Step 2] Interacting with showcase & 69-Wilaya COD form...');

  const showcaseCard = page.locator('[data-showcase], [class*="motion"], article, .product-card').first();
  if ((await showcaseCard.count()) > 0) {
    await showcaseCard.scrollIntoViewIfNeeded().catch(() => {});
    await showcaseCard.hover().catch(() => {});
  }
  checkAborted();

  const stopDeskToggle = page.getByText(/Stop-Desk|مكتب|توصيل للمكتب/i).first();
  const domicileToggle = page.getByText(/À Domicile|للمنزل|توصيل للمنزل/i).first();
  if ((await stopDeskToggle.count()) > 0) {
    await stopDeskToggle.click().catch(() => {});
    console.log('[Step 2] Toggled Stop-Desk option');
  }
  if ((await domicileToggle.count()) > 0) {
    await domicileToggle.click().catch(() => {});
    console.log('[Step 2] Toggled À Domicile option');
  }
  checkAborted();

  const nameInput = page.locator('input[name*="name" i], input[placeholder*="الاسم" i], input[placeholder*="name" i]').first();
  if ((await nameInput.count()) > 0) {
    await nameInput.fill('[TEST-SIMULATION] Buyer');
    console.log('[Step 2] Filled Buyer name: [TEST-SIMULATION] Buyer');
  }

  const phoneInput = page.locator('input[type="tel"], input[name*="phone" i], input[placeholder*="الهاتف" i], input[placeholder*="phone" i]').first();
  if ((await phoneInput.count()) > 0) {
    await phoneInput.fill('0550000000');
    console.log('[Step 2] Filled Buyer phone: 0550000000');
  }

  const wilayaSelect = page.locator('select[name*="wilaya" i], select[id*="wilaya" i], select').first();
  if ((await wilayaSelect.count()) > 0) {
    const options = await wilayaSelect.locator('option').count();
    if (options > 1) {
      await wilayaSelect.selectOption({ index: 1 }).catch(() => {});
      console.log('[Step 2] Selected Wilaya option index 1');
    }
  }
  checkAborted();

  const submitBtn = page.locator('button[type="submit"], button:has-text("تأكيد"), button:has-text("اطلب"), button:has-text("Order")').first();
  if ((await submitBtn.count()) > 0) {
    const isEnabled = await submitBtn.isEnabled().catch(() => false);
    console.log('[Step 2] COD Order submit button ready:', isEnabled);
  } else {
    console.log('[Step 2] COD Order form submit button not found on current view');
  }

  await updateStatus('الخطوة 3: فتح لوحة تحكم البائع والتحقق');
  checkAborted();
  console.log('[Step 3] Opening Seller Dashboard:', DASHBOARD_URL);
  await page.goto(DASHBOARD_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
  checkAborted();

  const dashboardInfo = await page.evaluate(() => {
    const text = document.body?.innerText || '';
    return {
      title: document.title,
      hasTestArtifacts: text.includes('[TEST-SIMULATION]'),
    };
  });
  console.log('[Step 3] Dashboard loaded:', dashboardInfo);
  if (dashboardInfo.hasTestArtifacts) {
    console.log('[Step 3] Found [TEST-SIMULATION] artifacts in dashboard view (logged for cleanup).');
  }

  await updateStatus('اكتملت محاكاة Seller ↔ Buyer بنجاح ✓');
  await page.waitForTimeout(1500);
  checkAborted();
  console.log('[DONE] Seller <-> Buyer browser simulation completed.');
} catch (err) {
  if (err instanceof AgentAbortedError || aborted) {
    console.log('[STOP] Simulation exited cleanly after user abort.');
  } else {
    console.error('[ERROR] Simulation failed:', err);
    process.exitCode = 1;
  }
} finally {
  await closeSafely();
}
