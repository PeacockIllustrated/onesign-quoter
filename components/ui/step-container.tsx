'use client';

import type { ReactNode } from 'react';

interface StepContainerProps {
    children: ReactNode;
    className?: string;
}

/**
 * Full-viewport step wrapper for the wizard.
 * Scrollable on mobile with safe-area padding and content centred on larger screens.
 */
export function StepContainer({ children, className = '' }: StepContainerProps) {
    return (
        <div className={`min-h-[calc(100dvh-56px)] flex flex-col px-5 pt-6 pb-safe hide-scrollbar overflow-y-auto animate-slide-in ${className}`}>
            <div className="w-full max-w-lg mx-auto flex-1 flex flex-col justify-center">
                {children}
            </div>
        </div>
    );
}
