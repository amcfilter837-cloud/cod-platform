-- Standardize all 16 Commercial Sector Landing Page Themes to Direct COD + Realtime Variant Stock Sync

ALTER TABLE product_sector_policies ADD COLUMN oem_reference TEXT;
ALTER TABLE product_sector_policies ADD COLUMN dimensions_label TEXT;

-- data-safety: landing_pages.stock_sync_policy — Standardize all sector landing pages to Direct COD realtime_variant stock sync
UPDATE landing_pages
SET stock_sync_policy = 'realtime_variant'
WHERE stock_sync_policy != 'realtime_variant';

-- data-safety: product_sector_policies.selling_mode — Standardize all 16 sector policies to Direct COD retail (min_order_qty = 1, realtime_variant)
UPDATE product_sector_policies
SET selling_mode = 'direct_cod',
    stock_sync_policy = 'realtime_variant',
    min_order_qty = 1
WHERE selling_mode != 'direct_cod'
   OR stock_sync_policy != 'realtime_variant'
   OR min_order_qty != 1;
