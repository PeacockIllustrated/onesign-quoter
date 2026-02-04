/**
 * 3D Sign Visualizer Components
 *
 * Export all visualizer components and hooks for use throughout the app.
 */

// Main components
export { SignPreview3D } from './sign-preview-3d';
export { PreviewContainer } from './preview-container';
export { SignScene } from './sign-scene';
export { TextLine3D, FallbackText3D } from './text-line-3d';

// Re-export hooks from lib
export { useFontGeometry, preloadFont, clearFontCache } from '@/lib/visualizer/use-font-geometry';
export { useWizard3DState, usePreviewVisibility } from '@/lib/visualizer/use-wizard-3d-state';

// Re-export types
export type { FontGeometryResult, UseFontGeometryOptions } from '@/lib/visualizer/use-font-geometry';
export type { Wizard3DState, Resolved3DTextLine } from '@/lib/visualizer/use-wizard-3d-state';
export type { MaterialDefinition } from '@/lib/visualizer/material-map';
export type { LightColorDefinition, IlluminationConfig } from '@/lib/visualizer/light-presets';
