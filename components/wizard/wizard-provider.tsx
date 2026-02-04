'use client';

import { useState, useCallback, useEffect, type ReactNode } from 'react';
import {
    WizardContext,
    initialWizardState,
    getNextStep,
    getPrevStep,
    type WizardState,
    type WizardStep,
} from '@/lib/wizard-store';
import type { WizardConfig } from '@/lib/schemas';

const IDLE_TIMEOUT_MS = 3 * 60 * 1000; // 3 minutes
const IDLE_WARNING_MS = 30 * 1000; // 30 seconds before reset, show warning

export function WizardProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<WizardState>(initialWizardState);
    const [idleWarning, setIdleWarning] = useState(false);

    const setStep = useCallback((step: WizardStep) => {
        setState(prev => ({ ...prev, step }));
    }, []);

    const updateConfig = useCallback((updates: Partial<WizardConfig>) => {
        setState(prev => ({
            ...prev,
            config: { ...prev.config, ...updates },
            // Clear cached estimate when config changes - forces recalculation
            estimateResult: null,
        }));
    }, []);

    const setEstimate = useCallback((result: WizardState['estimateResult']) => {
        setState(prev => ({ ...prev, estimateResult: result }));
    }, []);

    const reset = useCallback(() => {
        setState(initialWizardState);
        setIdleWarning(false);
    }, []);

    // Navigation helpers using smart routing
    const goNext = useCallback(() => {
        setState(prev => {
            const nextStep = getNextStep(prev.step, prev.config);
            if (nextStep) {
                return { ...prev, step: nextStep };
            }
            return prev;
        });
    }, []);

    const goBack = useCallback(() => {
        setState(prev => {
            const prevStep = getPrevStep(prev.step, prev.config);
            if (prevStep) {
                return { ...prev, step: prevStep };
            }
            return prev;
        });
    }, []);

    const dismissWarning = useCallback(() => {
        setIdleWarning(false);
    }, []);

    // Idle timeout — show warning then reset
    useEffect(() => {
        if (state.step === 'welcome' || state.step === 'confirmation') return;

        let warningTimer: ReturnType<typeof setTimeout>;
        let resetTimer: ReturnType<typeof setTimeout>;

        const startTimers = () => {
            clearTimeout(warningTimer);
            clearTimeout(resetTimer);
            setIdleWarning(false);

            warningTimer = setTimeout(() => {
                setIdleWarning(true);
            }, IDLE_TIMEOUT_MS - IDLE_WARNING_MS);

            resetTimer = setTimeout(() => {
                reset();
            }, IDLE_TIMEOUT_MS);
        };

        const events = ['mousedown', 'mousemove', 'keydown', 'touchstart', 'scroll'];
        events.forEach(e => window.addEventListener(e, startTimers));
        startTimers();

        return () => {
            clearTimeout(warningTimer);
            clearTimeout(resetTimer);
            events.forEach(e => window.removeEventListener(e, startTimers));
        };
    }, [state.step, reset]);

    return (
        <WizardContext.Provider value={{ ...state, setStep, updateConfig, setEstimate, reset, goNext, goBack }}>
            {children}
            {/* iOS-style bottom sheet idle warning */}
            {idleWarning && (
                <div className="fixed inset-0 z-50 flex items-end justify-center backdrop-dark animate-fade-in">
                    <div className="bg-white w-full max-w-lg mx-4 mb-4 rounded-2xl p-6 text-center shadow-2xl animate-sheet-up pb-safe">
                        <div className="w-9 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
                        <p className="text-[1.25rem] font-bold mb-1.5">still there?</p>
                        <p className="text-[0.875rem] text-gray-400 mb-6">
                            your session will reset in 30 seconds
                        </p>
                        <button onClick={dismissWarning} className="btn-primary w-full">
                            i&apos;m still here
                        </button>
                    </div>
                </div>
            )}
        </WizardContext.Provider>
    );
}
