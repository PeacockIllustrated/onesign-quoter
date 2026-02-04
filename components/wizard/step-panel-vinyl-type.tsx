'use client';

import { useWizard, getNextStep, getPrevStep } from '@/lib/wizard-store';
import {
    PANEL_VINYL_TYPES,
    getBudgetVinylTypes,
    getPremiumVinylTypes,
    type PanelVinylTypeId,
    type VinylColourId,
} from '@/lib/catalogue';
import { OptionCard } from '@/components/ui/option-card';
import { StepContainer } from '@/components/ui/step-container';
import { ChevronLeft } from 'lucide-react';

export function StepPanelVinylType() {
    const { updateConfig, setStep, config } = useWizard();

    const handleSelect = (id: PanelVinylTypeId) => {
        // For premium vinyls, auto-set the colour since it's fixed
        const vinylType = PANEL_VINYL_TYPES.find(v => v.id === id);
        const updates: { panelVinylType: PanelVinylTypeId; vinylColour?: VinylColourId } = {
            panelVinylType: id,
        };

        // Premium vinyls have a single colour, set it automatically
        if (vinylType && vinylType.colours.length === 1) {
            updates.vinylColour = vinylType.colours[0] as VinylColourId;
        }

        updateConfig(updates);

        const nextStep = getNextStep('panel-vinyl-type', { ...config, ...updates });
        if (nextStep) {
            setStep(nextStep);
        }
    };

    const handleBack = () => {
        const prevStep = getPrevStep('panel-vinyl-type', config);
        if (prevStep) {
            setStep(prevStep);
        }
    };

    const budgetVinyls = getBudgetVinylTypes();
    const premiumVinyls = getPremiumVinylTypes();

    // Map vinyl types to icons
    const vinylIcons: Record<PanelVinylTypeId, string> = {
        standard_bw: 'Circle',
        standard_coloured: 'Palette',
        premium_silver: 'Sparkles',
        premium_gold: 'Sun',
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
                    what type of vinyl?
                </h2>
                <p className="text-[0.875rem] text-gray-400 text-center">
                    choose the material for your panel sign
                </p>
            </div>

            {/* Budget Friendly Section */}
            <div className="mb-6">
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-3">Budget Friendly</p>
                <div className="flex flex-col gap-2.5">
                    {budgetVinyls.map(v => (
                        <OptionCard
                            key={v.id}
                            label={v.label}
                            description={v.description}
                            icon={vinylIcons[v.id]}
                            onClick={() => handleSelect(v.id)}
                            selected={config.panelVinylType === v.id}
                            badge={v.badge}
                        />
                    ))}
                </div>
            </div>

            {/* Premium Section */}
            <div>
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-3">Premium</p>
                <div className="flex flex-col gap-2.5">
                    {premiumVinyls.map(v => (
                        <OptionCard
                            key={v.id}
                            label={v.label}
                            description={v.description}
                            icon={vinylIcons[v.id]}
                            onClick={() => handleSelect(v.id)}
                            selected={config.panelVinylType === v.id}
                            badge={v.badge}
                        />
                    ))}
                </div>
            </div>
        </StepContainer>
    );
}
