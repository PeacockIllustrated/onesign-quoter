'use client';

import { useWizard } from '@/lib/wizard-store';
import { StepContainer } from '@/components/ui/step-container';
import { CheckCircle2, RotateCcw } from 'lucide-react';

export function StepConfirmation() {
    const { reset } = useWizard();

    return (
        <StepContainer>
            <div className="text-center py-8">
                <div className="animate-scale-in mb-8">
                    <div className="w-20 h-20 rounded-full bg-black flex items-center justify-center mx-auto">
                        <CheckCircle2 size={40} className="text-white" strokeWidth={1.5} />
                    </div>
                </div>
                <div className="animate-fade-up">
                    <h2 className="text-[1.75rem] font-bold mb-3 leading-tight">thank you</h2>
                    <p className="text-[1.0625rem] text-gray-500 mb-1.5">
                        your enquiry has been submitted
                    </p>
                    <p className="text-[0.875rem] text-gray-400 mb-12">
                        our team will be in touch within 24 hours with a full quote
                    </p>

                    <button onClick={reset} className="btn-secondary gap-2 mx-auto">
                        <RotateCcw size={16} strokeWidth={2} /> start a new quote
                    </button>
                </div>
            </div>
        </StepContainer>
    );
}
