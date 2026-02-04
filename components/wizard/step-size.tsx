'use client';

import { useState } from 'react';
import { useWizard, getPrevStep } from '@/lib/wizard-store';
import { SIZES, type SizeId, getTextLineTypeById } from '@/lib/catalogue';
import { OptionCard } from '@/components/ui/option-card';
import { StepContainer } from '@/components/ui/step-container';
import { ChevronLeft, ArrowRight } from 'lucide-react';

/**
 * Check if this is a panel sign vinyl flow (no text lines, just panel config)
 */
function isPanelVinylFlow(config: { panelVinylType?: string; textLines?: unknown[] }): boolean {
    // If we have a panelVinylType set and no text lines, we're in the panel vinyl flow
    return !!config.panelVinylType && (!config.textLines || config.textLines.length === 0);
}

export function StepSize() {
    const { updateConfig, setStep, config } = useWizard();

    // Check if we're in panel vinyl flow (no text lines)
    const isPanelFlow = isPanelVinylFlow(config);

    // Get current text line being configured (if in multi-line flow)
    const textLines = config.textLines || [];
    const currentIndex = config.currentTextLineIndex ?? 0;
    const currentLine = textLines[currentIndex];
    const lineType = currentLine?.type;
    const lineTypeInfo = lineType ? getTextLineTypeById(lineType) : undefined;

    // Initialize from current line or legacy config
    const currentSize = currentLine?.size || config.size;
    const currentCustomMm = currentLine?.customSizeMm || config.customSizeMm;

    const [customMm, setCustomMm] = useState<string>(currentCustomMm?.toString() || '');
    const [showCustomInput, setShowCustomInput] = useState(currentSize === 'custom');

    // Determine next step based on flow type
    const getNextStep = () => {
        if (isPanelFlow) {
            // Panel vinyl flow: size → installation
            return 'installation';
        }
        // 3D letters flow: size → text-line-add (to add more lines or continue)
        return 'text-line-add';
    };

    const handleSelect = (id: SizeId) => {
        if (id === 'custom') {
            setShowCustomInput(true);
            // Update but don't navigate yet
            if (currentLine) {
                const updatedLines = [...textLines];
                updatedLines[currentIndex] = { ...currentLine, size: id };
                updateConfig({ textLines: updatedLines });
            } else {
                updateConfig({ size: id });
            }
        } else {
            setShowCustomInput(false);
            // Update and navigate
            if (currentLine) {
                const updatedLines = [...textLines];
                updatedLines[currentIndex] = {
                    ...currentLine,
                    size: id,
                    customSizeMm: undefined,
                };
                updateConfig({ textLines: updatedLines });
            } else {
                updateConfig({ size: id, customSizeMm: undefined });
            }
            setStep(getNextStep());
        }
    };

    const handleCustomContinue = () => {
        const mm = parseInt(customMm, 10);
        if (mm >= 50 && mm <= 1500) {
            if (currentLine) {
                const updatedLines = [...textLines];
                updatedLines[currentIndex] = {
                    ...currentLine,
                    size: 'custom',
                    customSizeMm: mm,
                };
                updateConfig({ textLines: updatedLines });
            } else {
                updateConfig({ size: 'custom', customSizeMm: mm });
            }
            setStep(getNextStep());
        }
    };

    const handleBack = () => {
        const prevStep = getPrevStep('size', config);
        if (prevStep) {
            setStep(prevStep);
        }
    };

    // Map sizes to icons
    const sizeIcons: Record<SizeId, string> = {
        small: 'Circle',
        medium: 'CircleDot',
        large: 'Target',
        xl: 'Maximize',
        custom: 'Ruler',
    };

    const customMmValid = customMm && parseInt(customMm, 10) >= 50 && parseInt(customMm, 10) <= 1500;

    // Dynamic heading and description based on flow type
    const heading = isPanelFlow
        ? 'what size panel?'
        : lineTypeInfo
            ? `how big for ${lineTypeInfo.label.toLowerCase()}?`
            : 'how big?';

    const description = isPanelFlow
        ? 'choose the overall panel height'
        : `choose the letter height${lineTypeInfo ? ` for your ${lineTypeInfo.label.toLowerCase()}` : ''}`;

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
                    {heading}
                </h2>
                <p className="text-[0.875rem] text-gray-400 text-center">
                    {description}
                </p>
            </div>

            <div className="flex flex-col gap-2.5 stagger-children">
                {SIZES.map(s => (
                    <OptionCard
                        key={s.id}
                        label={s.label}
                        description={s.description}
                        icon={sizeIcons[s.id]}
                        onClick={() => handleSelect(s.id)}
                        selected={currentSize === s.id}
                        badge={s.badge}
                    />
                ))}
            </div>

            {/* Custom size input */}
            {showCustomInput && (
                <div className="mt-6 animate-fade-up">
                    <div className="flex gap-3">
                        <div className="flex-1">
                            <input
                                type="number"
                                value={customMm}
                                onChange={e => setCustomMm(e.target.value)}
                                placeholder="Enter height"
                                min={50}
                                max={1500}
                                className="w-full px-4 py-3 text-lg border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
                                inputMode="numeric"
                                autoFocus
                            />
                        </div>
                        <span className="flex items-center text-gray-400 font-medium">mm</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                        Enter a value between 50mm and 1500mm
                    </p>

                    <button
                        onClick={handleCustomContinue}
                        disabled={!customMmValid}
                        className={`w-full mt-4 flex items-center justify-center gap-2 py-4 rounded-xl font-semibold transition-all duration-200
                            ${customMmValid
                                ? 'bg-black text-white active:scale-[0.98]'
                                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            }
                        `}
                    >
                        <span>Continue</span>
                        <ArrowRight size={18} />
                    </button>
                </div>
            )}
        </StepContainer>
    );
}
