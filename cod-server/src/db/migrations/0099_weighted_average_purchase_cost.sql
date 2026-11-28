-- Weighted Average Purchase Cost (CUMP) audit fields on stock_movements
ALTER TABLE stock_movements ADD COLUMN unit_cost_dzd INTEGER;
ALTER TABLE stock_movements ADD COLUMN total_batch_cost_dzd INTEGER;
ALTER TABLE stock_movements ADD COLUMN previous_avg_cost_dzd INTEGER;
ALTER TABLE stock_movements ADD COLUMN new_avg_cost_dzd INTEGER;
ALTER TABLE stock_movements ADD COLUMN supplier_name TEXT;
