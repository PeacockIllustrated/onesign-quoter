'use client';

/**
 * SignPreview3D Component
 *
 * Main 3D canvas component with React Three Fiber.
 * Wrapped in Suspense and error boundary for graceful degradation.
 */

import { Suspense, useState, useEffect, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { SignScene } from './sign-scene';
import { detectQualityTier, getQualityPreset } from '@/lib/visualizer/material-map';

/**
 * Check if WebGL is supported in the browser.
 */
function checkWebGLSupport(): boolean {
    if (typeof window === 'undefined') return false;

    try {
        const canvas = document.createElement('canvas');
        const gl =
            canvas.getContext('webgl2') ||
            canvas.getContext('webgl') ||
            canvas.getContext('experimental-webgl');
        return !!gl;
    } catch {
        return false;
    }
}

/**
 * Loading skeleton for the 3D canvas.
 */
function LoadingSkeleton() {
    return (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100">
            <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                <p className="text-xs text-gray-400">Loading preview...</p>
            </div>
        </div>
    );
}

/**
 * Fallback UI when WebGL is not available.
 */
function WebGLFallback() {
    return (
        <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-xl">
            <div className="text-center px-4">
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gray-200 flex items-center justify-center">
                    <svg
                        className="w-6 h-6 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                        />
                    </svg>
                </div>
                <p className="text-sm text-gray-500 font-medium">3D preview unavailable</p>
                <p className="text-xs text-gray-400 mt-1">
                    Your browser doesn&apos;t support 3D graphics
                </p>
            </div>
        </div>
    );
}

/**
 * Error fallback UI.
 */
function ErrorFallback({ error, onRetry }: { error: string; onRetry: () => void }) {
    return (
        <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-xl">
            <div className="text-center px-4">
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-red-50 flex items-center justify-center">
                    <svg
                        className="w-6 h-6 text-red-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                        />
                    </svg>
                </div>
                <p className="text-sm text-gray-500 font-medium">Preview error</p>
                <p className="text-xs text-gray-400 mt-1 mb-3">{error}</p>
                <button
                    onClick={onRetry}
                    className="text-xs text-gray-600 underline hover:text-gray-800"
                >
                    Try again
                </button>
            </div>
        </div>
    );
}

export interface SignPreview3DProps {
    /** Additional CSS classes */
    className?: string;
    /** Whether the preview is currently expanded/visible */
    isExpanded?: boolean;
    /** Force dark mode (true), light mode (false), or auto (undefined) */
    forceDarkMode?: boolean;
}

/**
 * Main 3D sign preview canvas component.
 *
 * Renders the Three.js scene with:
 * - WebGL support detection
 * - Loading states
 * - Error handling
 * - Quality-based settings
 */
export function SignPreview3D({ className = '', isExpanded = true, forceDarkMode }: SignPreview3DProps) {
    const [webglSupported, setWebglSupported] = useState<boolean | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [key, setKey] = useState(0);

    // Check WebGL support on mount
    useEffect(() => {
        setWebglSupported(checkWebGLSupport());
    }, []);

    // Detect quality tier for rendering settings (only on client)
    const [qualityTier, setQualityTier] = useState<'high' | 'medium' | 'low'>('medium');
    const [qualitySettings, setQualitySettings] = useState(getQualityPreset('medium'));

    useEffect(() => {
        const tier = detectQualityTier();
        setQualityTier(tier);
        setQualitySettings(getQualityPreset(tier));
    }, []);

    // Retry handler
    const handleRetry = useCallback(() => {
        setError(null);
        setKey((k) => k + 1);
    }, []);

    // Loading state
    if (webglSupported === null) {
        return (
            <div className={`w-full h-full ${className}`}>
                <LoadingSkeleton />
            </div>
        );
    }

    // WebGL not supported
    if (!webglSupported) {
        return (
            <div className={`w-full h-full ${className}`}>
                <WebGLFallback />
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className={`w-full h-full ${className}`}>
                <ErrorFallback error={error} onRetry={handleRetry} />
            </div>
        );
    }

    return (
        <div className={`w-full h-full ${className}`}>
            <Canvas
                key={key}
                dpr={qualitySettings.pixelRatio}
                gl={{
                    antialias: qualityTier !== 'low',
                    alpha: true,
                    powerPreference: 'high-performance',
                }}
                shadows={qualityTier !== 'low'}
                frameloop={isExpanded ? 'always' : 'demand'}
                style={{ background: 'transparent' }}
            >
                <Suspense fallback={null}>
                    <SignScene forceDarkMode={forceDarkMode} />
                </Suspense>
            </Canvas>
        </div>
    );
}
