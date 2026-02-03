-- =============================================================================
-- SEED DATA: Minimum viable pricing for the public quoter.
--
-- Creates one active pricing_set and populates all 9 rate card tables
-- plus the kiosk_config table.
--
-- All costs are in PENCE (integer, GBP).
-- These are PLACEHOLDER values — replace with real rates before go-live.
-- =============================================================================

-- 1. Use the existing active pricing set (shared with onesign-growth).
--    If no active set exists, this script will do nothing.
DO $$ DECLARE ps_id UUID; BEGIN

SELECT id INTO ps_id FROM pricing_sets WHERE status = 'active' LIMIT 1;
IF ps_id IS NULL THEN
  RAISE NOTICE 'No active pricing set found — skipping seed data.';
  RETURN;
END IF;

-- Ensure markup_percent is set on the active pricing set
UPDATE pricing_sets SET markup_percent = COALESCE(markup_percent, 40) WHERE id = ps_id;

-- =============================================================================
-- 2. Panel prices (material × sheet_size)
-- =============================================================================
INSERT INTO panel_prices (pricing_set_id, material, sheet_size, unit_cost_pence) VALUES
  (ps_id, 'Aluminium 2.5mm', '2.4 x 1.2', 4500),
  (ps_id, 'Aluminium 2.5mm', '3 x 1.5',   7000),
  (ps_id, 'Aluminium 3mm',   '2.4 x 1.2', 5500),
  (ps_id, 'Aluminium 3mm',   '3 x 1.5',   8500)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 3. Panel finishes (cost per m²)
-- =============================================================================
INSERT INTO panel_finishes (pricing_set_id, finish, cost_per_m2_pence) VALUES
  (ps_id, 'Powder Coating', 3500),
  (ps_id, 'Wet Spray',      4000),
  (ps_id, 'Vinyl Wrap',     3000)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 4. Manufacturing rates (cost per hour)
-- =============================================================================
INSERT INTO manufacturing_rates (pricing_set_id, task, cost_per_hour_pence) VALUES
  (ps_id, 'router',       3500),
  (ps_id, 'fabrication',  4000),
  (ps_id, 'assembly',     3500),
  (ps_id, 'vinyl',        3000),
  (ps_id, 'print',        3000)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 5. Illumination profiles (LEDs per letter by height)
-- =============================================================================
INSERT INTO illumination_profiles (pricing_set_id, height_mm, leds_per_letter) VALUES
  (ps_id,  50,  1),
  (ps_id, 100,  2),
  (ps_id, 150,  3),
  (ps_id, 200,  4),
  (ps_id, 250,  5),
  (ps_id, 300,  6),
  (ps_id, 400,  8),
  (ps_id, 500, 10)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 6. Transformers
-- =============================================================================
INSERT INTO transformers (pricing_set_id, type, led_capacity, unit_cost_pence) VALUES
  (ps_id, '20W',   20,  1500),
  (ps_id, '60W',   60,  2500),
  (ps_id, '100W', 100,  3500),
  (ps_id, '150W', 150,  4500)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 7. Opal prices
-- =============================================================================
INSERT INTO opal_prices (pricing_set_id, opal_type, sheet_size, unit_cost_pence) VALUES
  (ps_id, 'Opal (5mm)',  '2.4 x 1.2', 6000),
  (ps_id, 'Opal (5mm)',  '3 x 1.5',   9000),
  (ps_id, 'Opal (10mm)', '2.4 x 1.2', 8000),
  (ps_id, 'Opal (10mm)', '3 x 1.5',  12000)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 8. Consumables
-- =============================================================================
INSERT INTO consumables (pricing_set_id, key, value_pence) VALUES
  (ps_id, 'led_unit_cost', 45)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 9. Letter finish rules (allowed combinations)
-- =============================================================================
INSERT INTO letter_finish_rules (pricing_set_id, letter_type, allowed_finish) VALUES
  -- Fabricated
  (ps_id, 'Fabricated', 'Powder Coating'),
  (ps_id, 'Fabricated', 'Wet Spray'),
  (ps_id, 'Fabricated', 'Brushed'),
  (ps_id, 'Fabricated', 'Polished'),
  -- Komacel
  (ps_id, 'Komacel', 'Painted'),
  (ps_id, 'Komacel', 'Vinyl Faced'),
  -- Acrylic
  (ps_id, 'Acrylic', 'Clear'),
  (ps_id, 'Acrylic', 'Opal'),
  (ps_id, 'Acrylic', 'Coloured')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 10. Letter price table (type × finish × height)
--     Every allowed combination for each of the 8 heights.
-- =============================================================================

-- Fabricated — Powder Coating
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Fabricated', 'Powder Coating',  50,  800),
  (ps_id, 'Fabricated', 'Powder Coating', 100, 1200),
  (ps_id, 'Fabricated', 'Powder Coating', 150, 1600),
  (ps_id, 'Fabricated', 'Powder Coating', 200, 2200),
  (ps_id, 'Fabricated', 'Powder Coating', 250, 2800),
  (ps_id, 'Fabricated', 'Powder Coating', 300, 3500),
  (ps_id, 'Fabricated', 'Powder Coating', 400, 5000),
  (ps_id, 'Fabricated', 'Powder Coating', 500, 7000)
ON CONFLICT DO NOTHING;

-- Fabricated — Wet Spray
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Fabricated', 'Wet Spray',  50,  850),
  (ps_id, 'Fabricated', 'Wet Spray', 100, 1300),
  (ps_id, 'Fabricated', 'Wet Spray', 150, 1700),
  (ps_id, 'Fabricated', 'Wet Spray', 200, 2400),
  (ps_id, 'Fabricated', 'Wet Spray', 250, 3000),
  (ps_id, 'Fabricated', 'Wet Spray', 300, 3800),
  (ps_id, 'Fabricated', 'Wet Spray', 400, 5400),
  (ps_id, 'Fabricated', 'Wet Spray', 500, 7500)
ON CONFLICT DO NOTHING;

-- Fabricated — Brushed
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Fabricated', 'Brushed',  50,  900),
  (ps_id, 'Fabricated', 'Brushed', 100, 1400),
  (ps_id, 'Fabricated', 'Brushed', 150, 1800),
  (ps_id, 'Fabricated', 'Brushed', 200, 2500),
  (ps_id, 'Fabricated', 'Brushed', 250, 3200),
  (ps_id, 'Fabricated', 'Brushed', 300, 4000),
  (ps_id, 'Fabricated', 'Brushed', 400, 5700),
  (ps_id, 'Fabricated', 'Brushed', 500, 8000)
ON CONFLICT DO NOTHING;

-- Fabricated — Polished
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Fabricated', 'Polished',  50, 1000),
  (ps_id, 'Fabricated', 'Polished', 100, 1500),
  (ps_id, 'Fabricated', 'Polished', 150, 2000),
  (ps_id, 'Fabricated', 'Polished', 200, 2800),
  (ps_id, 'Fabricated', 'Polished', 250, 3500),
  (ps_id, 'Fabricated', 'Polished', 300, 4500),
  (ps_id, 'Fabricated', 'Polished', 400, 6500),
  (ps_id, 'Fabricated', 'Polished', 500, 9000)
ON CONFLICT DO NOTHING;

-- Komacel — Painted
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Komacel', 'Painted',  50,  400),
  (ps_id, 'Komacel', 'Painted', 100,  600),
  (ps_id, 'Komacel', 'Painted', 150,  800),
  (ps_id, 'Komacel', 'Painted', 200, 1100),
  (ps_id, 'Komacel', 'Painted', 250, 1400),
  (ps_id, 'Komacel', 'Painted', 300, 1800),
  (ps_id, 'Komacel', 'Painted', 400, 2500),
  (ps_id, 'Komacel', 'Painted', 500, 3500)
ON CONFLICT DO NOTHING;

-- Komacel — Vinyl Faced
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Komacel', 'Vinyl Faced',  50,  450),
  (ps_id, 'Komacel', 'Vinyl Faced', 100,  650),
  (ps_id, 'Komacel', 'Vinyl Faced', 150,  900),
  (ps_id, 'Komacel', 'Vinyl Faced', 200, 1200),
  (ps_id, 'Komacel', 'Vinyl Faced', 250, 1500),
  (ps_id, 'Komacel', 'Vinyl Faced', 300, 1900),
  (ps_id, 'Komacel', 'Vinyl Faced', 400, 2700),
  (ps_id, 'Komacel', 'Vinyl Faced', 500, 3800)
ON CONFLICT DO NOTHING;

-- Acrylic — Clear
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Acrylic', 'Clear',  50,  500),
  (ps_id, 'Acrylic', 'Clear', 100,  750),
  (ps_id, 'Acrylic', 'Clear', 150, 1000),
  (ps_id, 'Acrylic', 'Clear', 200, 1400),
  (ps_id, 'Acrylic', 'Clear', 250, 1800),
  (ps_id, 'Acrylic', 'Clear', 300, 2300),
  (ps_id, 'Acrylic', 'Clear', 400, 3200),
  (ps_id, 'Acrylic', 'Clear', 500, 4500)
ON CONFLICT DO NOTHING;

-- Acrylic — Opal
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Acrylic', 'Opal',  50,  550),
  (ps_id, 'Acrylic', 'Opal', 100,  800),
  (ps_id, 'Acrylic', 'Opal', 150, 1100),
  (ps_id, 'Acrylic', 'Opal', 200, 1500),
  (ps_id, 'Acrylic', 'Opal', 250, 1900),
  (ps_id, 'Acrylic', 'Opal', 300, 2500),
  (ps_id, 'Acrylic', 'Opal', 400, 3500),
  (ps_id, 'Acrylic', 'Opal', 500, 4800)
ON CONFLICT DO NOTHING;

-- Acrylic — Coloured
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Acrylic', 'Coloured',  50,  550),
  (ps_id, 'Acrylic', 'Coloured', 100,  800),
  (ps_id, 'Acrylic', 'Coloured', 150, 1100),
  (ps_id, 'Acrylic', 'Coloured', 200, 1500),
  (ps_id, 'Acrylic', 'Coloured', 250, 1900),
  (ps_id, 'Acrylic', 'Coloured', 300, 2500),
  (ps_id, 'Acrylic', 'Coloured', 400, 3500),
  (ps_id, 'Acrylic', 'Coloured', 500, 4800)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 11. Kiosk config defaults
-- =============================================================================
INSERT INTO kiosk_config (pricing_set_id, key, value, description) VALUES
  (ps_id, 'panel_allowance_mm',        '50',    'Edge allowance subtracted from panel dimensions'),
  (ps_id, 'aperture_margin_mm',        '200',   'Lightbox aperture inset from sign edge'),
  (ps_id, 'led_grid_spacing_mm',       '200',   'LED grid spacing for aperture LED count'),
  (ps_id, 'default_letter_height_mm',  '150',   'Fallback letter height when not specified'),
  (ps_id, 'default_letter_qty',        '8',     'Fallback letter quantity when text not provided'),
  (ps_id, 'panel_size_threshold_mm',   '2500',  'Width above which to use larger panel sheets'),
  (ps_id, 'price_rounding_increment',  '50',    'Round public estimates to nearest £N'),
  (ps_id, 'default_opal_type',         '"Opal (5mm)"', 'Default opal type for lightboxes'),
  (ps_id, 'leds_per_letter_estimate',  '3',     'Rough LED-per-letter estimate for transformer sizing'),
  -- Labour estimation coefficients
  (ps_id, 'labour_router_base',        '0.5',   'Base hours for router task'),
  (ps_id, 'labour_router_area_coeff',  '0.3',   'Hours per m² for router task'),
  (ps_id, 'labour_fab_base',           '1.0',   'Base hours for fabrication task'),
  (ps_id, 'labour_fab_area_coeff',     '0.5',   'Hours per m² for fabrication task'),
  (ps_id, 'labour_fab_letter_coeff',   '0.1',   'Hours per letter for fabrication task'),
  (ps_id, 'labour_assy_base',          '1.0',   'Base hours for assembly task'),
  (ps_id, 'labour_assy_area_coeff',    '0.3',   'Hours per m² for assembly task'),
  (ps_id, 'labour_assy_letter_coeff',  '0.15',  'Hours per letter for assembly task'),
  (ps_id, 'labour_vinyl_base',         '0.5',   'Base hours for vinyl task'),
  (ps_id, 'labour_vinyl_area_coeff',   '0.3',   'Hours per m² for vinyl task'),
  (ps_id, 'labour_print_hours',        '0',     'Fixed hours for print task')
ON CONFLICT (pricing_set_id, key) DO NOTHING;

END $$;
