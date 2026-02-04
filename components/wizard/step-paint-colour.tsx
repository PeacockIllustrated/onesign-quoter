'use client';

import { useState, useEffect } from 'react';
import { useWizard, getPrevStep } from '@/lib/wizard-store';
import { PAINT_COLOURS, getFinishById, type PaintColourId } from '@/lib/catalogue';
import { StepContainer } from '@/components/ui/step-container';
import { ChevronLeft, Check, ChevronRight } from 'lucide-react';

export function StepPaintColour() {
    const { updateConfig, setStep, config } = useWizard();

    // Get current text line being configured (if in multi-line flow)
    const textLines = config.textLines || [];
    const currentIndex = config.currentTextLineIndex ?? 0;
    const currentLine = textLines[currentIndex];

    // Get the current paint colour - per-line or global fallback
    const currentPaintColour = currentLine?.paintColour || config.paintColour;
    const currentCustomRal = currentLine?.customRalCode || config.customRalCode || '';

    const [customRal, setCustomRal] = useState(currentCustomRal);
    const [selectedColour, setSelectedColour] = useState<PaintColourId | undefined>(currentPaintColour);

    // Sync state when config changes
    useEffect(() => {
        setSelectedColour(currentPaintColour);
        setCustomRal(currentCustomRal);
    }, [currentPaintColour, currentCustomRal]);

    // Get the selected finish info for display
    const selectedFinish = currentLine?.finish || config.finish;
    const finishInfo = selectedFinish ? getFinishById(selectedFinish) : undefined;

    // Update colour selection (doesn't navigate yet - allows preview)
    const handleSelect = (id: PaintColourId) => {
        setSelectedColour(id);

        if (id !== 'ral_custom') {
            // Update config immediately for 3D preview
            if (currentLine) {
                // Multi-line flow: update paint colour for current text line
                const updatedLines = [...textLines];
                updatedLines[currentIndex] = {
                    ...currentLine,
                    paintColour: id,
                    customRalCode: undefined,
                };
                updateConfig({ textLines: updatedLines, paintColour: id, customRalCode: undefined });
            } else {
                // Legacy single-line flow
                updateConfig({ paintColour: id, customRalCode: undefined });
            }
        } else {
            // For custom RAL, just update the selection state
            if (currentLine) {
                const updatedLines = [...textLines];
                updatedLines[currentIndex] = {
                    ...currentLine,
                    paintColour: id,
                };
                updateConfig({ textLines: updatedLines, paintColour: id });
            } else {
                updateConfig({ paintColour: id });
            }
        }
    };

    // Handle custom RAL input change
    const handleCustomRalChange = (value: string) => {
        setCustomRal(value);
        // Update config as user types for live preview
        if (currentLine) {
            const updatedLines = [...textLines];
            updatedLines[currentIndex] = {
                ...currentLine,
                paintColour: 'ral_custom',
                customRalCode: value.trim().toUpperCase(),
            };
            updateConfig({ textLines: updatedLines, paintColour: 'ral_custom', customRalCode: value.trim().toUpperCase() });
        } else {
            updateConfig({ paintColour: 'ral_custom', customRalCode: value.trim().toUpperCase() });
        }
    };

    // Navigate to next step
    const handleNext = () => {
        if (selectedColour === 'ral_custom' && !customRal.trim()) {
            return; // Don't proceed without RAL code
        }
        setStep('size');
    };

    const handleBack = () => {
        const prevStep = getPrevStep('paint-colour', config);
        if (prevStep) {
            setStep(prevStep);
        }
    };

    // Check if we can proceed
    const canProceed = selectedColour && (selectedColour !== 'ral_custom' || customRal.trim());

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
                    what colour would you like?
                </h2>
                <p className="text-[0.875rem] text-gray-400 text-center">
                    {finishInfo
                        ? `choose a colour for your ${finishInfo.label.toLowerCase()} finish`
                        : 'select a paint colour for your sign'}
                </p>
                {currentLine && (
                    <p className="text-xs text-gray-400 text-center mt-1">
                        configuring: {currentLine.text}
                    </p>
                )}
            </div>

            {/* Colour grid */}
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-6">
                {PAINT_COLOURS.filter(c => c.id !== 'ral_custom').map(colour => (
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
                                colour.hex === '#FFFFFF' ? 'border-gray-300' : 'border-transparent'
                            } shadow-sm flex items-center justify-center`}
                            style={{ backgroundColor: colour.hex }}
                        >
                            {selectedColour === colour.id && (
                                <Check
                                    size={20}
                                    className={colour.hex === '#FFFFFF' || colour.hex === '#FDD835' || colour.hex === '#EAB308'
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

            {/* Custom RAL option */}
            <div className="border-t border-gray-100 pt-6">
                <button
                    onClick={() => handleSelect('ral_custom')}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all touch-manipulation ${
                        selectedColour === 'ral_custom'
                            ? 'border-black bg-gray-50'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                >
                    {/* Multi-colour swatch */}
                    <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center"
                        style={{
                            background: 'conic-gradient(#ff0000, #ff7f00, #ffff00, #00ff00, #00ffff, #0000ff, #8b00ff, #ff0000)'
                        }}
                    >
                        {selectedColour === 'ral_custom' && (
                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                                <Check size={16} className="text-black" strokeWidth={3} />
                            </div>
                        )}
                    </div>
                    <div className="flex-1 text-left">
                        <p className="font-medium text-gray-900">Custom RAL Colour</p>
                        <p className="text-sm text-gray-500">Specify any RAL code for exact colour matching</p>
                    </div>
                    <span className="px-2 py-0.5 text-[10px] font-semibold bg-gray-100 text-gray-600 rounded">
                        Custom
                    </span>
                </button>

                {/* Custom RAL input field */}
                {selectedColour === 'ral_custom' && (
                    <div className="mt-4">
                        <input
                            type="text"
                            value={customRal}
                            onChange={(e) => handleCustomRalChange(e.target.value)}
                            placeholder="e.g. RAL 7016"
                            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-black focus:outline-none transition-colors text-center font-mono text-lg uppercase"
                            maxLength={12}
                        />
                    </div>
                )}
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
                    Select a colour to see it in the 3D preview above
                </p>
            </div>
        </StepContainer>
    );
}
