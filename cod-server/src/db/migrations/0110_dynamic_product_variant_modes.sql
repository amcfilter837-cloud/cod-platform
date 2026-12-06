ALTER TABLE products ADD COLUMN variant_mode TEXT NOT NULL DEFAULT 'none';

ALTER TABLE product_variants ADD COLUMN color_name TEXT;
ALTER TABLE product_variants ADD COLUMN color_hex TEXT;
ALTER TABLE product_variants ADD COLUMN color_image_url TEXT;
ALTER TABLE product_variants ADD COLUMN size_label TEXT;
ALTER TABLE product_variants ADD COLUMN price_override_dzd INTEGER;

-- data-safety: products.variant_mode — backfills variant_mode from existing product_variants
UPDATE products
SET variant_mode = CASE
  WHEN EXISTS (
    SELECT 1 FROM product_variants pv
    WHERE pv.product_id = products.id
      AND (pv.variations LIKE '%Color%' OR pv.variations LIKE '%Couleur%' OR pv.variations LIKE '%اللون%')
      AND (pv.variations LIKE '%Size%' OR pv.variations LIKE '%Taille%' OR pv.variations LIKE '%المقاس%')
  ) THEN 'colors_and_sizes'
  WHEN EXISTS (
    SELECT 1 FROM product_variants pv
    WHERE pv.product_id = products.id
      AND (pv.variations LIKE '%Color%' OR pv.variations LIKE '%Couleur%' OR pv.variations LIKE '%اللون%')
  ) THEN 'colors_only'
  WHEN EXISTS (
    SELECT 1 FROM product_variants pv
    WHERE pv.product_id = products.id
      AND (pv.variations LIKE '%Size%' OR pv.variations LIKE '%Taille%' OR pv.variations LIKE '%المقاس%')
  ) THEN 'sizes_only'
  ELSE 'none'
END
WHERE has_variants = 1;
