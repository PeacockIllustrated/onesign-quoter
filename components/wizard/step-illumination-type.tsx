'use client';

import { useWizard, getNextStep, getPrevStep } from '@/lib/wizard-store';
import { ILLUMINATION_TYPES, type IlluminationType } from '@/lib/catalogue';
import { OptionCard } from '@/components/ui/option-card';
import { StepContainer } from '@/components/ui/step-container';
import { ChevronLeft } from 'lucide-react';

export function StepIlluminationType() {
    const { updateConfig, setStep, config } = useWizard();

    const handleSelect = (id: IlluminationType) => {
        updateConfig({ illuminationType: id });
        // Clear light colour if no illumination selected
        if (id === 'none') {
            updateConfig({ illuminationType: id, lightColour: undefined });
        }
        const nextStep = getNextStep('illumination-type', { ...config, illuminationType: id });
        if (nextStep) {
            setStep(nextStep);
        }
    };

    const handleBack = () => {
        const prevStep = getPrevStep('illumination-type', config);
        if (prevStep) {
            setStep(prevStep);
        }
    };

    // Map illumination types to icons
    const illuminationIcons: Record<IlluminationType, string> = {
        none: 'CircleOff',
        halo: 'Sunset',
        face: 'Sun',
        edge: 'Sparkle',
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
                    would you like it illuminated?
                </h2>
                <p className="text-[0.875rem] text-gray-400 text-center">
                    choose how your sign lights up
                </p>
            </div>

            <div className="flex flex-col gap-2.5 stagger-children">
                {ILLUMINATION_TYPES.map(i => (
                    <OptionCard
                        key={i.id}
                        label={i.label}
                        description={i.description}
                        icon={illuminationIcons[i.id]}
                        onClick={() => handleSelect(i.id)}
                        selected={config.illuminationType === i.id}
                        badge={i.badge}
                    />
                ))}
            </div>
        </StepContainer>
    );
}
