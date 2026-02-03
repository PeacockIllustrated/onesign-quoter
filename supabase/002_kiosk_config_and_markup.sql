-- Add markup_percent to pricing_sets so each set carries its own markup.
-- Add kiosk_config table for tuneable kiosk-specific defaults.

-- =============================================================================
-- 1. pricing_sets: default markup per set
-- =============================================================================

ALTER TABLE pricing_sets
  ADD COLUMN IF NOT EXISTS markup_percent NUMERIC(5,2) NOT NULL DEFAULT 40;

-- =============================================================================
-- 2. kiosk_config: tuneable defaults for the public quoter
-- =============================================================================

CREATE TABLE IF NOT EXISTS kiosk_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pricing_set_id UUID NOT NULL REFERENCES pricing_sets(id),
  key TEXT NOT NULL,
  value JSONB NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (pricing_set_id, key)
);

CREATE INDEX idx_kiosk_config_pricing_set ON kiosk_config(pricing_set_id);

ALTER TABLE kiosk_config ENABLE ROW LEVEL SECURITY;

-- Anon can read config for active pricing sets
CREATE POLICY "anon_select_kiosk_config"
  ON kiosk_config FOR SELECT TO anon
  USING (pricing_set_id IN (SELECT id FROM pricing_sets WHERE status = 'active'));

-- Authenticated users have full access
CREATE POLICY "auth_all_kiosk_config"
  ON kiosk_config FOR ALL TO authenticated
  USING (true) WITH CHECK (true);
