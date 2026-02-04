'use client';

/**
 * SignScene Component
 *
 * Three.js scene setup with lighting, environment, and camera controls.
 * Renders text lines and handles illumination effects.
 */

import { Suspense, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
    Environment,
    OrbitControls,
    PerspectiveCamera,
    ContactShadows,
} from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { TextLine3D } from './text-line-3d';
import { AperturePanel3D } from './aperture-panel-3d';
import { useWizard3DState, type Resolved3DTextLine, type TextLineLayout, type SignVisualizationType } from '@/lib/visualizer/use-wizard-3d-state';
import type { FinishId, IlluminationType, LightColour } from '@/lib/catalogue';
import {
    getIlluminationConfig,
    getLightColor,
    AMBIENT_LIGHT,
    KEY_LIGHT,
    FILL_LIGHT,
    BACK_FILL_LIGHT,
} from '@/lib/visualizer/light-presets';

/**
 * Backlight for halo illumination effect.
 */
function HaloBacklight({
    color,
    intensity,
    width,
    height,
}: {
    color: string;
    intensity: number;
    width: number;
    height: number;
}) {
    return (
        <rectAreaLight
            color={color}
            intensity={intensity}
            width={width * 1.5}
            height={height * 1.5}
            position={[0, 0, -0.5]}
            rotation={[0, Math.PI, 0]}
        />
    );
}

/**
 * Rim lights for edge illumination effect.
 */
function RimLights({
    color,
    intensity,
}: {
    color: string;
    intensity: number;
}) {
    return (
        <>
            <spotLight
                color={color}
                intensity={intensity}
                position={[-5, 0, -2]}
                angle={0.5}
                penumbra={0.5}
            />
            <spotLight
                color={color}
                intensity={intensity}
                position={[5, 0, -2]}
                angle={0.5}
                penumbra={0.5}
            />
        </>
    );
}

/**
 * Background wall for the sign to sit on.
 * Changes appearance based on whether illumination is active.
 * Wall sits behind the letters (letters extrude forward from z=0).
 *
 * IMPORTANT: castShadow is explicitly false to prevent the wall from
 * blocking light to the letters.
 */
function BackgroundWall({
    isDarkMode,
}: {
    isDarkMode: boolean;
}) {
    // Wall color changes based on illumination mode
    // Lighter colors in light mode to better show shadows
    const wallColor = isDarkMode ? '#1a1a1a' : '#e8e8e8';
    const wallRoughness = isDarkMode ? 0.95 : 0.7;

    return (
        <group position={[0, 0, -0.3]}>
            {/* Main wall panel - positioned behind the letters */}
            {/* castShadow=false ensures the wall doesn't block light */}
            <mesh receiveShadow castShadow={false}>
                <planeGeometry args={[12, 8]} />
                <meshStandardMaterial
                    color={wallColor}
                    roughness={wallRoughness}
                    metalness={0}
                    side={0} // FrontSide only - no need to render back face
                />
            </mesh>
        </group>
    );
}

/**
 * Loading/placeholder fallback for when no text is configured.
 */
function PlaceholderText() {
    const meshRef = useRef<THREE.Mesh>(null);

    useFrame(({ clock }) => {
        if (meshRef.current) {
            meshRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.5) * 0.1;
        }
    });

    return (
        <group>
            {/* Placeholder boxes representing "YOUR TEXT" */}
            <mesh ref={meshRef} position={[0, 0, 0]}>
                <boxGeometry args={[3, 0.6, 0.15]} />
                <meshStandardMaterial
                    color="#D0D0D0"
                    transparent
                    opacity={0.6}
                    roughness={0.8}
                />
            </mesh>
            {/* Subtle animated glow hint */}
            <mesh position={[0, 0, -0.1]}>
                <boxGeometry args={[3.2, 0.8, 0.05]} />
                <meshBasicMaterial
                    color="#E8E8E8"
                    transparent
                    opacity={0.3}
                />
            </mesh>
        </group>
    );
}

/**
 * Multi-line text layout with per-line fonts, colours, and alignment.
 * For mirrored finishes, passes acrylic backing colour for dual-layer rendering.
 */
function TextLines({
    lines,
    layouts,
    illuminationType,
    lightColour,
}: {
    lines: Resolved3DTextLine[];
    layouts: TextLineLayout[];
    illuminationType: string;
    lightColour: string;
}) {
    return (
        <group>
            {lines.map((line, index) => {
                const layout = layouts[index];
                return (
                    <TextLine3D
                        key={`${line.type}-${index}`}
                        text={line.text}
                        fontFamily={line.fontFamily} // Per-line font
                        fontWeight={line.fontWeight} // Per-line font weight
                        finish={line.finish}
                        normalizedHeight={line.normalizedHeight}
                        illuminationType={illuminationType as any}
                        lightColour={lightColour as any}
                        paintColour={line.paintColour} // Per-line paint colour
                        customRalCode={line.customRalCode} // Per-line custom RAL
                        acrylicBackingColour={line.acrylicBackingColour} // Per-line acrylic backing (for mirrored)
                        xOffset={layout?.xOffset ?? 0}
                        yOffset={layout?.yOffset ?? 0}
                        alignment={layout?.alignment ?? 'center'}
                    />
                );
            })}
        </group>
    );
}

/**
 * Aperture sign visualization component.
 * Renders a panel with text cut out, optionally backlit.
 */
function ApertureSignVisualization({
    lines,
    panelDimensions,
    panelFinish,
    illuminationType,
    lightColour,
}: {
    lines: Resolved3DTextLine[];
    panelDimensions: { width: number; height: number; depth: number };
    panelFinish: FinishId | undefined;
    illuminationType: IlluminationType;
    lightColour: LightColour;
}) {
    // For aperture signs, we combine all text into one panel
    // The primary line is the main text to cut out
    const primaryLine = lines.find((l) => l.type === 'primary') || lines[0];

    if (!primaryLine) return null;

    return (
        <AperturePanel3D
            text={primaryLine.text}
            fontFamily={primaryLine.fontFamily}
            fontWeight={primaryLine.fontWeight}
            panelWidth={panelDimensions.width}
            panelHeight={panelDimensions.height}
            panelDepth={panelDimensions.depth}
            panelFinish={panelFinish}
            textHeight={primaryLine.normalizedHeight}
            illuminationType={illuminationType}
            lightColour={lightColour}
            showOpal={illuminationType !== 'none'}
        />
    );
}

/**
 * Main scene component with all 3D elements.
 */
export function SignScene({ forceDarkMode }: { forceDarkMode?: boolean }) {
    const {
        textLines,
        textLayouts,
        signVisualizationType,
        isAperture,
        panelDimensions,
        panelFinish,
        illuminationType,
        lightColour,
        isIlluminated,
    } = useWizard3DState();

    // Get illumination and light configurations
    const illuminationConfig = useMemo(
        () => getIlluminationConfig(illuminationType),
        [illuminationType]
    );
    const lightColorDef = useMemo(() => getLightColor(lightColour), [lightColour]);

    // Calculate approximate sign dimensions for lighting
    const signDimensions = useMemo(() => {
        if (textLines.length === 0) return { width: 2, height: 1 };

        const maxHeight = Math.max(...textLines.map((l) => l.normalizedHeight)) * 2.5;
        const maxTextLength = Math.max(...textLines.map((l) => l.text.length));
        const estimatedWidth = maxTextLength * maxHeight * 0.6;

        return {
            width: Math.max(2, estimatedWidth),
            height: Math.max(1, maxHeight * textLines.length),
        };
    }, [textLines]);

    // Determine if bloom should be enabled
    const useBloom = illuminationConfig.useBloom && isIlluminated;

    // Use dark mode when illumination is active OR when manually toggled
    // forceDarkMode can be true, false, or undefined (auto)
    const isDarkMode = forceDarkMode !== undefined ? forceDarkMode : isIlluminated;

    // Adjust lighting for dark mode (reduced to show glow effects better)
    const ambientIntensity = isDarkMode ? AMBIENT_LIGHT.intensity * 0.4 : AMBIENT_LIGHT.intensity;
    const keyLightIntensity = isDarkMode ? KEY_LIGHT.intensity * 0.5 : KEY_LIGHT.intensity;
    const fillLightIntensity = isDarkMode ? FILL_LIGHT.intensity * 0.4 : FILL_LIGHT.intensity;
    const backFillIntensity = isDarkMode ? BACK_FILL_LIGHT.intensity * 0.3 : BACK_FILL_LIGHT.intensity;

    return (
        <>
            {/* Camera */}
            <PerspectiveCamera
                makeDefault
                position={[0, 0, 5]}
                fov={45}
                near={0.1}
                far={100}
            />

            {/* Orbit Controls - touch friendly */}
            <OrbitControls
                enablePan={false}
                enableZoom={true}
                enableRotate={true}
                minDistance={2}
                maxDistance={10}
                minPolarAngle={Math.PI / 4}
                maxPolarAngle={Math.PI * 0.75}
                touches={{
                    ONE: THREE.TOUCH.ROTATE,
                    TWO: THREE.TOUCH.DOLLY_PAN,
                }}
            />

            {/* Environment for reflections - use darker preset when illuminated */}
            <Environment preset={isDarkMode ? 'night' : 'studio'} />

            {/* Scene background color */}
            <color attach="background" args={[isDarkMode ? '#0a0a0a' : '#fafafa']} />

            {/* Base lighting - reduced when illuminated to show glow effects */}
            <ambientLight
                color={AMBIENT_LIGHT.color}
                intensity={ambientIntensity}
            />
            <directionalLight
                color={KEY_LIGHT.color}
                intensity={keyLightIntensity}
                position={KEY_LIGHT.position}
                castShadow
                shadow-mapSize-width={1024}
                shadow-mapSize-height={1024}
                shadow-camera-left={-6}
                shadow-camera-right={6}
                shadow-camera-top={4}
                shadow-camera-bottom={-4}
                shadow-camera-near={0.1}
                shadow-camera-far={20}
                shadow-bias={-0.001}
            />
            <directionalLight
                color={FILL_LIGHT.color}
                intensity={fillLightIntensity}
                position={FILL_LIGHT.position}
            />

            {/* Back fill light - adds depth and separation */}
            <directionalLight
                color={BACK_FILL_LIGHT.color}
                intensity={backFillIntensity}
                position={BACK_FILL_LIGHT.position}
            />

            {/* Background wall */}
            <BackgroundWall isDarkMode={isDarkMode} />

            {/* Halo backlight (when enabled) */}
            {illuminationConfig.useBacklight && isIlluminated && (
                <HaloBacklight
                    color={lightColorDef.hex}
                    intensity={illuminationConfig.backlightIntensity * lightColorDef.intensity}
                    width={signDimensions.width}
                    height={signDimensions.height}
                />
            )}

            {/* Rim lights (when enabled) */}
            {illuminationConfig.useRimLight && isIlluminated && (
                <RimLights
                    color={lightColorDef.hex}
                    intensity={illuminationConfig.rimLightIntensity * lightColorDef.intensity}
                />
            )}

            {/* Sign visualization based on type */}
            <Suspense fallback={<PlaceholderText />}>
                {textLines.length > 0 ? (
                    isAperture ? (
                        // Aperture sign: panel with text cut out
                        <ApertureSignVisualization
                            lines={textLines}
                            panelDimensions={panelDimensions}
                            panelFinish={panelFinish}
                            illuminationType={illuminationType}
                            lightColour={lightColour}
                        />
                    ) : (
                        // Standard 3D letters
                        <TextLines
                            lines={textLines}
                            layouts={textLayouts}
                            illuminationType={illuminationType}
                            lightColour={lightColour}
                        />
                    )
                ) : (
                    <PlaceholderText />
                )}
            </Suspense>

            {/* Contact shadows for grounding - only visible in light mode */}
            {!isDarkMode && (
                <ContactShadows
                    position={[0, -1.5, 0]}
                    opacity={0.4}
                    scale={10}
                    blur={2}
                    far={4}
                />
            )}

            {/* Post-processing effects */}
            {useBloom && (
                <EffectComposer>
                    <Bloom
                        luminanceThreshold={lightColorDef.bloomThreshold}
                        luminanceSmoothing={illuminationConfig.bloomSmoothing}
                        intensity={illuminationConfig.bloomIntensity}
                    />
                </EffectComposer>
            )}
        </>
    );
}
