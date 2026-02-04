-- =============================================================================
-- MIGRATION: Align pricing with internal Excel quoter (Product Matrix WIP.xlsx)
--
-- This migration updates ALL pricing data to match the internal Excel quoter exactly.
-- Uses DELETE + INSERT pattern within a transaction for safety.
--
-- Key changes:
-- 1. Letter prices use Excel "Final Price" rows (markup already included)
-- 2. New table: illumination_cost_per_letter (pre-calculated with markup)
-- 3. Finish names match Excel: Unfinished, Powder Coated, Wet Paint, etc.
-- 4. Transformer LED capacities: 40/120/200/300 (not 20/60/100/150)
-- 5. Manufacturing rates from Excel hourly costs
-- 6. 60% markup on materials (panel/aperture/transformer)
-- 7. All 20 letter heights from 50mm to 1000mm
--
-- All costs are in PENCE (integer, GBP).
-- =============================================================================

DO $$ DECLARE ps_id UUID; BEGIN

-- Get the active pricing set
SELECT id INTO ps_id FROM pricing_sets WHERE status = 'active' LIMIT 1;
IF ps_id IS NULL THEN
  RAISE NOTICE 'No active pricing set found — skipping migration.';
  RETURN;
END IF;

-- =============================================================================
-- 1. Create illumination_cost_per_letter table
-- =============================================================================
CREATE TABLE IF NOT EXISTS illumination_cost_per_letter (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pricing_set_id UUID REFERENCES pricing_sets(id) ON DELETE CASCADE,
    height_mm INTEGER NOT NULL,
    cost_pence INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(pricing_set_id, height_mm)
);

-- Enable RLS
ALTER TABLE illumination_cost_per_letter ENABLE ROW LEVEL SECURITY;

-- RLS policy for anon read
DROP POLICY IF EXISTS "Anon can read illumination costs" ON illumination_cost_per_letter;
CREATE POLICY "Anon can read illumination costs" ON illumination_cost_per_letter
    FOR SELECT TO anon USING (true);

-- =============================================================================
-- 2. Insert illumination costs per letter (from Excel "Total Illumination Cost" × 100)
-- =============================================================================
DELETE FROM illumination_cost_per_letter WHERE pricing_set_id = ps_id;

INSERT INTO illumination_cost_per_letter (pricing_set_id, height_mm, cost_pence) VALUES
  (ps_id, 50, 943),
  (ps_id, 100, 1170),
  (ps_id, 150, 1476),
  (ps_id, 200, 1856),
  (ps_id, 250, 2173),
  (ps_id, 300, 2626),
  (ps_id, 350, 3112),
  (ps_id, 400, 3820),
  (ps_id, 450, 4680),
  (ps_id, 500, 5308),
  (ps_id, 550, 6095),
  (ps_id, 600, 7136),
  (ps_id, 650, 8688),
  (ps_id, 700, 10726),
  (ps_id, 750, 13388),
  (ps_id, 800, 14316),
  (ps_id, 850, 18364),
  (ps_id, 900, 18712),
  (ps_id, 950, 18944),
  (ps_id, 1000, 19292);

-- =============================================================================
-- 3. Update letter finish rules (match Excel terminology)
-- =============================================================================
DELETE FROM letter_finish_rules WHERE pricing_set_id = ps_id;

INSERT INTO letter_finish_rules (pricing_set_id, letter_type, allowed_finish) VALUES
  -- Fabricated (Excel: Unfinished, Powder Coated, Wet Paint)
  (ps_id, 'Fabricated', 'Unfinished'),
  (ps_id, 'Fabricated', 'Powder Coated'),
  (ps_id, 'Fabricated', 'Wet Paint'),
  -- Komacel (Excel: Unfinished, Face Fitted, Rim And Return)
  (ps_id, 'Komacel', 'Unfinished'),
  (ps_id, 'Komacel', 'Face Fitted'),
  (ps_id, 'Komacel', 'Rim And Return'),
  -- Acrylic (Excel: Unfinished, Face Fitted, Rim And Return)
  (ps_id, 'Acrylic', 'Unfinished'),
  (ps_id, 'Acrylic', 'Face Fitted'),
  (ps_id, 'Acrylic', 'Rim And Return');

-- =============================================================================
-- 4. Update letter price table with Excel "Final Price" values × 100
--    (markup already included: 120% for Fabricated/Komacel, 60% for Acrylic)
-- =============================================================================
DELETE FROM letter_price_table WHERE pricing_set_id = ps_id;

-- FABRICATED - Unfinished (20 heights)
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Fabricated', 'Unfinished', 50, 5830),
  (ps_id, 'Fabricated', 'Unfinished', 100, 5940),
  (ps_id, 'Fabricated', 'Unfinished', 150, 6050),
  (ps_id, 'Fabricated', 'Unfinished', 200, 6160),
  (ps_id, 'Fabricated', 'Unfinished', 250, 6380),
  (ps_id, 'Fabricated', 'Unfinished', 300, 7810),
  (ps_id, 'Fabricated', 'Unfinished', 350, 8030),
  (ps_id, 'Fabricated', 'Unfinished', 400, 8360),
  (ps_id, 'Fabricated', 'Unfinished', 450, 9240),
  (ps_id, 'Fabricated', 'Unfinished', 500, 9680),
  (ps_id, 'Fabricated', 'Unfinished', 550, 10505),
  (ps_id, 'Fabricated', 'Unfinished', 600, 11220),
  (ps_id, 'Fabricated', 'Unfinished', 650, 11935),
  (ps_id, 'Fabricated', 'Unfinished', 700, 12870),
  (ps_id, 'Fabricated', 'Unfinished', 750, 13585),
  (ps_id, 'Fabricated', 'Unfinished', 800, 15620),
  (ps_id, 'Fabricated', 'Unfinished', 850, 16445),
  (ps_id, 'Fabricated', 'Unfinished', 900, 17270),
  (ps_id, 'Fabricated', 'Unfinished', 950, 18095),
  (ps_id, 'Fabricated', 'Unfinished', 1000, 18920);

-- FABRICATED - Powder Coated (20 heights)
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Fabricated', 'Powder Coated', 50, 6340),
  (ps_id, 'Fabricated', 'Powder Coated', 100, 6794),
  (ps_id, 'Fabricated', 'Powder Coated', 150, 7333),
  (ps_id, 'Fabricated', 'Powder Coated', 200, 7564),
  (ps_id, 'Fabricated', 'Powder Coated', 250, 7907),
  (ps_id, 'Fabricated', 'Powder Coated', 300, 9491),
  (ps_id, 'Fabricated', 'Powder Coated', 350, 9865),
  (ps_id, 'Fabricated', 'Powder Coated', 400, 10419),
  (ps_id, 'Fabricated', 'Powder Coated', 450, 11530),
  (ps_id, 'Fabricated', 'Powder Coated', 500, 12305),
  (ps_id, 'Fabricated', 'Powder Coated', 550, 13484),
  (ps_id, 'Fabricated', 'Powder Coated', 600, 14425),
  (ps_id, 'Fabricated', 'Powder Coated', 650, 15371),
  (ps_id, 'Fabricated', 'Powder Coated', 700, 16564),
  (ps_id, 'Fabricated', 'Powder Coated', 750, 17585),
  (ps_id, 'Fabricated', 'Powder Coated', 800, 19780),
  (ps_id, 'Fabricated', 'Powder Coated', 850, 21085),
  (ps_id, 'Fabricated', 'Powder Coated', 900, 22180),
  (ps_id, 'Fabricated', 'Powder Coated', 950, 23318),
  (ps_id, 'Fabricated', 'Powder Coated', 1000, 24416);

-- FABRICATED - Wet Paint (20 heights)
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Fabricated', 'Wet Paint', 50, 6541),
  (ps_id, 'Fabricated', 'Wet Paint', 100, 7007),
  (ps_id, 'Fabricated', 'Wet Paint', 150, 7641),
  (ps_id, 'Fabricated', 'Wet Paint', 200, 7913),
  (ps_id, 'Fabricated', 'Wet Paint', 250, 8285),
  (ps_id, 'Fabricated', 'Wet Paint', 300, 9909),
  (ps_id, 'Fabricated', 'Wet Paint', 350, 10320),
  (ps_id, 'Fabricated', 'Wet Paint', 400, 10941),
  (ps_id, 'Fabricated', 'Wet Paint', 450, 12100),
  (ps_id, 'Fabricated', 'Wet Paint', 500, 12960),
  (ps_id, 'Fabricated', 'Wet Paint', 550, 14227),
  (ps_id, 'Fabricated', 'Wet Paint', 600, 15226),
  (ps_id, 'Fabricated', 'Wet Paint', 650, 16229),
  (ps_id, 'Fabricated', 'Wet Paint', 700, 17490),
  (ps_id, 'Fabricated', 'Wet Paint', 750, 18788),
  (ps_id, 'Fabricated', 'Wet Paint', 800, 21322),
  (ps_id, 'Fabricated', 'Wet Paint', 850, 22242),
  (ps_id, 'Fabricated', 'Wet Paint', 900, 23412),
  (ps_id, 'Fabricated', 'Wet Paint', 950, 24622),
  (ps_id, 'Fabricated', 'Wet Paint', 1000, 25571);

-- KOMACEL - Unfinished (20 heights)
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Komacel', 'Unfinished', 50, 1705),
  (ps_id, 'Komacel', 'Unfinished', 100, 2088),
  (ps_id, 'Komacel', 'Unfinished', 150, 2471),
  (ps_id, 'Komacel', 'Unfinished', 200, 2856),
  (ps_id, 'Komacel', 'Unfinished', 250, 3527),
  (ps_id, 'Komacel', 'Unfinished', 300, 4200),
  (ps_id, 'Komacel', 'Unfinished', 350, 4871),
  (ps_id, 'Komacel', 'Unfinished', 400, 5984),
  (ps_id, 'Komacel', 'Unfinished', 450, 6578),
  (ps_id, 'Komacel', 'Unfinished', 500, 8932),
  (ps_id, 'Komacel', 'Unfinished', 550, 10186),
  (ps_id, 'Komacel', 'Unfinished', 600, 11440),
  (ps_id, 'Komacel', 'Unfinished', 650, 13420),
  (ps_id, 'Komacel', 'Unfinished', 700, 15400),
  (ps_id, 'Komacel', 'Unfinished', 750, 17380),
  (ps_id, 'Komacel', 'Unfinished', 800, 19360),
  (ps_id, 'Komacel', 'Unfinished', 850, 21340),
  (ps_id, 'Komacel', 'Unfinished', 900, 23320),
  (ps_id, 'Komacel', 'Unfinished', 950, 25300),
  (ps_id, 'Komacel', 'Unfinished', 1000, 27280);

-- KOMACEL - Face Fitted (20 heights)
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Komacel', 'Face Fitted', 50, 2068),
  (ps_id, 'Komacel', 'Face Fitted', 100, 2814),
  (ps_id, 'Komacel', 'Face Fitted', 150, 3500),
  (ps_id, 'Komacel', 'Face Fitted', 200, 4189),
  (ps_id, 'Komacel', 'Face Fitted', 250, 5416),
  (ps_id, 'Komacel', 'Face Fitted', 300, 6648),
  (ps_id, 'Komacel', 'Face Fitted', 350, 7876),
  (ps_id, 'Komacel', 'Face Fitted', 400, 9548),
  (ps_id, 'Komacel', 'Face Fitted', 450, 11147),
  (ps_id, 'Komacel', 'Face Fitted', 500, 14509),
  (ps_id, 'Komacel', 'Face Fitted', 550, 16713),
  (ps_id, 'Komacel', 'Face Fitted', 600, 19030),
  (ps_id, 'Komacel', 'Face Fitted', 650, 22605),
  (ps_id, 'Komacel', 'Face Fitted', 700, 26180),
  (ps_id, 'Komacel', 'Face Fitted', 750, 29700),
  (ps_id, 'Komacel', 'Face Fitted', 800, 33220),
  (ps_id, 'Komacel', 'Face Fitted', 850, 36766),
  (ps_id, 'Komacel', 'Face Fitted', 900, 40315),
  (ps_id, 'Komacel', 'Face Fitted', 950, 43861),
  (ps_id, 'Komacel', 'Face Fitted', 1000, 47410);

-- KOMACEL - Rim And Return (20 heights)
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Komacel', 'Rim And Return', 50, 2398),
  (ps_id, 'Komacel', 'Rim And Return', 100, 3474),
  (ps_id, 'Komacel', 'Rim And Return', 150, 4490),
  (ps_id, 'Komacel', 'Rim And Return', 200, 5509),
  (ps_id, 'Komacel', 'Rim And Return', 250, 7066),
  (ps_id, 'Komacel', 'Rim And Return', 300, 8628),
  (ps_id, 'Komacel', 'Rim And Return', 350, 10186),
  (ps_id, 'Komacel', 'Rim And Return', 400, 12188),
  (ps_id, 'Komacel', 'Rim And Return', 450, 14117),
  (ps_id, 'Komacel', 'Rim And Return', 500, 17809),
  (ps_id, 'Komacel', 'Rim And Return', 550, 20343),
  (ps_id, 'Komacel', 'Rim And Return', 600, 22990),
  (ps_id, 'Komacel', 'Rim And Return', 650, 26895),
  (ps_id, 'Komacel', 'Rim And Return', 700, 30800),
  (ps_id, 'Komacel', 'Rim And Return', 750, 34650),
  (ps_id, 'Komacel', 'Rim And Return', 800, 38500),
  (ps_id, 'Komacel', 'Rim And Return', 850, 42376),
  (ps_id, 'Komacel', 'Rim And Return', 900, 46255),
  (ps_id, 'Komacel', 'Rim And Return', 950, 50131),
  (ps_id, 'Komacel', 'Rim And Return', 1000, 54010);

-- ACRYLIC - Unfinished (20 heights)
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Acrylic', 'Unfinished', 50, 1240),
  (ps_id, 'Acrylic', 'Unfinished', 100, 1518),
  (ps_id, 'Acrylic', 'Unfinished', 150, 1797),
  (ps_id, 'Acrylic', 'Unfinished', 200, 2077),
  (ps_id, 'Acrylic', 'Unfinished', 250, 2565),
  (ps_id, 'Acrylic', 'Unfinished', 300, 3054),
  (ps_id, 'Acrylic', 'Unfinished', 350, 3542),
  (ps_id, 'Acrylic', 'Unfinished', 400, 4352),
  (ps_id, 'Acrylic', 'Unfinished', 450, 4784),
  (ps_id, 'Acrylic', 'Unfinished', 500, 6496),
  (ps_id, 'Acrylic', 'Unfinished', 550, 7408),
  (ps_id, 'Acrylic', 'Unfinished', 600, 8320),
  (ps_id, 'Acrylic', 'Unfinished', 650, 9760),
  (ps_id, 'Acrylic', 'Unfinished', 700, 11200),
  (ps_id, 'Acrylic', 'Unfinished', 750, 12640),
  (ps_id, 'Acrylic', 'Unfinished', 800, 14080),
  (ps_id, 'Acrylic', 'Unfinished', 850, 15520),
  (ps_id, 'Acrylic', 'Unfinished', 900, 16960),
  (ps_id, 'Acrylic', 'Unfinished', 950, 18400),
  (ps_id, 'Acrylic', 'Unfinished', 1000, 19840);

-- ACRYLIC - Face Fitted (20 heights)
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Acrylic', 'Face Fitted', 50, 1504),
  (ps_id, 'Acrylic', 'Face Fitted', 100, 2046),
  (ps_id, 'Acrylic', 'Face Fitted', 150, 2546),
  (ps_id, 'Acrylic', 'Face Fitted', 200, 3046),
  (ps_id, 'Acrylic', 'Face Fitted', 250, 3939),
  (ps_id, 'Acrylic', 'Face Fitted', 300, 4835),
  (ps_id, 'Acrylic', 'Face Fitted', 350, 5728),
  (ps_id, 'Acrylic', 'Face Fitted', 400, 6944),
  (ps_id, 'Acrylic', 'Face Fitted', 450, 8107),
  (ps_id, 'Acrylic', 'Face Fitted', 500, 10552),
  (ps_id, 'Acrylic', 'Face Fitted', 550, 12155),
  (ps_id, 'Acrylic', 'Face Fitted', 600, 13840),
  (ps_id, 'Acrylic', 'Face Fitted', 650, 16440),
  (ps_id, 'Acrylic', 'Face Fitted', 700, 19040),
  (ps_id, 'Acrylic', 'Face Fitted', 750, 21600),
  (ps_id, 'Acrylic', 'Face Fitted', 800, 24160),
  (ps_id, 'Acrylic', 'Face Fitted', 850, 26739),
  (ps_id, 'Acrylic', 'Face Fitted', 900, 29320),
  (ps_id, 'Acrylic', 'Face Fitted', 950, 31899),
  (ps_id, 'Acrylic', 'Face Fitted', 1000, 34480);

-- ACRYLIC - Rim And Return (20 heights)
INSERT INTO letter_price_table (pricing_set_id, letter_type, finish, height_mm, unit_price_pence) VALUES
  (ps_id, 'Acrylic', 'Rim And Return', 50, 1744),
  (ps_id, 'Acrylic', 'Rim And Return', 100, 2526),
  (ps_id, 'Acrylic', 'Rim And Return', 150, 3266),
  (ps_id, 'Acrylic', 'Rim And Return', 200, 4006),
  (ps_id, 'Acrylic', 'Rim And Return', 250, 5139),
  (ps_id, 'Acrylic', 'Rim And Return', 300, 6275),
  (ps_id, 'Acrylic', 'Rim And Return', 350, 7408),
  (ps_id, 'Acrylic', 'Rim And Return', 400, 8864),
  (ps_id, 'Acrylic', 'Rim And Return', 450, 10267),
  (ps_id, 'Acrylic', 'Rim And Return', 500, 12952),
  (ps_id, 'Acrylic', 'Rim And Return', 550, 14795),
  (ps_id, 'Acrylic', 'Rim And Return', 600, 16720),
  (ps_id, 'Acrylic', 'Rim And Return', 650, 19560),
  (ps_id, 'Acrylic', 'Rim And Return', 700, 22400),
  (ps_id, 'Acrylic', 'Rim And Return', 750, 25200),
  (ps_id, 'Acrylic', 'Rim And Return', 800, 28000),
  (ps_id, 'Acrylic', 'Rim And Return', 850, 30819),
  (ps_id, 'Acrylic', 'Rim And Return', 900, 33640),
  (ps_id, 'Acrylic', 'Rim And Return', 950, 36459),
  (ps_id, 'Acrylic', 'Rim And Return', 1000, 39280);

-- =============================================================================
-- 5. Update illumination profiles (LEDs per letter from Excel)
-- =============================================================================
DELETE FROM illumination_profiles WHERE pricing_set_id = ps_id;

INSERT INTO illumination_profiles (pricing_set_id, height_mm, leds_per_letter) VALUES
  (ps_id, 50, 2),
  (ps_id, 100, 3),
  (ps_id, 150, 5),
  (ps_id, 200, 7),
  (ps_id, 250, 9),
  (ps_id, 300, 12),
  (ps_id, 350, 14),
  (ps_id, 400, 15),
  (ps_id, 450, 17),
  (ps_id, 500, 18),
  (ps_id, 550, 20),
  (ps_id, 600, 21),
  (ps_id, 650, 28),
  (ps_id, 700, 36),
  (ps_id, 750, 43),
  (ps_id, 800, 51),
  (ps_id, 850, 54),
  (ps_id, 900, 57),
  (ps_id, 950, 59),
  (ps_id, 1000, 62);

-- =============================================================================
-- 6. Update transformers (LED capacities from Excel)
-- =============================================================================
DELETE FROM transformers WHERE pricing_set_id = ps_id;

INSERT INTO transformers (pricing_set_id, type, led_capacity, unit_cost_pence) VALUES
  (ps_id, '20W', 40, 1500),
  (ps_id, '60W', 120, 2500),
  (ps_id, '100W', 200, 3500),
  (ps_id, '150W', 300, 4500);

-- =============================================================================
-- 7. Update manufacturing rates (from Excel hourly costs)
-- =============================================================================
DELETE FROM manufacturing_rates WHERE pricing_set_id = ps_id;

INSERT INTO manufacturing_rates (pricing_set_id, task, cost_per_hour_pence) VALUES
  (ps_id, 'router', 9400),
  (ps_id, 'fabrication', 6500),
  (ps_id, 'assembly', 6500),
  (ps_id, 'vinyl', 9000),
  (ps_id, 'print', 9000);

-- =============================================================================
-- 8. Update panel prices (from Excel)
-- =============================================================================
DELETE FROM panel_prices WHERE pricing_set_id = ps_id;

INSERT INTO panel_prices (pricing_set_id, material, sheet_size, unit_cost_pence) VALUES
  (ps_id, 'Aluminium 2.5mm', '2.4 x 1.2', 6100),
  (ps_id, 'Aluminium 2.5mm', '3 x 1.5', 8700),
  (ps_id, 'Aluminium 3mm', '2.4 x 1.2', 7500),
  (ps_id, 'Aluminium 3mm', '3 x 1.5', 10500);

-- =============================================================================
-- 9. Update panel finishes (from Excel)
-- =============================================================================
DELETE FROM panel_finishes WHERE pricing_set_id = ps_id;

INSERT INTO panel_finishes (pricing_set_id, finish, cost_per_m2_pence) VALUES
  (ps_id, 'Powder Coating', 2540);

-- =============================================================================
-- 10. Update opal prices (from Excel)
-- =============================================================================
DELETE FROM opal_prices WHERE pricing_set_id = ps_id;

INSERT INTO opal_prices (pricing_set_id, opal_type, sheet_size, unit_cost_pence) VALUES
  (ps_id, 'Opal (5mm)', '2.4 x 1.2', 8800),
  (ps_id, 'Opal (10mm)', '2.4 x 1.2', 12000);

-- =============================================================================
-- 11. Update markup to 60% (from Excel sign-level markup)
-- =============================================================================
UPDATE pricing_sets SET markup_percent = 60 WHERE id = ps_id;

-- =============================================================================
-- 12. Update kiosk config defaults
-- =============================================================================
DELETE FROM kiosk_config WHERE pricing_set_id = ps_id;

INSERT INTO kiosk_config (pricing_set_id, key, value, description) VALUES
  (ps_id, 'panel_allowance_mm', '50', 'Edge allowance subtracted from panel dimensions'),
  (ps_id, 'aperture_margin_mm', '200', 'Lightbox aperture inset from sign edge'),
  (ps_id, 'led_grid_spacing_mm', '200', 'LED grid spacing for aperture LED count'),
  (ps_id, 'default_letter_height_mm', '150', 'Fallback letter height when not specified'),
  (ps_id, 'default_letter_qty', '8', 'Fallback letter quantity when text not provided'),
  (ps_id, 'panel_size_threshold_mm', '2500', 'Width above which to use larger panel sheets'),
  (ps_id, 'price_rounding_increment', '50', 'Round public estimates to nearest £N'),
  (ps_id, 'default_opal_type', '"Opal (5mm)"', 'Default opal type for lightboxes'),
  (ps_id, 'leds_per_letter_estimate', '5', 'Rough LED-per-letter estimate for transformer sizing'),
  -- Labour estimation coefficients (tuned for Excel-like output)
  (ps_id, 'labour_router_base', '0.5', 'Base hours for router task'),
  (ps_id, 'labour_router_area_coeff', '0.3', 'Hours per m² for router task'),
  (ps_id, 'labour_fab_base', '1.0', 'Base hours for fabrication task'),
  (ps_id, 'labour_fab_area_coeff', '0.5', 'Hours per m² for fabrication task'),
  (ps_id, 'labour_fab_letter_coeff', '0.1', 'Hours per letter for fabrication task'),
  (ps_id, 'labour_assy_base', '1.0', 'Base hours for assembly task'),
  (ps_id, 'labour_assy_area_coeff', '0.3', 'Hours per m² for assembly task'),
  (ps_id, 'labour_assy_letter_coeff', '0.15', 'Hours per letter for assembly task'),
  (ps_id, 'labour_vinyl_base', '0.5', 'Base hours for vinyl task'),
  (ps_id, 'labour_vinyl_area_coeff', '0.3', 'Hours per m² for vinyl task'),
  (ps_id, 'labour_print_hours', '0', 'Fixed hours for print task');

RAISE NOTICE 'Successfully aligned pricing with Excel quoter for pricing set %', ps_id;

END $$;
