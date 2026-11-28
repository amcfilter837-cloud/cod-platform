import { Hono } from "hono";
import type { AppContext } from "@/types/app";

export const DEFAULT_WHATSAPP_CONFIRM_TEMPLATE =
  "السلام عليكم {الاسم}، معك متجر {المتجر}. نؤكد معك طلبية {المنتج} بسعر {المبلغ} دج (التوصيل إلى {الولاية} - {البلدية}). هل نرسل لك الطرد اليوم؟";

const whatsappConfirmRouter = new Hono<AppContext>();

whatsappConfirmRouter.get("/whatsapp-confirm/settings", async (c) => {
  const store = await c.env.DB.prepare(`SELECT id, name FROM stores LIMIT 1`).first<{
    id: string;
    name: string;
  }>();
  const row = store
    ? await c.env.DB.prepare(`SELECT whatsapp_confirm_template FROM store_settings WHERE store_id = ?1`)
        .bind(store.id)
        .first<{ whatsapp_confirm_template: string | null }>()
    : null;
  return c.json({
    success: true,
    data: {
      storeName: store?.name ?? "",
      whatsappConfirmTemplate: row?.whatsapp_confirm_template ?? DEFAULT_WHATSAPP_CONFIRM_TEMPLATE,
    },
  });
});

whatsappConfirmRouter.put("/whatsapp-confirm/settings", async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as { whatsappConfirmTemplate?: string };
  const template = (body.whatsappConfirmTemplate ?? "").trim() || DEFAULT_WHATSAPP_CONFIRM_TEMPLATE;
  const store = await c.env.DB.prepare(`SELECT id FROM stores LIMIT 1`).first<{ id: string }>();
  if (store) {
    await c.env.DB.prepare(
      `INSERT INTO store_settings (store_id, whatsapp_confirm_template, updated_at) VALUES (?1, ?2, ?3)
       ON CONFLICT(store_id) DO UPDATE SET whatsapp_confirm_template = ?2, updated_at = ?3`
    )
      .bind(store.id, template, new Date().toISOString())
      .run();
  }
  return c.json({ success: true, data: { whatsappConfirmTemplate: template } });
});

whatsappConfirmRouter.post("/:id/whatsapp-confirm", async (c) => {
  const id = c.req.param("id");
  const now = new Date().toISOString();
  await c.env.DB.prepare(`UPDATE orders SET whatsapp_confirmed_at = ?1 WHERE id = ?2`)
    .bind(now, id)
    .run();
  return c.json({ success: true, data: { id, whatsappConfirmedAt: now } });
});

export { whatsappConfirmRouter };
