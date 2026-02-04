'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
import { useWizard, getPrevStep } from '@/lib/wizard-store';
import { calculateEstimateAction } from '@/lib/actions';
import { StepContainer } from '@/components/ui/step-container';
import { ChevronLeft, ArrowRight, Loader2 } from 'lucide-react';
import { getProductType, getPanelVinylTypeById, getVinylColourById, type UseCase } from '@/lib/catalogue';
import type { WizardConfig } from '@/lib/schemas';

/**
 * Create a fingerprint of the config to detect changes.
 * This ensures we recalculate when users go back and change options.
 */
function createConfigFingerprint(config: Partial<WizardConfig>): string {
    // Include all pricing-relevant fields
    const pricingFields = {
        product_type: config.product_type,
        presence: config.presence,
        textLines: config.textLines,
        textContent: config.textContent,
        finish: config.finish,
        size: config.size,
        customSizeMm: config.customSizeMm,
        illuminationType: config.illuminationType,
        lightColour: config.lightColour,
        panelVinylType: config.panelVinylType,
        vinylColour: config.vinylColour,
        tierMaterial: config.tierMaterial,
        width_mm: config.width_mm,
        height_mm: config.height_mm,
        letter_type: config.letter_type,
        letter_finish: config.letter_finish,
        letter_height_mm: config.letter_height_mm,
        letter_qty: config.letter_qty,
        panel_material: config.panel_material,
        panel_finish: config.panel_finish,
        illuminated: config.illuminated,
    };
    return JSON.stringify(pricingFields);
}

export function StepEstimate() {
    const { config, setEstimate, estimateResult, setStep } = useWizard();
    const [loading, setLoading] = useState(true);
    const lastFingerprintRef = useRef<string | null>(null);
    const product = getProductType(config.use_case as UseCase, config.product_type || '');

    // Create a fingerprint of the current config
    const configFingerprint = useMemo(() => createConfigFingerprint(config), [config]);

    const handleBack = () => {
        const prevStep = getPrevStep('estimate', config);
        if (prevStep) {
            setStep(prevStep);
        }
    };

    useEffect(() => {
        // Only skip if we have a result AND the config hasn't changed
        if (estimateResult && lastFingerprintRef.current === configFingerprint) {
            setLoading(false);
            return;
        }

        let cancelled = false;

        async function fetch() {
            setLoading(true);
            const result = await calculateEstimateAction(config as WizardConfig);
            if (cancelled) return;
            if (result.ok) {
                setEstimate({
                    price_display: result.price_display,
                    estimated_price_pence: result.estimated_price_pence,
                });
            } else {
                setEstimate({
                    price_display: 'get in touch for a quote',
                    estimated_price_pence: null,
                });
            }
            lastFingerprintRef.current = configFingerprint;
            setLoading(false);
        }

        fetch();
        return () => { cancelled = true; };
    }, [config, configFingerprint, estimateResult, setEstimate]);

    const summaryItems: { label: string; value: string }[] = [];
    if (product) summaryItems.push({ label: 'product', value: product.label });

    // Multi-line text flow (new UX)
    const textLines = config.textLines || [];
    if (textLines.length > 0) {
        textLines.forEach((line, index) => {
            const lineLabel = line.type === 'primary' ? 'primary text' :
                              line.type === 'secondary' ? 'secondary text' :
                              line.type === 'tertiary' ? 'tertiary text' : `text ${index + 1}`;
            if (line.text) {
                summaryItems.push({ label: lineLabel, value: line.text });
            }
            if (line.finish) {
                summaryItems.push({ label: `${lineLabel} finish`, value: line.finish.replace(/_/g, ' ') });
            }
            if (line.size) {
                const sizeValue = line.size === 'custom' && line.customSizeMm
                    ? `${line.customSizeMm}mm`
                    : line.size;
                summaryItems.push({ label: `${lineLabel} size`, value: sizeValue });
            }
        });
    }

    // Legacy single text flow
    if (textLines.length === 0 && config.textContent)
        summaryItems.push({ label: 'text', value: config.textContent });
    if (config.presence)
        summaryItems.push({ label: 'style tier', value: config.presence });
    // Legacy single finish/size (only if no textLines)
    if (textLines.length === 0 && config.size)
        summaryItems.push({ label: 'size', value: config.size === 'custom' && config.customSizeMm ? `${config.customSizeMm}mm` : config.size });
    if (textLines.length === 0 && config.finish)
        summaryItems.push({ label: 'finish', value: config.finish.replace(/_/g, ' ') });

    // Panel vinyl flow (panel signs without 3D letters)
    if (config.panelVinylType) {
        const vinylType = getPanelVinylTypeById(config.panelVinylType);
        summaryItems.push({ label: 'vinyl type', value: vinylType?.label || config.panelVinylType.replace(/_/g, ' ') });
    }
    if (config.vinylColour) {
        const vinylColour = getVinylColourById(config.vinylColour);
        summaryItems.push({ label: 'vinyl colour', value: vinylColour?.label || config.vinylColour });
    }
    // Panel size (when no text lines - panel vinyl flow)
    if (textLines.length === 0 && !config.textContent && config.size) {
        const sizeValue = config.size === 'custom' && config.customSizeMm
            ? `${config.customSizeMm}mm`
            : config.size;
        summaryItems.push({ label: 'panel size', value: sizeValue });
    }

    // Illumination
    if (config.illuminationType)
        summaryItems.push({ label: 'illumination', value: config.illuminationType === 'none' ? 'non-illuminated' : config.illuminationType });
    if (config.lightColour && config.illuminationType !== 'none')
        summaryItems.push({ label: 'light colour', value: config.lightColour.replace(/_/g, ' ') });
    if (config.installation?.type)
        summaryItems.push({ label: 'delivery', value: config.installation.type === 'professional' ? 'installed' : config.installation.type.replace(/_/g, ' ') });

    // Legacy fields (for old configure flow)
    if (!config.presence && config.width_mm && config.height_mm)
        summaryItems.push({ label: 'size', value: `${config.width_mm} × ${config.height_mm} mm` });
    if (textLines.length === 0 && !config.finish && config.panel_material)
        summaryItems.push({ label: 'material', value: config.panel_material.toLowerCase() });
    if (textLines.length === 0 && !config.finish && config.panel_finish)
        summaryItems.push({ label: 'finish', value: config.panel_finish.toLowerCase() });
    if (config.letter_type && config.letter_qty)
        summaryItems.push({ label: 'letters', value: `${config.letter_qty} × ${config.letter_height_mm ? config.letter_height_mm + 'mm ' : ''}${config.letter_type.toLowerCase()}` });
    const isLightbox = config.product_type === 'lightbox';
    if (!config.illuminationType && (config.illuminated || isLightbox))
        summaryItems.push({ label: 'illumination', value: 'led lit' });
    else if (!config.illuminationType && product?.hasIllumination)
        summaryItems.push({ label: 'illumination', value: 'non-illuminated' });

    return (
        <StepContainer>
            <button
                onClick={handleBack}
                className="flex items-center gap-1 text-gray-400 text-sm mb-6 -ml-1 hover:text-gray-600 transition-colors"
            >
                <ChevronLeft size={18} />
                <span>Back</span>
            </button>

            <div className="text-center">
                <h2 className="text-[1.75rem] font-bold mb-6 leading-tight">your estimate</h2>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                            <Loader2 className="animate-spin text-gray-400" size={20} />
                        </div>
                        <span className="text-[0.875rem] text-gray-400 animate-pulse-soft">calculating your estimate...</span>
                    </div>
                ) : (
                    <div className="animate-fade-up">
                        {/* Price card */}
                        <div className="card-base py-8 px-5 mb-5">
                            <p className="text-[2.5rem] font-bold mb-1.5 leading-none">
                                {estimateResult?.price_display}
                            </p>
                            <p className="text-[0.8125rem] text-gray-400">
                                estimated price — final quote may vary
                            </p>
                        </div>

                        {/* Summary */}
                        {summaryItems.length > 0 && (
                            <div className="card-base text-left mb-5 p-0">
                                <p className="text-[0.6875rem] text-gray-400 uppercase tracking-wider font-medium px-4 pt-3 pb-1">your configuration</p>
                                {summaryItems.map((item, i) => (
                                    <div
                                        key={item.label}
                                        className={`flex justify-between items-center px-4 py-2.5 text-[0.875rem] ${
                                            i < summaryItems.length - 1 ? 'border-b border-gray-50' : ''
                                        }`}
                                    >
                                        <span className="text-gray-400">{item.label}</span>
                                        <span className="font-medium">{item.value}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        <p className="text-[0.8125rem] text-gray-400 mb-6">
                            like what you see? submit your details and we&apos;ll prepare a full quote.
                        </p>

                        <button
                            onClick={() => setStep('enquiry')}
                            className="btn-primary w-full gap-2"
                        >
                            submit enquiry <ArrowRight size={18} strokeWidth={2} />
                        </button>
                    </div>
                )}
            </div>
        </StepContainer>
    );
}
