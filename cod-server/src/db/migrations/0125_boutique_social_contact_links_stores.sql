-- Add boutique social media and direct contact columns to stores
ALTER TABLE stores ADD COLUMN whatsapp_number TEXT DEFAULT '';
ALTER TABLE stores ADD COLUMN facebook_url TEXT DEFAULT '';
ALTER TABLE stores ADD COLUMN instagram_url TEXT DEFAULT '';
ALTER TABLE stores ADD COLUMN tiktok_url TEXT DEFAULT '';
ALTER TABLE stores ADD COLUMN support_phone TEXT DEFAULT '';
