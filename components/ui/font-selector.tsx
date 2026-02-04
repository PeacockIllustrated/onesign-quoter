'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronDown, ChevronUp, Search, X, Loader2, Check } from 'lucide-react';
import {
    POPULAR_SIGN_FONTS,
    FONT_WEIGHTS,
    getGoogleFonts,
    searchFonts,
    loadGoogleFont,
    preconnectGoogleFonts,
    getExactFontName,
    type FontWeight,
} from '@/lib/google-fonts';

interface FontSelectorProps {
    value?: string;
    weight?: FontWeight;
    onChange: (fontFamily: string | undefined, fontWeight: FontWeight | undefined) => void;
    previewText: string;
}

export function FontSelector({ value, weight, onChange, previewText }: FontSelectorProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<string[]>([]);
    const [fontList, setFontList] = useState<string[]>([...POPULAR_SIGN_FONTS]);
    const [loadingFont, setLoadingFont] = useState<string | null>(null);
    const [loadedFonts, setLoadedFonts] = useState<Set<string>>(new Set());
    const [error, setError] = useState<string | null>(null);
    const [selectedWeight, setSelectedWeight] = useState<FontWeight>(weight || '400');
    const searchInputRef = useRef<HTMLInputElement>(null);
    const debounceRef = useRef<NodeJS.Timeout | null>(null);

    // Sync weight from props
    useEffect(() => {
        if (weight) {
            setSelectedWeight(weight);
        }
    }, [weight]);

    // Preconnect to Google Fonts on mount
    useEffect(() => {
        preconnectGoogleFonts();
    }, []);

    // Load font list on first open
    useEffect(() => {
        if (isOpen && fontList.length <= POPULAR_SIGN_FONTS.length) {
            getGoogleFonts().then(fonts => {
                if (fonts.length > 0) {
                    setFontList(fonts);
                }
            });
        }
    }, [isOpen, fontList.length]);

    // Focus search input when opened
    useEffect(() => {
        if (isOpen && searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, [isOpen]);

    // Load the currently selected font
    useEffect(() => {
        if (value && !loadedFonts.has(value)) {
            loadGoogleFont(value)
                .then(() => {
                    setLoadedFonts(prev => new Set(prev).add(value));
                })
                .catch(err => {
                    console.error('Failed to load font:', err);
                });
        }
    }, [value, loadedFonts]);

    // Debounced search
    const handleSearchChange = useCallback((query: string) => {
        setSearchQuery(query);
        setError(null);

        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        if (!query.trim()) {
            setSearchResults([]);
            return;
        }

        debounceRef.current = setTimeout(() => {
            const results = searchFonts(query, fontList);
            setSearchResults(results);
        }, 150);
    }, [fontList]);

    // Select a font
    const handleSelectFont = async (fontName: string) => {
        setError(null);
        setLoadingFont(fontName);

        try {
            // Get the exact font name (case-corrected)
            const exactName = getExactFontName(fontName, fontList) || fontName;

            // Load the font
            await loadGoogleFont(exactName);
            setLoadedFonts(prev => new Set(prev).add(exactName));

            // Update state with current weight
            onChange(exactName, selectedWeight);
            setSearchQuery('');
            setSearchResults([]);
        } catch (err) {
            console.error('Failed to load font:', err);
            setError(`Couldn't load "${fontName}". Try another font.`);
        } finally {
            setLoadingFont(null);
        }
    };

    // Handle weight change
    const handleWeightChange = (newWeight: FontWeight) => {
        setSelectedWeight(newWeight);
        // If a font is selected, update with new weight
        if (value) {
            onChange(value, newWeight);
        }
    };

    // Reset to default
    const handleReset = () => {
        onChange(undefined, undefined);
        setSelectedWeight('400');
        setSearchQuery('');
        setSearchResults([]);
        setError(null);
    };

    // Get weight label
    const getWeightLabel = (w: FontWeight) => {
        return FONT_WEIGHTS.find(fw => fw.value === w)?.label || 'Regular';
    };

    return (
        <div className="mt-4">
            {/* Toggle button */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors mx-auto"
            >
                {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                <span>Customise font (optional)</span>
            </button>

            {/* Collapsible content */}
            {isOpen && (
                <div className="mt-4 p-4 bg-gray-50 rounded-xl animate-fade-in">
                    {/* Search input */}
                    <div className="relative mb-4">
                        <Search
                            size={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                            ref={searchInputRef}
                            type="text"
                            value={searchQuery}
                            onChange={e => handleSearchChange(e.target.value)}
                            placeholder="Search Google Fonts..."
                            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery('');
                                    setSearchResults([]);
                                }}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    {/* Search results */}
                    {searchResults.length > 0 && (
                        <div className="mb-4 max-h-48 overflow-y-auto border border-gray-200 rounded-lg bg-white">
                            {searchResults.map(font => (
                                <button
                                    key={font}
                                    type="button"
                                    onClick={() => handleSelectFont(font)}
                                    disabled={loadingFont === font}
                                    className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between border-b border-gray-100 last:border-b-0 disabled:opacity-50"
                                >
                                    <span>{font}</span>
                                    {loadingFont === font && (
                                        <Loader2 size={14} className="animate-spin text-gray-400" />
                                    )}
                                    {value === font && !loadingFont && (
                                        <Check size={14} className="text-green-600" />
                                    )}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Popular fonts */}
                    <div className="mb-4">
                        <p className="text-xs text-gray-400 mb-2">Popular sign fonts:</p>
                        <div className="flex flex-wrap gap-2">
                            {POPULAR_SIGN_FONTS.map(font => (
                                <button
                                    key={font}
                                    type="button"
                                    onClick={() => handleSelectFont(font)}
                                    disabled={loadingFont === font}
                                    className={`px-3 py-1.5 text-xs rounded-full border transition-all ${
                                        value === font
                                            ? 'bg-black text-white border-black'
                                            : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                                    } disabled:opacity-50`}
                                >
                                    {loadingFont === font ? (
                                        <Loader2 size={12} className="animate-spin" />
                                    ) : (
                                        font
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Font weight selector */}
                    <div className="mb-4 pt-4 border-t border-gray-200">
                        <p className="text-xs text-gray-400 mb-2">Font weight:</p>
                        <div className="flex flex-wrap gap-1.5">
                            {FONT_WEIGHTS.map(fw => (
                                <button
                                    key={fw.value}
                                    type="button"
                                    onClick={() => handleWeightChange(fw.value as FontWeight)}
                                    className={`px-2.5 py-1.5 text-xs rounded-lg border transition-all ${
                                        selectedWeight === fw.value
                                            ? 'bg-black text-white border-black'
                                            : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                                    }`}
                                >
                                    <span className="font-medium">{fw.value}</span>
                                    <span className="ml-1 text-[10px] opacity-70">{fw.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Current selection */}
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-400">
                            Currently:{' '}
                            <span className="text-gray-600 font-medium">
                                {value || 'Default (Gilroy)'} {value && `• ${getWeightLabel(selectedWeight)}`}
                            </span>
                        </span>
                        {(value || selectedWeight !== '400') && (
                            <button
                                type="button"
                                onClick={handleReset}
                                className="text-gray-400 hover:text-gray-600 underline"
                            >
                                Reset to default
                            </button>
                        )}
                    </div>

                    {/* Error message */}
                    {error && (
                        <p className="mt-2 text-xs text-red-500">{error}</p>
                    )}

                    {/* Font preview */}
                    {value && previewText && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                            <p className="text-xs text-gray-400 mb-2">Font preview:</p>
                            <p
                                className="text-xl text-center p-3 bg-white rounded-lg"
                                style={{
                                    fontFamily: loadedFonts.has(value)
                                        ? `"${value}", sans-serif`
                                        : 'inherit',
                                    fontWeight: parseInt(selectedWeight, 10),
                                }}
                            >
                                {previewText}
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
