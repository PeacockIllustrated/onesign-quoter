'use client';

import type { WizardStep } from '@/lib/wizard-store';

const STEPS: { key: WizardStep; label: string }[] = [
    { key: 'use-case', label: 'use case' },
    { key: 'product-type', label: 'product' },
    { key: 'configure', label: 'configure' },
    { key: 'estimate', label: 'estimate' },
    { key: 'enquiry', label: 'details' },
];

const stepIndex = (step: WizardStep) => STEPS.findIndex(s => s.key === step);

export function ProgressBar({ currentStep }: { currentStep: WizardStep }) {
    const current = stepIndex(currentStep);
    if (current < 0) return null;

    const progress = ((current) / (STEPS.length - 1)) * 100;

    return (
        <div className="w-full px-5 pt-safe">
            <div className="max-w-lg mx-auto py-3">
                {/* Thin progress track */}
                <div className="relative h-[3px] bg-gray-200/80 rounded-full overflow-hidden">
                    <div
                        className="absolute inset-y-0 left-0 bg-black rounded-full transition-all duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]"
                        style={{ width: `${progress}%` }}
                    />
                </div>
                {/* Step labels — hidden on very small screens */}
                <div className="hidden xs:flex items-center justify-between mt-2">
                    {STEPS.map((step, i) => (
                        <span
                            key={step.key}
                            className={`text-[0.6875rem] transition-all duration-300 ${
                                i === current
                                    ? 'text-black font-semibold'
                                    : i < current
                                        ? 'text-gray-400'
                                        : 'text-gray-300'
                            }`}
                        >
                            {step.label}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}
