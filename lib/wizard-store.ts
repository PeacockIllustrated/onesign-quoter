/**
 * Client-side wizard state management.
 * Uses React context to share wizard state across all step pages.
 */

'use client';

import { createContext, useContext } from 'react';
import type { WizardConfig } from '@/lib/schemas';
import type { UseCase } from '@/lib/catalogue';

export type WizardStep = 'welcome' | 'use-case' | 'product-type' | 'configure' | 'estimate' | 'enquiry' | 'confirmation';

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
