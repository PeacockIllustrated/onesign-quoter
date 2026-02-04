'use client';

import { useState } from 'react';
import { useWizard, getNextStep, getPrevStep } from '@/lib/wizard-store';
import { FileUpload } from '@/components/ui/file-upload';
import { StepContainer } from '@/components/ui/step-container';
import { ChevronLeft, ArrowRight } from 'lucide-react';

export function StepFileUpload() {
    const { updateConfig, setStep, config } = useWizard();
    const [hasFile, setHasFile] = useState(false);

    // Determine the heading based on design source
    const getHeading = () => {
        if (config.designSource === 'have_design') {
            return {
                title: 'upload your design',
                description: 'share your finished artwork and we\'ll quote it',
            };
        }
        if (config.designSource === 'have_logo') {
            return {
                title: 'upload your logo',
                description: 'we\'ll help you turn your logo into a sign',
            };
        }
        // need_help with logo_icon selected
        return {
            title: 'upload your logo or icon',
            description: 'share your logo and we\'ll incorporate it into your design',
        };
    };

    const heading = getHeading();

    const handleFileSelected = (file: File | null) => {
        setHasFile(!!file);
        // In a real implementation, we'd store the file reference
        // For now, just track that a file was selected
    };

    const handleUploadComplete = (url: string) => {
        updateConfig({ uploadedAssetUrl: url });
    };

    const handleContinue = () => {
        const nextStep = getNextStep('file-upload', config);
        if (nextStep) {
            setStep(nextStep);
        }
    };

    const handleSkip = () => {
        // Allow skipping file upload
        const nextStep = getNextStep('file-upload', config);
        if (nextStep) {
            setStep(nextStep);
        }
    };

    const handleBack = () => {
        const prevStep = getPrevStep('file-upload', config);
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
                    {heading.title}
                </h2>
                <p className="text-[0.875rem] text-gray-400 text-center">
                    {heading.description}
                </p>
            </div>

            <div className="mb-6">
                <FileUpload
                    onFileSelected={handleFileSelected}
                    onUploadComplete={handleUploadComplete}
                    label="Drop your file here"
                    description="or click to browse"
                />
            </div>

            <div className="flex flex-col gap-3">
                <button
                    onClick={handleContinue}
                    disabled={!hasFile}
                    className={`
                        w-full py-3.5 rounded-xl font-medium text-sm
                        flex items-center justify-center gap-2
                        transition-all duration-200
                        ${hasFile
                            ? 'bg-black text-white hover:bg-gray-800'
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }
                    `}
                >
                    Continue
                    <ArrowRight size={18} />
                </button>

                <button
                    onClick={handleSkip}
                    className="w-full py-3 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                >
                    Skip for now - I&apos;ll send it later
                </button>
            </div>

            <p className="text-xs text-gray-400 text-center mt-6">
                Don&apos;t worry if you don&apos;t have files ready.
                <br />
                Our team will follow up to collect what they need.
            </p>
        </StepContainer>
    );
}
