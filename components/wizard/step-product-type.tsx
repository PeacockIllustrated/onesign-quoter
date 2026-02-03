'use client';

import { useWizard } from '@/lib/wizard-store';
import { getUseCaseById, type UseCase } from '@/lib/catalogue';
import { OptionCard } from '@/components/ui/option-card';
import { StepContainer } from '@/components/ui/step-container';
import { ArrowLeft } from 'lucide-react';

export function StepProductType() {
    const { config, updateConfig, setStep } = useWizard();
    const useCase = getUseCaseById(config.use_case as UseCase);

    if (!useCase) return null;

    return (
        <StepContainer>
            <button onClick={() => setStep('use-case')} className="btn-secondary mb-6 gap-2">
                <ArrowLeft size={16} strokeWidth={2} /> back
            </button>
            <div className="mb-8">
                <h2 className="text-[1.75rem] font-bold mb-1.5 text-center leading-tight">what type of sign?</h2>
                <p className="text-[0.875rem] text-gray-400 text-center">choose a product for your {useCase.label}</p>
            </div>
            <div className="flex flex-col gap-2.5 stagger-children">
                {useCase.productTypes.map(pt => (
                    <OptionCard
                        key={pt.id}
                        label={pt.label}
                        description={pt.description}
                        icon={pt.icon}
                        onClick={() => {
                            updateConfig({ product_type: pt.id });
                            setStep('configure');
                        }}
                        selected={config.product_type === pt.id}
                    />
                ))}
            </div>
        </StepContainer>
    );
}
