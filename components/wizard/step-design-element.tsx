'use client';

import { useWizard, getNextStep, getPrevStep } from '@/lib/wizard-store';
import { DESIGN_ELEMENTS, type DesignElement } from '@/lib/catalogue';
import { OptionCard } from '@/components/ui/option-card';
import { StepContainer } from '@/components/ui/step-container';
import { ChevronLeft } from 'lucide-react';

export function StepDesignElement() {
    const { updateConfig, setStep, config } = useWizard();

    const handleSelect = (id: DesignElement) => {
        updateConfig({ designElement: id });

        const nextStep = getNextStep('design-element', { ...config, designElement: id });
        if (nextStep) {
            setStep(nextStep);
        }
    };

    const handleBack = () => {
        const prevStep = getPrevStep('design-element', config);
        if (prevStep) {
            setStep(prevStep);
        }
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
                    what would you like help with?
                </h2>
                <p className="text-[0.875rem] text-gray-400 text-center">
                    choose what you need designed
                </p>
            </div>

            <div className="flex flex-col gap-2.5">
                {DESIGN_ELEMENTS.map(de => (
                    <OptionCard
                        key={de.id}
                        label={de.label}
                        description={de.description}
                        icon={de.icon}
                        onClick={() => handleSelect(de.id)}
                        selected={config.designElement === de.id}
                    />
                ))}
            </div>
        </StepContainer>
    );
}
