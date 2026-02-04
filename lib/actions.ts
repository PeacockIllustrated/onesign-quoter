'use server';

import { createAdminClient } from '@/lib/supabase-admin';
import { loadActiveRateCard } from '@/lib/engine/load-rate-card';
import { loadKioskConfig, type KioskConfig } from '@/lib/engine/load-kiosk-config';
import { calculatePanelLettersV1 } from '@/lib/engine/panel-letters-v1';
import { enquiryFormSchema, type WizardConfig } from '@/lib/schemas';
import type { PanelLettersV1Input } from '@/lib/engine/types';
import {
    presenceToHeightMm,
    sizeToHeightMm,
    finishToEngineCode,
    vinylTypeToEnginePanelFinish,
    tierMaterialToEngineCode,
    type SizeId,
    type Presence,
    type FinishId,
    type PanelVinylTypeId,
    type TierMaterialId,
} from '@/lib/catalogue';

// =============================================================================
// LETTER TYPE + FINISH COMPATIBILITY
// =============================================================================

/**
 * Determines the appropriate letter type based on the finish.
 *
 * Database compatibility:
 * - Fabricated: Unfinished, Powder Coated, Wet Paint
 * - Komacel: Unfinished, Face Fitted, Rim And Return
 * - Acrylic: Unfinished, Face Fitted, Rim And Return
 *
 * Premium finishes (mirrored, copper, brass, stainless steel, inset) use 'Face Fitted'
 * which requires Acrylic or Komacel, not Fabricated.
 */
function getLetterTypeForFinish(
    engineFinish: string,
    userLetterType?: string
): 'Fabricated' | 'Komacel' | 'Acrylic' {
    // If user explicitly selected a letter type, respect it if compatible
    if (userLetterType) {
        const validTypes = ['Fabricated', 'Komacel', 'Acrylic'];
        if (validTypes.includes(userLetterType)) {
            // Check compatibility
            if (userLetterType === 'Fabricated') {
                // Fabricated only supports: Unfinished, Powder Coated, Wet Paint
                if (['Unfinished', 'Powder Coated', 'Wet Paint'].includes(engineFinish)) {
                    return userLetterType as 'Fabricated';
                }
                // Fall through to auto-select if incompatible
            } else {
                // Komacel/Acrylic support: Unfinished, Face Fitted, Rim And Return
                if (['Unfinished', 'Face Fitted', 'Rim And Return'].includes(engineFinish)) {
                    return userLetterType as 'Komacel' | 'Acrylic';
                }
                // Fall through to auto-select if incompatible
            }
        }
    }

    // Auto-select based on finish
    switch (engineFinish) {
        case 'Unfinished':
            // Unfinished works with all types, default to Fabricated (premium)
            return 'Fabricated';
        case 'Powder Coated':
        case 'Wet Paint':
            // Only Fabricated supports these
            return 'Fabricated';
        case 'Face Fitted':
        case 'Rim And Return':
            // Only Komacel/Acrylic support these - use Acrylic as default
            return 'Acrylic';
        default:
            // Unknown finish, default to Fabricated with Powder Coated
            return 'Fabricated';
    }
}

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
    // Includes all products with panels and/or 3D letters
    const pricedProductTypes = [
        'fascia_panel',
        'reception_sign',
        'lightbox',
        'individual_letters',
        'directional_sign',     // Wayfinding with panel + letters
        'room_sign',            // Wayfinding with panel + letters
        'panel_sign',           // Panel only (vinyl)
        'panel_with_letters',   // Panel + 3D letters
        'projecting_sign',      // Panel + 3D letters
        'feature_wall',         // Panel + 3D letters
        'feature_sign',         // 3D letters
    ];
    if (config.product_type && pricedProductTypes.includes(config.product_type)) {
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
 *
 * Supports both legacy fields (width_mm, letter_height_mm) and new UX fields
 * (presence, size, finish, illuminationType, textLines).
 */
function mapConfigToEngineInput(config: WizardConfig, kc: KioskConfig): PanelLettersV1Input | null {
    // Check if this is a panel sign using the vinyl flow
    const isPanelSignWithVinyl = config.panelVinylType &&
        ['fascia_panel', 'lightbox', 'reception_sign', 'wayfinding'].includes(config.product_type || '');

    // Check if we have multi-line text (new UX flow)
    const textLines = config.textLines || [];
    const hasMultiLineText = textLines.length > 0;

    // Calculate total letter count from all text lines
    let totalLetterQty = 0;
    if (hasMultiLineText) {
        totalLetterQty = textLines.reduce((sum, line) => {
            return sum + (line.text?.replace(/\s/g, '').length || 0);
        }, 0) || kc.default_letter_qty;
    } else {
        // Legacy single text content
        totalLetterQty = config.textContent
            ? config.textContent.replace(/\s/g, '').length || kc.default_letter_qty
            : config.text_content
                ? config.text_content.replace(/\s/g, '').length || kc.default_letter_qty
                : config.letter_qty || kc.default_letter_qty;
    }

    // Determine dimensions - use legacy or derive from new fields
    let width_mm = config.width_mm;
    let height_mm = config.height_mm;

    // For multi-line text, estimate dimensions from the actual line sizes (PRIORITY)
    // This should come BEFORE presence-based estimation since it's more accurate
    if (!width_mm && hasMultiLineText) {
        const primaryLine = textLines.find(l => l.type === 'primary') || textLines[0];
        if (primaryLine?.size) {
            const primaryHeight = sizeToHeightMm(primaryLine.size as SizeId, primaryLine.customSizeMm);
            const primaryTextLen = primaryLine.text?.replace(/\s/g, '').length || kc.default_letter_qty;
            width_mm = primaryHeight * primaryTextLen * 0.7;
            // Calculate total height from all lines
            height_mm = textLines.reduce((sum, line) => {
                const lineHeight = line.size
                    ? sizeToHeightMm(line.size as SizeId, line.customSizeMm)
                    : kc.default_letter_height_mm;
                return sum + lineHeight * 1.3; // Add spacing between lines
            }, 0);
        }
    }

    // Fallback: If using legacy UX flow with presence/size (no multi-line text)
    if (!width_mm && config.presence) {
        // For letters-only, width is estimated from letter height and count
        const letterHeight = presenceToHeightMm(config.presence as Presence);
        width_mm = letterHeight * totalLetterQty * 0.7; // Rough estimate
        height_mm = letterHeight * 1.5; // Allow margin
    }

    // For panel signs with vinyl (no letters), use default panel dimensions if not set
    if (isPanelSignWithVinyl && (!width_mm || !height_mm)) {
        // Default to medium panel size for vinyl-only panel signs
        width_mm = width_mm || 2400;
        height_mm = height_mm || 800;
    }

    if (!width_mm || !height_mm) return null;

    // Determine if product has panel and/or letters
    // Products with panels (for panel pricing)
    const panelProducts = [
        'fascia_panel',
        'reception_sign',
        'lightbox',
        'directional_sign',     // Wayfinding
        'room_sign',            // Wayfinding
        'panel_sign',
        'panel_with_letters',
        'projecting_sign',
        'feature_wall',
    ];
    // Products with 3D letters (for letter pricing)
    const letterProducts = [
        'fascia_panel',
        'reception_sign',
        'individual_letters',
        'directional_sign',     // Wayfinding with letters
        'room_sign',            // Wayfinding with letters
        'panel_with_letters',
        'projecting_sign',
        'feature_wall',
        'feature_sign',
    ];

    const hasPanel = panelProducts.includes(config.product_type || '');
    const hasLetters = isPanelSignWithVinyl
        ? false  // Panel sign vinyl flow = panel only, no letters
        : letterProducts.includes(config.product_type || '');

    if (!hasLetters && !hasPanel) return null;

    // Determine illumination - new UX flow takes priority
    let isIlluminated = false;
    if (config.illuminationType) {
        isIlluminated = config.illuminationType !== 'none';
    } else if (config.product_type === 'lightbox') {
        isIlluminated = true;
    } else if (config.illuminated !== undefined) {
        isIlluminated = config.illuminated;
    }

    // Build letter_sets array
    let letterSets: PanelLettersV1Input['letter_sets'];

    if (hasLetters) {
        if (hasMultiLineText && textLines.length > 0) {
            // New multi-line flow: each text line becomes a letter set
            letterSets = textLines.map(line => {
                const lineLetterQty = line.text?.replace(/\s/g, '').length || kc.default_letter_qty;
                const lineHeightMm = line.size
                    ? sizeToHeightMm(line.size as SizeId, line.customSizeMm)
                    : kc.default_letter_height_mm;

                // Determine finish for this line
                // Default to 'Powder Coated' to match letter_price_table in database
                let lineFinish = 'Powder Coated';
                if (config.tierMaterial) {
                    lineFinish = tierMaterialToEngineCode(config.tierMaterial as TierMaterialId);
                } else if (line.finish) {
                    lineFinish = finishToEngineCode(line.finish as FinishId);
                } else if (config.finish) {
                    lineFinish = finishToEngineCode(config.finish as FinishId);
                } else if (config.letter_finish) {
                    lineFinish = config.letter_finish;
                }

                // Determine letter type based on finish compatibility
                const lineLetterType = getLetterTypeForFinish(lineFinish, config.letter_type);

                return {
                    type: lineLetterType,
                    qty: lineLetterQty,
                    height_mm: lineHeightMm,
                    finish: lineFinish,
                    illuminated: isIlluminated,
                };
            });
        } else {
            // Legacy single text content flow
            let letterHeightMm = kc.default_letter_height_mm;
            if (config.size) {
                letterHeightMm = sizeToHeightMm(config.size as SizeId, config.customSizeMm);
            } else if (config.presence) {
                letterHeightMm = presenceToHeightMm(config.presence as Presence);
            } else if (config.letter_height_mm) {
                letterHeightMm = config.letter_height_mm;
            }

            // Determine finish - tier material takes priority, then finish, then legacy
            // Default to 'Powder Coated' to match letter_price_table in database
            let letterFinish = 'Powder Coated';
            if (config.tierMaterial) {
                letterFinish = tierMaterialToEngineCode(config.tierMaterial as TierMaterialId);
            } else if (config.finish) {
                letterFinish = finishToEngineCode(config.finish as FinishId);
            } else if (config.letter_finish) {
                letterFinish = config.letter_finish;
            }

            // Determine letter type based on finish compatibility
            const letterType = getLetterTypeForFinish(letterFinish, config.letter_type);

            letterSets = [{
                type: letterType,
                qty: totalLetterQty,
                height_mm: letterHeightMm,
                finish: letterFinish,
                illuminated: isIlluminated,
            }];
        }
    } else {
        // No letters (e.g., panel with vinyl only)
        // Use 'Powder Coated' to match letter_price_table in database
        letterSets = [{
            type: 'Fabricated' as const,
            qty: 1,
            height_mm: kc.default_letter_height_mm,
            finish: 'Powder Coated',
            illuminated: false,
        }];
    }

    const area_m2 = (width_mm / 1000) * (height_mm / 1000);
    const labour_hours = estimateLabourHours(area_m2, totalLetterQty, hasPanel, kc);

    const transformerType = isIlluminated
        ? pickTransformerType({ ...config, width_mm, height_mm }, totalLetterQty, kc)
        : '20W' as const;

    const margin = kc.aperture_margin_mm;

    // Determine panel finish - vinyl flow takes priority
    let panelFinish = config.panel_finish || 'Powder Coating';
    if (isPanelSignWithVinyl && config.panelVinylType) {
        panelFinish = vinylTypeToEnginePanelFinish(config.panelVinylType as PanelVinylTypeId);
    }

    return {
        width_mm,
        height_mm,
        allowance_mm: hasPanel ? kc.panel_allowance_mm : 0,
        panel_size: width_mm > kc.panel_size_threshold_mm ? '3 x 1.5' : '2.4 x 1.2',
        panel_material: config.panel_material || 'Aluminium 2.5mm',
        panel_finish: panelFinish,
        aperture: config.product_type === 'lightbox' ? {
            width_mm: Math.max(width_mm - margin, 200),
            height_mm: Math.max(height_mm - margin, 200),
            opal_type: kc.default_opal_type as 'Opal (5mm)' | 'Opal (10mm)',
        } : undefined,
        letter_sets: letterSets,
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
 * Capacities match Excel: 20W=40 LEDs, 60W=120 LEDs, 100W=200 LEDs, 150W=300 LEDs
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

    // LED capacities from Excel: 20W=40, 60W=120, 100W=200, 150W=300
    if (totalLeds <= 40) return '20W';
    if (totalLeds <= 120) return '60W';
    if (totalLeds <= 200) return '100W';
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
