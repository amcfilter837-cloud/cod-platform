-- Add WhatsApp order confirmation template and confirmed timestamp

ALTER TABLE store_settings
  ADD COLUMN whatsapp_confirm_template TEXT DEFAULT 'السلام عليكم {الاسم}، معك متجر {المتجر}. نؤكد معك طلبية {المنتج} بسعر {المبلغ} دج (التوصيل إلى {الولاية} - {البلدية}). هل نرسل لك الطرد اليوم؟';

ALTER TABLE orders
  ADD COLUMN whatsapp_confirmed_at TEXT;
