import { describe, it, expect } from 'vitest';
import { calculatePanelLettersV1, validatePanelLettersV1 } from './panel-letters-v1';
import type { PanelLettersV1Input, RateCard, TransformerSpec } from './types';

// =============================================================================
// TEST RATE CARD — mirrors Excel pricing values
// =============================================================================

function buildTestRateCard(): RateCard {
    return {
        pricingSetId: 'test-ps-id',
        pricingSetName: 'Test Rate Card',
        panelPriceByMaterialAndSize: new Map([
            ['Aluminium 2.5mm::2.4 x 1.2', 6100],
            ['Aluminium 2.5mm::3 x 1.5', 8700],
            ['Aluminium 3mm::2.4 x 1.2', 7500],
            ['Aluminium 3mm::3 x 1.5', 10500],
        ]),
        finishCostPerM2ByFinish: new Map([
            ['Powder Coating', 2540],
        ]),
        manufacturingRateByTask: new Map([
            ['router', 9400],
            ['fabrication', 6500],
            ['assembly', 6500],
            ['vinyl', 9000],
            ['print', 9000],
        ]),
        ledsPerLetterByHeight: new Map([
            [50, 2], [100, 3], [150, 5], [200, 7], [250, 9],
            [300, 12], [350, 14], [400, 15], [450, 17], [500, 18],
            [550, 20], [600, 21], [650, 28], [700, 36], [750, 43],
            [800, 51], [850, 54], [900, 57], [950, 59], [1000, 62],
        ]),
        transformerByType: new Map<string, TransformerSpec>([
            ['20W', { ledCapacity: 40, unitCostPence: 1500 }],
            ['60W', { ledCapacity: 120, unitCostPence: 2500 }],
            ['100W', { ledCapacity: 200, unitCostPence: 3500 }],
            ['150W', { ledCapacity: 300, unitCostPence: 4500 }],
        ]),
        opalByTypeAndSheetSize: new Map([
            ['Opal (5mm)::2.4 x 1.2', 6000],
            ['Opal (5mm)::3 x 1.5', 9000],
            ['Opal (10mm)::2.4 x 1.2', 8000],
            ['Opal (10mm)::3 x 1.5', 12000],
        ]),
        consumablesByKey: new Map([
            ['led_unit_cost', 45],
        ]),
        letterUnitPriceByTypeFinishHeight: new Map([
            // Fabricated (Excel Final Prices with 120% markup baked in)
            ['Fabricated::Unfinished::150', 6050],
            ['Fabricated::Powder Coated::150', 7333],
            ['Fabricated::Wet Paint::150', 7567],
            ['Fabricated::Powder Coated::200', 7920],
            ['Fabricated::Powder Coated::300', 9460],
            // Komacel (Excel Final Prices with 120% markup baked in)
            ['Komacel::Unfinished::150', 2090],
            ['Komacel::Face Fitted::150', 2530],
            ['Komacel::Rim And Return::150', 2860],
            // Acrylic (Excel Final Prices with 60% markup baked in)
            ['Acrylic::Unfinished::50', 1240],
            ['Acrylic::Face Fitted::150', 1568],
            ['Acrylic::Rim And Return::150', 1744],
        ]),
        finishRulesByType: new Map([
            ['Fabricated', new Set(['Unfinished', 'Powder Coated', 'Wet Paint'])],
            ['Komacel', new Set(['Unfinished', 'Face Fitted', 'Rim And Return'])],
            ['Acrylic', new Set(['Unfinished', 'Face Fitted', 'Rim And Return'])],
        ]),
        // Pre-calculated illumination costs per letter (with markups already applied)
        illuminationCostByHeight: new Map([
            [50, 943], [100, 1170], [150, 1476], [200, 1856], [250, 2173],
            [300, 2626], [350, 3112], [400, 3820], [450, 4680], [500, 5308],
            [550, 6095], [600, 7136], [650, 8688], [700, 10726], [750, 13388],
            [800, 14316], [850, 18364], [900, 18712], [950, 18944], [1000, 19292],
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
            finish: 'Powder Coated',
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
        markup_percent: 60,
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
        expect(result.costs.panel_material_cost_pence).toBe(6100); // 1 panel × 6100
        expect(result.costs.letters_total_cost_pence).toBe(8 * 7333); // 8 letters × 7333
    });

    it('applies markup only to materials', () => {
        const input = baseInput();
        const result = calculatePanelLettersV1(input, rateCard);

        expect(result.ok).toBe(true);
        const materialBase = result.costs.panel_overall_cost_pence
            + result.costs.aperture_total_cost_pence
            + result.costs.transformer_cost_pence;
        expect(result.costs.materials_base_pence).toBe(materialBase);
        expect(result.costs.materials_markup_pence).toBe(Math.round(materialBase * 0.6)); // 60% markup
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

    it('calculates illuminated letters with pre-calculated illumination cost', () => {
        const input: PanelLettersV1Input = {
            ...baseInput(),
            letter_sets: [{
                type: 'Fabricated',
                qty: 8,
                height_mm: 150,
                finish: 'Powder Coated',
                illuminated: true,
            }],
        };

        const result = calculatePanelLettersV1(input, rateCard);
        expect(result.ok).toBe(true);
        // 150mm → 5 LEDs per letter × 8 letters = 40 LEDs (for tracking)
        expect(result.derived.letters_total_leds).toBe(40);
        expect(result.letter_sets_breakdown[0].leds_count).toBe(40);
        // Illumination cost uses pre-calculated value: 1476 pence × 8 letters = 11808
        expect(result.letter_sets_breakdown[0].led_cost_pence).toBe(8 * 1476);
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
                finish: 'Powder Coated',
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
                    original: 60,
                    override: 30,
                    reason_code: 'customer_discount',
                    note: 'Loyalty discount',
                },
            },
        };

        const result = calculatePanelLettersV1(input, rateCard);
        expect(result.ok).toBe(true);
        expect(result.costs.materials_markup_pence).toBe(
            Math.round(result.costs.materials_base_pence * 0.3)
        );
    });

    it('calculates labour cost correctly', () => {
        const input = baseInput();
        const result = calculatePanelLettersV1(input, rateCard);

        expect(result.ok).toBe(true);
        // router: 1hr × 9400 + fab: 2hr × 6500 + assy: 2hr × 6500 + vinyl: 1hr × 9000 + print: 0
        const expectedLabour = 1 * 9400 + 2 * 6500 + 2 * 6500 + 1 * 9000 + 0 * 9000;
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
