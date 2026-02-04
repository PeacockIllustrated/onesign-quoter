'use client';

import { useWizard, getNextStep, getPrevStep } from '@/lib/wizard-store';
import { DESIGN_SOURCES, type DesignSource } from '@/lib/catalogue';
import { OptionCard } from '@/components/ui/option-card';
import { StepContainer } from '@/components/ui/step-container';
import { ChevronLeft } from 'lucide-react';

export function StepDesignSource() {
    const { updateConfig, setStep, config } = useWizard();

    const handleSelect = (id: DesignSource) => {
        updateConfig({ designSource: id });
        const nextStep = getNextStep('design-source', { ...config, designSource: id });
        if (nextStep) {
            setStep(nextStep);
        }
    };

    const handleBack = () => {
        // Use getPrevStep to properly navigate back
        // This will go to 'presence' if the product has letters, otherwise 'product-type'
        const prevStep = getPrevStep('design-source', config);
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
                    do you have a design?
                </h2>
                <p className="text-[0.875rem] text-gray-400 text-center">
                    tell us where you&apos;re starting from
                </p>
            </div>

            <div className="flex flex-col gap-2.5 stagger-children">
                {DESIGN_SOURCES.map(ds => (
                    <OptionCard
                        key={ds.id}
                        label={ds.label}
                        description={ds.description}
                        icon={ds.icon}
                        onClick={() => handleSelect(ds.id)}
                        selected={config.designSource === ds.id}
                    />
                ))}
            </div>
        </StepContainer>
    );
}
