/**
 * Material Map for 3D Sign Visualizer
 *
 * Maps FinishId values from catalogue.ts to PBR material properties
 * for Three.js MeshPhysicalMaterial rendering.
 */

import type { FinishId, PaintColourId, AcrylicBackingColourId } from '@/lib/catalogue';
import { PAINT_COLOURS, finishRequiresColour, ACRYLIC_BACKING_COLOURS, finishIsMirrored } from '@/lib/catalogue';

export interface MaterialDefinition {
    /** Surface roughness (0 = mirror, 1 = matte) */
    roughness: number;
    /** Metalness (0 = dielectric, 1 = metal) */
    metalness: number;
    /** Base color hex */
    color: string;
    /** Environment map reflection intensity */
    envMapIntensity: number;
    /** Clearcoat layer (0-1) for glossy finishes */
    clearcoat?: number;
    /** Clearcoat roughness */
    clearcoatRoughness?: number;
    /** Whether this is a two-tone inset material */
    isTwoTone?: boolean;
    /** Inset face color for two-tone materials */
    insetColor?: string;
}

/**
 * PBR material definitions for all finish options.
 * These values are tuned for realistic appearance under HDR environment lighting.
 */
export const MATERIAL_MAP: Record<FinishId, MaterialDefinition> = {
    // Bronze/Subtle tier finishes
    matte: {
        roughness: 0.95,
        metalness: 0.0,
        color: '#2D2D2D',
        envMapIntensity: 0.1,
    },
    gloss: {
        roughness: 0.05,
        metalness: 0.0,
        color: '#2D2D2D',
        envMapIntensity: 0.6,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
    },
    mirrored_gold: {
        roughness: 0.15,
        metalness: 1.0,
        color: '#FFD700',
        envMapIntensity: 1.8,
    },
    mirrored_silver: {
        roughness: 0.1,
        metalness: 1.0,
        color: '#E8E8E8',
        envMapIntensity: 2.0,
    },

    // Silver/Standard tier finishes
    brushed: {
        roughness: 0.55,
        metalness: 0.85,
        color: '#909090',
        envMapIntensity: 0.8,
        // Note: Would ideally use anisotropic normal map for brushed effect
    },
    unpainted: {
        roughness: 0.7,
        metalness: 0.6,
        color: '#A0A0A0',
        envMapIntensity: 0.4,
    },
    powder_coated: {
        roughness: 0.75,
        metalness: 0.0,
        color: '#333333',
        envMapIntensity: 0.2,
    },
    wet_painted: {
        roughness: 0.25,
        metalness: 0.0,
        color: '#333333',
        envMapIntensity: 0.5,
        clearcoat: 0.8,
        clearcoatRoughness: 0.1,
    },

    // Gold/Bold tier finishes
    inset_silver: {
        roughness: 0.6,
        metalness: 0.3,
        color: '#404040',
        envMapIntensity: 0.5,
        isTwoTone: true,
        insetColor: '#E8E8E8',
    },
    inset_gold: {
        roughness: 0.6,
        metalness: 0.3,
        color: '#404040',
        envMapIntensity: 0.5,
        isTwoTone: true,
        insetColor: '#FFD700',
    },

    // Platinum/Statement tier finishes
    stainless_steel: {
        roughness: 0.2,
        metalness: 0.95,
        color: '#D8D8DC',
        envMapIntensity: 1.5,
    },
    copper: {
        roughness: 0.3,
        metalness: 0.9,
        color: '#B87333',
        envMapIntensity: 1.3,
    },
    brass: {
        roughness: 0.25,
        metalness: 0.9,
        color: '#C9A227',
        envMapIntensity: 1.4,
    },
};

/**
 * Get material definition for a finish ID.
 * Returns a default matte material if finish not found.
 * For paint-based finishes, applies the selected paint colour if provided.
 */
export function getMaterialForFinish(
    finishId: FinishId | undefined,
    paintColour?: PaintColourId,
    customRalHex?: string
): MaterialDefinition {
    if (!finishId || !(finishId in MATERIAL_MAP)) {
        return MATERIAL_MAP.matte;
    }

    const baseMaterial = MATERIAL_MAP[finishId];

    // For paint-based finishes, apply the selected colour
    if (finishRequiresColour(finishId) && paintColour) {
        // Get the hex colour from the paint colour options
        const paintColourOption = PAINT_COLOURS.find(c => c.id === paintColour);
        let colorHex = paintColourOption?.hex || baseMaterial.color;

        // For custom RAL, use the provided hex (or default grey if not provided)
        if (paintColour === 'ral_custom' && customRalHex) {
            // If customRalHex looks like a hex colour, use it
            colorHex = customRalHex.startsWith('#') ? customRalHex : baseMaterial.color;
        }

        return {
            ...baseMaterial,
            color: colorHex,
        };
    }

    return baseMaterial;
}

/**
 * Default extrusion depth in scene units.
 * Actual depth will be scaled based on letter height.
 */
export const DEFAULT_EXTRUSION_DEPTH = 0.15;

/**
 * Bevel settings for extruded text geometry.
 */
export const BEVEL_SETTINGS = {
    enabled: true,
    thickness: 0.02,
    size: 0.015,
    segments: 4,
};

/**
 * Get device pixel ratio safely (SSR-compatible).
 */
function getDevicePixelRatio(fallback: number): number {
    if (typeof window === 'undefined') return fallback;
    return Math.min(window.devicePixelRatio ?? fallback, fallback);
}

/**
 * Quality presets for different device capabilities.
 * Use getQualityPreset() to get SSR-safe values.
 */
export const QUALITY_PRESETS = {
    high: {
        bevelSegments: 6,
        curveSegments: 12,
        pixelRatio: 2,
    },
    medium: {
        bevelSegments: 4,
        curveSegments: 8,
        pixelRatio: 1.5,
    },
    low: {
        bevelSegments: 2,
        curveSegments: 4,
        pixelRatio: 1,
    },
};

/**
 * Get quality preset with runtime pixel ratio.
 */
export function getQualityPreset(tier: 'high' | 'medium' | 'low') {
    const preset = QUALITY_PRESETS[tier];
    return {
        ...preset,
        pixelRatio: getDevicePixelRatio(preset.pixelRatio),
    };
}

/**
 * Detect quality tier based on device capabilities.
 */
export function detectQualityTier(): 'high' | 'medium' | 'low' {
    if (typeof navigator === 'undefined') return 'medium';

    const isMobile = /iPhone|iPad|Android/i.test(navigator.userAgent);
    const isLowEndDevice = navigator.hardwareConcurrency
        ? navigator.hardwareConcurrency <= 4
        : false;

    if (isMobile && isLowEndDevice) return 'low';
    if (isMobile) return 'medium';
    return 'high';
}

// =============================================================================
// MIRRORED MATERIAL SUPPORT
// =============================================================================

/**
 * Material definition for acrylic backing layer.
 * Used with mirrored finishes where the mirror is applied to the face of an acrylic letter.
 */
export interface AcrylicBackingDefinition {
    /** Base color hex */
    color: string;
    /** Surface roughness (slightly more rough than mirrored front) */
    roughness: number;
    /** Metalness (0 for acrylic) */
    metalness: number;
    /** Environment map reflection intensity */
    envMapIntensity: number;
    /** Opacity (for clear/frosted) */
    opacity: number;
    /** Whether material is transparent */
    transparent: boolean;
}

/**
 * Default acrylic backing material (black acrylic).
 */
export const DEFAULT_ACRYLIC_BACKING: AcrylicBackingDefinition = {
    color: '#1a1a1a',
    roughness: 0.6,
    metalness: 0.0,
    envMapIntensity: 0.2,
    opacity: 1.0,
    transparent: false,
};

/**
 * Get material definition for acrylic backing.
 * @param colourId - The acrylic backing colour ID
 * @returns Material definition for the backing layer
 */
export function getAcrylicBackingMaterial(colourId?: AcrylicBackingColourId): AcrylicBackingDefinition {
    if (!colourId) {
        return DEFAULT_ACRYLIC_BACKING;
    }

    const colourOption = ACRYLIC_BACKING_COLOURS.find(c => c.id === colourId);
    if (!colourOption) {
        return DEFAULT_ACRYLIC_BACKING;
    }

    const isTransparent = colourOption.opacity < 1.0;

    return {
        color: colourOption.hex,
        roughness: isTransparent ? 0.1 : 0.6, // Clear/frosted acrylic is smoother
        metalness: 0.0,
        envMapIntensity: isTransparent ? 0.6 : 0.2, // More reflective when transparent
        opacity: colourOption.opacity,
        transparent: isTransparent,
    };
}

/**
 * Check if a finish should render with mirrored layer (dual-layer rendering).
 * Mirrored finishes have a thin mirror layer on top of an acrylic backing.
 */
export function shouldRenderMirrored(finishId: FinishId | undefined): boolean {
    if (!finishId) return false;
    return finishIsMirrored(finishId);
}

/**
 * Extrusion depth multiplier for mirrored face layer.
 * This creates a very thin layer that sits just in front of the acrylic backing.
 */
export const MIRRORED_FACE_DEPTH_MULTIPLIER = 0.05; // 5% of total depth

/**
 * Z-offset for the mirrored face layer (towards camera).
 * Ensures the mirror layer sits slightly in front of the backing.
 */
export const MIRRORED_FACE_Z_OFFSET = 0.001;

// =============================================================================
// PANEL MATERIAL SUPPORT (for aperture signs)
// =============================================================================

/**
 * Material definition for panel surfaces.
 * Used for aperture cut signs and panel sign backgrounds.
 */
export interface PanelMaterialDefinition {
    /** Base color hex */
    color: string;
    /** Surface roughness */
    roughness: number;
    /** Metalness */
    metalness: number;
    /** Environment map reflection intensity */
    envMapIntensity: number;
}

/**
 * Panel material definitions for different finishes.
 */
export const PANEL_MATERIALS: Record<string, PanelMaterialDefinition> = {
    // Standard panel finishes
    matte_white: {
        color: '#F8F8F8',
        roughness: 0.9,
        metalness: 0.0,
        envMapIntensity: 0.1,
    },
    matte_black: {
        color: '#1a1a1a',
        roughness: 0.9,
        metalness: 0.0,
        envMapIntensity: 0.1,
    },
    gloss_white: {
        color: '#FFFFFF',
        roughness: 0.1,
        metalness: 0.0,
        envMapIntensity: 0.5,
    },
    gloss_black: {
        color: '#0a0a0a',
        roughness: 0.1,
        metalness: 0.0,
        envMapIntensity: 0.6,
    },
    brushed_aluminium: {
        color: '#C0C0C0',
        roughness: 0.55,
        metalness: 0.85,
        envMapIntensity: 0.8,
    },
    powder_coated: {
        color: '#333333',
        roughness: 0.75,
        metalness: 0.0,
        envMapIntensity: 0.2,
    },
};

/**
 * Default panel material.
 */
export const DEFAULT_PANEL_MATERIAL: PanelMaterialDefinition = PANEL_MATERIALS.matte_black;

/**
 * Get material definition for panel surface.
 * Falls back to the finish-based material map for compatibility.
 */
export function getPanelMaterial(finishId?: FinishId | string): PanelMaterialDefinition {
    // Check if it's a panel-specific material
    if (finishId && finishId in PANEL_MATERIALS) {
        return PANEL_MATERIALS[finishId];
    }

    // Fall back to standard finish mapping
    if (finishId && finishId in MATERIAL_MAP) {
        const mat = MATERIAL_MAP[finishId as FinishId];
        return {
            color: mat.color,
            roughness: mat.roughness,
            metalness: mat.metalness,
            envMapIntensity: mat.envMapIntensity,
        };
    }

    return DEFAULT_PANEL_MATERIAL;
}

// =============================================================================
// OPAL/DIFFUSER MATERIAL (for backlit signs)
// =============================================================================

/**
 * Material definition for opal/diffuser layers.
 * Used behind aperture cuts for backlit illumination.
 */
export interface OpalMaterialDefinition {
    /** Base color (typically white for diffusion) */
    color: string;
    /** Surface roughness */
    roughness: number;
    /** Light transmission (0-1) */
    transmission: number;
    /** Material thickness for refraction */
    thickness: number;
}

/**
 * Default opal diffuser material.
 * This is the translucent white acrylic used behind backlit signs.
 */
export const DEFAULT_OPAL_MATERIAL: OpalMaterialDefinition = {
    color: '#FFFFFF',
    roughness: 0.5,
    transmission: 0.8,
    thickness: 0.5,
};

/**
 * Get material definition for opal/diffuser layer.
 */
export function getOpalMaterial(): OpalMaterialDefinition {
    return DEFAULT_OPAL_MATERIAL;
}
