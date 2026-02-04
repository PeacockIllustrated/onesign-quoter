/**
 * Google Fonts API integration for sign text preview.
 * Provides font search, popular fonts, and dynamic loading.
 */

// Popular sign-friendly fonts for quick selection
export const POPULAR_SIGN_FONTS = [
    'Roboto',           // Clean, modern
    'Open Sans',        // Friendly, readable
    'Montserrat',       // Bold, impactful
    'Oswald',           // Tall, commanding
    'Playfair Display', // Elegant, serif
    'Bebas Neue',       // All-caps, strong
] as const;

// Cache for Google Fonts list
let fontsCache: string[] | null = null;
let fontsCachePromise: Promise<string[]> | null = null;

/**
 * Fetch and cache the full list of Google Fonts.
 * Uses the Google Fonts Developer API.
 */
export async function getGoogleFonts(): Promise<string[]> {
    // Return cached fonts if available
    if (fontsCache) {
        return fontsCache;
    }

    // Return existing promise if fetch is in progress
    if (fontsCachePromise) {
        return fontsCachePromise;
    }

    // Start fetching fonts
    fontsCachePromise = fetchGoogleFonts();

    try {
        fontsCache = await fontsCachePromise;
        return fontsCache;
    } finally {
        fontsCachePromise = null;
    }
}

async function fetchGoogleFonts(): Promise<string[]> {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_FONTS_API_KEY;

    if (!apiKey) {
        console.warn('[google-fonts] No API key found, using popular fonts only');
        return [...POPULAR_SIGN_FONTS];
    }

    try {
        const response = await fetch(
            `https://www.googleapis.com/webfonts/v1/webfonts?key=${apiKey}&sort=popularity`,
            { next: { revalidate: 86400 } } // Cache for 24 hours
        );

        if (!response.ok) {
            throw new Error(`Google Fonts API error: ${response.status}`);
        }

        const data = await response.json();
        const fonts = data.items?.map((item: { family: string }) => item.family) || [];

        console.log(`[google-fonts] Loaded ${fonts.length} fonts from API`);
        return fonts;
    } catch (error) {
        console.error('[google-fonts] Failed to fetch fonts:', error);
        // Fallback to popular fonts
        return [...POPULAR_SIGN_FONTS];
    }
}

/**
 * Search fonts by name (case-insensitive, partial match).
 * Returns up to 10 results.
 */
export function searchFonts(query: string, fontList: string[]): string[] {
    if (!query.trim()) {
        return [];
    }

    const lowerQuery = query.toLowerCase();
    return fontList
        .filter(font => font.toLowerCase().includes(lowerQuery))
        .slice(0, 10);
}

/**
 * Check if a font exists in the Google Fonts list.
 */
export function isValidGoogleFont(fontName: string, fontList: string[]): boolean {
    return fontList.some(font => font.toLowerCase() === fontName.toLowerCase());
}

/**
 * Get the exact font name from the list (case-corrected).
 */
export function getExactFontName(fontName: string, fontList: string[]): string | null {
    const found = fontList.find(font => font.toLowerCase() === fontName.toLowerCase());
    return found || null;
}

// Common font weights with their labels
export const FONT_WEIGHTS = [
    { value: '100', label: 'Thin' },
    { value: '200', label: 'Extra Light' },
    { value: '300', label: 'Light' },
    { value: '400', label: 'Regular' },
    { value: '500', label: 'Medium' },
    { value: '600', label: 'Semi Bold' },
    { value: '700', label: 'Bold' },
    { value: '800', label: 'Extra Bold' },
    { value: '900', label: 'Black' },
] as const;

export type FontWeight = '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';

/**
 * Generate the Google Fonts CSS URL for a font family.
 * Now loads all common weights for variable font support.
 */
export function getGoogleFontUrl(fontFamily: string): string {
    const encoded = encodeURIComponent(fontFamily);
    // Load all common weights for maximum flexibility
    return `https://fonts.googleapis.com/css2?family=${encoded}:wght@100;200;300;400;500;600;700;800;900&display=swap`;
}

/**
 * Load a Google Font dynamically by injecting a link tag.
 * Returns a promise that resolves when the font is loaded.
 */
export function loadGoogleFont(fontFamily: string): Promise<void> {
    return new Promise((resolve, reject) => {
        // Check if already loaded
        const existingLink = document.querySelector(
            `link[href*="family=${encodeURIComponent(fontFamily)}"]`
        );

        if (existingLink) {
            resolve();
            return;
        }

        // Create and inject link tag
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = getGoogleFontUrl(fontFamily);

        link.onload = () => {
            // Wait for font to be ready
            if ('fonts' in document) {
                document.fonts.ready.then(() => resolve());
            } else {
                // Fallback for older browsers
                setTimeout(resolve, 100);
            }
        };

        link.onerror = () => {
            reject(new Error(`Failed to load font: ${fontFamily}`));
        };

        document.head.appendChild(link);
    });
}

/**
 * Preconnect to Google Fonts servers for faster loading.
 * Call this once on app startup.
 */
export function preconnectGoogleFonts(): void {
    if (typeof document === 'undefined') return;

    const preconnects = [
        { href: 'https://fonts.googleapis.com', crossOrigin: undefined },
        { href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
    ];

    preconnects.forEach(({ href, crossOrigin }) => {
        const existing = document.querySelector(`link[rel="preconnect"][href="${href}"]`);
        if (existing) return;

        const link = document.createElement('link');
        link.rel = 'preconnect';
        link.href = href;
        if (crossOrigin) {
            link.crossOrigin = crossOrigin;
        }
        document.head.appendChild(link);
    });
}

// =============================================================================
// TTF FONT FETCHING FOR 3D TEXT (opentype.js)
// =============================================================================

// Cache for TTF ArrayBuffers
const ttfCache = new Map<string, ArrayBuffer>();
const ttfLoadPromises = new Map<string, Promise<ArrayBuffer | null>>();

/**
 * Known TTF font URLs for popular Google Fonts.
 * These are direct links to TTF files from the google-fonts GitHub repo
 * which opentype.js can parse (unlike WOFF2 from the API).
 *
 * File names with brackets like [wght] need URL encoding: %5B and %5D
 *
 * For variable fonts, we use the variable font file (which contains all weights).
 * For static fonts (like Poppins), we map to weight-specific files.
 */

// Variable fonts - contain all weights in one file
const VARIABLE_FONT_URLS: Record<string, string> = {
    'Roboto': 'https://raw.githubusercontent.com/google/fonts/main/ofl/roboto/Roboto%5Bwdth%2Cwght%5D.ttf',
    'Open Sans': 'https://raw.githubusercontent.com/google/fonts/main/ofl/opensans/OpenSans%5Bwdth%2Cwght%5D.ttf',
    'Montserrat': 'https://raw.githubusercontent.com/google/fonts/main/ofl/montserrat/Montserrat%5Bwght%5D.ttf',
    'Oswald': 'https://raw.githubusercontent.com/google/fonts/main/ofl/oswald/Oswald%5Bwght%5D.ttf',
    'Playfair Display': 'https://raw.githubusercontent.com/google/fonts/main/ofl/playfairdisplay/PlayfairDisplay%5Bwght%5D.ttf',
    'Inter': 'https://raw.githubusercontent.com/google/fonts/main/ofl/inter/Inter%5Bopsz%2Cwght%5D.ttf',
    'Raleway': 'https://raw.githubusercontent.com/google/fonts/main/ofl/raleway/Raleway%5Bwght%5D.ttf',
};

// Static fonts - have separate files per weight
// Map weight numbers to weight names used in filenames
const WEIGHT_NAME_MAP: Record<string, string> = {
    '100': 'Thin',
    '200': 'ExtraLight',
    '300': 'Light',
    '400': 'Regular',
    '500': 'Medium',
    '600': 'SemiBold',
    '700': 'Bold',
    '800': 'ExtraBold',
    '900': 'Black',
};

// Static font base URLs (we'll append -WeightName.ttf)
// These fonts have separate files for each weight
const STATIC_FONT_BASE_URLS: Record<string, string> = {
    'Poppins': 'https://raw.githubusercontent.com/google/fonts/main/ofl/poppins/Poppins',
    'Lato': 'https://raw.githubusercontent.com/google/fonts/main/ofl/lato/Lato',
    'Nunito': 'https://raw.githubusercontent.com/google/fonts/main/ofl/nunito/Nunito',
    'Quicksand': 'https://raw.githubusercontent.com/google/fonts/main/ofl/quicksand/Quicksand',
};

// Single-weight fonts (only have one weight)
const SINGLE_WEIGHT_FONT_URLS: Record<string, string> = {
    'Bebas Neue': 'https://raw.githubusercontent.com/google/fonts/main/ofl/bebasneue/BebasNeue-Regular.ttf',
};

// Keep old KNOWN_TTF_URLS for backward compatibility (uses Regular weight)
const KNOWN_TTF_URLS: Record<string, string> = {
    ...VARIABLE_FONT_URLS,
    'Poppins': 'https://raw.githubusercontent.com/google/fonts/main/ofl/poppins/Poppins-Regular.ttf',
    'Lato': 'https://raw.githubusercontent.com/google/fonts/main/ofl/lato/Lato-Regular.ttf',
    ...SINGLE_WEIGHT_FONT_URLS,
};

/**
 * Get the URL for a font file, considering the requested weight.
 * For variable fonts, returns the variable font file.
 * For static fonts, returns the weight-specific file.
 */
function getFontUrlForWeight(fontFamily: string, fontWeight: string = '400'): string | null {
    // Check if it's a variable font (all weights in one file)
    if (VARIABLE_FONT_URLS[fontFamily]) {
        return VARIABLE_FONT_URLS[fontFamily];
    }

    // Check if it's a static font with weight-specific files
    if (STATIC_FONT_BASE_URLS[fontFamily]) {
        const weightName = WEIGHT_NAME_MAP[fontWeight] || 'Regular';
        return `${STATIC_FONT_BASE_URLS[fontFamily]}-${weightName}.ttf`;
    }

    // Check if it's a single-weight font
    if (SINGLE_WEIGHT_FONT_URLS[fontFamily]) {
        return SINGLE_WEIGHT_FONT_URLS[fontFamily];
    }

    // Fallback to known URLs (backward compatibility)
    if (KNOWN_TTF_URLS[fontFamily]) {
        return KNOWN_TTF_URLS[fontFamily];
    }

    return null;
}

/**
 * Fetch the TTF font file for a Google Font.
 *
 * Uses known GitHub raw URLs for popular fonts, with fallback to
 * attempting dynamic URL construction for other fonts.
 *
 * @param fontFamily - The Google Font family name (e.g., "Roboto")
 * @param fontWeight - The font weight (100-900, default: 400)
 * @returns ArrayBuffer of the TTF font file, or null if failed
 */
export async function fetchFontTTF(fontFamily: string, fontWeight: string = '400'): Promise<ArrayBuffer | null> {
    // Create cache key that includes weight for static fonts
    const isVariableFont = !!VARIABLE_FONT_URLS[fontFamily];
    const cacheKey = isVariableFont ? fontFamily : `${fontFamily}:${fontWeight}`;

    // Check cache first
    if (ttfCache.has(cacheKey)) {
        return ttfCache.get(cacheKey)!;
    }

    // Check if already loading
    if (ttfLoadPromises.has(cacheKey)) {
        return ttfLoadPromises.get(cacheKey)!;
    }

    // Start loading
    const loadPromise = (async () => {
        try {
            // Step 1: Get the URL for this font/weight combination
            let fontUrl = getFontUrlForWeight(fontFamily, fontWeight);

            if (!fontUrl) {
                // Step 2: Try to construct URL from font name
                // Google Fonts GitHub repo structure:
                // https://raw.githubusercontent.com/google/fonts/main/ofl/{fontslug}/{FontName}-Regular.ttf
                const slug = fontFamily.toLowerCase().replace(/\s+/g, '');
                const fileName = fontFamily.replace(/\s+/g, '');
                const weightName = WEIGHT_NAME_MAP[fontWeight] || 'Regular';

                // Try common patterns (including weight-specific and variable)
                const urlPatterns = [
                    // Try variable font first
                    `https://raw.githubusercontent.com/google/fonts/main/ofl/${slug}/${fileName}%5Bwght%5D.ttf`,
                    // Then try weight-specific static font
                    `https://raw.githubusercontent.com/google/fonts/main/ofl/${slug}/${fileName}-${weightName}.ttf`,
                    // Fallback to Regular
                    `https://raw.githubusercontent.com/google/fonts/main/ofl/${slug}/${fileName}-Regular.ttf`,
                    `https://raw.githubusercontent.com/google/fonts/main/apache/${slug}/${fileName}-Regular.ttf`,
                ];

                for (const url of urlPatterns) {
                    try {
                        console.log(`[google-fonts] Trying URL: ${url}`);
                        const response = await fetch(url);
                        if (response.ok) {
                            fontUrl = url;
                            break;
                        }
                    } catch {
                        // Continue to next pattern
                    }
                }

                if (!fontUrl) {
                    throw new Error(`Could not find TTF URL for font: ${fontFamily}`);
                }
            }

            // Step 3: Fetch the TTF file
            console.log(`[google-fonts] Fetching TTF from: ${fontUrl} (weight: ${fontWeight})`);
            const response = await fetch(fontUrl);

            if (!response.ok) {
                throw new Error(`Failed to fetch font file: ${response.status}`);
            }

            const fontBuffer = await response.arrayBuffer();

            // Verify it's a valid font format by checking magic bytes
            const view = new Uint8Array(fontBuffer.slice(0, 4));
            const magic = String.fromCharCode(...view);

            // Valid TTF/OTF starts with 0x00010000 or 'OTTO' or 'true' or 'typ1'
            const validMagics = ['\x00\x01\x00\x00', 'OTTO', 'true', 'typ1'];
            const isValidFont = validMagics.some(m => magic.startsWith(m.slice(0, 4))) ||
                view[0] === 0 && view[1] === 1;

            if (magic === 'wOF2' || magic === 'wOFF') {
                throw new Error('Received WOFF/WOFF2 format, which opentype.js cannot parse');
            }

            // Cache it with the appropriate key
            ttfCache.set(cacheKey, fontBuffer);
            console.log(`[google-fonts] Loaded TTF for "${fontFamily}" weight ${fontWeight} (${fontBuffer.byteLength} bytes)`);

            return fontBuffer;
        } catch (error) {
            console.error(`[google-fonts] Failed to fetch TTF for "${fontFamily}" weight ${fontWeight}:`, error);
            // Return Roboto as fallback if available
            if (fontFamily !== 'Roboto') {
                console.log(`[google-fonts] Falling back to Roboto for "${fontFamily}"`);
                return fetchFontTTF('Roboto', fontWeight);
            }
            return null;
        } finally {
            ttfLoadPromises.delete(cacheKey);
        }
    })();

    ttfLoadPromises.set(cacheKey, loadPromise);
    return loadPromise;
}

/**
 * Preload a font's TTF file for 3D rendering.
 * Call this when user selects a font to warm up the cache.
 */
export function preloadFontTTF(fontFamily: string): void {
    // Fire and forget - just warm up the cache
    fetchFontTTF(fontFamily).catch(() => {
        // Silently fail - will retry when actually needed
    });
}

/**
 * Clear the TTF font cache.
 * Useful for memory management on long sessions.
 */
export function clearFontTTFCache(): void {
    ttfCache.clear();
}
