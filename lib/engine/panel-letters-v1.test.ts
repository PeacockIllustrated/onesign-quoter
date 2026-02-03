import { describe, it, expect } from 'vitest';
import { calculatePanelLettersV1, validatePanelLettersV1 } from './panel-letters-v1';
import type { PanelLettersV1Input, RateCard, TransformerSpec } from './types';

// =============================================================================
// TEST RATE CARD — mirrors seed data values
// =============================================================================

function buildTestRateCard(): RateCard {
    return {
        pricingSetId: 'test-ps-id',
        pricingSetName: 'Test Rate Card',
        panelPriceByMaterialAndSize: new Map([
            ['Aluminium 2.5mm::2.4 x 1.2', 4500],
            ['Aluminium 2.5mm::3 x 1.5', 7000],
            ['Aluminium 3mm::2.4 x 1.2', 5500],
            ['Aluminium 3mm::3 x 1.5', 8500],
        ]),
        finishCostPerM2ByFinish: new Map([
            ['Powder Coating', 3500],
            ['Wet Spray', 4000],
            ['Vinyl Wrap', 3000],
        ]),
        manufacturingRateByTask: new Map([
            ['router', 3500],
            ['fabrication', 4000],
            ['assembly', 3500],
            ['vinyl', 3000],
            ['print', 3000],
        ]),
        ledsPerLetterByHeight: new Map([
            [50, 1], [100, 2], [150, 3], [200, 4], [250, 5],
            [300, 6], [400, 8], [500, 10],
        ]),
        transformerByType: new Map<string, TransformerSpec>([
            ['20W', { ledCapacity: 20, unitCostPence: 1500 }],
            ['60W', { ledCapacity: 60, unitCostPence: 2500 }],
            ['100W', { ledCapacity: 100, unitCostPence: 3500 }],
            ['150W', { ledCapacity: 150, unitCostPence: 4500 }],
        ]),
        opalByTypeAndSheetSize: new Map([
            ['Opal (5mm)::2.4 x 1.2', 6000],
            ['Opal (5mm)::3 x 1.5', 9000],
        ]),
        consumablesByKey: new Map([
            ['led_unit_cost', 45],
        ]),
        letterUnitPriceByTypeFinishHeight: new Map([
            ['Fabricated::Powder Coating::150', 1600],
            ['Fabricated::Powder Coating::200', 2200],
            ['Fabricated::Brushed::150', 1800],
            ['Komacel::Painted::150', 800],
            ['Acrylic::Clear::150', 1000],
        ]),
        finishRulesByType: new Map([
            ['Fabricated', new Set(['Powder Coating', 'Wet Spray', 'Brushed', 'Polished'])],
            ['Komacel', new Set(['Painted', 'Vinyl Faced'])],
            ['Acrylic', new Set(['Clear', 'Opal', 'Coloured'])],
        ]),
    };
}

// =============================================================================
// BASE INPUT
// =============================================================================

function baseInput(): PanelLettersV1Input {
    return {
        width_mm: 2400,
        height_mm: 800,
        allowance_mm: 50,
        panel_size: '2.4 x 1.2',
        panel_material: 'Aluminium 2.5mm',
        panel_finish: 'Powder Coating',
        letter_sets: [{
            type: 'Fabricated',
            qty: 8,
            height_mm: 150,
            finish: 'Powder Coating',
            illuminated: false,
        }],
        labour_hours: {
            router: 1,
            fabrication: 2,
            assembly: 2,
            vinyl: 1,
            print: 0,
        },
        transformer_type: '20W',
        markup_percent: 40,
    };
}

// =============================================================================
// TESTS
// =============================================================================

describe('calculatePanelLettersV1', () => {
    const rateCard = buildTestRateCard();

    it('calculates a basic non-illuminated fascia sign', () => {
        const input = baseInput();
        const result = calculatePanelLettersV1(input, rateCard);

        expect(result.ok).toBe(true);
        expect(result.errors).toEqual([]);
        expect(result.line_total_pence).toBeGreaterThan(0);
        expect(result.costs.panel_material_cost_pence).toBe(4500); // 1 panel × 4500
        expect(result.costs.letters_total_cost_pence).toBe(8 * 1600); // 8 letters × 1600
    });

    it('applies markup only to materials', () => {
        const input = baseInput();
        const result = calculatePanelLettersV1(input, rateCard);

        expect(result.ok).toBe(true);
        const materialBase = result.costs.panel_overall_cost_pence
            + result.costs.aperture_total_cost_pence
            + result.costs.transformer_cost_pence;
        expect(result.costs.materials_base_pence).toBe(materialBase);
        expect(result.costs.materials_markup_pence).toBe(Math.round(materialBase * 0.4));
    });

    it('fails validation for missing panel material', () => {
        const input = { ...baseInput(), panel_material: 'Unobtanium' };
        const result = calculatePanelLettersV1(input, rateCard);

        expect(result.ok).toBe(false);
        expect(result.errors.some(e => e.includes('Panel price not found'))).toBe(true);
    });

    it('fails validation when led_unit_cost is missing', () => {
        const badCard = buildTestRateCard();
        badCard.consumablesByKey.delete('led_unit_cost');

        const result = validatePanelLettersV1(baseInput(), badCard);
        expect(result.ok).toBe(false);
        expect(result.errors.some(e => e.includes('led_unit_cost'))).toBe(true);
    });

    it('calculates aperture LEDs and opal cost for a lightbox', () => {
        const input: PanelLettersV1Input = {
            ...baseInput(),
            aperture: {
                width_mm: 2200,
                height_mm: 600,
                opal_type: 'Opal (5mm)',
            },
        };

        const result = calculatePanelLettersV1(input, rateCard);
        expect(result.ok).toBe(true);
        expect(result.derived.aperture_leds).toBeGreaterThan(0);
        expect(result.costs.opal_cost_pence).toBeGreaterThan(0);
        expect(result.costs.aperture_led_cost_pence).toBe(result.derived.aperture_leds * 45);
    });

    it('calculates illuminated letters with LEDs', () => {
        const input: PanelLettersV1Input = {
            ...baseInput(),
            letter_sets: [{
                type: 'Fabricated',
                qty: 8,
                height_mm: 150,
                finish: 'Powder Coating',
                illuminated: true,
            }],
        };

        const result = calculatePanelLettersV1(input, rateCard);
        expect(result.ok).toBe(true);
        // 150mm → 3 LEDs per letter × 8 letters = 24 LEDs
        expect(result.derived.letters_total_leds).toBe(24);
        expect(result.letter_sets_breakdown[0].leds_count).toBe(24);
        expect(result.letter_sets_breakdown[0].led_cost_pence).toBe(24 * 45);
    });

    it('warns when too many transformers are needed', () => {
        const input: PanelLettersV1Input = {
            ...baseInput(),
            aperture: {
                width_mm: 2200,
                height_mm: 600,
                opal_type: 'Opal (5mm)',
            },
            letter_sets: [{
                type: 'Fabricated',
                qty: 50,
                height_mm: 150,
                finish: 'Powder Coating',
                illuminated: true,
            }],
            transformer_type: '20W',
        };

        const result = calculatePanelLettersV1(input, rateCard);
        expect(result.ok).toBe(true);
        expect(result.warnings.some(w => w.includes('High transformer count'))).toBe(true);
    });

    it('supports markup overrides', () => {
        const input: PanelLettersV1Input = {
            ...baseInput(),
            overrides: {
                markup_percent: {
                    original: 40,
                    override: 20,
                    reason_code: 'customer_discount',
                    note: 'Loyalty discount',
                },
            },
        };

        const result = calculatePanelLettersV1(input, rateCard);
        expect(result.ok).toBe(true);
        expect(result.costs.materials_markup_pence).toBe(
            Math.round(result.costs.materials_base_pence * 0.2)
        );
    });

    it('calculates labour cost correctly', () => {
        const input = baseInput();
        const result = calculatePanelLettersV1(input, rateCard);

        expect(result.ok).toBe(true);
        // router: 1hr × 3500 + fab: 2hr × 4000 + assy: 2hr × 3500 + vinyl: 1hr × 3000 + print: 0
        const expectedLabour = 1 * 3500 + 2 * 4000 + 2 * 3500 + 1 * 3000 + 0 * 3000;
        expect(result.costs.labour_cost_pence).toBe(expectedLabour);
    });

    it('line_total = materials_total + letters + labour', () => {
        const input = baseInput();
        const result = calculatePanelLettersV1(input, rateCard);

        expect(result.ok).toBe(true);
        expect(result.line_total_pence).toBe(
            result.costs.materials_total_pence
            + result.costs.letters_total_cost_pence
            + result.costs.labour_cost_pence
        );
    });

    it('uses larger panel sheets for wide signs', () => {
        const input: PanelLettersV1Input = {
            ...baseInput(),
            width_mm: 3600,
            height_mm: 1000,
            panel_size: '3 x 1.5',
            panel_material: 'Aluminium 2.5mm',
        };

        const result = calculatePanelLettersV1(input, rateCard);
        expect(result.ok).toBe(true);
        // 3 x 1.5 sheet = 3000 x 1500 mm; sign = 3500 x 900 → 2 × 1 = 2 panels
        expect(result.derived.panels_needed).toBe(2);
    });
});
