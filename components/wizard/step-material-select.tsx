'use client';

import { useWizard, getNextStep, getPrevStep } from '@/lib/wizard-store';
import {
    getMaterialsForPresence,
    type Presence,
    type TierMaterialId,
} from '@/lib/catalogue';
import { OptionCard } from '@/components/ui/option-card';
import { StepContainer } from '@/components/ui/step-container';
import { ChevronLeft } from 'lucide-react';

export function StepMaterialSelect() {
    const { updateConfig, setStep, config } = useWizard();

    const materials = getMaterialsForPresence(config.presence as Presence);

    const handleSelect = (id: TierMaterialId) => {
        updateConfig({ tierMaterial: id });

        const nextStep = getNextStep('material-select', { ...config, tierMaterial: id });
        if (nextStep) {
            setStep(nextStep);
        }
    };

    const handleBack = () => {
        const prevStep = getPrevStep('material-select', config);
        if (prevStep) {
            setStep(prevStep);
        }
    };

    // Map material IDs to icons
    const materialIcons: Record<TierMaterialId, string> = {
        unpainted: 'Circle',
        wet_painted: 'Palette',
        inset_silver: 'Sparkles',
        inset_gold: 'Sun',
        stainless_steel: 'Shield',
        copper: 'Flame',
        brass: 'Crown',
    };

    // Get tier name for heading
    const tierName = config.presence === 'bold' ? 'Gold' : 'Platinum';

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
                    what material?
                </h2>
                <p className="text-[0.875rem] text-gray-400 text-center">
                    choose the finish for your {tierName.toLowerCase()} tier sign
                </p>
            </div>

            <div className="flex flex-col gap-2.5">
                {materials.map(m => (
                    <OptionCard
                        key={m.id}
                        label={m.label}
                        description={m.description}
                        icon={materialIcons[m.id]}
                        onClick={() => handleSelect(m.id)}
                        selected={config.tierMaterial === m.id}
                        badge={m.badge}
                    />
                ))}
            </div>
        </StepContainer>
    );
}
