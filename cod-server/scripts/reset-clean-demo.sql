-- Clean Demo / Fresh Start reset for Partix D1
-- Deletes all test products, variants, categories, landing pages, orders,
-- shipments, and customers while preserving:
--   - admin users & scopes (users, user_scopes)
--   - store settings, contact links & 21 themes (stores, store_locales, etc.)
--   - all 69 Algerian wilayas & communes (wilayas, communes)
--   - shipping profiles, rules & carrier integrations (delivery_companies, shipping_profiles, shipping_rules)

DELETE FROM driver_payment_lines;
DELETE FROM carrier_settlement_items;
DELETE FROM shipment_events;
DELETE FROM shipments;
DELETE FROM order_products;
DELETE FROM orders;
DELETE FROM abandoned_orders;
DELETE FROM landing_pages;
DELETE FROM product_variants;
DELETE FROM product_images;
DELETE FROM products;
DELETE FROM product_categories;
DELETE FROM customers;
DELETE FROM promo_codes;
