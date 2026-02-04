'use client';

/**
 * AperturePanel3D Component
 *
 * Renders a panel with text cutouts using CSG (Constructive Solid Geometry).
 * The text shapes are subtracted from the panel geometry, creating an aperture effect
 * where letters are cut through the panel material.
 *
 * For illuminated aperture signs, an opal/diffuser layer sits behind the panel,
 * and LED backlighting creates the signature glowing text effect.
 */

import { useRef, useMemo, useEffect, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Center } from '@react-three/drei';
import { Brush, Evaluator, SUBTRACTION } from 'three-bvh-csg';
import { useFontGeometry } from '@/lib/visualizer/use-font-geometry';
import {
    getMaterialForFinish,
    getPanelMaterial,
    getOpalMaterial,
    type MaterialDefinition,
} from '@/lib/visualizer/material-map';
import { getLightColor, getIlluminationConfig } from '@/lib/visualizer/light-presets';
import type {
    FinishId,
    IlluminationType,
    LightColour,
} from '@/lib/catalogue';

export interface AperturePanel3DProps {
    /** Text content to cut out of the panel */
    text: string;
    /** Google Font family name */
    fontFamily: string;
    /** Font weight (100-900) */
    fontWeight?: string;
    /** Panel finish/color ID */
    panelFinish?: FinishId;
    /** Panel width in scene units */
    panelWidth?: number;
    /** Panel height in scene units */
    panelHeight?: number;
    /** Panel depth/thickness in scene units */
    panelDepth?: number;
    /** Text height (normalized 0-1, where 1 = max size) */
    textHeight?: number;
    /** Illumination type for backlit effects */
    illuminationType?: IlluminationType;
    /** Light color for illumination */
    lightColour?: LightColour;
    /** Whether to show the opal diffuser layer */
    showOpal?: boolean;
    /** Y position offset */
    yOffset?: number;
}

/**
 * Panel with text cutouts using CSG boolean subtraction.
 */
export function AperturePanel3D({
    text,
    fontFamily,
    fontWeight = '700',
    panelFinish = 'matte',
    panelWidth = 4,
    panelHeight = 2,
    panelDepth = 0.15,
    textHeight = 0.4,
    illuminationType = 'none',
    lightColour = 'bright_white',
    showOpal = true,
    yOffset = 0,
}: AperturePanel3DProps) {
    const panelMeshRef = useRef<THREE.Mesh>(null);
    const opalMeshRef = useRef<THREE.Mesh>(null);
    const [csgResult, setCsgResult] = useState<THREE.BufferGeometry | null>(null);

    // Calculate text size from normalized height
    const fontSize = textHeight * panelHeight * 0.8;
    // Text depth should be slightly more than panel depth to ensure clean cut-through
    const textDepth = panelDepth * 1.5;

    // Load font and generate text geometry
    const { geometry: textGeometry, loading, error } = useFontGeometry({
        text,
        fontFamily,
        fontWeight,
        fontSize,
        depth: textDepth,
    });

    // Get material definitions
    const panelMaterialDef = useMemo(
        () => getPanelMaterial(panelFinish),
        [panelFinish]
    );

    const opalMaterialDef = useMemo(() => getOpalMaterial(), []);

    // Get illumination config
    const illuminationConfig = useMemo(
        () => getIlluminationConfig(illuminationType),
        [illuminationType]
    );

    // Get light color
    const lightColorDef = useMemo(() => getLightColor(lightColour), [lightColour]);

    // Whether illumination is active
    const isIlluminated = illuminationType !== 'none';

    // Perform CSG subtraction when text geometry is ready
    useEffect(() => {
        if (!textGeometry || loading || error) {
            setCsgResult(null);
            return;
        }

        try {
            // Create panel geometry
            const panelGeometry = new THREE.BoxGeometry(panelWidth, panelHeight, panelDepth);

            // Create brushes for CSG operation
            const panelBrush = new Brush(panelGeometry);
            panelBrush.updateMatrixWorld();

            // Clone and position text geometry for CSG
            const textGeometryForCSG = textGeometry.clone();
            // Center text geometry in the panel
            textGeometryForCSG.computeBoundingBox();
            const textBox = textGeometryForCSG.boundingBox!;
            const textWidth = textBox.max.x - textBox.min.x;
            const textHeightVal = textBox.max.y - textBox.min.y;

            // Position text in center of panel (Z centered, slightly forward)
            const textBrush = new Brush(textGeometryForCSG);
            textBrush.position.set(0, 0, 0);
            textBrush.updateMatrixWorld();

            // Perform CSG subtraction
            const evaluator = new Evaluator();
            const resultBrush = evaluator.evaluate(panelBrush, textBrush, SUBTRACTION);

            if (resultBrush) {
                // Extract geometry from result brush
                const resultGeometry = resultBrush.geometry;
                resultGeometry.computeVertexNormals();
                setCsgResult(resultGeometry);
            }

            // Cleanup
            panelGeometry.dispose();
            textGeometryForCSG.dispose();
        } catch (err) {
            console.error('[AperturePanel3D] CSG operation failed:', err);
            setCsgResult(null);
        }
    }, [textGeometry, loading, error, panelWidth, panelHeight, panelDepth]);

    // Loading state
    if (loading) {
        return (
            <mesh position={[0, yOffset, 0]}>
                <boxGeometry args={[panelWidth, panelHeight, panelDepth]} />
                <meshStandardMaterial color="#CCCCCC" transparent opacity={0.3} />
            </mesh>
        );
    }

    // Error or no text
    if (error || !textGeometry) {
        return (
            <mesh position={[0, yOffset, 0]}>
                <boxGeometry args={[panelWidth, panelHeight, panelDepth]} />
                <meshStandardMaterial
                    color={panelMaterialDef.color}
                    roughness={panelMaterialDef.roughness}
                    metalness={panelMaterialDef.metalness}
                />
            </mesh>
        );
    }

    // Fallback if CSG hasn't completed yet
    if (!csgResult) {
        return (
            <mesh position={[0, yOffset, 0]}>
                <boxGeometry args={[panelWidth, panelHeight, panelDepth]} />
                <meshStandardMaterial
                    color={panelMaterialDef.color}
                    roughness={panelMaterialDef.roughness}
                    metalness={panelMaterialDef.metalness}
                    transparent
                    opacity={0.5}
                />
            </mesh>
        );
    }

    // Opal layer position (behind the panel)
    const opalDepth = 0.02;
    const opalOffset = -panelDepth / 2 - opalDepth / 2 - 0.01;

    return (
        <group position={[0, yOffset, 0]}>
            {/* Opal/diffuser layer (behind the panel, visible through cutouts) */}
            {showOpal && isIlluminated && (
                <mesh
                    ref={opalMeshRef}
                    position={[0, 0, opalOffset]}
                    receiveShadow
                >
                    <boxGeometry args={[panelWidth * 0.95, panelHeight * 0.95, opalDepth]} />
                    <meshPhysicalMaterial
                        color={opalMaterialDef.color}
                        roughness={opalMaterialDef.roughness}
                        transmission={opalMaterialDef.transmission}
                        thickness={opalMaterialDef.thickness}
                        transparent={true}
                        opacity={0.9}
                        emissive={lightColorDef.hex}
                        emissiveIntensity={illuminationConfig.emissiveIntensity * 0.5}
                    />
                </mesh>
            )}

            {/* Backlight for illuminated aperture effect */}
            {isIlluminated && (
                <rectAreaLight
                    color={lightColorDef.hex}
                    intensity={illuminationConfig.backlightIntensity * lightColorDef.intensity * 2}
                    width={panelWidth * 0.9}
                    height={panelHeight * 0.9}
                    position={[0, 0, opalOffset - 0.1]}
                    rotation={[0, 0, 0]}
                />
            )}

            {/* Panel with text cutouts */}
            <mesh
                ref={panelMeshRef}
                geometry={csgResult}
                castShadow
                receiveShadow
            >
                <meshPhysicalMaterial
                    color={panelMaterialDef.color}
                    roughness={panelMaterialDef.roughness}
                    metalness={panelMaterialDef.metalness}
                    envMapIntensity={panelMaterialDef.envMapIntensity}
                    side={THREE.DoubleSide}
                />
            </mesh>
        </group>
    );
}

/**
 * Multi-line aperture panel that cuts multiple text lines.
 */
export function MultiLineAperturePanel({
    lines,
    panelWidth = 4,
    panelHeight = 2,
    panelDepth = 0.15,
    panelFinish = 'matte',
    illuminationType = 'none',
    lightColour = 'bright_white',
}: {
    lines: Array<{
        text: string;
        fontFamily: string;
        fontWeight?: string;
        normalizedHeight: number;
        yOffset: number;
    }>;
    panelWidth?: number;
    panelHeight?: number;
    panelDepth?: number;
    panelFinish?: FinishId;
    illuminationType?: IlluminationType;
    lightColour?: LightColour;
}) {
    // For multi-line, we need to create combined text geometry first
    // This is more complex as it requires merging multiple text geometries
    // before the CSG operation

    // For now, render individual panels stacked (simplified approach)
    // TODO: Implement proper multi-line CSG with merged text geometries

    if (lines.length === 1) {
        const line = lines[0];
        return (
            <AperturePanel3D
                text={line.text}
                fontFamily={line.fontFamily}
                fontWeight={line.fontWeight}
                panelWidth={panelWidth}
                panelHeight={panelHeight}
                panelDepth={panelDepth}
                panelFinish={panelFinish}
                textHeight={line.normalizedHeight}
                illuminationType={illuminationType}
                lightColour={lightColour}
                yOffset={line.yOffset}
            />
        );
    }

    // For multiple lines, create a combined text string
    // This maintains the aperture effect with all text in one panel
    const combinedText = lines.map((l) => l.text).join('\n');
    const avgHeight = lines.reduce((sum, l) => sum + l.normalizedHeight, 0) / lines.length;

    return (
        <AperturePanel3D
            text={combinedText}
            fontFamily={lines[0].fontFamily}
            fontWeight={lines[0].fontWeight}
            panelWidth={panelWidth}
            panelHeight={panelHeight}
            panelDepth={panelDepth}
            panelFinish={panelFinish}
            textHeight={avgHeight}
            illuminationType={illuminationType}
            lightColour={lightColour}
        />
    );
}
