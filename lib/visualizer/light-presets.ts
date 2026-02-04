/**
 * Light Presets for 3D Sign Visualizer
 *
 * Maps LightColour and IlluminationType from catalogue.ts
 * to Three.js lighting parameters.
 */

import type { LightColour, IlluminationType } from '@/lib/catalogue';

/**
 * Light color definitions with hex values and intensity multipliers.
 */
export interface LightColorDefinition {
    /** Hex color value */
    hex: string;
    /** Color temperature in Kelvin (for reference) */
    temperature: number;
    /** Base intensity multiplier */
    intensity: number;
    /** Bloom threshold for this color */
    bloomThreshold: number;
}

export const LIGHT_COLOR_MAP: Record<LightColour, LightColorDefinition> = {
    bright_white: {
        hex: '#FFFFFF',
        temperature: 6500,
        intensity: 1.0,
        bloomThreshold: 0.85,
    },
    warm_white: {
        hex: '#FFE4B5',
        temperature: 3000,
        intensity: 0.9,
        bloomThreshold: 0.8,
    },
    rgb: {
        hex: '#FF00FF', // Default magenta, will cycle
        temperature: 0, // N/A for RGB
        intensity: 0.95,
        bloomThreshold: 0.75,
    },
};

/**
 * Illumination type configurations.
 */
export interface IlluminationConfig {
    /** Description for debugging */
    label: string;
    /** Whether this type uses bloom post-processing */
    useBloom: boolean;
    /** Bloom intensity when enabled */
    bloomIntensity: number;
    /** Bloom luminance smoothing */
    bloomSmoothing: number;
    /** Whether letters should have emissive material */
    useEmissive: boolean;
    /** Emissive intensity when enabled */
    emissiveIntensity: number;
    /** Whether to use backlight (for halo effect) */
    useBacklight: boolean;
    /** Backlight intensity multiplier */
    backlightIntensity: number;
    /** Whether to use rim lighting */
    useRimLight: boolean;
    /** Rim light intensity */
    rimLightIntensity: number;
}

export const ILLUMINATION_CONFIG: Record<IlluminationType, IlluminationConfig> = {
    none: {
        label: 'No illumination',
        useBloom: false,
        bloomIntensity: 0,
        bloomSmoothing: 0,
        useEmissive: false,
        emissiveIntensity: 0,
        useBacklight: false,
        backlightIntensity: 0,
        useRimLight: false,
        rimLightIntensity: 0,
    },
    halo: {
        label: 'Halo glow (backlit)',
        useBloom: true,
        bloomIntensity: 1.2,
        bloomSmoothing: 0.9,
        useEmissive: false,
        emissiveIntensity: 0,
        useBacklight: true,
        backlightIntensity: 2.5,
        useRimLight: false,
        rimLightIntensity: 0,
    },
    face: {
        label: 'Face illumination',
        useBloom: true,
        bloomIntensity: 0.8,
        bloomSmoothing: 0.7,
        useEmissive: true,
        emissiveIntensity: 0.6,
        useBacklight: false,
        backlightIntensity: 0,
        useRimLight: false,
        rimLightIntensity: 0,
    },
    edge: {
        label: 'Edge / rim lighting',
        useBloom: true,
        bloomIntensity: 1.0,
        bloomSmoothing: 0.85,
        useEmissive: false,
        emissiveIntensity: 0,
        useBacklight: false,
        backlightIntensity: 0,
        useRimLight: true,
        rimLightIntensity: 2.0,
    },
};

/**
 * Get light color definition, with fallback to bright_white.
 */
export function getLightColor(colorId: LightColour | undefined): LightColorDefinition {
    if (!colorId || !(colorId in LIGHT_COLOR_MAP)) {
        return LIGHT_COLOR_MAP.bright_white;
    }
    return LIGHT_COLOR_MAP[colorId];
}

/**
 * Get illumination configuration, with fallback to none.
 */
export function getIlluminationConfig(
    typeId: IlluminationType | undefined
): IlluminationConfig {
    if (!typeId || !(typeId in ILLUMINATION_CONFIG)) {
        return ILLUMINATION_CONFIG.none;
    }
    return ILLUMINATION_CONFIG[typeId];
}

/**
 * RGB color cycle colors for animated RGB lighting.
 * These will be interpolated smoothly in a loop.
 */
export const RGB_CYCLE_COLORS = [
    '#FF0000', // Red
    '#FF7F00', // Orange
    '#FFFF00', // Yellow
    '#00FF00', // Green
    '#00FFFF', // Cyan
    '#0000FF', // Blue
    '#8B00FF', // Violet
    '#FF00FF', // Magenta
];

/**
 * Duration of one complete RGB cycle in seconds.
 */
export const RGB_CYCLE_DURATION = 8;

/**
 * Ambient light settings for the scene.
 * Provides base illumination to ensure all surfaces are visible.
 */
export const AMBIENT_LIGHT = {
    color: '#FFFFFF',
    intensity: 0.6, // Increased from 0.3 for better visibility
};

/**
 * Key light settings (main directional light).
 * Positioned in front and slightly above to cast shadows onto the back wall.
 */
export const KEY_LIGHT = {
    color: '#FFFFFF',
    intensity: 1.0, // Increased from 0.8 for stronger main light
    position: [2, 3, 8] as [number, number, number],
};

/**
 * Fill light settings (softer secondary light).
 * Fills in shadows from the opposite side.
 */
export const FILL_LIGHT = {
    color: '#E8F0FF',
    intensity: 0.6, // Increased from 0.4 for better shadow fill
    position: [-3, 2, 4] as [number, number, number],
};

/**
 * Back fill light settings (subtle light from behind).
 * Adds depth and separation from the background.
 */
export const BACK_FILL_LIGHT = {
    color: '#FFFFFF',
    intensity: 0.3,
    position: [0, 1, -3] as [number, number, number],
};
