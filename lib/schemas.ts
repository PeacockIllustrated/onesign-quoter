/**
 * Zod schemas for kiosk wizard inputs and enquiry form.
 */

import { z } from 'zod';

export const enquiryFormSchema = z.object({
    customer_name: z.string().min(1, 'Name is required'),
    customer_email: z.string().email('Valid email required'),
    customer_phone: z.string().optional(),
    business_name: z.string().optional(),
    customer_notes: z.string().optional(),
});

export type EnquiryFormData = z.infer<typeof enquiryFormSchema>;

// =============================================================================
// NEW UX FLOW SCHEMAS
// =============================================================================

export const designSourceSchema = z.enum(['have_design', 'have_logo', 'need_help']);
export type DesignSourceValue = z.infer<typeof designSourceSchema>;

export const presenceSchema = z.enum(['subtle', 'standard', 'bold', 'statement']);
export type PresenceValue = z.infer<typeof presenceSchema>;

export const finishSchema = z.enum([
    'matte',
    'gloss',
    'mirrored_gold',
    'mirrored_silver',
    'brushed',
    'unpainted',
    'powder_coated',
    'wet_painted',
    'copper',
    'brass',
    'stainless_steel',
    'inset_silver',
    'inset_gold',
]);
export type FinishValue = z.infer<typeof finishSchema>;

export const sizeSchema = z.enum(['small', 'medium', 'large', 'xl', 'custom']);
export type SizeValue = z.infer<typeof sizeSchema>;

export const illuminationTypeSchema = z.enum(['none', 'halo', 'face', 'edge']);
export type IlluminationTypeValue = z.infer<typeof illuminationTypeSchema>;

export const lightColourSchema = z.enum(['bright_white', 'warm_white', 'rgb']);
export type LightColourValue = z.infer<typeof lightColourSchema>;

export const installationTypeSchema = z.enum(['professional', 'diy_template', 'supply_only']);
export type InstallationTypeValue = z.infer<typeof installationTypeSchema>;

export const heightLevelSchema = z.enum(['eye_level', 'standard_shopfront', 'high_level']);
export type HeightLevelValue = z.infer<typeof heightLevelSchema>;

export const wallTypeSchema = z.enum(['wooden_fascia', 'fascia_rebuild', 'brick', 'concrete']);
export type WallTypeValue = z.infer<typeof wallTypeSchema>;

// Panel sign vinyl schemas
export const panelVinylTypeSchema = z.enum(['standard_bw', 'standard_coloured', 'premium_silver', 'premium_gold']);
export type PanelVinylTypeValue = z.infer<typeof panelVinylTypeSchema>;

export const vinylColourSchema = z.enum(['black', 'white', 'red', 'blue', 'green', 'yellow', 'orange', 'purple', 'silver', 'gold']);
export type VinylColourValue = z.infer<typeof vinylColourSchema>;

// Paint colour schema (for paint-based finishes like matte, gloss, powder_coated, wet_painted)
export const paintColourSchema = z.enum([
    'black',
    'white',
    'red',
    'blue',
    'green',
    'yellow',
    'orange',
    'navy',
    'burgundy',
    'grey',
    'ral_custom',
]);
export type PaintColourValue = z.infer<typeof paintColourSchema>;

// Acrylic backing colour schema (for mirrored finishes - gold/silver mirror on acrylic backing)
export const acrylicBackingColourSchema = z.enum([
    'black',
    'white',
    'clear',
    'frosted',
    'red',
    'blue',
    'green',
    'yellow',
    'orange',
]);
export type AcrylicBackingColourValue = z.infer<typeof acrylicBackingColourSchema>;

// Tier material schemas (Gold/Platinum)
export const tierMaterialSchema = z.enum([
    'unpainted',
    'wet_painted',
    'inset_silver',
    'inset_gold',
    'stainless_steel',
    'copper',
    'brass',
]);
export type TierMaterialValue = z.infer<typeof tierMaterialSchema>;

// Design element schemas (for "need help" path)
export const designElementSchema = z.enum(['primary_text', 'logo_icon']);
export type DesignElementValue = z.infer<typeof designElementSchema>;

// Text line type schema (for multi-line sign support)
export const textLineTypeSchema = z.enum(['primary', 'secondary', 'tertiary']);
export type TextLineTypeValue = z.infer<typeof textLineTypeSchema>;

// 3D Preview layout schemas (defined before textLineSchema since it references them)
export const textAlignmentSchema = z.enum(['left', 'center', 'right']);
export type TextAlignmentValue = z.infer<typeof textAlignmentSchema>;

// Horizontal position: left, center, right
export const horizontalPositionSchema = z.enum(['left', 'center', 'right']);
export type HorizontalPositionValue = z.infer<typeof horizontalPositionSchema>;

// Vertical position: top, middle, bottom
export const verticalPositionSchema = z.enum(['top', 'middle', 'bottom']);
export type VerticalPositionValue = z.infer<typeof verticalPositionSchema>;

// Per-line layout position (3x3 grid + fine-tune offsets)
export const textLinePositionSchema = z.object({
    horizontal: horizontalPositionSchema,
    vertical: verticalPositionSchema,
    // Fine-tune offsets (-100 to 100, representing percentage nudge)
    offsetX: z.number().min(-100).max(100).optional(),
    offsetY: z.number().min(-100).max(100).optional(),
});
export type TextLinePositionValue = z.infer<typeof textLinePositionSchema>;

// Layout mode: presets or custom per-line positioning
export const layoutModeSchema = z.enum(['preset', 'custom']);
export type LayoutModeValue = z.infer<typeof layoutModeSchema>;

// Font weight schema (standard CSS font weights)
export const fontWeightSchema = z.enum(['100', '200', '300', '400', '500', '600', '700', '800', '900']);
export type FontWeightValue = z.infer<typeof fontWeightSchema>;

// Individual text line schema (each line has its own finish, size, font, colour, and position)
export const textLineSchema = z.object({
    type: textLineTypeSchema,
    text: z.string().min(1),
    finish: finishSchema.optional(),
    paintColour: paintColourSchema.optional(), // Per-line paint colour (for paint-based finishes)
    customRalCode: z.string().optional(), // Per-line custom RAL code
    acrylicBackingColour: acrylicBackingColourSchema.optional(), // Per-line acrylic backing colour (for mirrored finishes)
    size: sizeSchema.optional(),
    customSizeMm: z.number().int().min(50).max(1500).optional(),
    fontFamily: z.string().optional(), // Per-line Google Font family name
    fontWeight: fontWeightSchema.optional(), // Per-line font weight (100-900)
    // Custom position for this line (used when layoutMode is 'custom')
    position: textLinePositionSchema.optional(),
    // Display order (0 = first/top, higher = lower in stack)
    order: z.number().int().min(0).optional(),
});
export type TextLine = z.infer<typeof textLineSchema>;

export const textLayoutPresetSchema = z.enum([
    'stacked_center',      // All lines centered, stacked vertically (default)
    'stacked_left',        // All lines left-aligned, stacked vertically
    'stacked_right',       // All lines right-aligned, stacked vertically
    'primary_center_secondary_left', // Primary centered, secondary/tertiary left
    'primary_center_secondary_right', // Primary centered, secondary/tertiary right
    'primary_left_secondary_right',   // Primary left, secondary/tertiary right
    'primary_large_secondary_below',  // Primary large, secondary smaller below
]);
export type TextLayoutPresetValue = z.infer<typeof textLayoutPresetSchema>;

export const installationDetailsSchema = z.object({
    type: installationTypeSchema,
    postcode: z.string().optional(),
    heightLevel: heightLevelSchema.optional(),
    wallType: wallTypeSchema.optional(),
});

export type InstallationDetails = z.infer<typeof installationDetailsSchema>;

// =============================================================================
// WIZARD CONFIG (Extended)
// =============================================================================

export const wizardConfigSchema = z.object({
    // Core journey
    use_case: z.enum([
        'shopfront_exterior',
        'decor_feature',
        'not_sure',
        'interior_wall',
        'window_glass',
        'wayfinding',
        'point_of_sale',
    ]),
    product_type: z.string().optional(),

    // New UX flow fields
    designSource: designSourceSchema.optional(),
    designElement: designElementSchema.optional(), // Primary Text or Logo/Icon
    uploadedAssetUrl: z.string().optional(), // URL to uploaded design/logo
    presence: presenceSchema.optional(),
    tierMaterial: tierMaterialSchema.optional(), // Gold/Platinum tier material

    // Multi-line text support (each line has its own finish, size, and font)
    textLines: z.array(textLineSchema).optional(),
    currentTextLineIndex: z.number().int().min(0).optional(), // Which line is being configured

    // 3D Preview layout options
    layoutMode: layoutModeSchema.optional(), // 'preset' or 'custom' positioning
    textLayoutPreset: textLayoutPresetSchema.optional(), // Layout preset for multi-line signs

    // Legacy single-line fields (kept for backward compatibility)
    finish: finishSchema.optional(),
    paintColour: paintColourSchema.optional(), // Colour for paint-based finishes
    customRalCode: z.string().optional(), // Custom RAL code when paintColour is 'ral_custom'
    acrylicBackingColour: acrylicBackingColourSchema.optional(), // Acrylic backing colour for mirrored finishes
    textContent: z.string().optional(),
    fontFamily: z.string().optional(), // Global fallback Google Font family name
    fontWeight: fontWeightSchema.optional(), // Global fallback font weight
    size: sizeSchema.optional(),
    customSizeMm: z.number().int().min(50).max(1500).optional(),

    illuminationType: illuminationTypeSchema.optional(),
    lightColour: lightColourSchema.optional(),
    installation: installationDetailsSchema.optional(),

    // Panel sign vinyl fields
    panelVinylType: panelVinylTypeSchema.optional(),
    vinylColour: vinylColourSchema.optional(),

    // Legacy fields (for backward compatibility with pricing engine)
    width_mm: z.number().positive().optional(),
    height_mm: z.number().positive().optional(),
    panel_material: z.string().optional(),
    panel_finish: z.string().optional(),
    letter_type: z.string().optional(),
    letter_height_mm: z.number().int().min(50).max(1000).optional(),
    letter_qty: z.number().int().min(1).optional(),
    letter_finish: z.string().optional(),
    illuminated: z.boolean().optional(),
    colour_preference: z.string().optional(),
    text_content: z.string().optional(),
});

export type WizardConfig = z.infer<typeof wizardConfigSchema>;
