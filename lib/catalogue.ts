/**
 * Product Catalogue
 *
 * Defines use-cases, product types, and configurable options
 * for the kiosk customer journey.
 */

export type UseCase = 'shopfront' | 'office' | 'vehicle' | 'event' | 'other';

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
        id: 'shopfront',
        label: 'shopfront',
        description: 'fascia signs, projecting signs, window graphics and more for retail spaces',
        icon: 'Store',
        productTypes: [
            {
                id: 'fascia_panel',
                label: 'fascia sign',
                description: 'illuminated or non-illuminated panel with raised letters',
                icon: 'RectangleHorizontal',
                hasPanel: true,
                hasLetters: true,
                hasAperture: true,
                hasIllumination: true,
            },
            {
                id: 'individual_letters',
                label: 'individual letters',
                description: 'standalone 3d letters fixed directly to your building',
                icon: 'Type',
                hasPanel: false,
                hasLetters: true,
                hasAperture: false,
                hasIllumination: true,
            },
            {
                id: 'lightbox',
                label: 'lightbox',
                description: 'fully illuminated sign panel with even backlighting',
                icon: 'Lightbulb',
                hasPanel: true,
                hasLetters: false,
                hasAperture: true,
                hasIllumination: true,
            },
        ],
    },
    {
        id: 'office',
        label: 'office',
        description: 'reception signs, wayfinding, and internal branding',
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
                id: 'wayfinding',
                label: 'wayfinding signs',
                description: 'directional and room identification signage',
                icon: 'Signpost',
                hasPanel: true,
                hasLetters: true,
                hasAperture: false,
                hasIllumination: false,
            },
        ],
    },
    {
        id: 'vehicle',
        label: 'vehicle',
        description: 'van wraps, car graphics, and fleet branding',
        icon: 'Truck',
        productTypes: [
            {
                id: 'full_wrap',
                label: 'full vehicle wrap',
                description: 'complete vehicle coverage with printed vinyl',
                icon: 'Car',
                hasPanel: false,
                hasLetters: false,
                hasAperture: false,
                hasIllumination: false,
            },
            {
                id: 'partial_wrap',
                label: 'partial wrap / graphics',
                description: 'logos, contact details, and branding elements',
                icon: 'Palette',
                hasPanel: false,
                hasLetters: false,
                hasAperture: false,
                hasIllumination: false,
            },
        ],
    },
    {
        id: 'event',
        label: 'event / exhibition',
        description: 'banners, displays, and temporary signage',
        icon: 'PartyPopper',
        productTypes: [
            {
                id: 'banner',
                label: 'banner',
                description: 'printed banners for indoor or outdoor events',
                icon: 'Flag',
                hasPanel: false,
                hasLetters: false,
                hasAperture: false,
                hasIllumination: false,
            },
            {
                id: 'display_stand',
                label: 'display stand',
                description: 'pop-up or roller banner display',
                icon: 'PanelTop',
                hasPanel: false,
                hasLetters: false,
                hasAperture: false,
                hasIllumination: false,
            },
        ],
    },
    {
        id: 'other',
        label: 'something else',
        description: 'tell us what you need and we\'ll put together a bespoke quote',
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
        { value: 'Powder Coating', label: 'powder coating' },
        { value: 'Wet Spray', label: 'wet spray' },
        { value: 'Brushed', label: 'brushed' },
        { value: 'Polished', label: 'polished' },
    ],
    Komacel: [
        { value: 'Painted', label: 'painted' },
        { value: 'Vinyl Faced', label: 'vinyl faced' },
    ],
    Acrylic: [
        { value: 'Clear', label: 'clear' },
        { value: 'Opal', label: 'opal' },
        { value: 'Coloured', label: 'coloured' },
    ],
};

export const LETTER_HEIGHTS = [
    { value: 50, label: '50mm' },
    { value: 100, label: '100mm' },
    { value: 150, label: '150mm' },
    { value: 200, label: '200mm' },
    { value: 250, label: '250mm' },
    { value: 300, label: '300mm' },
    { value: 400, label: '400mm' },
    { value: 500, label: '500mm' },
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
