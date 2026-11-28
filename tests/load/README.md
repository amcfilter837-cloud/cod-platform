# k6 Load & Stress Testing (`tests/load/k6-cod-funnel.js`)

## التشغيل (Running against Staging)

```sh
STOREFRONT_URL=https://your-staging-store.pages.dev \
API_URL=https://your-staging-api.workers.dev \
STORE_API_KEY=your_store_key \
LOAD_TEST_TOKEN=your_secret_token \
npm run test:load
```

## مراحل الاختبار (Stages)
- `0 -> 80` مستخدم متزامن خلال 30 ثانية (حمل الإعلان الأولي).
- `80 -> 350` مستخدم متزامن لمدة 60 ثانية (ذروة الإعلان الفيروسي على TikTok / Meta).
- `350 -> 0` خلال 20 ثانية.

## قراءة المؤشرات الأربعة (Key Metrics)
1. **Requests/sec (`http_reqs`)**: عدد الطلبات التي يعالجها السيرفر في الثانية الواحدة.
2. **p95 Latency (`http_req_duration`)**: زمن استجابة 95% من الطلبات (الهدف: `< 300ms` لصفحة الهبوط و`< 600ms` لإنشاء الطلب).
3. **Error Rate (`http_req_failed`)**: نسبة الأخطاء (الهدف: `< 0.5%` دون أي انهيار).
4. **Concurrent VUs (`vus`)**: عدد الزوار المتزامنين في نفس اللحظة.
