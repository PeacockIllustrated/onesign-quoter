'use client';

/**
 * TextLine3D Component
 *
 * Renders a single line of extruded 3D text with PBR material.
 * Uses the font geometry hook to convert text to 3D shapes.
 *
 * For mirrored finishes (mirrored_gold, mirrored_silver), renders a dual-layer
 * structure: acrylic backing that extrudes toward the wall, and a thin mirrored
 * face layer that sits slightly forward of the backing.
 */

import { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Center } from '@react-three/drei';
import { useFontGeometry } from '@/lib/visualizer/use-font-geometry';
import {
    getMaterialForFinish,
    getAcrylicBackingMaterial,
    shouldRenderMirrored,
    MIRRORED_FACE_DEPTH_MULTIPLIER,
    MIRRORED_FACE_Z_OFFSET,
    type MaterialDefinition,
} from '@/lib/visualizer/material-map';
import { getLightColor, getIlluminationConfig } from '@/lib/visualizer/light-presets';
import type { FinishId, IlluminationType, LightColour, PaintColourId, AcrylicBackingColourId } from '@/lib/catalogue';

export interface TextLine3DProps {
    /** Text content to render */
    text: string;
    /** Google Font family name */
    fontFamily: string;
    /** Font weight (100-900) */
    fontWeight?: string;
    /** Material finish ID */
    finish: FinishId;
    /** Normalized height (0-1, where 1 = max size) */
    normalizedHeight: number;
    /** Illumination type for emissive effects */
    illuminationType?: IlluminationType;
    /** Light color for emissive effects */
    lightColour?: LightColour;
    /** Paint colour for paint-based finishes */
    paintColour?: PaintColourId;
    /** Custom RAL code for custom colour */
    customRalCode?: string;
    /** Acrylic backing colour for mirrored finishes */
    acrylicBackingColour?: AcrylicBackingColourId;
    /** X position offset for horizontal alignment */
    xOffset?: number;
    /** Y position offset for multi-line layouts */
    yOffset?: number;
    /** Text alignment (affects anchor point) */
    alignment?: 'left' | 'center' | 'right';
    /** Callback when geometry is ready */
    onGeometryReady?: (boundingBox: THREE.Box3) => void;
}

/**
 * Single line of 3D extruded text with dynamic material.
 *
 * For mirrored finishes, renders two layers:
 * 1. Acrylic backing - extrudes backward toward the wall
 * 2. Mirrored face - thin layer slightly in front of the backing
 */
export function TextLine3D({
    text,
    fontFamily,
    fontWeight = '400',
    finish,
    normalizedHeight,
    illuminationType = 'none',
    lightColour = 'bright_white',
    paintColour,
    customRalCode,
    acrylicBackingColour,
    xOffset = 0,
    yOffset = 0,
    alignment = 'center',
    onGeometryReady,
}: TextLine3DProps) {
    const meshRef = useRef<THREE.Mesh>(null);
    const backingMeshRef = useRef<THREE.Mesh>(null);

    // Check if this is a mirrored finish (requires dual-layer rendering)
    const isMirrored = shouldRenderMirrored(finish);

    // Scale font size based on normalized height
    // Base size of 1 = 300mm equivalent in scene units
    const fontSize = normalizedHeight * 2.5;
    const totalDepth = normalizedHeight * 0.4;

    // For mirrored finishes, split depth between backing and face
    const backingDepth = isMirrored ? totalDepth * (1 - MIRRORED_FACE_DEPTH_MULTIPLIER) : totalDepth;
    const faceDepth = isMirrored ? totalDepth * MIRRORED_FACE_DEPTH_MULTIPLIER : totalDepth;

    // Generate geometry for main layer (backing for mirrored, full for standard)
    const { geometry: backingGeometry, loading: backingLoading, error: backingError, boundingBox } = useFontGeometry({
        text,
        fontFamily,
        fontWeight,
        fontSize,
        depth: backingDepth,
    });

    // Generate separate geometry for mirrored face layer (thin)
    const { geometry: faceGeometry, loading: faceLoading, error: faceError } = useFontGeometry({
        text,
        fontFamily,
        fontWeight,
        fontSize,
        depth: faceDepth,
    });

    // Get material definition for the mirrored face (or standard material)
    const materialDef = useMemo(
        () => getMaterialForFinish(finish, paintColour, customRalCode),
        [finish, paintColour, customRalCode]
    );

    // Get acrylic backing material (for mirrored finishes)
    const backingMaterialDef = useMemo(
        () => getAcrylicBackingMaterial(acrylicBackingColour),
        [acrylicBackingColour]
    );

    // Get illumination config
    const illuminationConfig = useMemo(
        () => getIlluminationConfig(illuminationType),
        [illuminationType]
    );

    // Get light color
    const lightColorDef = useMemo(() => getLightColor(lightColour), [lightColour]);

    // Compute emissive color if face-lit
    const emissiveColor = useMemo(() => {
        if (!illuminationConfig.useEmissive) return '#000000';
        return lightColorDef.hex;
    }, [illuminationConfig.useEmissive, lightColorDef.hex]);

    const emissiveIntensity = illuminationConfig.useEmissive
        ? illuminationConfig.emissiveIntensity
        : 0;

    // Notify parent when geometry is ready
    useMemo(() => {
        if (boundingBox && onGeometryReady) {
            onGeometryReady(boundingBox);
        }
    }, [boundingBox, onGeometryReady]);

    // Calculate anchor offset based on alignment
    // Center component handles centering, but we need to offset for left/right alignment
    const alignmentOffset = useMemo(() => {
        if (alignment === 'center') return 0;
        // Estimate text width based on character count and font size
        const estimatedWidth = text.length * fontSize * 0.5;
        if (alignment === 'left') return -estimatedWidth / 2;
        if (alignment === 'right') return estimatedWidth / 2;
        return 0;
    }, [alignment, text.length, fontSize]);

    // Loading state - show placeholder
    const isLoading = isMirrored ? (backingLoading || faceLoading) : backingLoading;
    if (isLoading) {
        return (
            <mesh position={[xOffset + alignmentOffset, yOffset, 0]}>
                <boxGeometry args={[2, 0.5, 0.1]} />
                <meshStandardMaterial color="#CCCCCC" transparent opacity={0.3} />
            </mesh>
        );
    }

    // Error state - show nothing
    const hasError = isMirrored ? (backingError || faceError || !backingGeometry || !faceGeometry) : (backingError || !backingGeometry);
    if (hasError) {
        return null;
    }

    // For mirrored finishes, render dual-layer structure
    // At this point backingGeometry is guaranteed non-null by the hasError check above
    if (isMirrored && faceGeometry && backingGeometry) {
        // Both geometries are already centered on Z by useFontGeometry (translated by -depth/2)
        // We need to position them so:
        // - Backing sits toward the wall (negative Z)
        // - Face sits slightly in front of the backing (positive Z relative to backing)
        //
        // Since each geometry is centered on its own depth, we need to offset them
        // so the face layer sits on top of the backing, not overlapping through the center
        const backingZ = -faceDepth / 2; // Move backing back by half the face depth
        const faceZ = backingDepth / 2 + MIRRORED_FACE_Z_OFFSET; // Move face forward by half backing depth + tiny offset

        return (
            <Center position={[xOffset + alignmentOffset, yOffset, 0]}>
                <group>
                    {/* Acrylic backing layer - extrudes toward the wall */}
                    <mesh
                        ref={backingMeshRef}
                        geometry={backingGeometry}
                        position={[0, 0, backingZ]}
                        castShadow
                        receiveShadow
                    >
                        <meshPhysicalMaterial
                            color={backingMaterialDef.color}
                            roughness={backingMaterialDef.roughness}
                            metalness={backingMaterialDef.metalness}
                            envMapIntensity={backingMaterialDef.envMapIntensity}
                            transparent={backingMaterialDef.transparent}
                            opacity={backingMaterialDef.opacity}
                        />
                    </mesh>

                    {/* Mirrored face layer - thin layer on top */}
                    <mesh
                        ref={meshRef}
                        geometry={faceGeometry}
                        position={[0, 0, faceZ]}
                        castShadow
                        receiveShadow
                    >
                        <meshPhysicalMaterial
                            color={materialDef.color}
                            roughness={materialDef.roughness}
                            metalness={materialDef.metalness}
                            envMapIntensity={materialDef.envMapIntensity}
                            clearcoat={materialDef.clearcoat ?? 0}
                            clearcoatRoughness={materialDef.clearcoatRoughness ?? 0}
                            emissive={emissiveColor}
                            emissiveIntensity={emissiveIntensity}
                        />
                    </mesh>
                </group>
            </Center>
        );
    }

    // Standard single-layer rendering for non-mirrored finishes
    // At this point backingGeometry is guaranteed non-null by the hasError check above
    if (!backingGeometry) return null;

    return (
        <Center position={[xOffset + alignmentOffset, yOffset, 0]}>
            <mesh ref={meshRef} geometry={backingGeometry} castShadow receiveShadow>
                <meshPhysicalMaterial
                    color={materialDef.color}
                    roughness={materialDef.roughness}
                    metalness={materialDef.metalness}
                    envMapIntensity={materialDef.envMapIntensity}
                    clearcoat={materialDef.clearcoat ?? 0}
                    clearcoatRoughness={materialDef.clearcoatRoughness ?? 0}
                    emissive={emissiveColor}
                    emissiveIntensity={emissiveIntensity}
                />
            </mesh>
        </Center>
    );
}

/**
 * Fallback text component using drei's Text3D.
 * Used when custom font loading fails.
 */
export function FallbackText3D({
    text,
    finish,
    normalizedHeight,
    yOffset = 0,
}: Omit<TextLine3DProps, 'fontFamily'>) {
    const materialDef = useMemo(() => getMaterialForFinish(finish), [finish]);
    const fontSize = normalizedHeight * 2.5;

    return (
        <Center position={[0, yOffset, 0]}>
            <mesh castShadow receiveShadow>
                <boxGeometry args={[fontSize * text.length * 0.6, fontSize, fontSize * 0.3]} />
                <meshPhysicalMaterial
                    color={materialDef.color}
                    roughness={materialDef.roughness}
                    metalness={materialDef.metalness}
                    envMapIntensity={materialDef.envMapIntensity}
                />
            </mesh>
        </Center>
    );
}
