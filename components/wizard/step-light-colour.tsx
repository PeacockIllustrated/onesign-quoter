'use client';

import { useWizard, getNextStep, getPrevStep } from '@/lib/wizard-store';
import { LIGHT_COLOURS, type LightColour } from '@/lib/catalogue';
import { OptionCard } from '@/components/ui/option-card';
import { StepContainer } from '@/components/ui/step-container';
import { ChevronLeft } from 'lucide-react';

export function StepLightColour() {
    const { updateConfig, setStep, config } = useWizard();

    const handleSelect = (id: LightColour) => {
        updateConfig({ lightColour: id });
        const nextStep = getNextStep('light-colour', { ...config, lightColour: id });
        if (nextStep) {
            setStep(nextStep);
        }
    };

    const handleBack = () => {
        const prevStep = getPrevStep('light-colour', config);
        if (prevStep) {
            setStep(prevStep);
        }
    };

    // Map light colours to icons
    const colourIcons: Record<LightColour, string> = {
        bright_white: 'Zap',
        warm_white: 'Flame',
        rgb: 'Rainbow',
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
                    what colour light?
                </h2>
                <p className="text-[0.875rem] text-gray-400 text-center">
                    choose the LED colour temperature
                </p>
            </div>

            <div className="flex flex-col gap-2.5 stagger-children">
                {LIGHT_COLOURS.map(c => (
                    <OptionCard
                        key={c.id}
                        label={c.label}
                        description={c.description}
                        icon={colourIcons[c.id]}
                        onClick={() => handleSelect(c.id)}
                        selected={config.lightColour === c.id}
                        badge={c.badge}
                    />
                ))}
            </div>
        </StepContainer>
    );
}
