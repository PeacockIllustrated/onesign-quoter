import { describe, it, expect } from 'vitest';
import { validateRateCard } from './validate-rate-card';
import type { RateCard, TransformerSpec } from './types';

function buildCompleteRateCard(): RateCard {
    const heights = [50, 100, 150, 200, 250, 300, 400, 500];
    const letterCombos: [string, string][] = [
        ['Fabricated', 'Powder Coating'], ['Fabricated', 'Wet Spray'],
        ['Fabricated', 'Brushed'], ['Fabricated', 'Polished'],
        ['Komacel', 'Painted'], ['Komacel', 'Vinyl Faced'],
        ['Acrylic', 'Clear'], ['Acrylic', 'Opal'], ['Acrylic', 'Coloured'],
    ];

    const letterPrices = new Map<string, number>();
    for (const [type, finish] of letterCombos) {
        for (const h of heights) {
            letterPrices.set(`${type}::${finish}::${h}`, 1000);
        }
    }

    return {
        pricingSetId: 'test',
        pricingSetName: 'Test',
        panelPriceByMaterialAndSize: new Map([
            ['Aluminium 2.5mm::2.4 x 1.2', 4500],
            ['Aluminium 2.5mm::3 x 1.5', 7000],
            ['Aluminium 3mm::2.4 x 1.2', 5500],
            ['Aluminium 3mm::3 x 1.5', 8500],
        ]),
        finishCostPerM2ByFinish: new Map([
            ['Powder Coating', 3500], ['Wet Spray', 4000], ['Vinyl Wrap', 3000],
        ]),
        manufacturingRateByTask: new Map([
            ['router', 3500], ['fabrication', 4000], ['assembly', 3500],
            ['vinyl', 3000], ['print', 3000],
        ]),
        ledsPerLetterByHeight: new Map(heights.map(h => [h, Math.ceil(h / 50)])),
        transformerByType: new Map<string, TransformerSpec>([
            ['20W', { ledCapacity: 20, unitCostPence: 1500 }],
            ['60W', { ledCapacity: 60, unitCostPence: 2500 }],
            ['100W', { ledCapacity: 100, unitCostPence: 3500 }],
            ['150W', { ledCapacity: 150, unitCostPence: 4500 }],
        ]),
        opalByTypeAndSheetSize: new Map([
            ['Opal (5mm)::2.4 x 1.2', 6000],
        ]),
        consumablesByKey: new Map([['led_unit_cost', 45]]),
        letterUnitPriceByTypeFinishHeight: letterPrices,
        finishRulesByType: new Map([
            ['Fabricated', new Set(['Powder Coating', 'Wet Spray', 'Brushed', 'Polished'])],
            ['Komacel', new Set(['Painted', 'Vinyl Faced'])],
            ['Acrylic', new Set(['Clear', 'Opal', 'Coloured'])],
        ]),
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
        rc.letterUnitPriceByTypeFinishHeight.delete('Acrylic::Clear::500');
        const report = validateRateCard(rc);
        expect(report.ok).toBe(false);
        expect(report.errors).toContain('Missing letter price: Acrylic::Clear::500');
    });

    it('provides a summary of loaded data counts', () => {
        const report = validateRateCard(buildCompleteRateCard());
        expect(report.summary.panel_prices).toBe(4);
        expect(report.summary.panel_finishes).toBe(3);
        expect(report.summary.manufacturing_rates).toBe(5);
        expect(report.summary.transformers).toBe(4);
        expect(report.summary.finish_rules).toBe(3);
        // 9 combos × 8 heights = 72
        expect(report.summary.letter_prices).toBe(72);
    });
});
