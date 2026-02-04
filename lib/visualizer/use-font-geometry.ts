'use client';

/**
 * Hook for loading Google Fonts and generating 3D text geometry.
 *
 * Uses opentype.js to parse font files and convert text to THREE.Shape[]
 * for extrusion into 3D geometry.
 */

import { useState, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import opentype from 'opentype.js';
import { BEVEL_SETTINGS, DEFAULT_EXTRUSION_DEPTH, QUALITY_PRESETS, detectQualityTier } from './material-map';
import { fetchFontTTF } from '@/lib/google-fonts';

// In-memory cache for parsed opentype.Font objects
// Key format: "fontFamily" for base font, "fontFamily:weight" for weight variations
const fontCache = new Map<string, opentype.Font>();
const fontLoadPromises = new Map<string, Promise<opentype.Font | null>>();

/**
 * Get cache key for font with optional weight
 */
function getFontCacheKey(fontFamily: string, fontWeight?: string): string {
    return fontWeight && fontWeight !== '400' ? `${fontFamily}:${fontWeight}` : fontFamily;
}

/**
 * Fetch and parse a font file using the centralized TTF fetcher.
 * Supports variable font weight selection.
 */
async function fetchAndParseFont(fontFamily: string, fontWeight: string = '400'): Promise<opentype.Font | null> {
    const cacheKey = getFontCacheKey(fontFamily, fontWeight);

    // Check cache first
    if (fontCache.has(cacheKey)) {
        return fontCache.get(cacheKey)!;
    }

    // Check if already loading
    if (fontLoadPromises.has(cacheKey)) {
        return fontLoadPromises.get(cacheKey)!;
    }

    // Start loading
    const loadPromise = (async () => {
        try {
            // Use the centralized TTF fetcher from google-fonts.ts (with weight for static fonts)
            const fontBuffer = await fetchFontTTF(fontFamily, fontWeight);

            if (!fontBuffer) {
                throw new Error(`Failed to fetch font file for: ${fontFamily}`);
            }

            // Parse with opentype.js
            const font = opentype.parse(fontBuffer);

            if (!font) {
                throw new Error(`Failed to parse font: ${fontFamily}`);
            }

            // Check if this is a variable font with weight axis
            const weightValue = parseInt(fontWeight, 10);
            if (font.tables?.fvar?.axes) {
                const axes = font.tables.fvar.axes as Array<{ tag: string; minValue: number; maxValue: number }>;
                const weightAxis = axes.find((axis) => axis.tag === 'wght');

                if (weightAxis) {
                    // Clamp weight to valid range
                    const clampedWeight = Math.max(
                        weightAxis.minValue,
                        Math.min(weightAxis.maxValue, weightValue)
                    );

                    // Get variation for this weight
                    // opentype.js stores getVariation on the font object for variable fonts
                    if (typeof (font as any).getVariation === 'function') {
                        const variedFont = (font as any).getVariation({ wght: clampedWeight });
                        if (variedFont) {
                            fontCache.set(cacheKey, variedFont);
                            console.log(`[use-font-geometry] Created weight ${clampedWeight} variation for "${fontFamily}"`);
                            return variedFont;
                        }
                    }

                    console.log(`[use-font-geometry] Variable font "${fontFamily}" found with weight axis, but getVariation not available. Using default.`);
                }
            }

            // Cache the base font (no variation needed or not a variable font)
            fontCache.set(cacheKey, font);
            console.log(`[use-font-geometry] Parsed font "${fontFamily}" (weight: ${fontWeight}) successfully`);

            return font;
        } catch (error) {
            console.error(`[use-font-geometry] Failed to load font "${fontFamily}":`, error);
            return null;
        } finally {
            fontLoadPromises.delete(cacheKey);
        }
    })();

    fontLoadPromises.set(cacheKey, loadPromise);
    return loadPromise;
}

/**
 * Calculate the signed area of a path (used for winding direction).
 * Positive = clockwise, Negative = counter-clockwise (in screen coords with Y down).
 * After Y-flip for Three.js, outer paths are negative (CCW), holes are positive (CW).
 */
function calculatePathArea(points: { x: number; y: number }[]): number {
    if (points.length < 3) return 0;

    let area = 0;
    for (let i = 0; i < points.length; i++) {
        const j = (i + 1) % points.length;
        area += points[i].x * points[j].y;
        area -= points[j].x * points[i].y;
    }
    return area / 2;
}

/**
 * Check if point is inside a shape using ray casting.
 */
function isPointInShape(x: number, y: number, shape: THREE.Shape): boolean {
    const points = shape.getPoints(12); // Low res for fast check
    let inside = false;

    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const xi = points[i].x, yi = points[i].y;
        const xj = points[j].x, yj = points[j].y;

        if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
            inside = !inside;
        }
    }

    return inside;
}

/**
 * Convert text to THREE.Shape array using opentype.js.
 * Properly handles holes (inner contours) in letters like O, A, B, D, etc.
 */
function textToShapes(
    text: string,
    font: opentype.Font,
    fontSize: number
): THREE.Shape[] {
    // Get the path for the text
    const path = font.getPath(text, 0, 0, fontSize);

    // First pass: collect all closed paths with their points
    interface PathData {
        shape: THREE.Shape;
        points: { x: number; y: number }[];
        area: number;
        isHole: boolean;
    }

    const allPaths: PathData[] = [];
    let currentPoints: { x: number; y: number }[] = [];
    let currentShape: THREE.Shape | null = null;

    for (const cmd of path.commands) {
        switch (cmd.type) {
            case 'M': // moveTo
                // Start a new path
                currentShape = new THREE.Shape();
                currentShape.moveTo(cmd.x!, -cmd.y!); // Flip Y for Three.js
                currentPoints = [{ x: cmd.x!, y: -cmd.y! }];
                break;

            case 'L': // lineTo
                if (currentShape) {
                    currentShape.lineTo(cmd.x!, -cmd.y!);
                    currentPoints.push({ x: cmd.x!, y: -cmd.y! });
                }
                break;

            case 'C': // bezierCurveTo
                if (currentShape) {
                    currentShape.bezierCurveTo(
                        cmd.x1!, -cmd.y1!,
                        cmd.x2!, -cmd.y2!,
                        cmd.x!, -cmd.y!
                    );
                    // Sample bezier for area calculation
                    currentPoints.push({ x: cmd.x1!, y: -cmd.y1! });
                    currentPoints.push({ x: cmd.x2!, y: -cmd.y2! });
                    currentPoints.push({ x: cmd.x!, y: -cmd.y! });
                }
                break;

            case 'Q': // quadraticCurveTo
                if (currentShape) {
                    currentShape.quadraticCurveTo(
                        cmd.x1!, -cmd.y1!,
                        cmd.x!, -cmd.y!
                    );
                    currentPoints.push({ x: cmd.x1!, y: -cmd.y1! });
                    currentPoints.push({ x: cmd.x!, y: -cmd.y! });
                }
                break;

            case 'Z': // closePath
                if (currentShape && currentPoints.length >= 3) {
                    currentShape.closePath();
                    const area = calculatePathArea(currentPoints);
                    allPaths.push({
                        shape: currentShape,
                        points: [...currentPoints],
                        area,
                        // In Three.js coords (Y flipped), outer paths have negative area (CCW)
                        // and holes have positive area (CW)
                        isHole: area > 0,
                    });
                }
                currentShape = null;
                currentPoints = [];
                break;
        }
    }

    // Second pass: assign holes to their parent shapes
    // Sort by absolute area (largest first = outer shapes)
    const outerPaths = allPaths.filter(p => !p.isHole).sort((a, b) => Math.abs(b.area) - Math.abs(a.area));
    const holePaths = allPaths.filter(p => p.isHole);

    // For each hole, find the smallest outer shape that contains it
    for (const hole of holePaths) {
        // Get a sample point from the hole (first point)
        const samplePoint = hole.points[0];
        if (!samplePoint) continue;

        // Find the smallest containing outer shape
        let bestParent: PathData | null = null;
        let smallestArea = Infinity;

        for (const outer of outerPaths) {
            if (Math.abs(outer.area) < smallestArea && isPointInShape(samplePoint.x, samplePoint.y, outer.shape)) {
                bestParent = outer;
                smallestArea = Math.abs(outer.area);
            }
        }

        // Add hole to parent shape
        if (bestParent) {
            // Convert shape to path for hole
            const holePath = new THREE.Path();
            const holePoints = hole.shape.getPoints();
            if (holePoints.length > 0) {
                holePath.moveTo(holePoints[0].x, holePoints[0].y);
                for (let i = 1; i < holePoints.length; i++) {
                    holePath.lineTo(holePoints[i].x, holePoints[i].y);
                }
                holePath.closePath();
                bestParent.shape.holes.push(holePath);
            }
        }
    }

    // Return only outer shapes (which now contain their holes)
    return outerPaths.map(p => p.shape);
}

/**
 * Create extruded geometry from shapes.
 */
function createExtrudedGeometry(
    shapes: THREE.Shape[],
    depth: number,
    quality: 'high' | 'medium' | 'low'
): THREE.ExtrudeGeometry {
    const qualitySettings = QUALITY_PRESETS[quality];

    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
        depth,
        bevelEnabled: BEVEL_SETTINGS.enabled,
        bevelThickness: BEVEL_SETTINGS.thickness * depth,
        bevelSize: BEVEL_SETTINGS.size * depth,
        bevelSegments: qualitySettings.bevelSegments,
        curveSegments: qualitySettings.curveSegments,
    };

    return new THREE.ExtrudeGeometry(shapes, extrudeSettings);
}

export interface FontGeometryResult {
    /** The generated geometry, or null if not ready */
    geometry: THREE.ExtrudeGeometry | null;
    /** Whether the font is currently loading */
    loading: boolean;
    /** Error message if font loading failed */
    error: string | null;
    /** The loaded opentype font object */
    font: opentype.Font | null;
    /** Bounding box of the geometry */
    boundingBox: THREE.Box3 | null;
}

export interface UseFontGeometryOptions {
    /** Text to render */
    text: string;
    /** Google Font family name */
    fontFamily: string | undefined;
    /** Font weight (100-900, default: 400) */
    fontWeight?: string;
    /** Font size in scene units (default: 1) */
    fontSize?: number;
    /** Extrusion depth (default: 0.15) */
    depth?: number;
    /** Quality preset (auto-detected if not specified) */
    quality?: 'high' | 'medium' | 'low';
}

/**
 * Hook to load a font and generate extruded 3D text geometry.
 *
 * @example
 * ```tsx
 * const { geometry, loading, error } = useFontGeometry({
 *   text: 'ACME',
 *   fontFamily: 'Roboto',
 *   fontWeight: '700',
 *   fontSize: 1,
 * });
 * ```
 */
export function useFontGeometry({
    text,
    fontFamily,
    fontWeight = '400',
    fontSize = 1,
    depth = DEFAULT_EXTRUSION_DEPTH,
    quality,
}: UseFontGeometryOptions): FontGeometryResult {
    const [font, setFont] = useState<opentype.Font | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const detectedQuality = useMemo(() => quality ?? detectQualityTier(), [quality]);

    // Load font when fontFamily or fontWeight changes
    useEffect(() => {
        if (!fontFamily) {
            setFont(null);
            setError(null);
            return;
        }

        setLoading(true);
        setError(null);

        fetchAndParseFont(fontFamily, fontWeight)
            .then((loadedFont) => {
                if (loadedFont) {
                    setFont(loadedFont);
                } else {
                    setError(`Failed to load font: ${fontFamily}`);
                }
            })
            .catch((err) => {
                setError(err.message);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [fontFamily, fontWeight]);

    // Generate geometry when text, font, or settings change
    const { geometry, boundingBox } = useMemo(() => {
        if (!font || !text.trim()) {
            return { geometry: null, boundingBox: null };
        }

        try {
            const shapes = textToShapes(text, font, fontSize);

            if (shapes.length === 0) {
                return { geometry: null, boundingBox: null };
            }

            const geo = createExtrudedGeometry(shapes, depth, detectedQuality);

            // Center the geometry
            geo.computeBoundingBox();
            const box = geo.boundingBox!;
            const center = new THREE.Vector3();
            box.getCenter(center);
            geo.translate(-center.x, -center.y, -depth / 2);

            // Recompute bounding box after centering
            geo.computeBoundingBox();

            return { geometry: geo, boundingBox: geo.boundingBox };
        } catch (err) {
            console.error('[use-font-geometry] Failed to create geometry:', err);
            return { geometry: null, boundingBox: null };
        }
    }, [font, text, fontSize, depth, detectedQuality]);

    return {
        geometry,
        loading,
        error,
        font,
        boundingBox,
    };
}

/**
 * Preload a font into cache without generating geometry.
 * Useful for warming up the cache before the user reaches the preview.
 */
export function preloadFont(fontFamily: string): Promise<opentype.Font | null> {
    return fetchAndParseFont(fontFamily);
}

/**
 * Clear the font cache.
 * Useful for memory management on long sessions.
 */
export function clearFontCache(): void {
    fontCache.clear();
}
