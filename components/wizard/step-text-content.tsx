'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useWizard, getPrevStep } from '@/lib/wizard-store';
import { StepContainer } from '@/components/ui/step-container';
import { FontSelector } from '@/components/ui/font-selector';
import { getTextLineTypeById } from '@/lib/catalogue';
import { ChevronLeft, ArrowRight } from 'lucide-react';
import { loadGoogleFont, preconnectGoogleFonts, type FontWeight } from '@/lib/google-fonts';

export function StepTextContent() {
    const { updateConfig, setStep, config } = useWizard();

    // Get current text line being configured
    const textLines = config.textLines || [];
    const currentIndex = config.currentTextLineIndex ?? 0;
    const currentLine = textLines[currentIndex];
    const lineType = currentLine?.type;
    const lineTypeInfo = lineType ? getTextLineTypeById(lineType) : undefined;

    // Initialize text from current line or legacy textContent
    const [text, setText] = useState(currentLine?.text || config.textContent || '');
    // Per-line font: check line first, then fall back to global
    const [fontFamily, setFontFamily] = useState<string | undefined>(
        currentLine?.fontFamily || config.fontFamily
    );
    // Per-line font weight
    const [fontWeight, setFontWeight] = useState<FontWeight | undefined>(
        (currentLine?.fontWeight as FontWeight) || (config.fontWeight as FontWeight) || '400'
    );
    const [loadedFonts, setLoadedFonts] = useState<Set<string>>(new Set());
    const loadingRef = useRef<string | null>(null);

    // Preconnect to Google Fonts on mount
    useEffect(() => {
        preconnectGoogleFonts();
    }, []);

    // Load font when it changes
    useEffect(() => {
        if (!fontFamily || loadedFonts.has(fontFamily) || loadingRef.current === fontFamily) {
            return;
        }

        loadingRef.current = fontFamily;
        const fontToLoad = fontFamily;

        loadGoogleFont(fontToLoad)
            .then(() => {
                setLoadedFonts(prev => new Set(prev).add(fontToLoad));
            })
            .catch((err) => {
                console.error('Failed to load font:', err);
            })
            .finally(() => {
                if (loadingRef.current === fontToLoad) {
                    loadingRef.current = null;
                }
            });
    }, [fontFamily, loadedFonts]);

    const handleFontChange = useCallback((newFont: string | undefined, newWeight: FontWeight | undefined) => {
        setFontFamily(newFont);
        setFontWeight(newWeight || '400');
        // Don't update global config here - we'll save per-line font on continue
    }, []);

    const handleContinue = () => {
        // Update the current text line with the entered text AND per-line font + weight
        if (currentLine) {
            const updatedLines = [...textLines];
            updatedLines[currentIndex] = {
                ...currentLine,
                text: text,
                fontFamily: fontFamily, // Save per-line font
                fontWeight: fontWeight, // Save per-line weight
            };
            updateConfig({ textLines: updatedLines });
        } else {
            // Legacy: single text content (uses global font)
            updateConfig({ textContent: text, fontFamily, fontWeight });
        }

        // Go to finish selection for this line
        setStep('finish');
    };

    const handleBack = () => {
        const prevStep = getPrevStep('text-content', config);
        if (prevStep) {
            setStep(prevStep);
        }
    };

    const canContinue = text.trim().length > 0;

    // Dynamic heading based on line type
    const heading = lineTypeInfo
        ? `what should the ${lineTypeInfo.label.toLowerCase()} say?`
        : 'what should it say?';

    const description = lineTypeInfo?.description || 'enter the text for your sign';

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

            <div className="mb-6">
                <textarea
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder={lineType === 'primary' ? 'e.g. ACME CAFÉ' : lineType === 'secondary' ? 'e.g. Est. 2020' : 'e.g. Open Mon-Sat'}
                    className="w-full px-4 py-4 text-lg border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black resize-none"
                    rows={3}
                    autoFocus
                />
                <p className="text-xs text-gray-400 mt-2 text-center">
                    {text.length} characters
                </p>
            </div>

            {/* Preview */}
            {text.trim() && (
                <div className="mb-8 p-6 bg-gray-50 rounded-xl">
                    <p className="text-xs text-gray-400 mb-2 tracking-wide" style={{ textTransform: 'uppercase' }}>Preview</p>
                    <p
                        className="text-2xl text-center tracking-wide"
                        style={{
                            textTransform: 'none',
                            fontFamily: fontFamily && loadedFonts.has(fontFamily)
                                ? `"${fontFamily}", sans-serif`
                                : 'inherit',
                            fontWeight: fontWeight ? parseInt(fontWeight, 10) : 400,
                        }}
                    >
                        {text}
                    </p>

                    {/* Font Selector */}
                    <FontSelector
                        value={fontFamily}
                        weight={fontWeight}
                        onChange={handleFontChange}
                        previewText={text}
                    />
                </div>
            )}

            <button
                onClick={handleContinue}
                disabled={!canContinue}
                className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl font-semibold transition-all duration-200
                    ${canContinue
                        ? 'bg-black text-white active:scale-[0.98]'
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }
                `}
            >
                <span>Continue</span>
                <ArrowRight size={18} />
            </button>
        </StepContainer>
    );
}
