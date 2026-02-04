'use client';

import { useWizard, getNextStep } from '@/lib/wizard-store';
import { getUseCaseById, type UseCase } from '@/lib/catalogue';
import { OptionCard } from '@/components/ui/option-card';
import { StepContainer } from '@/components/ui/step-container';
import { ChevronLeft } from 'lucide-react';

export function StepProductType() {
    const { config, updateConfig, setStep } = useWizard();
    const useCase = getUseCaseById(config.use_case as UseCase);

    if (!useCase) return null;

    // Add badges for popular options
    const getBadge = (productId: string): string | undefined => {
        // Most popular products
        if (productId === 'individual_letters' || productId === 'reception_sign') {
            return 'Most popular';
        }
        // Budget-friendly options
        if (productId === 'panel_sign') {
            return 'Budget-friendly';
        }
        // Premium products
        if (productId === 'feature_sign' || productId === 'feature_wall' || productId === 'projecting_sign' || productId === 'panel_with_letters') {
            return 'Premium';
        }
        return undefined;
    };

    const handleSelect = (productId: string) => {
        updateConfig({ product_type: productId });
        // Use smart routing - will go to presence if product has letters, otherwise design-source
        const nextStep = getNextStep('product-type', { ...config, product_type: productId });
        if (nextStep) {
            setStep(nextStep);
        }
    };

    return (
        <StepContainer>
            <button
                onClick={() => setStep('use-case')}
                className="flex items-center gap-1 text-gray-400 text-sm mb-6 -ml-1 hover:text-gray-600 transition-colors"
            >
                <ChevronLeft size={18} />
                <span>Back</span>
            </button>
            <div className="mb-8">
                <h2 className="text-[1.75rem] font-bold mb-1.5 text-center leading-tight">
                    choose your sign style
                </h2>
                <p className="text-[0.875rem] text-gray-400 text-center">
                    select the best option for your {useCase.label}
                </p>
            </div>
            <div className="flex flex-col gap-2.5 stagger-children">
                {useCase.productTypes.map(pt => (
                    <OptionCard
                        key={pt.id}
                        label={pt.label}
                        description={pt.description}
                        icon={pt.icon}
                        onClick={() => handleSelect(pt.id)}
                        selected={config.product_type === pt.id}
                        badge={getBadge(pt.id)}
                    />
                ))}
            </div>
        </StepContainer>
    );
}
