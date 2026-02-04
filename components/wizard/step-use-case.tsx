'use client';

import { useWizard, getNextStep } from '@/lib/wizard-store';
import { USE_CASES, type UseCase } from '@/lib/catalogue';
import { OptionCard } from '@/components/ui/option-card';
import { StepContainer } from '@/components/ui/step-container';

export function StepUseCase() {
    const { updateConfig, setStep, config } = useWizard();

    const handleSelect = (id: UseCase) => {
        updateConfig({ use_case: id });
        const useCase = USE_CASES.find(uc => uc.id === id);

        // Categories that skip to enquiry directly (no product selection)
        if (id === 'not_sure' || !useCase?.productTypes.length) {
            setStep('enquiry');
        } else if (useCase.productTypes.length === 1) {
            // Single product type - auto-select it and use smart routing
            const productType = useCase.productTypes[0].id;
            const updatedConfig = { ...config, use_case: id, product_type: productType };
            updateConfig({ product_type: productType });

            // Use getNextStep to properly route (will go to presence if product has letters)
            const nextStep = getNextStep('product-type', updatedConfig);
            if (nextStep) {
                setStep(nextStep);
            }
        } else {
            setStep('product-type');
        }
    };

    return (
        <StepContainer>
            <div className="mb-8">
                <h2 className="text-[1.75rem] font-bold mb-1.5 text-center leading-tight">
                    what are you making?
                </h2>
                <p className="text-[0.875rem] text-gray-400 text-center">
                    tell us about your project
                </p>
            </div>
            <div className="flex flex-col gap-2.5 stagger-children">
                {USE_CASES.map(uc => (
                    <OptionCard
                        key={uc.id}
                        label={uc.label}
                        description={uc.description}
                        icon={uc.icon}
                        onClick={() => handleSelect(uc.id)}
                        selected={config.use_case === uc.id}
                    />
                ))}
            </div>
        </StepContainer>
    );
}
