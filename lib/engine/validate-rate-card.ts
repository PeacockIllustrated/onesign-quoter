/**
 * Rate Card Validation Utility
 *
 * Checks that all required pricing data exists for the catalogue
 * options offered by the kiosk. Run at build time or on-demand to
 * catch missing data before customers hit errors.
 */

import {
    PANEL_MATERIALS,
    PANEL_FINISHES,
    LETTER_TYPES,
    LETTER_FINISHES,
    LETTER_HEIGHTS,
} from '@/lib/catalogue';
import type { RateCard } from './types';

export interface ValidationReport {
    ok: boolean;
    errors: string[];
    warnings: string[];
    summary: {
        panel_prices: number;
        panel_finishes: number;
        manufacturing_rates: number;
        illumination_profiles: number;
        transformers: number;
        opal_prices: number;
        consumables: number;
        letter_prices: number;
        finish_rules: number;
    };
}

const REQUIRED_SHEET_SIZES = ['2.4 x 1.2', '3 x 1.5'];
const REQUIRED_TASKS = ['router', 'fabrication', 'assembly', 'vinyl', 'print'];
const REQUIRED_TRANSFORMER_TYPES = ['20W', '60W', '100W', '150W'];
const REQUIRED_CONSUMABLE_KEYS = ['led_unit_cost'];

export function validateRateCard(rateCard: RateCard): ValidationReport {
    const errors: string[] = [];
    const warnings: string[] = [];

    // 1. Panel prices: every material × sheet_size
    for (const mat of PANEL_MATERIALS) {
        for (const size of REQUIRED_SHEET_SIZES) {
            const key = `${mat.value}::${size}`;
            if (!rateCard.panelPriceByMaterialAndSize.has(key)) {
                errors.push(`Missing panel price: ${key}`);
            }
        }
    }

    // 2. Panel finishes
    for (const finish of PANEL_FINISHES) {
        if (!rateCard.finishCostPerM2ByFinish.has(finish.value)) {
            errors.push(`Missing panel finish: ${finish.value}`);
        }
    }

    // 3. Manufacturing rates
    for (const task of REQUIRED_TASKS) {
        if (!rateCard.manufacturingRateByTask.has(task)) {
            errors.push(`Missing manufacturing rate: ${task}`);
        }
    }

    // 4. Illumination profiles for every letter height
    for (const h of LETTER_HEIGHTS) {
        if (!rateCard.ledsPerLetterByHeight.has(h.value)) {
            errors.push(`Missing illumination profile for height: ${h.value}mm`);
        }
    }

    // 5. Transformers
    for (const type of REQUIRED_TRANSFORMER_TYPES) {
        if (!rateCard.transformerByType.has(type)) {
            errors.push(`Missing transformer type: ${type}`);
        }
    }

    // 6. Opal prices (at least one entry for Opal (5mm))
    let hasOpal5 = false;
    for (const key of rateCard.opalByTypeAndSheetSize.keys()) {
        if (key.startsWith('Opal (5mm)::')) hasOpal5 = true;
    }
    if (!hasOpal5) {
        errors.push('Missing opal price for: Opal (5mm)');
    }

    // 7. Consumables
    for (const key of REQUIRED_CONSUMABLE_KEYS) {
        if (!rateCard.consumablesByKey.has(key)) {
            errors.push(`Missing consumable: ${key}`);
        }
    }

    // 8. Letter finish rules
    for (const lt of LETTER_TYPES) {
        const allowed = rateCard.finishRulesByType.get(lt.value);
        if (!allowed || allowed.size === 0) {
            errors.push(`Missing finish rules for letter type: ${lt.value}`);
        }
    }

    // 9. Letter price table: every type × allowed_finish × height
    for (const lt of LETTER_TYPES) {
        const finishes = LETTER_FINISHES[lt.value] || [];
        for (const f of finishes) {
            for (const h of LETTER_HEIGHTS) {
                const key = `${lt.value}::${f.value}::${h.value}`;
                if (!rateCard.letterUnitPriceByTypeFinishHeight.has(key)) {
                    errors.push(`Missing letter price: ${key}`);
                }
            }
        }
    }

    // Warnings for extra data (non-breaking)
    if (rateCard.opalByTypeAndSheetSize.size === 0) {
        warnings.push('No opal prices loaded — lightbox estimates will fail');
    }

    return {
        ok: errors.length === 0,
        errors,
        warnings,
        summary: {
            panel_prices: rateCard.panelPriceByMaterialAndSize.size,
            panel_finishes: rateCard.finishCostPerM2ByFinish.size,
            manufacturing_rates: rateCard.manufacturingRateByTask.size,
            illumination_profiles: rateCard.ledsPerLetterByHeight.size,
            transformers: rateCard.transformerByType.size,
            opal_prices: rateCard.opalByTypeAndSheetSize.size,
            consumables: rateCard.consumablesByKey.size,
            letter_prices: rateCard.letterUnitPriceByTypeFinishHeight.size,
            finish_rules: rateCard.finishRulesByType.size,
        },
    };
}
