'use server';

import { createAdminClient } from '@/lib/supabase-admin';
import { loadActiveRateCard } from '@/lib/engine/load-rate-card';
import { loadKioskConfig, type KioskConfig } from '@/lib/engine/load-kiosk-config';
import { calculatePanelLettersV1 } from '@/lib/engine/panel-letters-v1';
import { enquiryFormSchema, type WizardConfig } from '@/lib/schemas';
import type { PanelLettersV1Input } from '@/lib/engine/types';

// =============================================================================
// CALCULATE ESTIMATE
// =============================================================================

interface EstimateResult {
    ok: boolean;
    price_display: string;
    estimated_price_pence: number | null;
    error?: string;
}

/**
 * Calculate a simplified estimate from wizard configuration.
 * Maps the simplified kiosk inputs to the full engine input format.
 * Returns only the display price — no cost breakdowns exposed.
 */
export async function calculateEstimateAction(config: WizardConfig): Promise<EstimateResult> {
    const [rateCard, kioskConfig] = await Promise.all([
        loadActiveRateCard(),
        loadKioskConfig(),
    ]);

    if (!rateCard || !kioskConfig) {
        return { ok: false, price_display: '', estimated_price_pence: null, error: 'Pricing not available' };
    }

    // For product types that use the panel+letters engine
    if (config.product_type && ['fascia_panel', 'reception_sign', 'lightbox', 'individual_letters', 'wayfinding'].includes(config.product_type)) {
        try {
            const engineInput = mapConfigToEngineInput(config, kioskConfig);
            if (!engineInput) {
                return { ok: true, price_display: 'get in touch for a quote', estimated_price_pence: null };
            }
            const result = calculatePanelLettersV1(engineInput, rateCard);
            if (!result.ok) {
                console.error('[estimate] Engine validation failed:', result.errors);
                return { ok: true, price_display: 'get in touch for a quote', estimated_price_pence: null };
            }
            const pounds = Math.ceil(result.line_total_pence / 100);
            const rounded = Math.ceil(pounds / kioskConfig.price_rounding_increment) * kioskConfig.price_rounding_increment;
            return {
                ok: true,
                price_display: `from £${rounded.toLocaleString()}`,
                estimated_price_pence: result.line_total_pence,
            };
        } catch (err) {
            console.error('[estimate] Unexpected error:', err);
            return { ok: true, price_display: 'get in touch for a quote', estimated_price_pence: null };
        }
    }

    // Vehicle wraps, events, etc. — no engine, just enquiry
    return { ok: true, price_display: 'get in touch for a bespoke quote', estimated_price_pence: null };
}

/**
 * Map simplified kiosk wizard config to the full engine input.
 * Uses configurable defaults from kiosk_config for fields the customer doesn't set.
 */
function mapConfigToEngineInput(config: WizardConfig, kc: KioskConfig): PanelLettersV1Input | null {
    if (!config.width_mm || !config.height_mm) return null;

    const hasPanel = ['fascia_panel', 'reception_sign', 'lightbox', 'wayfinding'].includes(config.product_type || '');
    const hasLetters = ['fascia_panel', 'reception_sign', 'individual_letters', 'wayfinding'].includes(config.product_type || '');

    if (!hasLetters && !hasPanel) return null;

    const letterQty = config.text_content
        ? config.text_content.replace(/\s/g, '').length || kc.default_letter_qty
        : config.letter_qty || kc.default_letter_qty;

    const area_m2 = (config.width_mm / 1000) * (config.height_mm / 1000);
    const labour_hours = estimateLabourHours(area_m2, letterQty, hasPanel, kc);

    const isIlluminated = config.product_type === 'lightbox'
        ? true
        : config.illuminated ?? false;
    const transformerType = isIlluminated
        ? pickTransformerType(config, letterQty, kc)
        : '20W' as const;

    const margin = kc.aperture_margin_mm;

    return {
        width_mm: config.width_mm,
        height_mm: config.height_mm,
        allowance_mm: hasPanel ? kc.panel_allowance_mm : 0,
        panel_size: config.width_mm > kc.panel_size_threshold_mm ? '3 x 1.5' : '2.4 x 1.2',
        panel_material: config.panel_material || 'Aluminium 2.5mm',
        panel_finish: config.panel_finish || 'Powder Coating',
        aperture: config.product_type === 'lightbox' ? {
            width_mm: Math.max(config.width_mm - margin, 200),
            height_mm: Math.max(config.height_mm - margin, 200),
            opal_type: kc.default_opal_type as 'Opal (5mm)' | 'Opal (10mm)',
        } : undefined,
        letter_sets: hasLetters ? [{
            type: (config.letter_type as 'Fabricated' | 'Komacel' | 'Acrylic') || 'Fabricated',
            qty: letterQty,
            height_mm: config.letter_height_mm || kc.default_letter_height_mm,
            finish: config.letter_finish || 'Powder Coating',
            illuminated: isIlluminated,
        }] : [{
            type: 'Fabricated' as const,
            qty: 1,
            height_mm: kc.default_letter_height_mm,
            finish: 'Powder Coating',
            illuminated: false,
        }],
        labour_hours,
        transformer_type: transformerType,
        markup_percent: kc.markup_percent,
    };
}

/**
 * Estimate labour hours using configurable coefficients.
 */
function estimateLabourHours(
    area_m2: number,
    letterQty: number,
    hasPanel: boolean,
    kc: KioskConfig
): PanelLettersV1Input['labour_hours'] {
    const round1 = (n: number) => Math.round(n * 10) / 10;
    return {
        router: round1(hasPanel ? kc.labour_router_base + area_m2 * kc.labour_router_area_coeff : 0),
        fabrication: round1(kc.labour_fab_base + area_m2 * kc.labour_fab_area_coeff + letterQty * kc.labour_fab_letter_coeff),
        assembly: round1(kc.labour_assy_base + area_m2 * kc.labour_assy_area_coeff + letterQty * kc.labour_assy_letter_coeff),
        vinyl: round1(hasPanel ? kc.labour_vinyl_base + area_m2 * kc.labour_vinyl_area_coeff : kc.labour_vinyl_base),
        print: kc.labour_print_hours,
    };
}

/**
 * Pick transformer wattage based on estimated LED count.
 */
function pickTransformerType(
    config: WizardConfig,
    letterQty: number,
    kc: KioskConfig
): '20W' | '60W' | '100W' | '150W' {
    const spacing = kc.led_grid_spacing_mm;
    const margin = kc.aperture_margin_mm;
    let totalLeds = 0;
    if (config.product_type === 'lightbox' && config.width_mm && config.height_mm) {
        const apW = Math.max(config.width_mm - margin, 200);
        const apH = Math.max(config.height_mm - margin, 200);
        totalLeds += Math.ceil(apW / spacing) * Math.ceil(apH / spacing);
    }
    totalLeds += letterQty * kc.leds_per_letter_estimate;

    if (totalLeds <= 20) return '20W';
    if (totalLeds <= 60) return '60W';
    if (totalLeds <= 100) return '100W';
    return '150W';
}

// =============================================================================
// SUBMIT ENQUIRY
// =============================================================================

interface EnquiryResult {
    ok: boolean;
    error?: string;
}

export async function submitEnquiryAction(
    formData: {
        customer_name: string;
        customer_email: string;
        customer_phone?: string;
        business_name?: string;
        customer_notes?: string;
    },
    config: WizardConfig,
    estimated_price_pence: number | null,
    price_display: string
): Promise<EnquiryResult> {
    const parsed = enquiryFormSchema.safeParse(formData);
    if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0].message };
    }

    const supabase = createAdminClient();

    // Get active pricing set ID
    const { data: activePricingSet } = await supabase
        .from('pricing_sets')
        .select('id')
        .eq('status', 'active')
        .single();

    const { error } = await supabase.from('kiosk_enquiries').insert({
        customer_name: parsed.data.customer_name,
        customer_email: parsed.data.customer_email,
        customer_phone: parsed.data.customer_phone || null,
        business_name: parsed.data.business_name || null,
        use_case: config.use_case,
        product_type: config.product_type || null,
        configuration: config,
        estimated_price_pence: estimated_price_pence,
        price_display: price_display,
        pricing_set_id: activePricingSet?.id || null,
        customer_notes: parsed.data.customer_notes || null,
        status: 'new',
    });

    if (error) {
        console.error('Failed to submit enquiry:', error);
        return { ok: false, error: 'Failed to submit enquiry. Please try again.' };
    }

    return { ok: true };
}
