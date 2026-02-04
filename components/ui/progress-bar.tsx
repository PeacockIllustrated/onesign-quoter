'use client';

import { useWizard, getProgressSteps, getCurrentProgressIndex, type WizardStep } from '@/lib/wizard-store';


export function ProgressBar({ currentStep }: { currentStep: WizardStep }) {
    const { config } = useWizard();

    // Get dynamic steps based on user selections
    const progressSteps = getProgressSteps(config);
    const currentIndex = getCurrentProgressIndex(currentStep, config);

    if (currentIndex <= 0) return null;

    // Calculate progress percentage
    const progress = ((currentIndex - 1) / (progressSteps.length - 1)) * 100;

    // For display, simplify to max 5 key milestones
    const allMilestones: { key: WizardStep; label: string }[] = [
        { key: 'use-case', label: 'type' },
        { key: 'design-source', label: 'design' },
        { key: 'installation', label: 'delivery' },
        { key: 'estimate', label: 'quote' },
        { key: 'enquiry', label: 'details' },
    ];
    const milestones = allMilestones.filter(m => progressSteps.includes(m.key));

    // Find which milestone we're at or past
    const getMilestoneStatus = (milestoneKey: WizardStep): 'current' | 'done' | 'future' => {
        const milestoneIdx = progressSteps.indexOf(milestoneKey);
        const currentIdx = progressSteps.indexOf(currentStep);
        if (milestoneIdx < 0) return 'future';
        if (currentIdx === milestoneIdx) return 'current';
        if (currentIdx > milestoneIdx) return 'done';
        return 'future';
    };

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
                    {milestones.map((step) => {
                        const status = getMilestoneStatus(step.key);
                        return (
                            <span
                                key={step.key}
                                className={`text-[0.6875rem] transition-all duration-300 ${
                                    status === 'current'
                                        ? 'text-black font-semibold'
                                        : status === 'done'
                                            ? 'text-gray-400'
                                            : 'text-gray-300'
                                }`}
                            >
                                {step.label}
                            </span>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
