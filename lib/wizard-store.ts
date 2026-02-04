/**
 * Client-side wizard state management.
 * Uses React context to share wizard state across all step pages.
 */

'use client';

import { createContext, useContext } from 'react';
import type { WizardConfig } from '@/lib/schemas';
import { finishRequiresColour, finishIsMirrored } from '@/lib/catalogue';

// =============================================================================
// STEP DEFINITIONS
// =============================================================================

/**
 * All possible wizard steps.
 *
 * Mind Map Flow (updated):
 * Use Case → Product Type → Presence (Style Tier) → Design Source → [branch by source]
 *
 * For "need help" path with multi-line text:
 * text-line-add → text-content → finish → size → [loop or continue] → illumination → installation
 */
export type WizardStep =
    | 'welcome'
    | 'use-case'
    | 'product-type'
    | 'presence' // NOW BEFORE design-source (per mind map)
    | 'design-source'
    | 'design-element' // Primary Text vs Logo/Icon (for "need help" path)
    | 'file-upload' // Upload design/logo
    | 'material-select' // Gold/Platinum tier material selection
    // Multi-line text flow
    | 'text-line-add' // Choose which text line to add (Primary/Secondary/Tertiary/Logo)
    | 'text-content' // Enter text for current line
    | 'finish' // Finish for current line (filtered by tier)
    | 'paint-colour' // Colour for paint-based finishes (matte, gloss, powder_coated, wet_painted)
    | 'acrylic-backing-colour' // Acrylic backing colour for mirrored finishes (mirrored_gold, mirrored_silver)
    | 'size' // Size for current line
    // Continue flow
    | 'illumination-type'
    | 'light-colour'
    | 'installation'
    | 'estimate'
    | 'enquiry'
    | 'confirmation'
    // Panel sign vinyl steps
    | 'panel-vinyl-type'
    | 'panel-vinyl-colour'
    // Legacy step (kept for backward compatibility)
    | 'configure';

/**
 * Full step sequence for "need help designing" path (mind map aligned)
 * Note: Presence now comes BEFORE design-source
 */
export const FULL_STEP_SEQUENCE: WizardStep[] = [
    'welcome',
    'use-case',
    'product-type',
    'presence', // Style tier selection FIRST
    'design-source',
    'text-line-add', // Choose text line type
    'text-content', // Enter text
    'finish', // Finish for line (filtered by tier)
    'paint-colour', // Paint colour for paint-based finishes
    'acrylic-backing-colour', // Acrylic backing for mirrored finishes
    'size', // Size for line
    // Loop back to text-line-add or continue
    'illumination-type',
    'light-colour',
    'installation',
    'estimate',
    'enquiry',
    'confirmation',
];

/**
 * Steps that don't show in progress bar
 */
export const HIDDEN_PROGRESS_STEPS: WizardStep[] = ['welcome', 'confirmation'];

// =============================================================================
// STATE & ACTIONS
// =============================================================================

export interface WizardState {
    step: WizardStep;
    config: Partial<WizardConfig>;
    estimateResult: {
        price_display: string;
        estimated_price_pence: number | null;
    } | null;
}

export interface WizardActions {
    setStep: (step: WizardStep) => void;
    updateConfig: (updates: Partial<WizardConfig>) => void;
    setEstimate: (result: WizardState['estimateResult']) => void;
    reset: () => void;
    // New navigation helpers
    goNext: () => void;
    goBack: () => void;
}

export const initialWizardState: WizardState = {
    step: 'welcome',
    config: {},
    estimateResult: null,
};

export const WizardContext = createContext<(WizardState & WizardActions) | null>(null);

export function useWizard() {
    const ctx = useContext(WizardContext);
    if (!ctx) throw new Error('useWizard must be used within WizardProvider');
    return ctx;
}

// =============================================================================
// SMART ROUTING HELPERS
// =============================================================================

/**
 * Get the sequence of steps for the current config.
 * Skips steps based on user selections.
 */
/**
 * Check if the product type is a panel sign that should use vinyl flow
 */
function isPanelSignProduct(productType: string | undefined): boolean {
    // Panel signs that use vinyl configuration
    const panelSignProducts = ['panel_sign', 'fascia_panel', 'lightbox', 'reception_sign', 'wayfinding'];
    return productType !== undefined && panelSignProducts.includes(productType);
}

/**
 * Check if the product type has 3D letters (needs presence/finish/size per line)
 */
function hasLettersProduct(productType: string | undefined): boolean {
    // All products that have 3D letters component
    const letterProducts = [
        'individual_letters',
        'panel_with_letters',
        'projecting_sign',
        'feature_sign',
        'feature_wall',
        'reception_sign',  // Reception signs typically have 3D letters
        'fascia_panel',    // Fascia panels can have 3D letters
        'directional_sign', // Wayfinding signs with lettering
        'room_sign',        // Room identification with lettering
    ];
    return productType !== undefined && letterProducts.includes(productType);
}

/**
 * Get the sequence of steps for the current config.
 *
 * MIND MAP FLOW (updated):
 * Use Case → Product Type → Presence (Style Tier) → Design Source → [branch]
 *
 * This puts presence BEFORE design source, so customers first decide
 * "how bold" they want their sign, which determines available materials/finishes.
 */
export function getStepSequence(config: Partial<WizardConfig>): WizardStep[] {
    // Base steps: welcome → use-case → product-type → presence → design-source
    const steps: WizardStep[] = ['welcome', 'use-case', 'product-type'];

    // Check product type characteristics
    const isPanelSign = isPanelSignProduct(config.product_type);
    const hasLetters = hasLettersProduct(config.product_type);

    // For products with letters, show presence (style tier) FIRST
    if (hasLetters) {
        steps.push('presence');
    }

    // Then design source
    steps.push('design-source');

    // ========================================================================
    // "HAVE DESIGN" PATH - Upload design → Skip to installation
    // ========================================================================
    if (config.designSource === 'have_design') {
        steps.push('file-upload', 'installation', 'estimate', 'enquiry', 'confirmation');
        return steps;
    }

    // ========================================================================
    // "HAVE LOGO" PATH - Upload logo → Size → Illumination → Installation
    // ========================================================================
    if (config.designSource === 'have_logo') {
        steps.push('file-upload');

        // Skip directly to size for logo uploads (presence already selected)
        steps.push('size', 'illumination-type');
        if (config.illuminationType && config.illuminationType !== 'none') {
            steps.push('light-colour');
        }
        steps.push('installation', 'estimate', 'enquiry', 'confirmation');
        return steps;
    }

    // ========================================================================
    // "NEED HELP" PATH - Full configuration flow
    // ========================================================================
    if (config.designSource === 'need_help') {
        // Panel sign vinyl flow (no letters)
        if (isPanelSign && !hasLetters) {
            steps.push('panel-vinyl-type');
            if (config.panelVinylType === 'standard_bw' || config.panelVinylType === 'standard_coloured') {
                steps.push('panel-vinyl-colour');
            }
            steps.push('size', 'installation', 'estimate', 'enquiry', 'confirmation');
            return steps;
        }

        // 3D letters flow: Multi-line text configuration
        // text-line-add → text-content → finish → [paint-colour if needed] → size → [loop or continue]
        steps.push('text-line-add');

        // Check if we're in the middle of configuring a text line
        const textLines = config.textLines || [];
        const currentIndex = config.currentTextLineIndex ?? 0;
        const currentLine = textLines[currentIndex];

        // If there's a current line being configured, show its steps
        if (currentLine) {
            // Text already entered, show finish/size if not set
            if (!currentLine.finish) {
                steps.push('finish');
            }
            // Check if the selected finish requires a colour picker or acrylic backing
            // Use the global finish if no per-line finish is set
            const finishToCheck = currentLine.finish || config.finish;
            if (finishToCheck) {
                // Paint-based finishes need paint colour selection
                if (finishRequiresColour(finishToCheck) && !config.paintColour) {
                    steps.push('paint-colour');
                }
                // Mirrored finishes need acrylic backing colour selection
                if (finishIsMirrored(finishToCheck) && !config.acrylicBackingColour) {
                    steps.push('acrylic-backing-colour');
                }
            }
            if (!currentLine.size) {
                steps.push('size');
            }
        } else if (textLines.length === 0) {
            // No lines yet - show full per-line flow
            steps.push('text-content', 'finish');
            // Colour steps added dynamically after finish is selected
            if (config.finish) {
                // Paint colour step for paint-based finishes
                if (finishRequiresColour(config.finish) && !config.paintColour) {
                    steps.push('paint-colour');
                }
                // Acrylic backing colour step for mirrored finishes
                if (finishIsMirrored(config.finish) && !config.acrylicBackingColour) {
                    steps.push('acrylic-backing-colour');
                }
            }
            steps.push('size');
        }

        // After text configuration, continue to illumination
        steps.push('illumination-type');
        if (config.illuminationType && config.illuminationType !== 'none') {
            steps.push('light-colour');
        }
        steps.push('installation', 'estimate', 'enquiry', 'confirmation');
        return steps;
    }

    // Fallback: default flow (no design source selected yet)
    steps.push('installation', 'estimate', 'enquiry', 'confirmation');
    return steps;
}

/**
 * Get the next step based on current config
 */
export function getNextStep(currentStep: WizardStep, config: Partial<WizardConfig>): WizardStep | null {
    const sequence = getStepSequence(config);
    const currentIndex = sequence.indexOf(currentStep);
    if (currentIndex === -1 || currentIndex >= sequence.length - 1) {
        return null;
    }
    return sequence[currentIndex + 1];
}

/**
 * Get the previous step based on current config
 */
export function getPrevStep(currentStep: WizardStep, config: Partial<WizardConfig>): WizardStep | null {
    const sequence = getStepSequence(config);
    const currentIndex = sequence.indexOf(currentStep);
    if (currentIndex <= 0) {
        return null;
    }
    return sequence[currentIndex - 1];
}

/**
 * Get visible steps for progress bar (excludes welcome/confirmation)
 */
export function getProgressSteps(config: Partial<WizardConfig>): WizardStep[] {
    return getStepSequence(config).filter(s => !HIDDEN_PROGRESS_STEPS.includes(s));
}

/**
 * Get current step index for progress bar (1-based)
 */
export function getCurrentProgressIndex(currentStep: WizardStep, config: Partial<WizardConfig>): number {
    const progressSteps = getProgressSteps(config);
    const index = progressSteps.indexOf(currentStep);
    return index === -1 ? 0 : index + 1;
}

/**
 * Check if a step should be skipped based on config
 */
export function shouldSkipStep(step: WizardStep, config: Partial<WizardConfig>): boolean {
    const sequence = getStepSequence(config);
    return !sequence.includes(step);
}
