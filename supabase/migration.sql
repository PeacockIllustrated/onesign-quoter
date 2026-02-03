-- Kiosk Enquiries table + RLS policies
-- Run on the SAME Supabase project as onesign-growth.

CREATE TABLE IF NOT EXISTS kiosk_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  business_name TEXT,
  use_case TEXT NOT NULL,
  product_type TEXT,
  configuration JSONB NOT NULL DEFAULT '{}',
  estimated_price_pence INTEGER,
  price_display TEXT,
  pricing_set_id UUID REFERENCES pricing_sets(id),
  customer_notes TEXT,
  reference_image_path TEXT,
  status TEXT DEFAULT 'new',
  internal_notes TEXT,
  assigned_to UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_kiosk_enquiries_status ON kiosk_enquiries(status);
CREATE INDEX idx_kiosk_enquiries_created_at ON kiosk_enquiries(created_at DESC);
CREATE INDEX idx_kiosk_enquiries_use_case ON kiosk_enquiries(use_case);

ALTER TABLE kiosk_enquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon_insert_kiosk_enquiries" ON kiosk_enquiries FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "auth_select_kiosk_enquiries" ON kiosk_enquiries FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_update_kiosk_enquiries" ON kiosk_enquiries FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_delete_kiosk_enquiries" ON kiosk_enquiries FOR DELETE TO authenticated USING (true);

-- Anon SELECT on rate card tables (active pricing set only)
CREATE POLICY "anon_select_pricing_sets" ON pricing_sets FOR SELECT TO anon USING (status = 'active');
CREATE POLICY "anon_select_panel_prices" ON panel_prices FOR SELECT TO anon USING (pricing_set_id IN (SELECT id FROM pricing_sets WHERE status = 'active'));
CREATE POLICY "anon_select_panel_finishes" ON panel_finishes FOR SELECT TO anon USING (pricing_set_id IN (SELECT id FROM pricing_sets WHERE status = 'active'));
CREATE POLICY "anon_select_manufacturing_rates" ON manufacturing_rates FOR SELECT TO anon USING (pricing_set_id IN (SELECT id FROM pricing_sets WHERE status = 'active'));
CREATE POLICY "anon_select_illumination_profiles" ON illumination_profiles FOR SELECT TO anon USING (pricing_set_id IN (SELECT id FROM pricing_sets WHERE status = 'active'));
CREATE POLICY "anon_select_transformers" ON transformers FOR SELECT TO anon USING (pricing_set_id IN (SELECT id FROM pricing_sets WHERE status = 'active'));
CREATE POLICY "anon_select_opal_prices" ON opal_prices FOR SELECT TO anon USING (pricing_set_id IN (SELECT id FROM pricing_sets WHERE status = 'active'));
CREATE POLICY "anon_select_consumables" ON consumables FOR SELECT TO anon USING (pricing_set_id IN (SELECT id FROM pricing_sets WHERE status = 'active'));
CREATE POLICY "anon_select_letter_price_table" ON letter_price_table FOR SELECT TO anon USING (pricing_set_id IN (SELECT id FROM pricing_sets WHERE status = 'active'));
CREATE POLICY "anon_select_letter_finish_rules" ON letter_finish_rules FOR SELECT TO anon USING (pricing_set_id IN (SELECT id FROM pricing_sets WHERE status = 'active'));
