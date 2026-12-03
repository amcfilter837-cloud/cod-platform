-- Add boutique social media and direct contact columns to store_settings
ALTER TABLE store_settings ADD COLUMN whatsapp_number TEXT;
ALTER TABLE store_settings ADD COLUMN facebook_url TEXT;
ALTER TABLE store_settings ADD COLUMN instagram_url TEXT;
ALTER TABLE store_settings ADD COLUMN tiktok_url TEXT;
ALTER TABLE store_settings ADD COLUMN support_phone TEXT;
