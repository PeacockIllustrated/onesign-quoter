'use client';

/**
 * PreviewContainer Component
 *
 * Collapsible sticky container for the 3D sign preview.
 * Sits between the progress bar and step content in the wizard.
 * Includes layout controls for multi-line text arrangement.
 */

import { useState, useCallback, useEffect } from 'react';
import { ChevronDown, Maximize2, Minimize2, Layout, AlignLeft, AlignCenter, AlignRight, Grid3X3, Sparkles, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RotateCcw, Sun, Moon } from 'lucide-react';
import { SignPreview3D } from './sign-preview-3d';
import { usePreviewVisibility, useWizard3DState } from '@/lib/visualizer/use-wizard-3d-state';
import { useWizard } from '@/lib/wizard-store';
import type { TextLayoutPresetValue, LayoutModeValue, HorizontalPositionValue, VerticalPositionValue, TextLine } from '@/lib/schemas';

export interface PreviewContainerProps {
    /** Default expanded state */
    defaultExpanded?: boolean;
    /** Expanded height in pixels */
    expandedHeight?: number;
    /** Collapsed height in pixels */
    collapsedHeight?: number;
}

/**
 * Collapsible sticky preview container.
 *
 * Features:
 * - Smooth expand/collapse animation
 * - Touch-friendly toggle button (48px+)
 * - Sticky positioning below progress bar
 * - Auto-hides when preview shouldn't be shown
 */
export function PreviewContainer({
    defaultExpanded = true,
    expandedHeight = 180,
    collapsedHeight = 52,
}: PreviewContainerProps) {
    const [isExpanded, setIsExpanded] = useState(defaultExpanded);
    const [showLayoutControls, setShowLayoutControls] = useState(false);
    // Dark mode state: undefined = auto (follows illumination), true = dark, false = light
    const [forceDarkMode, setForceDarkMode] = useState<boolean | undefined>(undefined);
    const shouldShow = usePreviewVisibility();
    const { textLines, layoutPreset, layoutMode } = useWizard3DState();
    const { updateConfig, config } = useWizard();

    // Only show layout controls when there are multiple text lines
    const hasMultipleLines = textLines.length > 1;

    // Toggle handler
    const handleToggle = useCallback(() => {
        setIsExpanded((prev) => !prev);
    }, []);

    // Layout preset change handler
    const handlePresetChange = useCallback((preset: TextLayoutPresetValue) => {
        updateConfig({ layoutMode: 'preset', textLayoutPreset: preset });
    }, [updateConfig]);

    // Custom position change handler (grid position)
    const handleCustomPositionChange = useCallback((
        lineIndex: number,
        horizontal: HorizontalPositionValue,
        vertical: VerticalPositionValue
    ) => {
        const textLinesConfig = config.textLines || [];
        const updatedLines = textLinesConfig.map((line, idx) => {
            if (idx === lineIndex) {
                // Keep existing fine-tune values when changing grid position
                const existingPosition = line.position;
                return {
                    ...line,
                    position: {
                        horizontal,
                        vertical,
                        offsetX: existingPosition?.offsetX ?? 0,
                        offsetY: existingPosition?.offsetY ?? 0,
                    }
                };
            }
            return line;
        });
        updateConfig({ layoutMode: 'custom', textLines: updatedLines });
    }, [config.textLines, updateConfig]);

    // Fine-tune offset change handler
    const handleFineTuneChange = useCallback((
        lineIndex: number,
        offsetX?: number,
        offsetY?: number
    ) => {
        const textLinesConfig = config.textLines || [];
        const updatedLines = textLinesConfig.map((line, idx) => {
            if (idx === lineIndex) {
                const currentPosition = line.position || { horizontal: 'center', vertical: 'middle' };
                return {
                    ...line,
                    position: {
                        ...currentPosition,
                        offsetX: offsetX !== undefined ? offsetX : (currentPosition.offsetX || 0),
                        offsetY: offsetY !== undefined ? offsetY : (currentPosition.offsetY || 0),
                    }
                };
            }
            return line;
        });
        updateConfig({ layoutMode: 'custom', textLines: updatedLines });
    }, [config.textLines, updateConfig]);

    // Order change handler (move line up/down)
    const handleOrderChange = useCallback((lineIndex: number, direction: 'up' | 'down') => {
        const textLinesConfig = config.textLines || [];
        if (textLinesConfig.length < 2) return;

        const newIndex = direction === 'up' ? lineIndex - 1 : lineIndex + 1;
        if (newIndex < 0 || newIndex >= textLinesConfig.length) return;

        // Swap orders
        const updatedLines = textLinesConfig.map((line, idx) => {
            const currentOrder = line.order ?? idx;
            if (idx === lineIndex) {
                return { ...line, order: direction === 'up' ? currentOrder - 1 : currentOrder + 1 };
            }
            if (idx === newIndex) {
                return { ...line, order: direction === 'up' ? currentOrder + 1 : currentOrder - 1 };
            }
            return line;
        });
        updateConfig({ textLines: updatedLines });
    }, [config.textLines, updateConfig]);

    // Reset to expanded when becoming visible
    useEffect(() => {
        if (shouldShow) {
            setIsExpanded(defaultExpanded);
        }
    }, [shouldShow, defaultExpanded]);

    // Don't render if preview shouldn't be shown
    if (!shouldShow) {
        return null;
    }

    const currentHeight = isExpanded ? expandedHeight : collapsedHeight;

    return (
        <div
            className="sticky top-[52px] z-20 bg-white border-b border-gray-100 transition-all duration-300 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] overflow-hidden"
            style={{ height: currentHeight }}
        >
            {/* 3D Canvas Area */}
            <div
                className="relative w-full bg-gradient-to-b from-gray-50 to-white"
                style={{ height: expandedHeight }}
            >
                {isExpanded ? (
                    <SignPreview3D isExpanded={isExpanded} forceDarkMode={forceDarkMode} />
                ) : (
                    <CollapsedPreview onExpand={handleToggle} />
                )}

                {/* Top controls row */}
                {isExpanded && (
                    <div className="absolute top-2 left-2 right-2 flex items-center justify-between pointer-events-none">
                        {/* Left side: Layout button (only show when multiple lines exist) */}
                        <div className="pointer-events-auto">
                            {hasMultipleLines && (
                                <button
                                    onClick={() => setShowLayoutControls(!showLayoutControls)}
                                    className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/90 backdrop-blur-sm border border-gray-200 shadow-sm text-gray-600 hover:bg-white hover:text-gray-800 transition-colors touch-manipulation"
                                    style={{ minHeight: 44 }}
                                    aria-label="Layout options"
                                >
                                    <Layout size={16} />
                                    <span className="text-xs font-medium hidden sm:inline">Layout</span>
                                </button>
                            )}
                        </div>

                        {/* Right side: Dark/Light mode toggle */}
                        <div className="pointer-events-auto">
                            <button
                                onClick={() => {
                                    // Cycle through: auto (undefined) -> dark (true) -> light (false) -> auto
                                    if (forceDarkMode === undefined) {
                                        setForceDarkMode(true);
                                    } else if (forceDarkMode === true) {
                                        setForceDarkMode(false);
                                    } else {
                                        setForceDarkMode(undefined);
                                    }
                                }}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/90 backdrop-blur-sm border border-gray-200 shadow-sm text-gray-600 hover:bg-white hover:text-gray-800 transition-colors touch-manipulation"
                                style={{ minHeight: 44 }}
                                aria-label={
                                    forceDarkMode === undefined
                                        ? 'Auto lighting (click for dark)'
                                        : forceDarkMode
                                            ? 'Dark mode (click for light)'
                                            : 'Light mode (click for auto)'
                                }
                                title={
                                    forceDarkMode === undefined
                                        ? 'Auto'
                                        : forceDarkMode
                                            ? 'Dark'
                                            : 'Light'
                                }
                            >
                                {forceDarkMode === undefined ? (
                                    // Auto mode - show both icons
                                    <div className="relative w-4 h-4">
                                        <Sun size={12} className="absolute top-0 left-0" />
                                        <Moon size={12} className="absolute bottom-0 right-0" />
                                    </div>
                                ) : forceDarkMode ? (
                                    <Moon size={16} />
                                ) : (
                                    <Sun size={16} />
                                )}
                                <span className="text-xs font-medium hidden sm:inline">
                                    {forceDarkMode === undefined ? 'Auto' : forceDarkMode ? 'Dark' : 'Light'}
                                </span>
                            </button>
                        </div>
                    </div>
                )}

                {/* Layout bottom sheet (only show when multiple lines exist) */}
                {isExpanded && hasMultipleLines && showLayoutControls && (
                    <LayoutBottomSheet
                        currentMode={layoutMode}
                        currentPreset={layoutPreset}
                        textLines={config.textLines || []}
                        onPresetChange={handlePresetChange}
                        onCustomPositionChange={handleCustomPositionChange}
                        onFineTuneChange={handleFineTuneChange}
                        onOrderChange={handleOrderChange}
                        onClose={() => setShowLayoutControls(false)}
                    />
                )}

                {/* Toggle Button */}
                <button
                    onClick={handleToggle}
                    className="absolute bottom-2 right-2 flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/90 backdrop-blur-sm border border-gray-200 shadow-sm text-gray-600 hover:bg-white hover:text-gray-800 transition-colors touch-manipulation"
                    style={{ minHeight: 44, minWidth: 44 }}
                    aria-label={isExpanded ? 'Collapse preview' : 'Expand preview'}
                >
                    {isExpanded ? (
                        <>
                            <Minimize2 size={16} />
                            <span className="text-xs font-medium hidden sm:inline">Collapse</span>
                        </>
                    ) : (
                        <>
                            <Maximize2 size={16} />
                            <span className="text-xs font-medium hidden sm:inline">Expand</span>
                        </>
                    )}
                </button>

                {/* Gradient fade at bottom when expanded */}
                {isExpanded && (
                    <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white to-transparent pointer-events-none" />
                )}
            </div>
        </div>
    );
}

/**
 * Layout preset options with visual representations.
 */
const LAYOUT_OPTIONS: { value: TextLayoutPresetValue; label: string; icon: React.ReactNode }[] = [
    {
        value: 'stacked_center',
        label: 'Centered',
        icon: <AlignCenter size={14} />,
    },
    {
        value: 'stacked_left',
        label: 'Left aligned',
        icon: <AlignLeft size={14} />,
    },
    {
        value: 'stacked_right',
        label: 'Right aligned',
        icon: <AlignRight size={14} />,
    },
    {
        value: 'primary_center_secondary_left',
        label: 'Primary center, others left',
        icon: (
            <div className="flex flex-col items-center gap-0.5">
                <div className="w-3 h-0.5 bg-current rounded" />
                <div className="w-2 h-0.5 bg-current rounded self-start" />
            </div>
        ),
    },
    {
        value: 'primary_center_secondary_right',
        label: 'Primary center, others right',
        icon: (
            <div className="flex flex-col items-center gap-0.5">
                <div className="w-3 h-0.5 bg-current rounded" />
                <div className="w-2 h-0.5 bg-current rounded self-end" />
            </div>
        ),
    },
    {
        value: 'primary_left_secondary_right',
        label: 'Primary left, others right',
        icon: (
            <div className="flex flex-col items-center gap-0.5">
                <div className="w-3 h-0.5 bg-current rounded self-start" />
                <div className="w-2 h-0.5 bg-current rounded self-end" />
            </div>
        ),
    },
];

/**
 * Enhanced layout editor panel that sits below the 3D preview.
 * The 3D preview remains visible at the top while the user adjusts layout.
 */
function LayoutBottomSheet({
    currentMode,
    currentPreset,
    textLines,
    onPresetChange,
    onCustomPositionChange,
    onFineTuneChange,
    onOrderChange,
    onClose,
}: {
    currentMode: LayoutModeValue;
    currentPreset: TextLayoutPresetValue;
    textLines: TextLine[];
    onPresetChange: (preset: TextLayoutPresetValue) => void;
    onCustomPositionChange: (lineIndex: number, horizontal: HorizontalPositionValue, vertical: VerticalPositionValue) => void;
    onFineTuneChange: (lineIndex: number, offsetX?: number, offsetY?: number) => void;
    onOrderChange: (lineIndex: number, direction: 'up' | 'down') => void;
    onClose: () => void;
}) {
    const [activeTab, setActiveTab] = useState<'presets' | 'custom'>(
        currentMode === 'custom' ? 'custom' : 'presets'
    );
    const [selectedLineIndex, setSelectedLineIndex] = useState(0);

    // Get the currently selected line
    const selectedLine = textLines[selectedLineIndex];
    const selectedPosition = selectedLine?.position || {
        horizontal: 'center' as const,
        vertical: 'middle' as const,
        offsetX: 0,
        offsetY: 0,
    };

    // Height reserved for 3D preview at top (progress bar 52px + preview ~180px + some padding)
    const PREVIEW_TOP_OFFSET = 240;

    return (
        <>
            {/* Backdrop - only covers area below the preview */}
            <div
                className="fixed inset-0 z-40 bg-black/20 animate-in fade-in duration-200"
                style={{ top: PREVIEW_TOP_OFFSET }}
                onClick={onClose}
            />

            {/* Panel positioned below the 3D preview */}
            <div
                className="fixed left-0 right-0 bottom-0 z-50 bg-white rounded-t-2xl shadow-2xl animate-in slide-in-from-bottom duration-300 overflow-auto"
                style={{ top: PREVIEW_TOP_OFFSET }}
            >
                {/* Handle bar */}
                <div className="flex justify-center py-2 border-b border-gray-100">
                    <div className="w-10 h-1 bg-gray-300 rounded-full" />
                </div>

                {/* Header with close button */}
                <div className="px-4 py-3 flex items-center justify-between border-b border-gray-100 sticky top-0 bg-white z-10">
                    <div>
                        <h3 className="text-base font-semibold text-gray-900">Arrange Your Sign</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Watch the 3D preview update as you make changes</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                        aria-label="Close"
                    >
                        <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Tab buttons */}
                <div className="flex gap-2 px-4 py-3 sticky top-[52px] bg-white z-10 border-b border-gray-100">
                    <button
                        onClick={() => setActiveTab('presets')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm transition-colors ${
                            activeTab === 'presets'
                                ? 'bg-black text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        <Sparkles size={16} />
                        Quick Layouts
                    </button>
                    <button
                        onClick={() => setActiveTab('custom')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm transition-colors ${
                            activeTab === 'custom'
                                ? 'bg-black text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        <Grid3X3 size={16} />
                        Custom Position
                    </button>
                </div>

                {/* Scrollable content area */}
                <div className="overflow-auto flex-1">
                    {/* Content based on active tab */}
                    {activeTab === 'presets' ? (
                        <div className="p-4">
                            {/* Preset options in a grid */}
                            <div className="grid grid-cols-2 gap-3">
                                {LAYOUT_OPTIONS.map((option) => (
                                    <button
                                        key={option.value}
                                        onClick={() => onPresetChange(option.value)}
                                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all touch-manipulation ${
                                            currentMode === 'preset' && currentPreset === option.value
                                                ? 'border-black bg-gray-50'
                                                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                        }`}
                                        style={{ minHeight: 70 }}
                                    >
                                        <span className={`w-8 h-8 flex items-center justify-center rounded-lg ${
                                            currentMode === 'preset' && currentPreset === option.value
                                                ? 'bg-black text-white'
                                                : 'bg-gray-100 text-gray-500'
                                        }`}>
                                            {option.icon}
                                        </span>
                                        <span className={`text-xs font-medium text-center ${
                                            currentMode === 'preset' && currentPreset === option.value
                                                ? 'text-black'
                                                : 'text-gray-600'
                                        }`}>
                                            {option.label}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                    <div className="p-4">
                        {/* Line selector */}
                        <div className="mb-4">
                            <p className="text-xs text-gray-500 mb-2 font-medium">Select text line to position:</p>
                            <div className="flex flex-col gap-2">
                                {textLines.map((line, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setSelectedLineIndex(idx)}
                                        className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${
                                            selectedLineIndex === idx
                                                ? 'border-black bg-gray-50'
                                                : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                    >
                                        {/* Line type badge */}
                                        <span className={`px-2 py-1 rounded text-[10px] font-semibold uppercase ${
                                            line.type === 'primary' ? 'bg-black text-white' :
                                            line.type === 'secondary' ? 'bg-gray-600 text-white' :
                                            'bg-gray-400 text-white'
                                        }`}>
                                            {line.type}
                                        </span>
                                        {/* Text preview */}
                                        <span className="flex-1 text-sm font-medium truncate">
                                            {line.text || '(empty)'}
                                        </span>
                                        {/* Order controls */}
                                        <div className="flex gap-1">
                                            <button
                                                onClick={(e) => { e.stopPropagation(); onOrderChange(idx, 'up'); }}
                                                disabled={idx === 0}
                                                className="p-1.5 rounded-lg hover:bg-gray-200 disabled:opacity-30 disabled:hover:bg-transparent"
                                                aria-label="Move up"
                                            >
                                                <ArrowUp size={14} />
                                            </button>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); onOrderChange(idx, 'down'); }}
                                                disabled={idx === textLines.length - 1}
                                                className="p-1.5 rounded-lg hover:bg-gray-200 disabled:opacity-30 disabled:hover:bg-transparent"
                                                aria-label="Move down"
                                            >
                                                <ArrowDown size={14} />
                                            </button>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Position grid (3x3) and Fine-tune side by side */}
                        <div className="flex gap-4">
                            {/* Position grid (3x3) */}
                            <div className="flex-1">
                                <p className="text-xs text-gray-500 mb-2 font-medium">
                                    Position for &quot;{selectedLine?.text?.slice(0, 15) || 'text'}{(selectedLine?.text?.length || 0) > 15 ? '...' : ''}&quot;:
                                </p>
                                <PositionGrid
                                    selectedHorizontal={selectedPosition.horizontal}
                                    selectedVertical={selectedPosition.vertical}
                                    onChange={(h, v) => onCustomPositionChange(selectedLineIndex, h, v)}
                                />
                            </div>

                            {/* Fine-tune controls */}
                            <div className="flex-1">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-xs text-gray-500 font-medium">Fine-tune:</p>
                                    <button
                                        onClick={() => onFineTuneChange(selectedLineIndex, 0, 0)}
                                        className="text-[10px] text-gray-400 hover:text-gray-600 flex items-center gap-1"
                                        title="Reset offset"
                                    >
                                        <RotateCcw size={12} />
                                        Reset
                                    </button>
                                </div>

                                {/* Compact nudge pad */}
                                <div className="flex items-center justify-center">
                                    <div className="flex flex-col items-center gap-1">
                                        <button
                                            onClick={() => onFineTuneChange(
                                                selectedLineIndex,
                                                undefined,
                                                Math.min(100, (selectedPosition.offsetY || 0) + 10)
                                            )}
                                            className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 active:bg-gray-200 transition-colors touch-manipulation"
                                            aria-label="Nudge up"
                                        >
                                            <ArrowUp size={16} />
                                        </button>
                                        <div className="flex gap-1">
                                            <button
                                                onClick={() => onFineTuneChange(
                                                    selectedLineIndex,
                                                    Math.max(-100, (selectedPosition.offsetX || 0) - 10)
                                                )}
                                                className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 active:bg-gray-200 transition-colors touch-manipulation"
                                                aria-label="Nudge left"
                                            >
                                                <ArrowLeft size={16} />
                                            </button>
                                            <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center">
                                                <div className="w-2 h-2 rounded-full bg-gray-400" />
                                            </div>
                                            <button
                                                onClick={() => onFineTuneChange(
                                                    selectedLineIndex,
                                                    Math.min(100, (selectedPosition.offsetX || 0) + 10)
                                                )}
                                                className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 active:bg-gray-200 transition-colors touch-manipulation"
                                                aria-label="Nudge right"
                                            >
                                                <ArrowRight size={16} />
                                            </button>
                                        </div>
                                        <button
                                            onClick={() => onFineTuneChange(
                                                selectedLineIndex,
                                                undefined,
                                                Math.max(-100, (selectedPosition.offsetY || 0) - 10)
                                            )}
                                            className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 active:bg-gray-200 transition-colors touch-manipulation"
                                            aria-label="Nudge down"
                                        >
                                            <ArrowDown size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    )}
                </div>
            </div>
        </>
    );
}

/**
 * 3x3 Position grid for custom positioning.
 */
function PositionGrid({
    selectedHorizontal,
    selectedVertical,
    onChange,
}: {
    selectedHorizontal: HorizontalPositionValue;
    selectedVertical: VerticalPositionValue;
    onChange: (horizontal: HorizontalPositionValue, vertical: VerticalPositionValue) => void;
}) {
    const positions: { h: HorizontalPositionValue; v: VerticalPositionValue; label: string }[] = [
        { h: 'left', v: 'top', label: 'Top Left' },
        { h: 'center', v: 'top', label: 'Top Center' },
        { h: 'right', v: 'top', label: 'Top Right' },
        { h: 'left', v: 'middle', label: 'Middle Left' },
        { h: 'center', v: 'middle', label: 'Center' },
        { h: 'right', v: 'middle', label: 'Middle Right' },
        { h: 'left', v: 'bottom', label: 'Bottom Left' },
        { h: 'center', v: 'bottom', label: 'Bottom Center' },
        { h: 'right', v: 'bottom', label: 'Bottom Right' },
    ];

    return (
        <div className="grid grid-cols-3 gap-2 aspect-[4/3] max-w-xs mx-auto">
            {positions.map(({ h, v, label }) => {
                const isSelected = selectedHorizontal === h && selectedVertical === v;
                return (
                    <button
                        key={`${h}-${v}`}
                        onClick={() => onChange(h, v)}
                        className={`relative rounded-lg border-2 transition-all touch-manipulation flex items-center justify-center ${
                            isSelected
                                ? 'border-black bg-black'
                                : 'border-gray-200 bg-gray-50 hover:border-gray-300 hover:bg-gray-100'
                        }`}
                        style={{ minHeight: 50 }}
                        aria-label={label}
                    >
                        {/* Dot indicator */}
                        <div className={`w-3 h-3 rounded-full ${
                            isSelected ? 'bg-white' : 'bg-gray-300'
                        }`} />
                        {/* Selection ring animation */}
                        {isSelected && (
                            <div className="absolute inset-0 rounded-lg border-2 border-black animate-pulse" />
                        )}
                    </button>
                );
            })}
        </div>
    );
}

/**
 * Collapsed state preview showing a thumbnail hint.
 */
function CollapsedPreview({ onExpand }: { onExpand: () => void }) {
    return (
        <button
            onClick={onExpand}
            className="w-full h-full flex items-center justify-center gap-2 text-gray-400 hover:text-gray-600 transition-colors touch-manipulation"
            aria-label="Expand 3D preview"
        >
            <div className="flex items-center gap-3">
                {/* Mini 3D icon */}
                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                    <svg
                        className="w-4 h-4 text-gray-400"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.5}
                    >
                        <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
                        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                        <line x1="12" y1="22.08" x2="12" y2="12" />
                    </svg>
                </div>
                <div className="text-left">
                    <p className="text-xs font-medium text-gray-500">3D Preview</p>
                    <p className="text-[10px] text-gray-400">Tap to expand</p>
                </div>
                <ChevronDown size={16} className="text-gray-400" />
            </div>
        </button>
    );
}

/**
 * Export a lazy-loaded version for code splitting.
 */
export { PreviewContainer as default };
