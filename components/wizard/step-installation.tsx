'use client';

import { useState } from 'react';
import { useWizard, getNextStep, getPrevStep } from '@/lib/wizard-store';
import {
    INSTALLATION_OPTIONS,
    HEIGHT_LEVELS,
    WALL_TYPES,
    type InstallationType,
    type HeightLevel,
    type WallType,
} from '@/lib/catalogue';
import { OptionCard } from '@/components/ui/option-card';
import { StepContainer } from '@/components/ui/step-container';
import { ChevronLeft, ArrowRight } from 'lucide-react';

export function StepInstallation() {
    const { updateConfig, setStep, config } = useWizard();

    const [installType, setInstallType] = useState<InstallationType | undefined>(
        config.installation?.type
    );
    const [postcode, setPostcode] = useState(config.installation?.postcode || '');
    const [heightLevel, setHeightLevel] = useState<HeightLevel | undefined>(
        config.installation?.heightLevel
    );
    const [wallType, setWallType] = useState<WallType | undefined>(
        config.installation?.wallType
    );

    const showLocationDetails = installType === 'professional';
    const canContinue =
        installType === 'diy_template' ||
        installType === 'supply_only' ||
        (installType === 'professional' && postcode.trim().length >= 3);

    const handleSelectType = (id: InstallationType) => {
        setInstallType(id);
        if (id !== 'professional') {
            // Skip location details, go directly to estimate
            updateConfig({
                installation: { type: id },
            });
            const nextStep = getNextStep('installation', {
                ...config,
                installation: { type: id },
            });
            if (nextStep) {
                setStep(nextStep);
            }
        }
    };

    const handleContinue = () => {
        if (!installType) return;

        updateConfig({
            installation: {
                type: installType,
                postcode: postcode.trim() || undefined,
                heightLevel,
                wallType,
            },
        });

        const nextStep = getNextStep('installation', {
            ...config,
            installation: { type: installType, postcode, heightLevel, wallType },
        });
        if (nextStep) {
            setStep(nextStep);
        }
    };

    const handleBack = () => {
        const prevStep = getPrevStep('installation', config);
        if (prevStep) {
            setStep(prevStep);
        }
    };

    // Map installation types to icons
    const installIcons: Record<InstallationType, string> = {
        professional: 'HardHat',
        diy_template: 'ClipboardList',
        supply_only: 'Package',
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
                    how would you like it delivered?
                </h2>
                <p className="text-[0.875rem] text-gray-400 text-center">
                    choose your installation option
                </p>
            </div>

            <div className="flex flex-col gap-2.5 stagger-children">
                {INSTALLATION_OPTIONS.map(opt => (
                    <OptionCard
                        key={opt.id}
                        label={opt.label}
                        description={opt.description}
                        icon={installIcons[opt.id]}
                        onClick={() => handleSelectType(opt.id)}
                        selected={installType === opt.id}
                        badge={opt.badge}
                    />
                ))}
            </div>

            {/* Location details for professional installation */}
            {showLocationDetails && (
                <div className="mt-8 space-y-6 animate-fade-up">
                    <div className="border-t border-gray-100 pt-6">
                        <h3 className="font-semibold text-sm mb-4">Installation location</h3>

                        {/* Postcode */}
                        <div className="mb-5">
                            <label className="block text-sm text-gray-500 mb-2">
                                Postcode
                            </label>
                            <input
                                type="text"
                                value={postcode}
                                onChange={e => setPostcode(e.target.value.toUpperCase())}
                                placeholder="e.g. SW1A 1AA"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black uppercase"
                                autoComplete="postal-code"
                            />
                        </div>

                        {/* Height level */}
                        <div className="mb-5">
                            <label className="block text-sm text-gray-500 mb-2">
                                Height from ground
                            </label>
                            <div className="grid grid-cols-1 gap-2">
                                {HEIGHT_LEVELS.map(h => (
                                    <button
                                        key={h.id}
                                        onClick={() => setHeightLevel(h.id)}
                                        className={`text-left px-4 py-3 rounded-xl border transition-all duration-200 ${
                                            heightLevel === h.id
                                                ? 'border-black bg-gray-50'
                                                : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                    >
                                        <p className="font-medium text-sm">{h.label}</p>
                                        <p className="text-xs text-gray-400">{h.description}</p>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Wall type */}
                        <div>
                            <label className="block text-sm text-gray-500 mb-2">
                                Wall type (optional)
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                                {WALL_TYPES.map(w => (
                                    <button
                                        key={w.id}
                                        onClick={() => setWallType(w.id)}
                                        className={`text-left px-3 py-2.5 rounded-xl border transition-all duration-200 ${
                                            wallType === w.id
                                                ? 'border-black bg-gray-50'
                                                : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                    >
                                        <p className="font-medium text-xs">{w.label}</p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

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
                        <span>Get my estimate</span>
                        <ArrowRight size={18} />
                    </button>
                </div>
            )}
        </StepContainer>
    );
}
