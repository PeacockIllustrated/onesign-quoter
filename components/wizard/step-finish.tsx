'use client';

import { useState, useEffect } from 'react';
import { useWizard, getPrevStep } from '@/lib/wizard-store';
import { getFinishesForPresence, getPresenceById, finishRequiresColour, finishIsMirrored, type FinishId, type Presence } from '@/lib/catalogue';
import { OptionCard } from '@/components/ui/option-card';
import { StepContainer } from '@/components/ui/step-container';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function StepFinish() {
    const { updateConfig, setStep, config } = useWizard();

    // Get current text line being configured (if in multi-line flow)
    const textLines = config.textLines || [];
    const currentIndex = config.currentTextLineIndex ?? 0;
    const currentLine = textLines[currentIndex];

    // Get currently selected finish (from current line or legacy)
    const currentFinish = currentLine?.finish || config.finish;
    const [selectedFinish, setSelectedFinish] = useState<FinishId | undefined>(currentFinish);

    // Sync state when config changes
    useEffect(() => {
        setSelectedFinish(currentFinish);
    }, [currentFinish]);

    // Get finishes filtered by the selected presence tier
    const presence = config.presence as Presence | undefined;
    const presenceInfo = presence ? getPresenceById(presence) : undefined;
    const availableFinishes = presence
        ? getFinishesForPresence(presence)
        : []; // Fallback: show none if no presence selected

    // Handle finish selection (updates preview but doesn't navigate)
    const handleSelect = (id: FinishId) => {
        setSelectedFinish(id);

        // Update config immediately for 3D preview
        if (currentLine) {
            // Multi-line flow: update finish for current text line
            const updatedLines = [...textLines];
            updatedLines[currentIndex] = {
                ...currentLine,
                finish: id,
                // Clear paint colour if switching to a non-paint finish
                ...(finishRequiresColour(id) ? {} : { paintColour: undefined, customRalCode: undefined }),
                // Clear acrylic backing colour if switching to a non-mirrored finish
                ...(finishIsMirrored(id) ? {} : { acrylicBackingColour: undefined }),
            };
            updateConfig({ textLines: updatedLines, finish: id });
        } else {
            // Legacy single-line flow
            updateConfig({ finish: id });
        }
    };

    // Navigate to next step
    const handleNext = () => {
        if (!selectedFinish) return;

        // Check if this finish requires a colour selection
        if (finishRequiresColour(selectedFinish)) {
            // Go to paint colour selection
            setStep('paint-colour');
        } else if (finishIsMirrored(selectedFinish)) {
            // Mirrored finishes need acrylic backing colour selection
            // Clear any previously selected paint colour
            if (currentLine) {
                const updatedLines = [...textLines];
                updatedLines[currentIndex] = {
                    ...currentLine,
                    paintColour: undefined,
                    customRalCode: undefined,
                };
                updateConfig({ textLines: updatedLines, paintColour: undefined, customRalCode: undefined });
            } else {
                updateConfig({ paintColour: undefined, customRalCode: undefined });
            }
            setStep('acrylic-backing-colour');
        } else {
            // Clear any previously selected paint colour and acrylic backing (for other metal finishes)
            if (currentLine) {
                const updatedLines = [...textLines];
                updatedLines[currentIndex] = {
                    ...currentLine,
                    paintColour: undefined,
                    customRalCode: undefined,
                    acrylicBackingColour: undefined,
                };
                updateConfig({ textLines: updatedLines, paintColour: undefined, customRalCode: undefined, acrylicBackingColour: undefined });
            } else {
                updateConfig({ paintColour: undefined, customRalCode: undefined, acrylicBackingColour: undefined });
            }
            // Go to size selection for this line
            setStep('size');
        }
    };

    const handleBack = () => {
        const prevStep = getPrevStep('finish', config);
        if (prevStep) {
            setStep(prevStep);
        }
    };

    // Map finishes to icons
    const finishIcons: Record<FinishId, string> = {
        matte: 'Square',
        gloss: 'Sparkles',
        mirrored_gold: 'Sun',
        mirrored_silver: 'Moon',
        brushed: 'Grip',
        unpainted: 'Circle',
        powder_coated: 'Paintbrush',
        wet_painted: 'Palette',
        copper: 'Hexagon',
        brass: 'Octagon',
        stainless_steel: 'Shield',
        inset_silver: 'Layers',
        inset_gold: 'Award',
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
                    what finish do you prefer?
                </h2>
                <p className="text-[0.875rem] text-gray-400 text-center">
                    {presenceInfo
                        ? `${presenceInfo.tierName} tier finishes for your ${currentLine?.type || ''} text`
                        : 'choose the look and feel for your letters'}
                </p>
                {currentLine && (
                    <p className="text-xs text-gray-400 text-center mt-1">
                        configuring: {currentLine.text}
                    </p>
                )}
            </div>

            {availableFinishes.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                    <p>Please select a style tier first</p>
                </div>
            ) : (
                <>
                    <div className="flex flex-col gap-2.5 stagger-children">
                        {availableFinishes.map(f => (
                            <OptionCard
                                key={f.id}
                                label={f.label}
                                description={f.description}
                                icon={finishIcons[f.id]}
                                onClick={() => handleSelect(f.id)}
                                selected={selectedFinish === f.id}
                                badge={f.badge}
                            />
                        ))}
                    </div>

                    {/* Next button - allows preview before proceeding */}
                    <div className="mt-8 pt-6 border-t border-gray-100">
                        <button
                            onClick={handleNext}
                            disabled={!selectedFinish}
                            className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-black text-white font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:bg-gray-800 touch-manipulation"
                        >
                            <span>Continue</span>
                            <ChevronRight size={20} />
                        </button>
                        <p className="text-xs text-gray-400 text-center mt-3">
                            Select a finish to see it in the 3D preview above
                        </p>
                    </div>
                </>
            )}
        </StepContainer>
    );
}
