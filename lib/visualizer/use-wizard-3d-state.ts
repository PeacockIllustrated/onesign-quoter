'use client';

/**
 * Hook for deriving 3D visualization state from wizard configuration.
 *
 * Provides a memoized, stable state object optimized for 3D rendering,
 * preventing unnecessary re-renders when unrelated config changes.
 */

import { useMemo } from 'react';
import { useWizard, type WizardStep } from '@/lib/wizard-store';
import {
    sizeToHeightMm,
    getProductType,
    type FinishId,
    type IlluminationType,
    type LightColour,
    type TextLineType,
    type PaintColourId,
    type AcrylicBackingColourId,
    type UseCase,
} from '@/lib/catalogue';
import type { TextLayoutPresetValue, LayoutModeValue, TextLinePositionValue } from '@/lib/schemas';

/**
 * Resolved text line for 3D rendering.
 */
export interface Resolved3DTextLine {
    /** Line type (primary, secondary, tertiary) */
    type: TextLineType;
    /** Text content */
    text: string;
    /** Material finish ID */
    finish: FinishId;
    /** Paint colour for this line (for paint-based finishes) */
    paintColour?: PaintColourId;
    /** Custom RAL code for this line */
    customRalCode?: string;
    /** Acrylic backing colour for mirrored finishes */
    acrylicBackingColour?: AcrylicBackingColourId;
    /** Height in mm */
    heightMm: number;
    /** Normalized height (0-1 scale based on max 750mm) */
    normalizedHeight: number;
    /** Font family for this specific line */
    fontFamily: string;
    /** Font weight (100-900) */
    fontWeight: string;
    /** Custom position (if using custom layout mode) */
    position?: TextLinePositionValue;
    /** Display order */
    order: number;
}

/**
 * Layout position for a text line in 3D space.
 */
export interface TextLineLayout {
    /** X offset from center */
    xOffset: number;
    /** Y offset from center */
    yOffset: number;
    /** Horizontal alignment for this line */
    alignment: 'left' | 'center' | 'right';
}

/**
 * Sign visualization type.
 * Determines how the 3D preview renders the sign.
 */
export type SignVisualizationType =
    | 'letters_only'      // Individual 3D letters (no panel)
    | 'panel_vinyl'       // Panel with vinyl graphics (no 3D letters)
    | 'panel_with_letters' // Panel with 3D letters mounted on top
    | 'aperture'          // Panel with letters cut out (backlit option)
    | 'projecting';       // Blade/projecting sign

/**
 * Complete 3D visualization state derived from wizard config.
 */
export interface Wizard3DState {
    /** Whether the 3D preview should be visible */
    shouldShow: boolean;
    /** Type of sign visualization to render */
    signVisualizationType: SignVisualizationType;
    /** Whether this is an aperture (cut-out letters) sign */
    isAperture: boolean;
    /** Whether this sign has a panel background */
    hasPanel: boolean;
    /** Whether this sign has 3D letters */
    hasLetters: boolean;
    /** Panel dimensions (normalized for scene) */
    panelDimensions: { width: number; height: number; depth: number };
    /** Panel finish/color ID */
    panelFinish: FinishId | undefined;
    /** Resolved text lines with computed values */
    textLines: Resolved3DTextLine[];
    /** Layout positions for each text line */
    textLayouts: TextLineLayout[];
    /** Layout mode: preset or custom */
    layoutMode: LayoutModeValue;
    /** Layout preset name (when using preset mode) */
    layoutPreset: TextLayoutPresetValue;
    /** Global fallback font family */
    fontFamily: string | undefined;
    /** Paint colour for paint-based finishes */
    paintColour: PaintColourId | undefined;
    /** Custom RAL code for custom paint colour */
    customRalCode: string | undefined;
    /** Acrylic backing colour for mirrored finishes */
    acrylicBackingColour: AcrylicBackingColourId | undefined;
    /** Illumination type */
    illuminationType: IlluminationType;
    /** Light color (if illuminated) */
    lightColour: LightColour;
    /** Whether illumination is active */
    isIlluminated: boolean;
    /** Current wizard step (for context) */
    currentStep: WizardStep;
    /** Whether the config is complete enough for a meaningful preview */
    hasValidConfig: boolean;
}

/**
 * Steps where the 3D preview should be visible.
 * Corresponds to Layer 4+ in the customer journey.
 */
const PREVIEW_VISIBLE_STEPS: WizardStep[] = [
    'text-line-add',
    'text-content',
    'finish',
    'paint-colour',
    'acrylic-backing-colour',
    'size',
    'illumination-type',
    'light-colour',
    'installation',
    'estimate',
];

/**
 * Default finish to use when none is selected.
 */
const DEFAULT_FINISH: FinishId = 'matte';

/**
 * Default size in mm when none is selected.
 */
const DEFAULT_HEIGHT_MM = 300;

/**
 * Maximum height for normalization (Platinum tier).
 */
const MAX_HEIGHT_MM = 750;

/**
 * Default font family when none is selected.
 */
const DEFAULT_FONT_FAMILY = 'Roboto';

/**
 * Default layout preset.
 */
const DEFAULT_LAYOUT_PRESET: TextLayoutPresetValue = 'stacked_center';

/**
 * Default layout mode.
 */
const DEFAULT_LAYOUT_MODE: LayoutModeValue = 'preset';

/**
 * Calculate layout positions based on preset and lines.
 */
function calculatePresetLayouts(
    lines: Resolved3DTextLine[],
    preset: TextLayoutPresetValue
): TextLineLayout[] {
    if (lines.length === 0) return [];

    // Calculate total height for vertical stacking
    const totalHeight = lines.reduce((sum, line) => sum + line.normalizedHeight * 2, 0);
    const spacing = 0.3;
    const totalWithSpacing = totalHeight + spacing * (lines.length - 1);

    // Get alignment for each line type based on preset
    const getAlignment = (type: TextLineType): 'left' | 'center' | 'right' => {
        switch (preset) {
            case 'stacked_left':
                return 'left';
            case 'stacked_right':
                return 'right';
            case 'primary_center_secondary_left':
                return type === 'primary' ? 'center' : 'left';
            case 'primary_center_secondary_right':
                return type === 'primary' ? 'center' : 'right';
            case 'primary_left_secondary_right':
                return type === 'primary' ? 'left' : 'right';
            case 'stacked_center':
            case 'primary_large_secondary_below':
            default:
                return 'center';
        }
    };

    // Calculate Y offsets (stacked vertically)
    let currentY = totalWithSpacing / 2;
    return lines.map((line) => {
        const lineHeight = line.normalizedHeight * 2;
        const yOffset = currentY - lineHeight / 2;
        currentY -= lineHeight + spacing;

        const alignment = getAlignment(line.type);

        // Calculate X offset based on alignment
        // This creates visual offset; actual text alignment is handled in the 3D component
        let xOffset = 0;
        if (alignment === 'left') {
            xOffset = -0.5; // Subtle left shift
        } else if (alignment === 'right') {
            xOffset = 0.5; // Subtle right shift
        }

        return {
            xOffset,
            yOffset,
            alignment,
        };
    });
}

/**
 * Calculate layout positions based on custom per-line positions.
 * Uses a 3x3 grid system for positioning with fine-tune offsets.
 */
function calculateCustomLayouts(
    lines: Resolved3DTextLine[]
): TextLineLayout[] {
    if (lines.length === 0) return [];

    // Scene bounds (approximate)
    const SCENE_WIDTH = 4.0; // Total width for positioning
    const SCENE_HEIGHT = 3.0; // Total height for positioning

    // Fine-tune range (how much the nudge affects position)
    const FINE_TUNE_RANGE_X = SCENE_WIDTH * 0.25; // Max nudge is 25% of width
    const FINE_TUNE_RANGE_Y = SCENE_HEIGHT * 0.25; // Max nudge is 25% of height

    // Horizontal position mapping
    const horizontalOffsets: Record<string, number> = {
        left: -SCENE_WIDTH * 0.35,
        center: 0,
        right: SCENE_WIDTH * 0.35,
    };

    // Vertical position mapping
    const verticalOffsets: Record<string, number> = {
        top: SCENE_HEIGHT * 0.35,
        middle: 0,
        bottom: -SCENE_HEIGHT * 0.35,
    };

    // Alignment based on horizontal position
    const alignmentFromHorizontal: Record<string, 'left' | 'center' | 'right'> = {
        left: 'left',
        center: 'center',
        right: 'right',
    };

    return lines.map((line) => {
        const position = line.position || { horizontal: 'center', vertical: 'middle' };

        // Base position from grid
        const baseX = horizontalOffsets[position.horizontal] || 0;
        const baseY = verticalOffsets[position.vertical] || 0;

        // Fine-tune offsets (convert from -100..100 to scene units)
        const fineOffsetX = ((position.offsetX || 0) / 100) * FINE_TUNE_RANGE_X;
        const fineOffsetY = ((position.offsetY || 0) / 100) * FINE_TUNE_RANGE_Y;

        return {
            xOffset: baseX + fineOffsetX,
            yOffset: baseY + fineOffsetY,
            alignment: alignmentFromHorizontal[position.horizontal] || 'center',
        };
    });
}

/**
 * Calculate layout positions based on mode and configuration.
 */
function calculateTextLayouts(
    lines: Resolved3DTextLine[],
    mode: LayoutModeValue,
    preset: TextLayoutPresetValue
): TextLineLayout[] {
    if (mode === 'custom') {
        return calculateCustomLayouts(lines);
    }
    return calculatePresetLayouts(lines, preset);
}

/**
 * Hook to derive 3D visualization state from wizard configuration.
 *
 * This hook optimizes for minimal re-renders by:
 * 1. Only extracting 3D-relevant fields from config
 * 2. Memoizing computed values
 * 3. Providing stable references for unchanged data
 *
 * @example
 * ```tsx
 * function SignPreview() {
 *   const { shouldShow, textLines, illuminationType } = useWizard3DState();
 *
 *   if (!shouldShow) return null;
 *
 *   return <Canvas>...</Canvas>;
 * }
 * ```
 */
export function useWizard3DState(): Wizard3DState {
    const { step, config } = useWizard();

    return useMemo(() => {
        // Determine if preview should be visible
        const isOnPreviewStep = PREVIEW_VISIBLE_STEPS.includes(step);
        const isNeedHelpPath = config.designSource === 'need_help';

        // Check if we have any text content
        const hasTextLines = config.textLines?.some((line) => line.text?.trim());
        const hasLegacyText = !!config.textContent?.trim();
        const hasAnyText = hasTextLines || hasLegacyText;

        const shouldShow = isOnPreviewStep && isNeedHelpPath && hasAnyText;

        // Get product type info
        const productType = config.product_type
            ? getProductType(config.use_case as UseCase, config.product_type)
            : undefined;

        // Determine sign visualization type
        const isAperture = productType?.hasAperture ?? config.product_type === 'aperture_sign';
        const hasPanel = productType?.hasPanel ?? false;
        const hasLetters = productType?.hasLetters ?? true;
        const isPanelVinyl = !!config.panelVinylType && !hasLetters;

        let signVisualizationType: SignVisualizationType = 'letters_only';
        if (isAperture) {
            signVisualizationType = 'aperture';
        } else if (isPanelVinyl) {
            signVisualizationType = 'panel_vinyl';
        } else if (config.product_type === 'projecting_sign') {
            signVisualizationType = 'projecting';
        } else if (hasPanel && hasLetters) {
            signVisualizationType = 'panel_with_letters';
        }

        // Calculate panel dimensions based on config or defaults
        // These are normalized for the 3D scene (not mm)
        const panelWidth = config.width_mm ? config.width_mm / 1000 : 4;
        const panelHeight = config.height_mm ? config.height_mm / 1000 : 2;
        const panelDepth = 0.15;
        const panelDimensions = { width: panelWidth, height: panelHeight, depth: panelDepth };

        // Panel finish (for aperture/panel signs)
        const panelFinish = (config.panel_finish as FinishId) || (config.finish as FinishId) || 'matte';

        // Global fallback font
        const globalFontFamily = config.fontFamily || DEFAULT_FONT_FAMILY;
        const globalFontWeight = config.fontWeight || '400';

        // Resolve text lines with per-line fonts
        const textLines: Resolved3DTextLine[] = [];

        // Global fallback paint colour
        const globalPaintColour = config.paintColour as PaintColourId | undefined;
        const globalCustomRalCode = config.customRalCode;
        // Global fallback acrylic backing colour (for mirrored finishes)
        const globalAcrylicBackingColour = config.acrylicBackingColour as AcrylicBackingColourId | undefined;

        if (config.textLines?.length) {
            // Multi-line mode
            let index = 0;
            for (const line of config.textLines) {
                if (!line.text?.trim()) continue;

                const heightMm = line.size
                    ? sizeToHeightMm(line.size, line.customSizeMm)
                    : DEFAULT_HEIGHT_MM;

                textLines.push({
                    type: line.type,
                    text: line.text.trim(),
                    finish: (line.finish as FinishId) ?? DEFAULT_FINISH,
                    // Per-line paint colour with global fallback
                    paintColour: (line.paintColour as PaintColourId) || globalPaintColour,
                    customRalCode: line.customRalCode || globalCustomRalCode,
                    // Per-line acrylic backing colour with global fallback (for mirrored finishes)
                    acrylicBackingColour: (line.acrylicBackingColour as AcrylicBackingColourId) || globalAcrylicBackingColour,
                    heightMm,
                    normalizedHeight: heightMm / MAX_HEIGHT_MM,
                    // Per-line font with global fallback
                    fontFamily: line.fontFamily || globalFontFamily,
                    // Per-line font weight with global fallback
                    fontWeight: line.fontWeight || globalFontWeight,
                    // Custom position (for custom layout mode)
                    position: line.position,
                    // Display order (use explicit order or fallback to array index)
                    order: line.order ?? index,
                });
                index++;
            }

            // Sort by order for display
            textLines.sort((a, b) => a.order - b.order);
        } else if (config.textContent?.trim()) {
            // Legacy single-line mode
            const heightMm = config.size
                ? sizeToHeightMm(config.size, config.customSizeMm)
                : DEFAULT_HEIGHT_MM;

            textLines.push({
                type: 'primary',
                text: config.textContent.trim(),
                finish: (config.finish as FinishId) ?? DEFAULT_FINISH,
                paintColour: globalPaintColour,
                customRalCode: globalCustomRalCode,
                acrylicBackingColour: globalAcrylicBackingColour,
                heightMm,
                normalizedHeight: heightMm / MAX_HEIGHT_MM,
                fontFamily: globalFontFamily,
                fontWeight: globalFontWeight,
                order: 0,
            });
        }

        // Layout mode and preset
        const layoutMode: LayoutModeValue = config.layoutMode || DEFAULT_LAYOUT_MODE;
        const layoutPreset = config.textLayoutPreset || DEFAULT_LAYOUT_PRESET;
        const textLayouts = calculateTextLayouts(textLines, layoutMode, layoutPreset);

        // Paint colour state
        const paintColour = config.paintColour as PaintColourId | undefined;
        const customRalCode = config.customRalCode;
        // Acrylic backing colour state (for mirrored finishes)
        const acrylicBackingColour = config.acrylicBackingColour as AcrylicBackingColourId | undefined;

        // Illumination state
        const illuminationType: IlluminationType = config.illuminationType ?? 'none';
        const lightColour: LightColour = config.lightColour ?? 'bright_white';
        const isIlluminated = illuminationType !== 'none';

        // Config validity check
        const hasValidConfig = textLines.length > 0;

        return {
            shouldShow,
            signVisualizationType,
            isAperture,
            hasPanel,
            hasLetters,
            panelDimensions,
            panelFinish,
            textLines,
            textLayouts,
            layoutMode,
            layoutPreset,
            fontFamily: globalFontFamily,
            paintColour,
            customRalCode,
            acrylicBackingColour,
            illuminationType,
            lightColour,
            isIlluminated,
            currentStep: step,
            hasValidConfig,
        };
    }, [step, config]);
}

/**
 * Get preview visibility without full state computation.
 * Useful for conditional rendering checks.
 *
 * Shows preview on Layer 4+ steps when user is on the "need_help" design path.
 * Preview appears even before text is committed to encourage engagement.
 */
export function usePreviewVisibility(): boolean {
    const { step, config } = useWizard();

    return useMemo(() => {
        const isOnPreviewStep = PREVIEW_VISIBLE_STEPS.includes(step);
        const isNeedHelpPath = config.designSource === 'need_help';

        // Show preview on design path, even without text (will show placeholder)
        // This encourages users to see the preview as they configure
        return isOnPreviewStep && isNeedHelpPath;
    }, [step, config.designSource]);
}
