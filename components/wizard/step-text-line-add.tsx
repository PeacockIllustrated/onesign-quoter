'use client';

import { useWizard, getPrevStep } from '@/lib/wizard-store';
import { TEXT_LINE_TYPES, type TextLineType } from '@/lib/catalogue';
import { OptionCard } from '@/components/ui/option-card';
import { StepContainer } from '@/components/ui/step-container';
import { ChevronLeft, Check, Pencil } from 'lucide-react';
import type { TextLine } from '@/lib/schemas';

export function StepTextLineAdd() {
    const { updateConfig, setStep, config } = useWizard();

    const textLines = config.textLines || [];

    // Check which line types have already been added and find their index
    const addedTypesMap = new Map<TextLineType, number>();
    textLines.forEach((line, index) => {
        addedTypesMap.set(line.type as TextLineType, index);
    });

    // Find the first incomplete step for a line
    const getNextIncompleteStep = (line: TextLine): 'text-content' | 'finish' | 'size' | null => {
        if (!line.text || line.text.trim() === '') return 'text-content';
        if (!line.finish) return 'finish';
        if (!line.size) return 'size';
        return null; // Line is complete
    };

    const handleSelectLineType = (type: TextLineType) => {
        const existingIndex = addedTypesMap.get(type);

        if (existingIndex !== undefined) {
            // Line already exists - edit it
            const existingLine = textLines[existingIndex];
            updateConfig({ currentTextLineIndex: existingIndex });

            // Go to the first incomplete step, or text-content if complete (to allow editing)
            const nextStep = getNextIncompleteStep(existingLine) || 'text-content';
            setStep(nextStep);
        } else {
            // Create a new text line entry
            const newLine = {
                type,
                text: '',
                finish: undefined,
                size: undefined,
            };

            // Add to textLines array and set as current
            const newTextLines = [...textLines, newLine];
            const newIndex = newTextLines.length - 1;

            updateConfig({
                textLines: newTextLines,
                currentTextLineIndex: newIndex,
            });

            // Go to text-content step to enter the text
            setStep('text-content');
        }
    };

    const handleEditLine = (index: number) => {
        const line = textLines[index];
        updateConfig({ currentTextLineIndex: index });

        // Go to the first incomplete step, or text-content if complete (to allow editing)
        const nextStep = getNextIncompleteStep(line) || 'text-content';
        setStep(nextStep);
    };

    const handleSelectLogoIcon = () => {
        // For logo/icon, go to file upload
        updateConfig({ designElement: 'logo_icon' });
        setStep('file-upload');
    };

    const handleDone = () => {
        // User is done adding text lines, proceed to illumination
        setStep('illumination-type');
    };

    const handleBack = () => {
        const prevStep = getPrevStep('text-line-add', config);
        if (prevStep) {
            setStep(prevStep);
        }
    };

    // Check if at least one line has been added and is complete
    const hasAnyLines = textLines.length > 0;
    const hasCompleteLines = textLines.some(line =>
        line.text && line.text.trim() !== '' && line.finish && line.size
    );

    // Check if a line is complete
    const isLineComplete = (line: TextLine) =>
        line.text && line.text.trim() !== '' && line.finish && line.size;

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
                    {hasAnyLines ? 'add another element?' : 'what should your sign include?'}
                </h2>
                <p className="text-[0.875rem] text-gray-400 text-center">
                    {hasAnyLines
                        ? 'tap to edit, or add more text lines'
                        : 'choose what to add to your sign'}
                </p>
            </div>

            {/* Show already added lines - clickable to edit */}
            {hasAnyLines && (
                <div className="mb-6 p-4 bg-gray-50 rounded-xl">
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-3">Your sign elements</p>
                    <div className="space-y-2">
                        {textLines.map((line, index) => {
                            const complete = isLineComplete(line);
                            return (
                                <button
                                    key={index}
                                    onClick={() => handleEditLine(index)}
                                    className="w-full flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all text-left"
                                >
                                    {complete ? (
                                        <Check size={18} className="text-green-600 shrink-0" />
                                    ) : (
                                        <div className="w-[18px] h-[18px] rounded-full border-2 border-amber-400 shrink-0" />
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <span className="font-medium capitalize text-sm">{line.type} text</span>
                                        <p className="text-gray-500 text-xs truncate">
                                            {line.text || 'Tap to add text'}
                                        </p>
                                    </div>
                                    <Pencil size={16} className="text-gray-400 shrink-0" />
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            <div className="flex flex-col gap-2.5 stagger-children">
                {TEXT_LINE_TYPES.map(lineType => {
                    const existingIndex = addedTypesMap.get(lineType.id);
                    const isAdded = existingIndex !== undefined;
                    const existingLine = isAdded ? textLines[existingIndex] : null;
                    const isComplete = existingLine ? isLineComplete(existingLine) : false;

                    return (
                        <OptionCard
                            key={lineType.id}
                            label={lineType.label}
                            description={isAdded
                                ? (isComplete ? 'Tap to edit' : 'Tap to continue')
                                : lineType.description
                            }
                            icon={lineType.icon}
                            onClick={() => handleSelectLineType(lineType.id)}
                            selected={isAdded && !!isComplete}
                            badge={isAdded ? (isComplete ? 'Complete' : 'In progress') : undefined}
                        />
                    );
                })}

                {/* Logo/Icon option */}
                <OptionCard
                    label="Logo / Icon"
                    description="Upload your logo or icon"
                    icon="Image"
                    onClick={handleSelectLogoIcon}
                    selected={false}
                />
            </div>

            {/* Done button - only show if at least one complete line */}
            {hasCompleteLines && (
                <div className="mt-8">
                    <button
                        onClick={handleDone}
                        className="w-full py-4 bg-black text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors active:scale-[0.98]"
                    >
                        Continue to illumination
                    </button>
                </div>
            )}
        </StepContainer>
    );
}
