'use client';

import { useState } from 'react';
import { useWizard } from '@/lib/wizard-store';
import { submitEnquiryAction } from '@/lib/actions';
import { StepContainer } from '@/components/ui/step-container';
import { ArrowLeft, Send, Loader2 } from 'lucide-react';
import type { WizardConfig } from '@/lib/schemas';

function isValidEmail(email: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function StepEnquiry() {
    const { config, estimateResult, setStep } = useWizard();
    const [form, setForm] = useState({
        customer_name: '',
        customer_email: '',
        customer_phone: '',
        business_name: '',
        customer_notes: '',
    });
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        const result = await submitEnquiryAction(
            form,
            config as WizardConfig,
            estimateResult?.estimated_price_pence ?? null,
            estimateResult?.price_display ?? ''
        );

        setSubmitting(false);
        if (result.ok) {
            setStep('confirmation');
        } else {
            setError(result.error || 'something went wrong — please try again');
        }
    };

    const update = (field: string, value: string) => {
        setForm(prev => ({ ...prev, [field]: value }));
    };

    const blur = (field: string) => {
        setTouched(prev => ({ ...prev, [field]: true }));
    };

    const nameError = touched.customer_name && !form.customer_name.trim() ? 'name is required' : '';
    const emailError = touched.customer_email && !form.customer_email ? 'email is required'
        : touched.customer_email && !isValidEmail(form.customer_email) ? 'enter a valid email' : '';

    const prevStep = estimateResult ? 'estimate' : 'use-case';

    return (
        <StepContainer>
            <button onClick={() => setStep(prevStep)} className="btn-secondary mb-5 gap-2">
                <ArrowLeft size={16} strokeWidth={2} /> back
            </button>

            <div className="mb-6">
                <h2 className="text-[1.75rem] font-bold mb-1.5 text-center leading-tight">your details</h2>
                <p className="text-[0.8125rem] text-gray-400 text-center">
                    we&apos;ll be in touch within 24 hours with a full quote
                </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                {/* iOS-style grouped inputs card */}
                <div className="card-base p-0 overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-50">
                        <label className="text-[0.75rem] text-gray-400 mb-0.5 block font-medium">name *</label>
                        <input
                            type="text"
                            required
                            autoComplete="name"
                            value={form.customer_name}
                            onChange={e => update('customer_name', e.target.value)}
                            onBlur={() => blur('customer_name')}
                            className={`w-full bg-transparent text-[1rem] py-1 outline-none placeholder:text-gray-300 ${nameError ? 'text-red-500' : ''}`}
                            placeholder="your name"
                        />
                        {nameError && <p className="text-[0.75rem] text-red-500 mt-0.5">{nameError}</p>}
                    </div>
                    <div className="px-4 py-3 border-b border-gray-50">
                        <label className="text-[0.75rem] text-gray-400 mb-0.5 block font-medium">email *</label>
                        <input
                            type="email"
                            required
                            autoComplete="email"
                            inputMode="email"
                            value={form.customer_email}
                            onChange={e => update('customer_email', e.target.value)}
                            onBlur={() => blur('customer_email')}
                            className={`w-full bg-transparent text-[1rem] py-1 outline-none placeholder:text-gray-300 ${emailError ? 'text-red-500' : ''}`}
                            placeholder="you@company.com"
                        />
                        {emailError && <p className="text-[0.75rem] text-red-500 mt-0.5">{emailError}</p>}
                    </div>
                    <div className="px-4 py-3 border-b border-gray-50">
                        <label className="text-[0.75rem] text-gray-400 mb-0.5 block font-medium">phone</label>
                        <input
                            type="tel"
                            autoComplete="tel"
                            inputMode="tel"
                            value={form.customer_phone}
                            onChange={e => update('customer_phone', e.target.value)}
                            className="w-full bg-transparent text-[1rem] py-1 outline-none placeholder:text-gray-300"
                            placeholder="07xxx xxxxxx"
                        />
                    </div>
                    <div className="px-4 py-3">
                        <label className="text-[0.75rem] text-gray-400 mb-0.5 block font-medium">business name</label>
                        <input
                            type="text"
                            autoComplete="organization"
                            value={form.business_name}
                            onChange={e => update('business_name', e.target.value)}
                            className="w-full bg-transparent text-[1rem] py-1 outline-none placeholder:text-gray-300"
                            placeholder="your business"
                        />
                    </div>
                </div>

                {/* Notes — separate card */}
                <div className="card-base p-0 overflow-hidden">
                    <div className="px-4 py-3">
                        <label className="text-[0.75rem] text-gray-400 mb-0.5 block font-medium">anything else we should know?</label>
                        <textarea
                            value={form.customer_notes}
                            onChange={e => update('customer_notes', e.target.value)}
                            className="w-full bg-transparent text-[1rem] py-1 outline-none placeholder:text-gray-300 min-h-[72px] resize-none"
                            placeholder="additional details, reference images, etc."
                        />
                    </div>
                </div>

                {error && (
                    <p className="text-[0.8125rem] text-red-500 text-center">{error}</p>
                )}

                <button
                    type="submit"
                    disabled={submitting || !form.customer_name || !form.customer_email}
                    className="btn-primary w-full gap-2 mt-1"
                >
                    {submitting ? (
                        <><Loader2 className="animate-spin" size={18} /> submitting...</>
                    ) : (
                        <><Send size={18} strokeWidth={2} /> submit enquiry</>
                    )}
                </button>
            </form>
        </StepContainer>
    );
}
