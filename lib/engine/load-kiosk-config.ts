/**
 * Load kiosk configuration from the database.
 * Falls back to sensible defaults when keys are missing.
 */

import { createServerClient } from '@/lib/supabase-server';

export interface KioskConfig {
    markup_percent: number;
    panel_allowance_mm: number;
    aperture_margin_mm: number;
    led_grid_spacing_mm: number;
    default_letter_height_mm: number;
    default_letter_qty: number;
    panel_size_threshold_mm: number;
    price_rounding_increment: number;
    default_opal_type: string;
    leds_per_letter_estimate: number;
    // Labour estimation coefficients
    labour_router_base: number;
    labour_router_area_coeff: number;
    labour_fab_base: number;
    labour_fab_area_coeff: number;
    labour_fab_letter_coeff: number;
    labour_assy_base: number;
    labour_assy_area_coeff: number;
    labour_assy_letter_coeff: number;
    labour_vinyl_base: number;
    labour_vinyl_area_coeff: number;
    labour_print_hours: number;
}

const DEFAULTS: KioskConfig = {
    markup_percent: 40,
    panel_allowance_mm: 50,
    aperture_margin_mm: 200,
    led_grid_spacing_mm: 200,
    default_letter_height_mm: 150,
    default_letter_qty: 8,
    panel_size_threshold_mm: 2500,
    price_rounding_increment: 50,
    default_opal_type: 'Opal (5mm)',
    leds_per_letter_estimate: 3,
    labour_router_base: 0.5,
    labour_router_area_coeff: 0.3,
    labour_fab_base: 1.0,
    labour_fab_area_coeff: 0.5,
    labour_fab_letter_coeff: 0.1,
    labour_assy_base: 1.0,
    labour_assy_area_coeff: 0.3,
    labour_assy_letter_coeff: 0.15,
    labour_vinyl_base: 0.5,
    labour_vinyl_area_coeff: 0.3,
    labour_print_hours: 0,
};

/**
 * Load kiosk config for the active pricing set.
 * Merges DB values over hardcoded defaults so the app always works,
 * even before kiosk_config rows are populated.
 */
export async function loadKioskConfig(): Promise<KioskConfig | null> {
    const supabase = await createServerClient();

    // Get markup_percent from the active pricing set
    const { data: pricingSet } = await supabase
        .from('pricing_sets')
        .select('id, markup_percent')
        .eq('status', 'active')
        .single();

    if (!pricingSet) return null;

    const config: KioskConfig = { ...DEFAULTS };

    // Override markup from pricing_sets table
    if (pricingSet.markup_percent != null) {
        config.markup_percent = Number(pricingSet.markup_percent);
    }

    // Load kiosk_config overrides
    const { data: rows } = await supabase
        .from('kiosk_config')
        .select('key, value')
        .eq('pricing_set_id', pricingSet.id);

    if (rows) {
        for (const row of rows) {
            const key = row.key as keyof KioskConfig;
            if (key in DEFAULTS && key !== 'markup_percent') {
                let parsed = row.value;
                // Only parse as JSON if it looks like JSON (starts with { or [)
                if (typeof row.value === 'string') {
                    const trimmed = row.value.trim();
                    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
                        try {
                            parsed = JSON.parse(row.value);
                        } catch {
                            // If JSON parse fails, use the raw string
                            parsed = row.value;
                        }
                    }
                }
                (config as unknown as Record<string, unknown>)[key] = typeof DEFAULTS[key] === 'number'
                    ? Number(parsed)
                    : parsed;
            }
        }
    }

    return config;
}

/** Exported for tests */
export { DEFAULTS as KIOSK_CONFIG_DEFAULTS };
