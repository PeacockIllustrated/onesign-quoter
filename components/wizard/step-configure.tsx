'use client';

import { useState } from 'react';
import { useWizard } from '@/lib/wizard-store';
import { getProductType, getPresetsForProduct, PANEL_MATERIALS, PANEL_FINISHES, LETTER_TYPES, LETTER_HEIGHTS, LETTER_FINISHES, type UseCase } from '@/lib/catalogue';
import { StepContainer } from '@/components/ui/step-container';
import { ArrowLeft, ArrowRight, ChevronDown, Check } from 'lucide-react';

type Section = 'size' | 'material' | 'letters' | 'extras';

function SectionHeader({ title, subtitle, open, done, onClick }: {
    title: string;
    subtitle: string;
    open: boolean;
    done: boolean;
    onClick: () => void;
}) {
    return (
        <button
            onClick={onClick}
            className="w-full flex items-center justify-between py-4 text-left active:bg-gray-50/50 transition-colors rounded-lg -mx-2 px-2"
            style={{ WebkitTapHighlightColor: 'transparent' }}
        >
            <div className="flex items-center gap-3">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-300 shrink-0 ${
                    done ? 'bg-black text-white scale-100' : 'bg-gray-100 text-gray-400 scale-100'
                }`}>
                    {done ? <Check size={14} strokeWidth={2.5} /> : null}
                </div>
                <div>
                    <p className="font-semibold text-[0.9375rem]">{title}</p>
                    <p className="text-[0.8125rem] text-gray-400 leading-snug">{subtitle}</p>
                </div>
            </div>
            <ChevronDown
                size={18}
                className={`text-gray-300 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
            />
        </button>
    );
}

export function StepConfigure() {
    const { config, updateConfig, setStep, setEstimate } = useWizard();
    const product = getProductType(config.use_case as UseCase, config.product_type || '');
    const presets = getPresetsForProduct(config.product_type || '');

    const [customDims, setCustomDims] = useState(false);
    const [openSection, setOpenSection] = useState<Section>('size');

    if (!product) return null;

    const nextSection = (current: Section): Section | null => {
        const visible = sections.filter(s => s.show);
        const idx = visible.findIndex(s => s.key === current);
        return idx >= 0 && idx < visible.length - 1 ? visible[idx + 1].key : null;
    };

    const handlePreset = (width: number, height: number) => {
        updateConfig({ width_mm: width, height_mm: height });
        setCustomDims(false);
        // Auto-advance to next section after selecting a preset
        const next = nextSection('size');
        if (next) setTimeout(() => setOpenSection(next), 250);
    };

    const toggleSection = (s: Section) => {
        setOpenSection(s);
    };

    const sizeComplete = !!(config.width_mm && config.height_mm);
    const materialComplete = !product.hasPanel || !!(config.panel_material);
    const lettersComplete = !product.hasLetters || !!(config.letter_type && config.letter_height_mm && config.letter_qty && config.letter_finish);

    const canContinue = sizeComplete;

    const sections: { key: Section; show: boolean }[] = [
        { key: 'size', show: true },
        { key: 'material', show: !!product.hasPanel },
        { key: 'letters', show: !!product.hasLetters },
        { key: 'extras', show: !!(product.hasIllumination) },
    ];

    return (
        <StepContainer>
            <button onClick={() => setStep('product-type')} className="btn-secondary mb-5 gap-2">
                <ArrowLeft size={16} strokeWidth={2} /> back
            </button>
            <div className="mb-5">
                <h2 className="text-[1.75rem] font-bold mb-1 text-center leading-tight">configure your {product.label}</h2>
                <p className="text-[0.8125rem] text-gray-400 text-center">complete each section below</p>
            </div>

            {/* Sections in an iOS-style grouped card */}
            <div className="card-base p-0 divide-y divide-gray-100/80 mb-6">
                {/* SIZE */}
                {sections[0].show && (
                    <div className="px-4">
                        <SectionHeader
                            title="size"
                            subtitle={sizeComplete ? `${config.width_mm} × ${config.height_mm} mm` : 'choose dimensions'}
                            open={openSection === 'size'}
                            done={sizeComplete}
                            onClick={() => toggleSection('size')}
                        />
                        {openSection === 'size' && (
                            <div className="pb-4 animate-section-open">
                                {presets.length > 0 && (
                                    <div className="grid grid-cols-2 gap-2 mb-3">
                                        {presets.map(p => (
                                            <button
                                                key={p.label}
                                                onClick={() => handlePreset(p.width_mm, p.height_mm)}
                                                className={`text-left text-[0.8125rem] p-3 rounded-lg transition-all active:scale-[0.97] ${
                                                    config.width_mm === p.width_mm && config.height_mm === p.height_mm && !customDims
                                                        ? 'bg-black text-white font-medium'
                                                        : 'bg-gray-50 text-gray-600 active:bg-gray-100'
                                                }`}
                                                style={{ WebkitTapHighlightColor: 'transparent' }}
                                            >
                                                {p.label}
                                            </button>
                                        ))}
                                        <button
                                            onClick={() => setCustomDims(true)}
                                            className={`text-left text-[0.8125rem] p-3 rounded-lg transition-all active:scale-[0.97] ${
                                                customDims ? 'bg-black text-white font-medium' : 'bg-gray-50 text-gray-600 active:bg-gray-100'
                                            }`}
                                            style={{ WebkitTapHighlightColor: 'transparent' }}
                                        >
                                            custom size
                                        </button>
                                    </div>
                                )}
                                {(customDims || presets.length === 0) && (
                                    <div className="flex gap-2.5">
                                        <div className="flex-1">
                                            <label className="text-[0.75rem] text-gray-400 mb-1 block font-medium">width (mm)</label>
                                            <input
                                                type="number"
                                                inputMode="numeric"
                                                value={config.width_mm || ''}
                                                onChange={e => updateConfig({ width_mm: Number(e.target.value) || undefined })}
                                                className="input-field"
                                                placeholder="e.g. 2400"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <label className="text-[0.75rem] text-gray-400 mb-1 block font-medium">height (mm)</label>
                                            <input
                                                type="number"
                                                inputMode="numeric"
                                                value={config.height_mm || ''}
                                                onChange={e => updateConfig({ height_mm: Number(e.target.value) || undefined })}
                                                className="input-field"
                                                placeholder="e.g. 800"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* MATERIAL & FINISH */}
                {sections[1].show && (
                    <div className="px-4">
                        <SectionHeader
                            title="material & finish"
                            subtitle={materialComplete && config.panel_material ? `${config.panel_material}${config.panel_finish ? `, ${config.panel_finish}` : ''}` : 'optional — defaults applied'}
                            open={openSection === 'material'}
                            done={materialComplete && !!config.panel_material}
                            onClick={() => toggleSection('material')}
                        />
                        {openSection === 'material' && (
                            <div className="pb-4 animate-section-open">
                                <div className="flex flex-col gap-2.5">
                                    <div>
                                        <label className="text-[0.75rem] text-gray-400 mb-1 block font-medium">material</label>
                                        <select
                                            value={config.panel_material || ''}
                                            onChange={e => updateConfig({ panel_material: e.target.value })}
                                            className="input-field"
                                        >
                                            <option value="">select</option>
                                            {PANEL_MATERIALS.map(m => (
                                                <option key={m.value} value={m.value}>{m.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-[0.75rem] text-gray-400 mb-1 block font-medium">finish</label>
                                        <select
                                            value={config.panel_finish || ''}
                                            onChange={e => updateConfig({ panel_finish: e.target.value })}
                                            className="input-field"
                                        >
                                            <option value="">select</option>
                                            {PANEL_FINISHES.map(f => (
                                                <option key={f.value} value={f.value}>{f.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* LETTERS */}
                {sections[2].show && (
                    <div className="px-4">
                        <SectionHeader
                            title="letters"
                            subtitle={lettersComplete ? `${config.letter_qty} × ${config.letter_height_mm}mm ${config.letter_type}, ${config.letter_finish?.toLowerCase()}` : 'type, size & quantity'}
                            open={openSection === 'letters'}
                            done={lettersComplete}
                            onClick={() => toggleSection('letters')}
                        />
                        {openSection === 'letters' && (
                            <div className="pb-4 animate-section-open">
                                <div className="flex flex-col gap-2.5">
                                    <div className="grid grid-cols-2 gap-2.5">
                                        <div>
                                            <label className="text-[0.75rem] text-gray-400 mb-1 block font-medium">letter type</label>
                                            <select
                                                value={config.letter_type || ''}
                                                onChange={e => updateConfig({ letter_type: e.target.value, letter_finish: undefined })}
                                                className="input-field"
                                            >
                                                <option value="">select</option>
                                                {LETTER_TYPES.map(t => (
                                                    <option key={t.value} value={t.value}>{t.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-[0.75rem] text-gray-400 mb-1 block font-medium">letter height</label>
                                            <select
                                                value={config.letter_height_mm || ''}
                                                onChange={e => updateConfig({ letter_height_mm: Number(e.target.value) || undefined })}
                                                className="input-field"
                                            >
                                                <option value="">select</option>
                                                {LETTER_HEIGHTS.map(h => (
                                                    <option key={h.value} value={h.value}>{h.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2.5">
                                        <div>
                                            <label className="text-[0.75rem] text-gray-400 mb-1 block font-medium">letter finish</label>
                                            <select
                                                value={config.letter_finish || ''}
                                                onChange={e => updateConfig({ letter_finish: e.target.value })}
                                                className="input-field"
                                            >
                                                <option value="">select</option>
                                                {(LETTER_FINISHES[config.letter_type || ''] || LETTER_FINISHES['Fabricated']).map(f => (
                                                    <option key={f.value} value={f.value}>{f.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-[0.75rem] text-gray-400 mb-1 block font-medium">number of letters</label>
                                            <input
                                                type="number"
                                                inputMode="numeric"
                                                min={1}
                                                value={config.letter_qty || ''}
                                                onChange={e => updateConfig({ letter_qty: Number(e.target.value) || undefined })}
                                                className="input-field"
                                                placeholder="e.g. 8"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-[0.75rem] text-gray-400 mb-1 block font-medium">your text</label>
                                        <input
                                            type="text"
                                            value={config.text_content || ''}
                                            onChange={e => updateConfig({ text_content: e.target.value })}
                                            className="input-field"
                                            placeholder="e.g. business name"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* EXTRAS */}
                {sections[3].show && (
                    <div className="px-4">
                        <SectionHeader
                            title="extras"
                            subtitle={config.illuminated ? 'led illumination' : 'illumination & colour'}
                            open={openSection === 'extras'}
                            done={config.illuminated !== undefined}
                            onClick={() => toggleSection('extras')}
                        />
                        {openSection === 'extras' && (
                            <div className="pb-4 animate-section-open">
                                {config.product_type === 'lightbox' ? (
                                    <div className="flex items-center justify-between py-2">
                                        <span className="text-[0.9375rem]">illuminated (led lit)</span>
                                        <span className="text-[0.8125rem] text-gray-400 font-medium">always on</span>
                                    </div>
                                ) : (
                                    <label className="flex items-center justify-between cursor-pointer py-2" style={{ WebkitTapHighlightColor: 'transparent' }}>
                                        <span className="text-[0.9375rem]">illuminated (led lit)</span>
                                        <input
                                            type="checkbox"
                                            checked={config.illuminated ?? false}
                                            onChange={e => updateConfig({ illuminated: e.target.checked })}
                                            className="toggle-ios"
                                        />
                                    </label>
                                )}
                                <div className="mt-3">
                                    <label className="text-[0.75rem] text-gray-400 mb-1 block font-medium">colour preference (optional)</label>
                                    <input
                                        type="text"
                                        value={config.colour_preference || ''}
                                        onChange={e => updateConfig({ colour_preference: e.target.value })}
                                        className="input-field"
                                        placeholder="e.g. black with white text"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Colour preference for products without illumination */}
                {!product.hasIllumination && (
                    <div className="px-4 py-4">
                        <label className="text-[0.75rem] text-gray-400 mb-1 block font-medium">colour preference (optional)</label>
                        <input
                            type="text"
                            value={config.colour_preference || ''}
                            onChange={e => updateConfig({ colour_preference: e.target.value })}
                            className="input-field"
                            placeholder="e.g. black with white text"
                        />
                    </div>
                )}
            </div>

            <button
                onClick={() => { setEstimate(null); setStep('estimate'); }}
                disabled={!canContinue}
                className="btn-primary w-full gap-2"
            >
                get estimate <ArrowRight size={18} strokeWidth={2} />
            </button>
        </StepContainer>
    );
}
