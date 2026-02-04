'use client';

import { icons, HelpCircle } from 'lucide-react';

interface OptionCardProps {
    label: string;
    description: string;
    icon: string;
    onClick: () => void;
    selected?: boolean;
    badge?: string;
    disabled?: boolean;
}

export function OptionCard({ label, description, icon, onClick, selected, badge, disabled }: OptionCardProps) {
    const IconComponent = icons[icon as keyof typeof icons] || HelpCircle;

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`card-base w-full text-left flex items-center gap-4 px-5 py-4 min-h-[72px]
                transition-all duration-200 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]
                ${disabled
                    ? 'opacity-50 cursor-not-allowed'
                    : 'cursor-pointer active:scale-[0.98]'
                }
                ${selected
                    ? 'ring-2 ring-black shadow-md'
                    : disabled ? '' : 'active:bg-gray-50'
                }
            `}
            style={{ WebkitTapHighlightColor: 'transparent' }}
        >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-200 ${
                selected ? 'bg-black text-white' : 'bg-gray-100 text-gray-600'
            }`}>
                <IconComponent size={20} strokeWidth={1.5} />
            </div>
            <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                    <p className="font-semibold text-[0.9375rem] leading-tight">{label}</p>
                    {badge && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[0.625rem] font-medium bg-black text-white uppercase tracking-wide">
                            {badge}
                        </span>
                    )}
                </div>
                <p className="text-[0.8125rem] text-gray-400 mt-0.5 leading-snug">{description}</p>
            </div>
        </button>
    );
}
