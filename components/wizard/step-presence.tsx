'use client';

import { useWizard, getNextStep, getPrevStep } from '@/lib/wizard-store';
import { PRESENCE_LEVELS, type Presence } from '@/lib/catalogue';
import { OptionCard } from '@/components/ui/option-card';
import { StepContainer } from '@/components/ui/step-container';
import { ChevronLeft } from 'lucide-react';

export function StepPresence() {
    const { updateConfig, setStep, config } = useWizard();

    const handleSelect = (id: Presence) => {
        updateConfig({ presence: id });
        const nextStep = getNextStep('presence', { ...config, presence: id });
        if (nextStep) {
            setStep(nextStep);
        }
    };

    const handleBack = () => {
        const prevStep = getPrevStep('presence', config);
        if (prevStep) {
            setStep(prevStep);
        }
    };

    // Map presence levels to icons
    const presenceIcons: Record<Presence, string> = {
        subtle: 'Minus',
        standard: 'Equal',
        bold: 'Plus',
        statement: 'Maximize2',
    };

    return (
        <StepContainer>
            <button
                onClick={handleBack}
                className="flex items-center gap-1 text-gray-400 text-sm mb-6 -ml-1 hover:text-gray-600 transition-colors"
            >
                <ChevronLeft size={18} />
                <span>Back</span>
            </button>

            <div className="mb-8">
                <h2 className="text-[1.75rem] font-bold mb-1.5 text-center leading-tight">
                    how bold should it feel?
                </h2>
                <p className="text-[0.875rem] text-gray-400 text-center">
                    choose the style tier for your sign
                </p>
            </div>

            <div className="flex flex-col gap-2.5 stagger-children">
                {PRESENCE_LEVELS.map(p => (
                    <OptionCard
                        key={p.id}
                        label={`${p.label} (${p.tierName})`}
                        description={p.description}
                        icon={presenceIcons[p.id]}
                        onClick={() => handleSelect(p.id)}
                        selected={config.presence === p.id}
                        badge={p.badge}
                    />
                ))}
            </div>
        </StepContainer>
    );
}
