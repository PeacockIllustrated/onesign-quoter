'use client';

import { useWizard, getNextStep, getPrevStep } from '@/lib/wizard-store';
import {
    getColoursForVinylType,
    type VinylColourId,
    type PanelVinylTypeId,
} from '@/lib/catalogue';
import { StepContainer } from '@/components/ui/step-container';
import { ChevronLeft, Check } from 'lucide-react';

export function StepPanelVinylColour() {
    const { updateConfig, setStep, config } = useWizard();

    // Get available colours based on selected vinyl type
    const vinylType = config.panelVinylType as PanelVinylTypeId | undefined;
    const availableColours = vinylType ? getColoursForVinylType(vinylType) : [];

    const handleSelect = (colourId: VinylColourId) => {
        updateConfig({ vinylColour: colourId });
        const nextStep = getNextStep('panel-vinyl-colour', { ...config, vinylColour: colourId });
        if (nextStep) {
            setStep(nextStep);
        }
    };

    const handleBack = () => {
        const prevStep = getPrevStep('panel-vinyl-colour', config);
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
                    choose your colour
                </h2>
                <p className="text-[0.875rem] text-gray-400 text-center">
                    select the vinyl colour for your sign
                </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
                {availableColours.map(colour => {
                    const isSelected = config.vinylColour === colour.id;
                    const isLight = ['white', 'yellow'].includes(colour.id);

                    return (
                        <button
                            key={colour.id}
                            onClick={() => handleSelect(colour.id)}
                            className={`
                                relative flex flex-col items-center justify-center p-4 rounded-xl
                                border-2 transition-all duration-200
                                ${isSelected
                                    ? 'border-black ring-2 ring-black ring-offset-2'
                                    : 'border-gray-200 hover:border-gray-300'
                                }
                                active:scale-[0.98]
                            `}
                        >
                            {/* Colour Swatch */}
                            <div
                                className={`
                                    w-12 h-12 rounded-full mb-2
                                    ${isLight ? 'border border-gray-200' : ''}
                                    flex items-center justify-center
                                `}
                                style={{ backgroundColor: colour.hex }}
                            >
                                {isSelected && (
                                    <Check
                                        size={24}
                                        className={isLight ? 'text-gray-600' : 'text-white'}
                                        strokeWidth={3}
                                    />
                                )}
                            </div>

                            {/* Label */}
                            <span className="text-sm font-medium text-center">
                                {colour.label}
                            </span>
                        </button>
                    );
                })}
            </div>
        </StepContainer>
    );
}
