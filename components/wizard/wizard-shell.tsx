'use client';

import { useWizard } from '@/lib/wizard-store';
import { ProgressBar } from '@/components/ui/progress-bar';
import { StepWelcome } from './step-welcome';
import { StepUseCase } from './step-use-case';
import { StepProductType } from './step-product-type';
import { StepConfigure } from './step-configure';
import { StepEstimate } from './step-estimate';
import { StepEnquiry } from './step-enquiry';
import { StepConfirmation } from './step-confirmation';

export function WizardShell() {
    const { step } = useWizard();

    const showProgress = step !== 'welcome' && step !== 'confirmation';

    return (
        <div className="min-h-dvh flex flex-col bg-[hsl(var(--surface-50))]">
            {showProgress && (
                <div className="sticky top-0 z-30 backdrop-ios border-b border-gray-100/60">
                    <ProgressBar currentStep={step} />
                </div>
            )}
            <div className="flex-1">
                {step === 'welcome' && <StepWelcome />}
                {step === 'use-case' && <StepUseCase />}
                {step === 'product-type' && <StepProductType />}
                {step === 'configure' && <StepConfigure />}
                {step === 'estimate' && <StepEstimate />}
                {step === 'enquiry' && <StepEnquiry />}
                {step === 'confirmation' && <StepConfirmation />}
            </div>
        </div>
    );
}
