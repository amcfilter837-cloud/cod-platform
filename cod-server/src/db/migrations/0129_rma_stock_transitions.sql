ALTER TABLE rma_requests ADD COLUMN stock_reserved_at TEXT;
ALTER TABLE rma_requests ADD COLUMN stock_returned_at TEXT;
ALTER TABLE rma_requests ADD COLUMN return_condition TEXT;
ALTER TABLE rma_requests ADD COLUMN inspection_notes TEXT;
