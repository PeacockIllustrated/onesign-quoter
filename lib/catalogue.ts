/**
 * Product Catalogue
 *
 * Defines use-cases, product types, and configurable options
 * for the kiosk customer journey.
 */

export type UseCase =
    | 'shopfront_exterior'
    | 'decor_feature'
    | 'not_sure'
    | 'interior_wall'
    | 'window_glass'
    | 'wayfinding'
    | 'point_of_sale';

export interface UseCaseOption {
    id: UseCase;
    label: string;
    description: string;
    icon: string; // lucide icon name
    productTypes: ProductType[];
}

export interface ProductType {
    id: string;
    label: string;
    description: string;
    icon: string;
    hasPanel: boolean;
    hasLetters: boolean;
    hasAperture: boolean;
    hasIllumination: boolean;
}

export interface DimensionPreset {
    label: string;
    width_mm: number;
    height_mm: number;
}

// =============================================================================
// USE CASES
// =============================================================================

export const USE_CASES: UseCaseOption[] = [
    {
        id: 'shopfront_exterior',
        label: 'shopfront exterior',
        description: 'fascia signs, projecting signs, and 3D letters for your storefront',
        icon: 'Store',
        productTypes: [
            {
                id: 'individual_letters',
                label: '3D letters',
                description: 'standalone 3D letters fixed directly to your building',
                icon: 'Type',
                hasPanel: false,
                hasLetters: true,
                hasAperture: false,
                hasIllumination: true,
            },
            {
                id: 'panel_sign',
                label: 'panel sign',
                description: 'flat panel with vinyl graphics or lettering',
                icon: 'RectangleHorizontal',
                hasPanel: true,
                hasLetters: false,
                hasAperture: false,
                hasIllumination: false,
            },
            {
                id: 'panel_with_letters',
                label: 'panel with 3D letters',
                description: 'flat panel with built-up 3D letters mounted on top',
                icon: 'Layers',
                hasPanel: true,
                hasLetters: true,
                hasAperture: false,
                hasIllumination: true,
            },
            {
                id: 'projecting_sign',
                label: 'projecting sign',
                description: 'blade sign mounted perpendicular to your building',
                icon: 'ArrowRightFromLine',
                hasPanel: true,
                hasLetters: true,
                hasAperture: false,
                hasIllumination: true,
            },
            {
                id: 'aperture_sign',
                label: 'aperture cut sign',
                description: 'letters cut out of a panel with optional backlighting',
                icon: 'ScanLine',
                hasPanel: true,
                hasLetters: true,
                hasAperture: true,
                hasIllumination: true,
            },
        ],
    },
    {
        id: 'interior_wall',
        label: 'interior wall sign',
        description: 'reception signs, feature walls, and internal branding',
        icon: 'Building2',
        productTypes: [
            {
                id: 'reception_sign',
                label: 'reception sign',
                description: 'branded wall sign for your reception or lobby area',
                icon: 'RectangleHorizontal',
                hasPanel: true,
                hasLetters: true,
                hasAperture: false,
                hasIllumination: true,
            },
            {
                id: 'feature_wall',
                label: 'feature wall',
                description: 'large-scale branded feature wall installation',
                icon: 'LayoutGrid',
                hasPanel: true,
                hasLetters: true,
                hasAperture: false,
                hasIllumination: true,
            },
            {
                id: 'aperture_sign',
                label: 'aperture cut sign',
                description: 'letters cut out of a panel with optional backlighting',
                icon: 'ScanLine',
                hasPanel: true,
                hasLetters: true,
                hasAperture: true,
                hasIllumination: true,
            },
        ],
    },
    {
        id: 'window_glass',
        label: 'window / glass',
        description: 'window graphics, frosted vinyl, and glass manifestations',
        icon: 'Square',
        productTypes: [
            {
                id: 'window_graphics',
                label: 'window graphics',
                description: 'printed or cut vinyl for window displays',
                icon: 'Image',
                hasPanel: false,
                hasLetters: false,
                hasAperture: false,
                hasIllumination: false,
            },
            {
                id: 'frosted_vinyl',
                label: 'frosted vinyl',
                description: 'privacy film with optional cut designs',
                icon: 'Snowflake',
                hasPanel: false,
                hasLetters: false,
                hasAperture: false,
                hasIllumination: false,
            },
        ],
    },
    {
        id: 'wayfinding',
        label: 'wayfinding',
        description: 'directional signs, room identification, and navigation systems',
        icon: 'Signpost',
        productTypes: [
            {
                id: 'directional_sign',
                label: 'directional sign',
                description: 'navigation and directional signage',
                icon: 'ArrowUpRight',
                hasPanel: true,
                hasLetters: true,
                hasAperture: false,
                hasIllumination: false,
            },
            {
                id: 'room_sign',
                label: 'room identification',
                description: 'door signs and room name plates',
                icon: 'DoorOpen',
                hasPanel: true,
                hasLetters: true,
                hasAperture: false,
                hasIllumination: false,
            },
        ],
    },
    {
        id: 'point_of_sale',
        label: 'point of sale',
        description: 'counter displays, promotional stands, and retail signage',
        icon: 'ShoppingBag',
        productTypes: [
            {
                id: 'counter_display',
                label: 'counter display',
                description: 'point of sale displays and promotional stands',
                icon: 'Presentation',
                hasPanel: true,
                hasLetters: false,
                hasAperture: false,
                hasIllumination: false,
            },
            {
                id: 'promotional_stand',
                label: 'promotional stand',
                description: 'freestanding promotional displays',
                icon: 'Flag',
                hasPanel: true,
                hasLetters: false,
                hasAperture: false,
                hasIllumination: false,
            },
        ],
    },
    {
        id: 'decor_feature',
        label: 'decor / feature piece',
        description: 'statement signage for specific industries or feature installations',
        icon: 'Sparkles',
        productTypes: [
            {
                id: 'feature_sign',
                label: 'feature sign',
                description: 'bespoke statement piece for your space',
                icon: 'Star',
                hasPanel: true,
                hasLetters: true,
                hasAperture: false,
                hasIllumination: true,
            },
        ],
    },
    {
        id: 'not_sure',
        label: 'not sure - guide me',
        description: 'tell us what you want to achieve and we\'ll recommend the best solution',
        icon: 'HelpCircle',
        productTypes: [],
    },
];

// =============================================================================
// DIMENSION PRESETS (by product type)
// =============================================================================

export const DIMENSION_PRESETS: Record<string, DimensionPreset[]> = {
    fascia_panel: [
        { label: 'small (1.2m x 0.6m)', width_mm: 1200, height_mm: 600 },
        { label: 'medium (2.4m x 0.8m)', width_mm: 2400, height_mm: 800 },
        { label: 'large (3.6m x 1.0m)', width_mm: 3600, height_mm: 1000 },
        { label: 'extra large (5.0m x 1.2m)', width_mm: 5000, height_mm: 1200 },
    ],
    individual_letters: [
        { label: 'small (150mm high)', width_mm: 2000, height_mm: 150 },
        { label: 'medium (300mm high)', width_mm: 3000, height_mm: 300 },
        { label: 'large (500mm high)', width_mm: 4000, height_mm: 500 },
    ],
    lightbox: [
        { label: 'small (1.2m x 0.6m)', width_mm: 1200, height_mm: 600 },
        { label: 'medium (2.4m x 0.8m)', width_mm: 2400, height_mm: 800 },
        { label: 'large (3.0m x 1.0m)', width_mm: 3000, height_mm: 1000 },
    ],
    reception_sign: [
        { label: 'compact (1.0m x 0.5m)', width_mm: 1000, height_mm: 500 },
        { label: 'standard (1.5m x 0.8m)', width_mm: 1500, height_mm: 800 },
        { label: 'large (2.0m x 1.0m)', width_mm: 2000, height_mm: 1000 },
    ],
    wayfinding: [
        { label: 'a4 (297mm x 210mm)', width_mm: 297, height_mm: 210 },
        { label: 'a3 (420mm x 297mm)', width_mm: 420, height_mm: 297 },
        { label: 'a2 (594mm x 420mm)', width_mm: 594, height_mm: 420 },
    ],
};

// =============================================================================
// MATERIAL OPTIONS
// =============================================================================

export const PANEL_MATERIALS = [
    { value: 'Aluminium 2.5mm', label: 'aluminium 2.5mm' },
    { value: 'Aluminium 3mm', label: 'aluminium 3mm' },
];

export const PANEL_FINISHES = [
    { value: 'Powder Coating', label: 'powder coating' },
    { value: 'Wet Spray', label: 'wet spray' },
    { value: 'Vinyl Wrap', label: 'vinyl wrap' },
];

export const LETTER_TYPES = [
    { value: 'Fabricated', label: 'fabricated metal', description: 'premium built-up metal letters' },
    { value: 'Komacel', label: 'komacel (foam)', description: 'lightweight and cost-effective' },
    { value: 'Acrylic', label: 'acrylic', description: 'clean and modern plastic letters' },
];

export const LETTER_FINISHES: Record<string, { value: string; label: string }[]> = {
    Fabricated: [
        { value: 'Unfinished', label: 'unfinished' },
        { value: 'Powder Coated', label: 'powder coated' },
        { value: 'Wet Paint', label: 'wet paint' },
    ],
    Komacel: [
        { value: 'Unfinished', label: 'unfinished' },
        { value: 'Face Fitted', label: 'face fitted' },
        { value: 'Rim And Return', label: 'rim and return' },
    ],
    Acrylic: [
        { value: 'Unfinished', label: 'unfinished' },
        { value: 'Face Fitted', label: 'face fitted' },
        { value: 'Rim And Return', label: 'rim and return' },
    ],
};

export const LETTER_HEIGHTS = [
    { value: 50, label: '50mm' },
    { value: 100, label: '100mm' },
    { value: 150, label: '150mm' },
    { value: 200, label: '200mm' },
    { value: 250, label: '250mm' },
    { value: 300, label: '300mm' },
    { value: 350, label: '350mm' },
    { value: 400, label: '400mm' },
    { value: 450, label: '450mm' },
    { value: 500, label: '500mm' },
    { value: 550, label: '550mm' },
    { value: 600, label: '600mm' },
    { value: 650, label: '650mm' },
    { value: 700, label: '700mm' },
    { value: 750, label: '750mm' },
    { value: 800, label: '800mm' },
    { value: 850, label: '850mm' },
    { value: 900, label: '900mm' },
    { value: 950, label: '950mm' },
    { value: 1000, label: '1000mm' },
];

// =============================================================================
// HELPERS
// =============================================================================

export function getUseCaseById(id: UseCase): UseCaseOption | undefined {
    return USE_CASES.find(uc => uc.id === id);
}

export function getProductType(useCaseId: UseCase, productTypeId: string): ProductType | undefined {
    const useCase = getUseCaseById(useCaseId);
    return useCase?.productTypes.find(pt => pt.id === productTypeId);
}

export function getPresetsForProduct(productTypeId: string): DimensionPreset[] {
    return DIMENSION_PRESETS[productTypeId] || [];
}

// =============================================================================
// DESIGN SOURCES (New UX Flow)
// =============================================================================

export type DesignSource = 'have_design' | 'have_logo' | 'need_help';

export interface DesignSourceOption {
    id: DesignSource;
    label: string;
    description: string;
    icon: string;
    skipsLetterConfig: boolean;
}

export const DESIGN_SOURCES: DesignSourceOption[] = [
    {
        id: 'have_design',
        label: 'I have a design for my sign',
        description: 'Upload your finished artwork and we\'ll quote it',
        icon: 'FileImage',
        skipsLetterConfig: true,
    },
    {
        id: 'have_logo',
        label: 'I have just my logo / branding',
        description: 'We\'ll help you turn your logo into a sign',
        icon: 'Image',
        skipsLetterConfig: false,
    },
    {
        id: 'need_help',
        label: 'I need help designing',
        description: 'Tell us what you want and we\'ll create it',
        icon: 'Wand2',
        skipsLetterConfig: false,
    },
];

// =============================================================================
// DESIGN ELEMENTS (for "need help" path)
// =============================================================================

export type DesignElement = 'primary_text' | 'logo_icon';

export interface DesignElementOption {
    id: DesignElement;
    label: string;
    description: string;
    icon: string;
    requiresUpload: boolean;
}

export const DESIGN_ELEMENTS: DesignElementOption[] = [
    {
        id: 'primary_text',
        label: 'Primary Text',
        description: 'The main text for your sign',
        icon: 'Type',
        requiresUpload: false,
    },
    {
        id: 'logo_icon',
        label: 'Logo / Icon',
        description: 'Upload your logo or icon',
        icon: 'Image',
        requiresUpload: true,
    },
];

export function getDesignElementById(id: DesignElement): DesignElementOption | undefined {
    return DESIGN_ELEMENTS.find(de => de.id === id);
}

// =============================================================================
// PRESENCE LEVELS (Abstracted Size)
// =============================================================================

export type Presence = 'subtle' | 'standard' | 'bold' | 'statement';

export interface PresenceOption {
    id: Presence;
    label: string;
    tierName: string; // Bronze, Silver, Gold, Platinum
    description: string;
    badge?: string;
    heightMm: number; // Internal mapping
}

export const PRESENCE_LEVELS: PresenceOption[] = [
    {
        id: 'subtle',
        label: 'Subtle',
        tierName: 'Bronze',
        description: 'Understated and refined',
        heightMm: 100,
    },
    {
        id: 'standard',
        label: 'Standard',
        tierName: 'Silver',
        description: 'Clear visibility from the street',
        badge: 'Most popular',
        heightMm: 300,
    },
    {
        id: 'bold',
        label: 'Bold',
        tierName: 'Gold',
        description: 'Maximum visual impact',
        heightMm: 500,
    },
    {
        id: 'statement',
        label: 'Statement Piece',
        tierName: 'Platinum',
        description: 'Can\'t miss it',
        badge: 'Premium',
        heightMm: 750,
    },
];

// =============================================================================
// TIER MATERIALS (Gold/Platinum only)
// =============================================================================

export type TierId = 'bronze' | 'silver' | 'gold' | 'platinum';

export type TierMaterialId =
    | 'unpainted'
    | 'wet_painted'
    | 'inset_silver'
    | 'inset_gold'
    | 'stainless_steel'
    | 'copper'
    | 'brass';

export interface TierMaterialOption {
    id: TierMaterialId;
    label: string;
    description: string;
    tier: TierId;
    engineCode: string;
    badge?: string;
}

// Gold tier materials (shown when presence = 'bold')
export const GOLD_TIER_MATERIALS: TierMaterialOption[] = [
    {
        id: 'unpainted',
        label: 'Unpainted',
        description: 'Raw material finish',
        tier: 'gold',
        engineCode: 'Unfinished',
    },
    {
        id: 'wet_painted',
        label: 'Wet Painted',
        description: 'Custom colour matching',
        tier: 'gold',
        engineCode: 'Wet Paint',
    },
    {
        id: 'inset_silver',
        label: 'Inset Mirrored Silver',
        description: 'Two-tone with silver mirror inset',
        tier: 'gold',
        engineCode: 'Face Fitted',
        badge: 'Premium',
    },
    {
        id: 'inset_gold',
        label: 'Inset Mirrored Gold',
        description: 'Two-tone with gold mirror inset',
        tier: 'gold',
        engineCode: 'Face Fitted',
        badge: 'Premium',
    },
];

// Platinum tier materials (shown when presence = 'statement')
export const PLATINUM_TIER_MATERIALS: TierMaterialOption[] = [
    {
        id: 'stainless_steel',
        label: 'Stainless Steel',
        description: 'Industrial premium finish',
        tier: 'platinum',
        engineCode: 'Face Fitted',
        badge: 'Premium',
    },
    {
        id: 'copper',
        label: 'Copper',
        description: 'Warm metallic tone',
        tier: 'platinum',
        engineCode: 'Face Fitted',
        badge: 'Premium',
    },
    {
        id: 'brass',
        label: 'Brass',
        description: 'Traditional golden metallic',
        tier: 'platinum',
        engineCode: 'Face Fitted',
        badge: 'Premium',
    },
];

/**
 * Get materials for a given presence/tier
 * Returns empty array for Bronze (subtle) and Silver (standard)
 */
export function getMaterialsForPresence(presence: Presence): TierMaterialOption[] {
    if (presence === 'bold') return GOLD_TIER_MATERIALS;
    if (presence === 'statement') return PLATINUM_TIER_MATERIALS;
    return []; // Bronze/Silver don't have material selection
}

/**
 * Check if a presence level requires material selection
 */
export function presenceRequiresMaterial(presence: Presence): boolean {
    return presence === 'bold' || presence === 'statement';
}

/**
 * Get a tier material option by ID
 */
export function getTierMaterialById(id: TierMaterialId): TierMaterialOption | undefined {
    return [...GOLD_TIER_MATERIALS, ...PLATINUM_TIER_MATERIALS].find(m => m.id === id);
}

/**
 * Map tier material to engine finish code
 */
export function tierMaterialToEngineCode(materialId: TierMaterialId): string {
    const material = getTierMaterialById(materialId);
    return material?.engineCode ?? 'Powder Coated';
}

// =============================================================================
// FINISHES (Customer-Friendly)
// =============================================================================

export type FinishId =
    | 'matte'
    | 'gloss'
    | 'mirrored_gold'
    | 'mirrored_silver'
    | 'brushed'
    | 'unpainted'
    | 'powder_coated'
    | 'wet_painted'
    | 'copper'
    | 'brass'
    | 'stainless_steel'
    | 'inset_silver'
    | 'inset_gold';

export interface FinishOption {
    id: FinishId;
    label: string;
    description: string;
    badge?: string;
    engineCode: string; // Maps to pricing engine
}

export const FINISHES: FinishOption[] = [
    {
        id: 'matte',
        label: 'Matte',
        description: 'Flat, modern look',
        badge: 'Most popular',
        engineCode: 'Powder Coated',
    },
    {
        id: 'gloss',
        label: 'Gloss',
        description: 'Shiny, reflective finish',
        engineCode: 'Powder Coated',
    },
    {
        id: 'mirrored_gold',
        label: 'Mirrored Gold',
        description: 'Luxurious gold mirror effect',
        badge: 'Premium',
        engineCode: 'Face Fitted',
    },
    {
        id: 'mirrored_silver',
        label: 'Mirrored Silver',
        description: 'Sleek chrome-like finish',
        engineCode: 'Face Fitted',
    },
    {
        id: 'brushed',
        label: 'Brushed',
        description: 'Industrial textured metal',
        engineCode: 'Unfinished',
    },
    {
        id: 'unpainted',
        label: 'Unpainted',
        description: 'Raw material finish',
        engineCode: 'Unfinished',
    },
    {
        id: 'powder_coated',
        label: 'Powder Coated',
        description: 'Durable colour coating',
        engineCode: 'Powder Coated',
    },
    {
        id: 'wet_painted',
        label: 'Wet Painted',
        description: 'Custom colour matching',
        engineCode: 'Wet Paint',
    },
    {
        id: 'copper',
        label: 'Copper',
        description: 'Warm metallic tone',
        badge: 'Premium',
        engineCode: 'Face Fitted',
    },
    {
        id: 'brass',
        label: 'Brass',
        description: 'Traditional golden metallic',
        badge: 'Premium',
        engineCode: 'Face Fitted',
    },
    {
        id: 'stainless_steel',
        label: 'Stainless Steel',
        description: 'Industrial premium metal',
        badge: 'Premium',
        engineCode: 'Face Fitted',
    },
    {
        id: 'inset_silver',
        label: 'Inset Mirrored Silver',
        description: 'Two-tone with silver inset detail',
        badge: 'Premium',
        engineCode: 'Face Fitted',
    },
    {
        id: 'inset_gold',
        label: 'Inset Mirrored Gold',
        description: 'Two-tone with gold inset detail',
        badge: 'Premium',
        engineCode: 'Face Fitted',
    },
];

// =============================================================================
// FINISHES BY TIER (Mind Map alignment)
// =============================================================================

/**
 * Maps presence tier to available finishes.
 * Based on mind map structure where each tier has specific finish options.
 */
export const FINISHES_BY_TIER: Record<Presence, FinishId[]> = {
    subtle: ['mirrored_gold', 'matte', 'gloss', 'mirrored_silver'],
    standard: ['unpainted', 'brushed', 'powder_coated', 'wet_painted', 'mirrored_silver', 'mirrored_gold'],
    bold: ['unpainted', 'wet_painted', 'inset_silver', 'inset_gold'],
    statement: ['stainless_steel', 'copper', 'brass'],
};

/**
 * Get finishes available for a given presence/tier
 */
export function getFinishesForPresence(presence: Presence): FinishOption[] {
    const finishIds = FINISHES_BY_TIER[presence] || [];
    return finishIds.map(id => getFinishById(id)).filter((f): f is FinishOption => f !== undefined);
}

// =============================================================================
// TEXT LINE TYPES (Multi-line sign support)
// =============================================================================

export type TextLineType = 'primary' | 'secondary' | 'tertiary';

export interface TextLineTypeOption {
    id: TextLineType;
    label: string;
    description: string;
    icon: string;
}

export const TEXT_LINE_TYPES: TextLineTypeOption[] = [
    {
        id: 'primary',
        label: 'Primary Text',
        description: 'Main business name or headline',
        icon: 'Type',
    },
    {
        id: 'secondary',
        label: 'Secondary Text',
        description: 'Tagline, services, or subtitle',
        icon: 'TextCursor',
    },
    {
        id: 'tertiary',
        label: 'Tertiary Text',
        description: 'Opening hours, contact info, or details',
        icon: 'AlignLeft',
    },
];

export function getTextLineTypeById(id: TextLineType): TextLineTypeOption | undefined {
    return TEXT_LINE_TYPES.find(t => t.id === id);
}

// =============================================================================
// SIZE OPTIONS
// =============================================================================

export type SizeId = 'small' | 'medium' | 'large' | 'xl' | 'custom';

export interface SizeOption {
    id: SizeId;
    label: string;
    description: string;
    heightMm: number | null; // null for custom
    badge?: string;
}

export const SIZES: SizeOption[] = [
    {
        id: 'small',
        label: 'Small',
        description: '100mm letter height',
        heightMm: 100,
    },
    {
        id: 'medium',
        label: 'Medium',
        description: '300mm letter height',
        badge: 'Most popular',
        heightMm: 300,
    },
    {
        id: 'large',
        label: 'Large',
        description: '500mm letter height',
        heightMm: 500,
    },
    {
        id: 'xl',
        label: 'Extra Large',
        description: '750mm letter height',
        heightMm: 750,
    },
    {
        id: 'custom',
        label: 'Custom',
        description: 'Specify your own size',
        heightMm: null,
    },
];

// =============================================================================
// ILLUMINATION
// =============================================================================

export type IlluminationType = 'none' | 'halo' | 'face' | 'edge';

export interface IlluminationOption {
    id: IlluminationType;
    label: string;
    description: string;
    badge?: string;
    requiresColour: boolean;
}

export const ILLUMINATION_TYPES: IlluminationOption[] = [
    {
        id: 'none',
        label: 'No illumination',
        description: 'Non-lit sign',
        requiresColour: false,
    },
    {
        id: 'halo',
        label: 'Halo glow',
        description: 'Backlit effect creating a soft glow',
        badge: 'Most popular',
        requiresColour: true,
    },
    {
        id: 'face',
        label: 'Face illumination',
        description: 'Front-facing bright letters',
        requiresColour: true,
    },
    {
        id: 'edge',
        label: 'Edge / accent',
        description: 'Rim lighting around edges',
        requiresColour: true,
    },
];

export type LightColour = 'bright_white' | 'warm_white' | 'rgb';

export interface LightColourOption {
    id: LightColour;
    label: string;
    description: string;
    badge?: string;
}

export const LIGHT_COLOURS: LightColourOption[] = [
    {
        id: 'bright_white',
        label: 'Bright White',
        description: 'Clean, crisp daylight tone',
        badge: 'Most popular',
    },
    {
        id: 'warm_white',
        label: 'Warm White',
        description: 'Soft, inviting amber tone',
    },
    {
        id: 'rgb',
        label: 'RGB / Colour Changing',
        description: 'Full colour control',
        badge: 'Premium',
    },
];

// =============================================================================
// INSTALLATION OPTIONS
// =============================================================================

export type InstallationType = 'professional' | 'diy_template' | 'supply_only';

export interface InstallationOption {
    id: InstallationType;
    label: string;
    description: string;
    badge?: string;
    requiresLocation: boolean;
}

export const INSTALLATION_OPTIONS: InstallationOption[] = [
    {
        id: 'professional',
        label: 'Installed by Onesign & Digital',
        description: 'We handle everything from delivery to fitting',
        badge: 'Recommended',
        requiresLocation: true,
    },
    {
        id: 'diy_template',
        label: 'DIY: Delivered with template',
        description: 'We provide full installation guide and template',
        requiresLocation: false,
    },
    {
        id: 'supply_only',
        label: 'Supply only (collection)',
        description: 'Collect from our workshop',
        requiresLocation: false,
    },
];

export type HeightLevel = 'eye_level' | 'standard_shopfront' | 'high_level';

export interface HeightLevelOption {
    id: HeightLevel;
    label: string;
    description: string;
    badge?: string;
}

export const HEIGHT_LEVELS: HeightLevelOption[] = [
    {
        id: 'eye_level',
        label: 'Eye-level',
        description: 'Standard mounting height',
        badge: 'Most common',
    },
    {
        id: 'standard_shopfront',
        label: 'Standard shopfront',
        description: 'Fascia-level mounting',
    },
    {
        id: 'high_level',
        label: 'High-level',
        description: 'Requires scaffold or MEWP',
    },
];

export type WallType = 'wooden_fascia' | 'fascia_rebuild' | 'brick' | 'concrete';

export interface WallTypeOption {
    id: WallType;
    label: string;
    description: string;
    badge?: string;
}

export const WALL_TYPES: WallTypeOption[] = [
    {
        id: 'wooden_fascia',
        label: 'Wooden fascia',
        description: 'Standard fascia board',
        badge: 'Most common',
    },
    {
        id: 'fascia_rebuild',
        label: 'My fascia is rotten',
        description: 'We\'ll build a new one',
    },
    {
        id: 'brick',
        label: 'Brick wall',
        description: 'Masonry fixing required',
    },
    {
        id: 'concrete',
        label: 'Concrete wall',
        description: 'Heavy-duty fixing required',
    },
];

// =============================================================================
// HELPERS (Extended)
// =============================================================================

export function getDesignSourceById(id: DesignSource): DesignSourceOption | undefined {
    return DESIGN_SOURCES.find(ds => ds.id === id);
}

export function getPresenceById(id: Presence): PresenceOption | undefined {
    return PRESENCE_LEVELS.find(p => p.id === id);
}

export function getFinishById(id: FinishId): FinishOption | undefined {
    return FINISHES.find(f => f.id === id);
}

/**
 * Paint-based finishes that require a colour selection.
 * Metal finishes (mirrored, brushed, copper, brass, etc.) have inherent colours.
 */
export const PAINT_FINISHES: FinishId[] = ['matte', 'gloss', 'powder_coated', 'wet_painted'];

/**
 * Check if a finish requires colour selection
 */
export function finishRequiresColour(finishId: FinishId): boolean {
    return PAINT_FINISHES.includes(finishId);
}

// =============================================================================
// PAINT COLOURS (for paint-based finishes)
// =============================================================================

export type PaintColourId =
    | 'black'
    | 'white'
    | 'red'
    | 'blue'
    | 'green'
    | 'yellow'
    | 'orange'
    | 'navy'
    | 'burgundy'
    | 'grey'
    | 'ral_custom';

export interface PaintColourOption {
    id: PaintColourId;
    label: string;
    hex: string;
    description?: string;
    badge?: string;
}

export const PAINT_COLOURS: PaintColourOption[] = [
    { id: 'black', label: 'Black', hex: '#1a1a1a', badge: 'Most popular' },
    { id: 'white', label: 'White', hex: '#FFFFFF' },
    { id: 'grey', label: 'Grey', hex: '#6B7280' },
    { id: 'navy', label: 'Navy Blue', hex: '#1E3A5F' },
    { id: 'blue', label: 'Blue', hex: '#2563EB' },
    { id: 'red', label: 'Red', hex: '#DC2626' },
    { id: 'burgundy', label: 'Burgundy', hex: '#722F37' },
    { id: 'green', label: 'Green', hex: '#16A34A' },
    { id: 'yellow', label: 'Yellow', hex: '#EAB308' },
    { id: 'orange', label: 'Orange', hex: '#EA580C' },
    { id: 'ral_custom', label: 'Custom RAL Colour', hex: '#888888', description: 'Specify any RAL code', badge: 'Custom' },
];

export function getPaintColourById(id: PaintColourId): PaintColourOption | undefined {
    return PAINT_COLOURS.find(c => c.id === id);
}

// =============================================================================
// ACRYLIC BACKING COLOURS (for mirrored finishes)
// =============================================================================

export type AcrylicBackingColourId =
    | 'black'
    | 'white'
    | 'clear'
    | 'frosted'
    | 'red'
    | 'blue'
    | 'green'
    | 'yellow'
    | 'orange';

export interface AcrylicBackingColourOption {
    id: AcrylicBackingColourId;
    label: string;
    hex: string;
    description?: string;
    badge?: string;
    opacity: number; // 1.0 = solid, 0.0 = transparent
}

export const ACRYLIC_BACKING_COLOURS: AcrylicBackingColourOption[] = [
    { id: 'black', label: 'Black', hex: '#1a1a1a', badge: 'Most popular', opacity: 1.0 },
    { id: 'white', label: 'White', hex: '#FFFFFF', opacity: 1.0 },
    { id: 'clear', label: 'Clear', hex: '#E8F4F8', description: 'Transparent acrylic', opacity: 0.3 },
    { id: 'frosted', label: 'Frosted', hex: '#F5F5F5', description: 'Semi-transparent', opacity: 0.7 },
    { id: 'red', label: 'Red', hex: '#DC2626', opacity: 1.0 },
    { id: 'blue', label: 'Blue', hex: '#2563EB', opacity: 1.0 },
    { id: 'green', label: 'Green', hex: '#16A34A', opacity: 1.0 },
    { id: 'yellow', label: 'Yellow', hex: '#EAB308', opacity: 1.0 },
    { id: 'orange', label: 'Orange', hex: '#EA580C', opacity: 1.0 },
];

export function getAcrylicBackingColourById(id: AcrylicBackingColourId): AcrylicBackingColourOption | undefined {
    return ACRYLIC_BACKING_COLOURS.find(c => c.id === id);
}

/**
 * Mirrored finishes that require acrylic backing colour selection.
 * These finishes have a thin mirrored layer on top of an acrylic base.
 */
export const MIRRORED_FINISHES: FinishId[] = ['mirrored_gold', 'mirrored_silver'];

/**
 * Check if a finish is a mirrored finish requiring acrylic backing
 */
export function finishIsMirrored(finishId: FinishId): boolean {
    return MIRRORED_FINISHES.includes(finishId);
}

export function getSizeById(id: SizeId): SizeOption | undefined {
    return SIZES.find(s => s.id === id);
}

export function getIlluminationById(id: IlluminationType): IlluminationOption | undefined {
    return ILLUMINATION_TYPES.find(i => i.id === id);
}

export function getLightColourById(id: LightColour): LightColourOption | undefined {
    return LIGHT_COLOURS.find(c => c.id === id);
}

export function getInstallationById(id: InstallationType): InstallationOption | undefined {
    return INSTALLATION_OPTIONS.find(i => i.id === id);
}

/**
 * Convert presence level to height in mm
 */
export function presenceToHeightMm(presence: Presence): number {
    const option = getPresenceById(presence);
    return option?.heightMm ?? 300; // Default to standard
}

/**
 * Convert size option to height in mm
 */
export function sizeToHeightMm(size: SizeId, customMm?: number): number {
    if (size === 'custom' && customMm) {
        return customMm;
    }
    const option = getSizeById(size);
    return option?.heightMm ?? 300; // Default to medium
}

/**
 * Convert finish to engine code
 */
export function finishToEngineCode(finish: FinishId): string {
    const option = getFinishById(finish);
    return option?.engineCode ?? 'Powder Coated';
}

// =============================================================================
// PANEL SIGN VINYL CONFIGURATION
// =============================================================================

export type PanelVinylTypeId = 'standard_bw' | 'standard_coloured' | 'premium_silver' | 'premium_gold';

export interface PanelVinylTypeOption {
    id: PanelVinylTypeId;
    label: string;
    description: string;
    category: 'budget' | 'premium';
    colours: VinylColourId[];
    badge?: string;
}

export const PANEL_VINYL_TYPES: PanelVinylTypeOption[] = [
    {
        id: 'standard_bw',
        label: 'Black or White',
        description: 'Classic monochrome vinyl',
        category: 'budget',
        colours: ['black', 'white'],
        badge: 'Budget Friendly',
    },
    {
        id: 'standard_coloured',
        label: 'Coloured',
        description: 'Choose from a range of vibrant colours',
        category: 'budget',
        colours: ['red', 'blue', 'green', 'yellow', 'orange', 'purple'],
        badge: 'Budget Friendly',
    },
    {
        id: 'premium_silver',
        label: 'Mirrored Silver',
        description: 'Sleek chrome-like mirror finish',
        category: 'premium',
        colours: ['silver'],
        badge: 'Premium',
    },
    {
        id: 'premium_gold',
        label: 'Mirrored Gold',
        description: 'Luxurious gold mirror effect',
        category: 'premium',
        colours: ['gold'],
        badge: 'Premium',
    },
];

export type VinylColourId = 'black' | 'white' | 'red' | 'blue' | 'green' | 'yellow' | 'orange' | 'purple' | 'silver' | 'gold';

export interface VinylColourOption {
    id: VinylColourId;
    label: string;
    hex: string;
}

export const VINYL_COLOURS: Record<VinylColourId, VinylColourOption> = {
    black: { id: 'black', label: 'Black', hex: '#000000' },
    white: { id: 'white', label: 'White', hex: '#FFFFFF' },
    red: { id: 'red', label: 'Red', hex: '#E53935' },
    blue: { id: 'blue', label: 'Blue', hex: '#1E88E5' },
    green: { id: 'green', label: 'Green', hex: '#43A047' },
    yellow: { id: 'yellow', label: 'Yellow', hex: '#FDD835' },
    orange: { id: 'orange', label: 'Orange', hex: '#FB8C00' },
    purple: { id: 'purple', label: 'Purple', hex: '#8E24AA' },
    silver: { id: 'silver', label: 'Mirrored Silver', hex: '#C0C0C0' },
    gold: { id: 'gold', label: 'Mirrored Gold', hex: '#FFD700' },
};

// =============================================================================
// PANEL VINYL HELPERS
// =============================================================================

export function getPanelVinylTypeById(id: PanelVinylTypeId): PanelVinylTypeOption | undefined {
    return PANEL_VINYL_TYPES.find(v => v.id === id);
}

export function getVinylColourById(id: VinylColourId): VinylColourOption | undefined {
    return VINYL_COLOURS[id];
}

export function getColoursForVinylType(vinylTypeId: PanelVinylTypeId): VinylColourOption[] {
    const vinylType = getPanelVinylTypeById(vinylTypeId);
    if (!vinylType) return [];
    return vinylType.colours.map(colourId => VINYL_COLOURS[colourId]).filter(Boolean);
}

export function getBudgetVinylTypes(): PanelVinylTypeOption[] {
    return PANEL_VINYL_TYPES.filter(v => v.category === 'budget');
}

export function getPremiumVinylTypes(): PanelVinylTypeOption[] {
    return PANEL_VINYL_TYPES.filter(v => v.category === 'premium');
}

/**
 * Map panel vinyl type to engine panel_finish code
 */
export function vinylTypeToEnginePanelFinish(vinylTypeId: PanelVinylTypeId): string {
    switch (vinylTypeId) {
        case 'standard_bw':
        case 'standard_coloured':
            return 'Vinyl Wrap';
        case 'premium_silver':
        case 'premium_gold':
            return 'Vinyl Wrap'; // Premium vinyl still uses vinyl wrap, pricing differentiated elsewhere
        default:
            return 'Vinyl Wrap';
    }
}
