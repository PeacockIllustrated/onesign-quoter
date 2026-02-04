'use client';

import { lazy, Suspense } from 'react';
import { useWizard, HIDDEN_PROGRESS_STEPS } from '@/lib/wizard-store';
import { ProgressBar } from '@/components/ui/progress-bar';
import { StepWelcome } from './step-welcome';
import { StepUseCase } from './step-use-case';
import { StepProductType } from './step-product-type';
import { StepConfigure } from './step-configure';
import { StepEstimate } from './step-estimate';
import { StepEnquiry } from './step-enquiry';
import { StepConfirmation } from './step-confirmation';
// New UX flow steps
import { StepDesignSource } from './step-design-source';
import { StepDesignElement } from './step-design-element';
import { StepFileUpload } from './step-file-upload';
import { StepPresence } from './step-presence';
import { StepMaterialSelect } from './step-material-select';
import { StepFinish } from './step-finish';
import { StepTextContent } from './step-text-content';
import { StepTextLineAdd } from './step-text-line-add';
import { StepSize } from './step-size';
import { StepIlluminationType } from './step-illumination-type';
import { StepLightColour } from './step-light-colour';
import { StepInstallation } from './step-installation';
// Paint colour step
import { StepPaintColour } from './step-paint-colour';
// Acrylic backing colour step (for mirrored finishes)
import { StepAcrylicBackingColour } from './step-acrylic-backing-colour';
// Panel sign vinyl steps
import { StepPanelVinylType } from './step-panel-vinyl-type';
import { StepPanelVinylColour } from './step-panel-vinyl-colour';

// Lazy load 3D preview for code splitting
const PreviewContainer = lazy(() => import('@/components/visualizer/preview-container'));

export function WizardShell() {
    const { step } = useWizard();

    const showProgress = !HIDDEN_PROGRESS_STEPS.includes(step);

    return (
        <div className="min-h-dvh flex flex-col bg-[hsl(var(--surface-50))]">
            {showProgress && (
                <div className="sticky top-0 z-30 backdrop-ios border-b border-gray-100/60">
                    <ProgressBar currentStep={step} />
                </div>
            )}
            {/* 3D Sign Preview - visible from Layer 4 onwards */}
            <Suspense fallback={null}>
                <PreviewContainer />
            </Suspense>
            <div className="flex-1">
                {step === 'welcome' && <StepWelcome />}
                {step === 'use-case' && <StepUseCase />}
                {step === 'product-type' && <StepProductType />}
                {/* New UX flow steps */}
                {step === 'design-source' && <StepDesignSource />}
                {step === 'design-element' && <StepDesignElement />}
                {step === 'file-upload' && <StepFileUpload />}
                {step === 'presence' && <StepPresence />}
                {step === 'material-select' && <StepMaterialSelect />}
                {step === 'finish' && <StepFinish />}
                {step === 'paint-colour' && <StepPaintColour />}
                {step === 'acrylic-backing-colour' && <StepAcrylicBackingColour />}
                {step === 'text-line-add' && <StepTextLineAdd />}
                {step === 'text-content' && <StepTextContent />}
                {step === 'size' && <StepSize />}
                {step === 'illumination-type' && <StepIlluminationType />}
                {step === 'light-colour' && <StepLightColour />}
                {step === 'installation' && <StepInstallation />}
                {/* Panel sign vinyl steps */}
                {step === 'panel-vinyl-type' && <StepPanelVinylType />}
                {step === 'panel-vinyl-colour' && <StepPanelVinylColour />}
                {/* Legacy + final steps */}
                {step === 'configure' && <StepConfigure />}
                {step === 'estimate' && <StepEstimate />}
                {step === 'enquiry' && <StepEnquiry />}
                {step === 'confirmation' && <StepConfirmation />}
            </div>
        </div>
    );
}
