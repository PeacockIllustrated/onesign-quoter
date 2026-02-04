/**
 * 3D Sign Visualizer Library
 *
 * Export all visualizer utilities, hooks, and type definitions.
 */

// Material system
export {
    MATERIAL_MAP,
    getMaterialForFinish,
    DEFAULT_EXTRUSION_DEPTH,
    BEVEL_SETTINGS,
    QUALITY_PRESETS,
    getQualityPreset,
    detectQualityTier,
} from './material-map';
export type { MaterialDefinition } from './material-map';

// Lighting system
export {
    LIGHT_COLOR_MAP,
    ILLUMINATION_CONFIG,
    getLightColor,
    getIlluminationConfig,
    RGB_CYCLE_COLORS,
    RGB_CYCLE_DURATION,
    AMBIENT_LIGHT,
    KEY_LIGHT,
    FILL_LIGHT,
} from './light-presets';
export type { LightColorDefinition, IlluminationConfig } from './light-presets';

// Hooks
export {
    useFontGeometry,
    preloadFont,
    clearFontCache,
} from './use-font-geometry';
export type { FontGeometryResult, UseFontGeometryOptions } from './use-font-geometry';

export {
    useWizard3DState,
    usePreviewVisibility,
} from './use-wizard-3d-state';
export type { Wizard3DState, Resolved3DTextLine } from './use-wizard-3d-state';
