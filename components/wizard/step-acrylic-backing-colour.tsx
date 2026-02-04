'use client';

import { useState, useEffect } from 'react';
import { useWizard, getPrevStep } from '@/lib/wizard-store';
import { ACRYLIC_BACKING_COLOURS, getFinishById, type AcrylicBackingColourId } from '@/lib/catalogue';
import { StepContainer } from '@/components/ui/step-container';
import { ChevronLeft, Check, ChevronRight } from 'lucide-react';

export function StepAcrylicBackingColour() {
    const { updateConfig, setStep, config } = useWizard();

    // Get current text line being configured (if in multi-line flow)
    const textLines = config.textLines || [];
    const currentIndex = config.currentTextLineIndex ?? 0;
    const currentLine = textLines[currentIndex];

    // Get the current acrylic backing colour - per-line or global fallback
    const currentAcrylicBackingColour = currentLine?.acrylicBackingColour || config.acrylicBackingColour;

    const [selectedColour, setSelectedColour] = useState<AcrylicBackingColourId | undefined>(currentAcrylicBackingColour);

    // Sync state when config changes
    useEffect(() => {
        setSelectedColour(currentAcrylicBackingColour);
    }, [currentAcrylicBackingColour]);

    // Get the selected finish info for display
    const selectedFinish = currentLine?.finish || config.finish;
    const finishInfo = selectedFinish ? getFinishById(selectedFinish) : undefined;

    // Update colour selection (doesn't navigate yet - allows preview)
    const handleSelect = (id: AcrylicBackingColourId) => {
        setSelectedColour(id);

        // Update config immediately for 3D preview
        if (currentLine) {
            // Multi-line flow: update acrylic backing colour for current text line
            const updatedLines = [...textLines];
            updatedLines[currentIndex] = {
                ...currentLine,
                acrylicBackingColour: id,
            };
            updateConfig({ textLines: updatedLines, acrylicBackingColour: id });
        } else {
            // Legacy single-line flow
            updateConfig({ acrylicBackingColour: id });
        }
    };

    // Navigate to next step (always goes to size after acrylic backing colour)
    const handleNext = () => {
        if (!selectedColour) return;
        setStep('size');
    };

    const handleBack = () => {
        const prevStep = getPrevStep('acrylic-backing-colour', config);
        if (prevStep) {
            setStep(prevStep);
        }
    };

    // Check if we can proceed
    const canProceed = !!selectedColour;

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
                    choose your backing colour
                </h2>
                <p className="text-[0.875rem] text-gray-400 text-center">
                    {finishInfo
                        ? `select the acrylic colour behind your ${finishInfo.label.toLowerCase()} face`
                        : 'the acrylic letter sits behind the mirrored face layer'}
                </p>
                {currentLine && (
                    <p className="text-xs text-gray-400 text-center mt-1">
                        configuring: {currentLine.text}
                    </p>
                )}
            </div>

            {/* Information card about the construction */}
            <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-sm text-gray-600 leading-relaxed">
                    <strong>How it's made:</strong> A precision-cut acrylic letter forms the base,
                    with the mirrored finish applied to the front face. The backing colour
                    is visible around the edges and adds depth to your sign.
                </p>
            </div>

            {/* Colour grid */}
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-6">
                {ACRYLIC_BACKING_COLOURS.map(colour => (
                    <button
                        key={colour.id}
                        onClick={() => handleSelect(colour.id)}
                        className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all touch-manipulation ${
                            selectedColour === colour.id
                                ? 'border-black bg-gray-50'
                                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        }`}
                        style={{ minHeight: 90 }}
                    >
                        {/* Colour swatch */}
                        <div
                            className={`w-10 h-10 rounded-full border-2 ${
                                colour.hex === '#FFFFFF' || colour.hex === '#F5F5F5' || colour.hex === '#E8F4F8'
                                    ? 'border-gray-300'
                                    : 'border-transparent'
                            } shadow-sm flex items-center justify-center ${
                                colour.opacity < 1 ? 'bg-gradient-to-br from-white/50 to-gray-200/50' : ''
                            }`}
                            style={{
                                backgroundColor: colour.hex,
                                opacity: colour.opacity < 1 ? 0.8 : 1,
                            }}
                        >
                            {/* Show checkerboard pattern behind transparent swatches */}
                            {colour.opacity < 1 && (
                                <div
                                    className="absolute inset-0 rounded-full -z-10"
                                    style={{
                                        backgroundImage: 'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)',
                                        backgroundSize: '8px 8px',
                                        backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0px',
                                    }}
                                />
                            )}
                            {selectedColour === colour.id && (
                                <Check
                                    size={20}
                                    className={colour.hex === '#FFFFFF' || colour.hex === '#F5F5F5' || colour.hex === '#E8F4F8' || colour.hex === '#EAB308'
                                        ? 'text-gray-800'
                                        : 'text-white'}
                                    strokeWidth={3}
                                />
                            )}
                        </div>
                        {/* Label */}
                        <span className={`text-xs font-medium text-center ${
                            selectedColour === colour.id ? 'text-black' : 'text-gray-600'
                        }`}>
                            {colour.label}
                        </span>
                        {/* Badge */}
                        {colour.badge && (
                            <span className="absolute -top-1 -right-1 px-1.5 py-0.5 text-[9px] font-semibold bg-black text-white rounded">
                                {colour.badge}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Next button - allows preview before proceeding */}
            <div className="mt-8 pt-6 border-t border-gray-100">
                <button
                    onClick={handleNext}
                    disabled={!canProceed}
                    className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-black text-white font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:bg-gray-800 touch-manipulation"
                >
                    <span>Continue</span>
                    <ChevronRight size={20} />
                </button>
                <p className="text-xs text-gray-400 text-center mt-3">
                    Select a backing colour to see it in the 3D preview above
                </p>
            </div>
        </StepContainer>
    );
}
