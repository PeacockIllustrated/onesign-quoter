/**
 * Load the active rate card from Supabase.
 * Used server-side to fetch pricing data for estimate calculations.
 *
 * Includes a TTL-based cache to avoid re-fetching on every estimate.
 */

import { createServerClient } from '@/lib/supabase-server';
import type { RateCard, TransformerSpec } from './types';

// =============================================================================
// CACHE
// =============================================================================

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

let cachedRateCard: RateCard | null = null;
let cacheTimestamp = 0;

/** Clear the rate card cache (useful for tests or admin refreshes). */
export function clearRateCardCache(): void {
    cachedRateCard = null;
    cacheTimestamp = 0;
}

// =============================================================================
// LOADER
// =============================================================================

export async function loadActiveRateCard(): Promise<RateCard | null> {
    const now = Date.now();
    if (cachedRateCard && now - cacheTimestamp < CACHE_TTL_MS) {
        return cachedRateCard;
    }

    const supabase = await createServerClient();

    // Get the active pricing set
    const { data: pricingSet } = await supabase
        .from('pricing_sets')
        .select('id, name')
        .eq('status', 'active')
        .single();

    if (!pricingSet) return null;

    const psId = pricingSet.id;

    // Fetch all rate card tables in parallel
    const [
        { data: panelPrices },
        { data: panelFinishes },
        { data: manufacturingRates },
        { data: illuminationProfiles },
        { data: transformers },
        { data: opalPrices },
        { data: consumables },
        { data: letterPrices },
        { data: finishRules },
        { data: illuminationCosts },
    ] = await Promise.all([
        supabase.from('panel_prices').select('*').eq('pricing_set_id', psId),
        supabase.from('panel_finishes').select('*').eq('pricing_set_id', psId),
        supabase.from('manufacturing_rates').select('*').eq('pricing_set_id', psId),
        supabase.from('illumination_profiles').select('*').eq('pricing_set_id', psId),
        supabase.from('transformers').select('*').eq('pricing_set_id', psId),
        supabase.from('opal_prices').select('*').eq('pricing_set_id', psId),
        supabase.from('consumables').select('*').eq('pricing_set_id', psId),
        supabase.from('letter_price_table').select('*').eq('pricing_set_id', psId),
        supabase.from('letter_finish_rules').select('*').eq('pricing_set_id', psId),
        supabase.from('illumination_cost_per_letter').select('*').eq('pricing_set_id', psId),
    ]);

    // Build normalised lookup maps
    const panelPriceByMaterialAndSize = new Map<string, number>();
    for (const row of panelPrices || []) {
        panelPriceByMaterialAndSize.set(`${row.material}::${row.sheet_size}`, row.unit_cost_pence);
    }

    const finishCostPerM2ByFinish = new Map<string, number>();
    for (const row of panelFinishes || []) {
        finishCostPerM2ByFinish.set(row.finish, row.cost_per_m2_pence);
    }

    const manufacturingRateByTask = new Map<string, number>();
    for (const row of manufacturingRates || []) {
        manufacturingRateByTask.set(row.task, row.cost_per_hour_pence);
    }

    const ledsPerLetterByHeight = new Map<number, number>();
    for (const row of illuminationProfiles || []) {
        ledsPerLetterByHeight.set(row.height_mm, row.leds_per_letter);
    }

    const transformerByType = new Map<string, TransformerSpec>();
    for (const row of transformers || []) {
        transformerByType.set(row.type, {
            ledCapacity: row.led_capacity,
            unitCostPence: row.unit_cost_pence,
        });
    }

    const opalByTypeAndSheetSize = new Map<string, number>();
    for (const row of opalPrices || []) {
        opalByTypeAndSheetSize.set(`${row.opal_type}::${row.sheet_size}`, row.unit_cost_pence);
    }

    const consumablesByKey = new Map<string, number>();
    for (const row of consumables || []) {
        consumablesByKey.set(row.key, row.value_pence);
    }

    const letterUnitPriceByTypeFinishHeight = new Map<string, number>();
    for (const row of letterPrices || []) {
        letterUnitPriceByTypeFinishHeight.set(
            `${row.letter_type}::${row.finish}::${row.height_mm}`,
            row.unit_price_pence
        );
    }

    const finishRulesByType = new Map<string, Set<string>>();
    for (const row of finishRules || []) {
        if (!finishRulesByType.has(row.letter_type)) {
            finishRulesByType.set(row.letter_type, new Set());
        }
        finishRulesByType.get(row.letter_type)!.add(row.allowed_finish);
    }

    // Pre-calculated illumination costs per letter (from Excel with markup included)
    const illuminationCostByHeight = new Map<number, number>();
    for (const row of illuminationCosts || []) {
        illuminationCostByHeight.set(row.height_mm, row.cost_pence);
    }

    const rateCard: RateCard = {
        pricingSetId: psId,
        pricingSetName: pricingSet.name,
        panelPriceByMaterialAndSize,
        finishCostPerM2ByFinish,
        manufacturingRateByTask,
        ledsPerLetterByHeight,
        transformerByType,
        opalByTypeAndSheetSize,
        consumablesByKey,
        letterUnitPriceByTypeFinishHeight,
        finishRulesByType,
        illuminationCostByHeight,
    };

    // Update cache
    cachedRateCard = rateCard;
    cacheTimestamp = now;

    return rateCard;
}
