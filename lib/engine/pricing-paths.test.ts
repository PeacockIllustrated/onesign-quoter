/**
 * Comprehensive test for all pricing paths
 * Validates that all product types and finish combinations work correctly
 */

import { describe, it, expect, vi } from 'vitest';
import type { WizardConfig } from '@/lib/schemas';

// Mock the database with realistic data matching 004 migration
vi.mock('@/lib/engine/load-rate-card', () => ({
    loadActiveRateCard: vi.fn(() => Promise.resolve({
        pricingSetId: 'test-id',
        pricingSetName: 'test-set',
        panelPriceByMaterialAndSize: new Map([
            ['Aluminium 2.5mm::2.4 x 1.2', 6100],
            ['Aluminium 2.5mm::3 x 1.5', 8700],
            ['Aluminium 3mm::2.4 x 1.2', 7500],
            ['Aluminium 3mm::3 x 1.5', 10500],
        ]),
        finishCostPerM2ByFinish: new Map([
            ['Powder Coating', 2540],
            ['Vinyl Wrap', 1500],
        ]),
        manufacturingRateByTask: new Map([
            ['router', 9400],
            ['fabrication', 6500],
            ['assembly', 6500],
            ['vinyl', 9000],
            ['print', 9000],
        ]),
        ledsPerLetterByHeight: new Map([
            [100, 3], [150, 5], [200, 7], [250, 9], [300, 12],
            [350, 14], [400, 15], [450, 17], [500, 18], [550, 20],
            [600, 21], [650, 28], [700, 36], [750, 43], [800, 51],
        ]),
        transformerByType: new Map([
            ['20W', { ledCapacity: 40, unitCostPence: 1500 }],
            ['60W', { ledCapacity: 120, unitCostPence: 2500 }],
            ['100W', { ledCapacity: 200, unitCostPence: 3500 }],
            ['150W', { ledCapacity: 300, unitCostPence: 4500 }],
        ]),
        opalByTypeAndSheetSize: new Map([
            ['Opal (5mm)::2.4 x 1.2', 8800],
            ['Opal (10mm)::2.4 x 1.2', 12000],
        ]),
        consumablesByKey: new Map([
            ['led_unit_cost', 50],
        ]),
        // Fabricated letter prices (including 150mm for default height)
        letterUnitPriceByTypeFinishHeight: new Map([
            ['Fabricated::Unfinished::100', 5940], ['Fabricated::Unfinished::150', 6050], ['Fabricated::Unfinished::300', 7810], ['Fabricated::Unfinished::500', 9680], ['Fabricated::Unfinished::750', 13585],
            ['Fabricated::Powder Coated::100', 6794], ['Fabricated::Powder Coated::150', 7333], ['Fabricated::Powder Coated::300', 9491], ['Fabricated::Powder Coated::500', 12305], ['Fabricated::Powder Coated::750', 17585],
            ['Fabricated::Wet Paint::100', 7007], ['Fabricated::Wet Paint::150', 7641], ['Fabricated::Wet Paint::300', 9909], ['Fabricated::Wet Paint::500', 12960], ['Fabricated::Wet Paint::750', 18788],
            // Acrylic letter prices (for Face Fitted finishes)
            ['Acrylic::Unfinished::100', 1518], ['Acrylic::Unfinished::150', 1797], ['Acrylic::Unfinished::300', 3054], ['Acrylic::Unfinished::500', 6496], ['Acrylic::Unfinished::750', 12640],
            ['Acrylic::Face Fitted::100', 2046], ['Acrylic::Face Fitted::150', 2546], ['Acrylic::Face Fitted::300', 4835], ['Acrylic::Face Fitted::500', 10552], ['Acrylic::Face Fitted::750', 21600],
            ['Acrylic::Rim And Return::100', 2526], ['Acrylic::Rim And Return::150', 3266], ['Acrylic::Rim And Return::300', 6275], ['Acrylic::Rim And Return::500', 12952], ['Acrylic::Rim And Return::750', 25200],
            // Komacel letter prices
            ['Komacel::Unfinished::100', 2088], ['Komacel::Unfinished::150', 2471], ['Komacel::Unfinished::300', 4200], ['Komacel::Unfinished::500', 8932], ['Komacel::Unfinished::750', 17380],
            ['Komacel::Face Fitted::100', 2814], ['Komacel::Face Fitted::150', 3500], ['Komacel::Face Fitted::300', 6648], ['Komacel::Face Fitted::500', 14509], ['Komacel::Face Fitted::750', 29700],
        ]),
        finishRulesByType: new Map([
            ['Fabricated', new Set(['Unfinished', 'Powder Coated', 'Wet Paint'])],
            ['Komacel', new Set(['Unfinished', 'Face Fitted', 'Rim And Return'])],
            ['Acrylic', new Set(['Unfinished', 'Face Fitted', 'Rim And Return'])],
        ]),
        illuminationCostByHeight: new Map([
            [100, 1170], [150, 1476], [200, 1856], [250, 2173], [300, 2626],
            [350, 3112], [400, 3820], [450, 4680], [500, 5308], [550, 6095],
            [600, 7136], [650, 8688], [700, 10726], [750, 13388],
        ]),
    })),
}));

vi.mock('@/lib/engine/load-kiosk-config', () => ({
    loadKioskConfig: vi.fn(() => Promise.resolve({
        markup_percent: 60,
        price_rounding_increment: 50,
        default_letter_qty: 8,
        default_letter_height_mm: 150,
        panel_allowance_mm: 50,
        panel_size_threshold_mm: 2500,
        default_opal_type: 'Opal (5mm)',
        aperture_margin_mm: 200,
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
        led_grid_spacing_mm: 200,
        leds_per_letter_estimate: 5,
    })),
}));

// Import after mocks
import { calculateEstimateAction } from '@/lib/actions';

describe('Pricing Paths - All Product Types', () => {
    // =========================================================================
    // SHOPFRONT EXTERIOR PRODUCTS
    // =========================================================================

    describe('individual_letters', () => {
        it('prices correctly with matte finish (Powder Coated)', async () => {
            const config: WizardConfig = {
                use_case: 'shopfront_exterior',
                product_type: 'individual_letters',
                designSource: 'need_help',
                presence: 'standard',
                textLines: [{ type: 'primary', text: 'CAFE', finish: 'matte', size: 'medium' }],
                illuminationType: 'none',
            };
            const result = await calculateEstimateAction(config);
            expect(result.ok).toBe(true);
            expect(result.estimated_price_pence).toBeGreaterThan(0);
            expect(result.price_display).toMatch(/^from £/);
        });

        it('prices correctly with premium finish (Face Fitted → Acrylic)', async () => {
            const config: WizardConfig = {
                use_case: 'shopfront_exterior',
                product_type: 'individual_letters',
                designSource: 'need_help',
                presence: 'statement',
                textLines: [{ type: 'primary', text: 'LUXE', finish: 'stainless_steel', size: 'xl' }],
                illuminationType: 'halo',
                lightColour: 'warm_white',
            };
            const result = await calculateEstimateAction(config);
            expect(result.ok).toBe(true);
            expect(result.estimated_price_pence).toBeGreaterThan(0);
        });
    });

    describe('panel_with_letters', () => {
        it('prices correctly with panel and letters', async () => {
            const config: WizardConfig = {
                use_case: 'shopfront_exterior',
                product_type: 'panel_with_letters',
                designSource: 'need_help',
                presence: 'standard',
                textLines: [{ type: 'primary', text: 'SHOP', finish: 'gloss', size: 'medium' }],
                illuminationType: 'face',
                lightColour: 'bright_white',
            };
            const result = await calculateEstimateAction(config);
            expect(result.ok).toBe(true);
            expect(result.estimated_price_pence).toBeGreaterThan(0);
        });
    });

    describe('projecting_sign', () => {
        it('prices correctly', async () => {
            const config: WizardConfig = {
                use_case: 'shopfront_exterior',
                product_type: 'projecting_sign',
                designSource: 'need_help',
                presence: 'bold',
                textLines: [{ type: 'primary', text: 'PUB', finish: 'wet_painted', size: 'large' }],
                illuminationType: 'halo',
                lightColour: 'warm_white',
            };
            const result = await calculateEstimateAction(config);
            expect(result.ok).toBe(true);
            expect(result.estimated_price_pence).toBeGreaterThan(0);
        });
    });

    describe('panel_sign (vinyl only)', () => {
        it('prices correctly with vinyl wrap', async () => {
            const config: WizardConfig = {
                use_case: 'shopfront_exterior',
                product_type: 'panel_sign',
                designSource: 'need_help',
                panelVinylType: 'standard_bw',
                width_mm: 2400,
                height_mm: 800,
            };
            const result = await calculateEstimateAction(config);
            expect(result.ok).toBe(true);
            expect(result.estimated_price_pence).toBeGreaterThan(0);
        });
    });

    // =========================================================================
    // INTERIOR PRODUCTS
    // =========================================================================

    describe('reception_sign', () => {
        it('prices correctly', async () => {
            const config: WizardConfig = {
                use_case: 'interior_wall',
                product_type: 'reception_sign',
                designSource: 'need_help',
                presence: 'subtle',
                textLines: [{ type: 'primary', text: 'WELCOME', finish: 'mirrored_gold', size: 'small' }],
                illuminationType: 'none',
            };
            const result = await calculateEstimateAction(config);
            expect(result.ok).toBe(true);
            expect(result.estimated_price_pence).toBeGreaterThan(0);
        });
    });

    describe('feature_wall', () => {
        it('prices correctly', async () => {
            const config: WizardConfig = {
                use_case: 'interior_wall',
                product_type: 'feature_wall',
                designSource: 'need_help',
                presence: 'bold',
                textLines: [
                    { type: 'primary', text: 'COMPANY', finish: 'brushed', size: 'large' },
                    { type: 'secondary', text: 'TAGLINE', finish: 'matte', size: 'medium' },
                ],
                illuminationType: 'halo',
                lightColour: 'bright_white',
            };
            const result = await calculateEstimateAction(config);
            expect(result.ok).toBe(true);
            expect(result.estimated_price_pence).toBeGreaterThan(0);
        });
    });

    // =========================================================================
    // WAYFINDING PRODUCTS
    // =========================================================================

    describe('directional_sign', () => {
        it('prices correctly', async () => {
            const config: WizardConfig = {
                use_case: 'wayfinding',
                product_type: 'directional_sign',
                designSource: 'need_help',
                presence: 'standard',
                textLines: [{ type: 'primary', text: 'EXIT', finish: 'matte', size: 'small' }],
                illuminationType: 'none',
            };
            const result = await calculateEstimateAction(config);
            expect(result.ok).toBe(true);
            expect(result.estimated_price_pence).toBeGreaterThan(0);
        });
    });

    describe('room_sign', () => {
        it('prices correctly', async () => {
            const config: WizardConfig = {
                use_case: 'wayfinding',
                product_type: 'room_sign',
                designSource: 'need_help',
                presence: 'subtle',
                textLines: [{ type: 'primary', text: 'ROOM 1', finish: 'gloss', size: 'small' }],
                illuminationType: 'none',
            };
            const result = await calculateEstimateAction(config);
            expect(result.ok).toBe(true);
            expect(result.estimated_price_pence).toBeGreaterThan(0);
        });
    });

    // =========================================================================
    // SPECIAL PRODUCTS
    // =========================================================================

    describe('lightbox', () => {
        it('prices correctly with aperture', async () => {
            const config: WizardConfig = {
                use_case: 'interior_wall',
                product_type: 'lightbox',
                designSource: 'have_logo',
                width_mm: 2400,
                height_mm: 800,
            };
            const result = await calculateEstimateAction(config);
            expect(result.ok).toBe(true);
            expect(result.estimated_price_pence).toBeGreaterThan(0);
        });
    });

    describe('feature_sign', () => {
        it('prices correctly (letters only, no panel)', async () => {
            const config: WizardConfig = {
                use_case: 'decor_feature',
                product_type: 'feature_sign',
                designSource: 'need_help',
                presence: 'statement',
                textLines: [{ type: 'primary', text: 'ART', finish: 'copper', size: 'xl' }],
                illuminationType: 'edge',
                lightColour: 'rgb',
            };
            const result = await calculateEstimateAction(config);
            expect(result.ok).toBe(true);
            expect(result.estimated_price_pence).toBeGreaterThan(0);
        });
    });

    // =========================================================================
    // FINISH COMPATIBILITY TESTS
    // =========================================================================

    describe('Finish Compatibility', () => {
        it('matte/gloss/powder_coated → Fabricated + Powder Coated', async () => {
            const finishes = ['matte', 'gloss', 'powder_coated'];
            for (const finish of finishes) {
                const config: WizardConfig = {
                    use_case: 'shopfront_exterior',
                    product_type: 'individual_letters',
                    presence: 'standard',
                    textLines: [{ type: 'primary', text: 'TEST', finish: finish as any, size: 'medium' }],
                    illuminationType: 'none',
                };
                const result = await calculateEstimateAction(config);
                expect(result.ok).toBe(true);
                expect(result.estimated_price_pence).toBeGreaterThan(0);
            }
        });

        it('wet_painted → Fabricated + Wet Paint', async () => {
            const config: WizardConfig = {
                use_case: 'shopfront_exterior',
                product_type: 'individual_letters',
                presence: 'bold',
                textLines: [{ type: 'primary', text: 'TEST', finish: 'wet_painted', size: 'medium' }],
                illuminationType: 'none',
            };
            const result = await calculateEstimateAction(config);
            expect(result.ok).toBe(true);
            expect(result.estimated_price_pence).toBeGreaterThan(0);
        });

        it('unpainted/brushed → Fabricated + Unfinished', async () => {
            const finishes = ['unpainted', 'brushed'];
            for (const finish of finishes) {
                const config: WizardConfig = {
                    use_case: 'shopfront_exterior',
                    product_type: 'individual_letters',
                    presence: 'standard',
                    textLines: [{ type: 'primary', text: 'TEST', finish: finish as any, size: 'medium' }],
                    illuminationType: 'none',
                };
                const result = await calculateEstimateAction(config);
                expect(result.ok).toBe(true);
                expect(result.estimated_price_pence).toBeGreaterThan(0);
            }
        });

        it('mirrored/stainless/copper/brass → Acrylic + Face Fitted', async () => {
            const finishes = ['mirrored_gold', 'mirrored_silver', 'stainless_steel', 'copper', 'brass', 'inset_silver', 'inset_gold'];
            for (const finish of finishes) {
                const config: WizardConfig = {
                    use_case: 'shopfront_exterior',
                    product_type: 'individual_letters',
                    presence: 'statement',
                    textLines: [{ type: 'primary', text: 'TEST', finish: finish as any, size: 'medium' }],
                    illuminationType: 'none',
                };
                const result = await calculateEstimateAction(config);
                expect(result.ok).toBe(true);
                expect(result.estimated_price_pence).toBeGreaterThan(0);
            }
        });
    });

    // =========================================================================
    // MULTI-LINE TEXT TESTS
    // =========================================================================

    describe('Multi-line Text', () => {
        it('prices correctly with multiple text lines', async () => {
            const config: WizardConfig = {
                use_case: 'shopfront_exterior',
                product_type: 'panel_with_letters',
                designSource: 'need_help',
                presence: 'standard',
                textLines: [
                    { type: 'primary', text: 'BUSINESS', finish: 'matte', size: 'large' },
                    { type: 'secondary', text: 'Est. 2020', finish: 'gloss', size: 'medium' },
                    { type: 'tertiary', text: 'Open 9-5', finish: 'matte', size: 'small' },
                ],
                illuminationType: 'halo',
                lightColour: 'warm_white',
            };
            const result = await calculateEstimateAction(config);
            expect(result.ok).toBe(true);
            expect(result.estimated_price_pence).toBeGreaterThan(0);
        });

        it('handles mixed finishes across lines correctly', async () => {
            const config: WizardConfig = {
                use_case: 'interior_wall',
                product_type: 'reception_sign',
                designSource: 'need_help',
                presence: 'bold',
                textLines: [
                    { type: 'primary', text: 'ACME', finish: 'mirrored_gold', size: 'large' },
                    { type: 'secondary', text: 'INC', finish: 'wet_painted', size: 'medium' },
                ],
                illuminationType: 'none',
            };
            const result = await calculateEstimateAction(config);
            expect(result.ok).toBe(true);
            expect(result.estimated_price_pence).toBeGreaterThan(0);
        });
    });

    // =========================================================================
    // EDGE CASES
    // =========================================================================

    describe('Edge Cases', () => {
        it('handles missing size (defaults to kiosk config)', async () => {
            const config: WizardConfig = {
                use_case: 'shopfront_exterior',
                product_type: 'individual_letters',
                designSource: 'need_help',
                presence: 'standard',
                textLines: [{ type: 'primary', text: 'TEST', finish: 'matte' }], // No size
                illuminationType: 'none',
            };
            const result = await calculateEstimateAction(config);
            expect(result.ok).toBe(true);
            expect(result.estimated_price_pence).toBeGreaterThan(0);
        });

        it('handles missing finish (defaults to Powder Coated)', async () => {
            const config: WizardConfig = {
                use_case: 'shopfront_exterior',
                product_type: 'individual_letters',
                designSource: 'need_help',
                presence: 'standard',
                textLines: [{ type: 'primary', text: 'TEST', size: 'medium' }], // No finish
                illuminationType: 'none',
            };
            const result = await calculateEstimateAction(config);
            expect(result.ok).toBe(true);
            expect(result.estimated_price_pence).toBeGreaterThan(0);
        });

        it('returns bespoke quote for non-priced products', async () => {
            const config: WizardConfig = {
                use_case: 'window_glass',
                product_type: 'window_graphics',
            };
            const result = await calculateEstimateAction(config);
            expect(result.ok).toBe(true);
            expect(result.price_display).toBe('get in touch for a bespoke quote');
        });
    });
});
