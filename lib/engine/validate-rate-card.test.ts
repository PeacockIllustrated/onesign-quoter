import { describe, it, expect } from 'vitest';
import { validateRateCard } from './validate-rate-card';
import type { RateCard, TransformerSpec } from './types';

function buildCompleteRateCard(): RateCard {
    // All 20 heights matching Excel
    const heights = [50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950, 1000];
    // Letter combos matching Excel finish names
    const letterCombos: [string, string][] = [
        ['Fabricated', 'Unfinished'], ['Fabricated', 'Powder Coated'], ['Fabricated', 'Wet Paint'],
        ['Komacel', 'Unfinished'], ['Komacel', 'Face Fitted'], ['Komacel', 'Rim And Return'],
        ['Acrylic', 'Unfinished'], ['Acrylic', 'Face Fitted'], ['Acrylic', 'Rim And Return'],
    ];

    const letterPrices = new Map<string, number>();
    for (const [type, finish] of letterCombos) {
        for (const h of heights) {
            letterPrices.set(`${type}::${finish}::${h}`, 5000 + h * 10);
        }
    }

    return {
        pricingSetId: 'test',
        pricingSetName: 'Test',
        panelPriceByMaterialAndSize: new Map([
            ['Aluminium 2.5mm::2.4 x 1.2', 6100],
            ['Aluminium 2.5mm::3 x 1.5', 8700],
            ['Aluminium 3mm::2.4 x 1.2', 7500],
            ['Aluminium 3mm::3 x 1.5', 10500],
        ]),
        finishCostPerM2ByFinish: new Map([
            ['Powder Coating', 2540],
            ['Wet Spray', 3000], // Placeholder for validation
            ['Vinyl Wrap', 2000], // Placeholder for validation
        ]),
        manufacturingRateByTask: new Map([
            ['router', 9400], ['fabrication', 6500], ['assembly', 6500],
            ['vinyl', 9000], ['print', 9000],
        ]),
        ledsPerLetterByHeight: new Map(heights.map(h => [h, Math.ceil(h / 50)])),
        transformerByType: new Map<string, TransformerSpec>([
            ['20W', { ledCapacity: 40, unitCostPence: 1500 }],
            ['60W', { ledCapacity: 120, unitCostPence: 2500 }],
            ['100W', { ledCapacity: 200, unitCostPence: 3500 }],
            ['150W', { ledCapacity: 300, unitCostPence: 4500 }],
        ]),
        opalByTypeAndSheetSize: new Map([
            ['Opal (5mm)::2.4 x 1.2', 6000],
        ]),
        consumablesByKey: new Map([['led_unit_cost', 45]]),
        letterUnitPriceByTypeFinishHeight: letterPrices,
        finishRulesByType: new Map([
            ['Fabricated', new Set(['Unfinished', 'Powder Coated', 'Wet Paint'])],
            ['Komacel', new Set(['Unfinished', 'Face Fitted', 'Rim And Return'])],
            ['Acrylic', new Set(['Unfinished', 'Face Fitted', 'Rim And Return'])],
        ]),
        illuminationCostByHeight: new Map(heights.map(h => [h, 900 + h * 10])),
    };
}

describe('validateRateCard', () => {
    it('passes for a complete rate card', () => {
        const report = validateRateCard(buildCompleteRateCard());
        expect(report.ok).toBe(true);
        expect(report.errors).toEqual([]);
    });

    it('catches missing panel price', () => {
        const rc = buildCompleteRateCard();
        rc.panelPriceByMaterialAndSize.delete('Aluminium 3mm::3 x 1.5');
        const report = validateRateCard(rc);
        expect(report.ok).toBe(false);
        expect(report.errors).toContain('Missing panel price: Aluminium 3mm::3 x 1.5');
    });

    it('catches missing manufacturing rate', () => {
        const rc = buildCompleteRateCard();
        rc.manufacturingRateByTask.delete('vinyl');
        const report = validateRateCard(rc);
        expect(report.ok).toBe(false);
        expect(report.errors).toContain('Missing manufacturing rate: vinyl');
    });

    it('catches missing led_unit_cost consumable', () => {
        const rc = buildCompleteRateCard();
        rc.consumablesByKey.delete('led_unit_cost');
        const report = validateRateCard(rc);
        expect(report.ok).toBe(false);
        expect(report.errors).toContain('Missing consumable: led_unit_cost');
    });

    it('catches missing letter price combo', () => {
        const rc = buildCompleteRateCard();
        rc.letterUnitPriceByTypeFinishHeight.delete('Acrylic::Unfinished::500');
        const report = validateRateCard(rc);
        expect(report.ok).toBe(false);
        expect(report.errors).toContain('Missing letter price: Acrylic::Unfinished::500');
    });

    it('provides a summary of loaded data counts', () => {
        const report = validateRateCard(buildCompleteRateCard());
        expect(report.summary.panel_prices).toBe(4);
        expect(report.summary.panel_finishes).toBe(3); // Powder Coating, Wet Spray, Vinyl Wrap
        expect(report.summary.manufacturing_rates).toBe(5);
        expect(report.summary.transformers).toBe(4);
        expect(report.summary.finish_rules).toBe(3);
        // 9 combos × 20 heights = 180
        expect(report.summary.letter_prices).toBe(180);
    });
});
