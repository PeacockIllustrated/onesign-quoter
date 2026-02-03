'use client';

import { useWizard } from '@/lib/wizard-store';
import { USE_CASES, type UseCase } from '@/lib/catalogue';
import { OptionCard } from '@/components/ui/option-card';
import { StepContainer } from '@/components/ui/step-container';

export function StepUseCase() {
    const { updateConfig, setStep, config } = useWizard();

    const handleSelect = (id: UseCase) => {
        updateConfig({ use_case: id });
        const useCase = USE_CASES.find(uc => uc.id === id);
        if (id === 'other' || !useCase?.productTypes.length) {
            setStep('enquiry');
        } else if (useCase.productTypes.length === 1) {
            updateConfig({ product_type: useCase.productTypes[0].id });
            setStep('configure');
        } else {
            setStep('product-type');
        }
    };

    return (
        <StepContainer>
            <div className="mb-8">
                <h2 className="text-[1.75rem] font-bold mb-1.5 text-center leading-tight">what do you need signage for?</h2>
                <p className="text-[0.875rem] text-gray-400 text-center">select the option that best describes your project</p>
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
