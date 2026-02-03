'use client';

import { useWizard } from '@/lib/wizard-store';
import { ArrowRight } from 'lucide-react';

export function StepWelcome() {
    const { setStep } = useWizard();

    return (
        <div className="min-h-dvh flex flex-col items-center justify-center px-6 text-center pb-safe">
            <div className="max-w-sm w-full animate-fade-up">
                <h1 className="text-[2.75rem] font-bold tracking-tight mb-3 leading-none">
                    onesign
                </h1>
                <p className="text-[1.0625rem] text-gray-400 mb-1 font-medium">
                    signs &amp; digital
                </p>
                <p className="text-[0.9375rem] text-gray-300 mb-10">
                    get an instant estimate for your signage project
                </p>

                {/* Journey preview — iOS-style pill steps */}
                <div className="flex items-center justify-center gap-2 mb-12">
                    {['choose', 'configure', 'quote'].map((label, i) => (
                        <div key={label} className="flex items-center gap-2">
                            <span className="text-[0.6875rem] text-gray-300 font-medium px-2.5 py-1 bg-gray-100 rounded-full">
                                {label}
                            </span>
                            {i < 2 && <span className="w-3 h-px bg-gray-200" />}
                        </div>
                    ))}
                </div>

                <button
                    onClick={() => setStep('use-case')}
                    className="btn-primary w-full text-[1.0625rem] py-4 gap-2"
                >
                    get started
                    <ArrowRight size={18} strokeWidth={2} />
                </button>
            </div>
        </div>
    );
}
