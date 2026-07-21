'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group, Mesh, ShaderMaterial } from 'three';
import { Color, DoubleSide } from 'three';

/* The site's single WebGL set piece: a banded, ringed planet in the
   poster palette. Loaded via next/dynamic({ ssr: false }) from
   planet-disc.tsx, which also owns the CSS fallback. Nothing else on the
   site touches the GPU.

   The whole thing is authored to look SCREEN-PRINTED, not photographed:
   the bands are posterised into hard steps, the terminator is a single
   hard edge, and there is no specular anywhere. */

const VERTEX = /* glsl */ `
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;

const FRAGMENT = /* glsl */ `
    uniform float uTime;
    uniform vec3 uLight;
    uniform vec3 uBandA;
    uniform vec3 uBandB;
    uniform vec3 uBandC;
    uniform vec3 uShadow;

    varying vec3 vNormal;
    varying vec3 vPosition;

    float hash(vec3 p) {
        p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419));
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
    }

    float noise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
            mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
                mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
            f.z);
    }

    float fbm(vec3 p) {
        float total = 0.0;
        float amplitude = 0.5;
        for (int i = 0; i < 4; i++) {
            total += amplitude * noise(p);
            p *= 2.03;
            amplitude *= 0.5;
        }
        return total;
    }

    void main() {
        vec3 normal = normalize(vNormal);

        // Latitude bands, warped by fbm so the edges wobble like ink
        // that did not quite register. Then POSTERISED with step() —
        // a smooth gradient would read as 3D rendering; hard steps read
        // as separated ink layers.
        float warp = fbm(vPosition * 1.7 + vec3(uTime * 0.03, 0.0, 0.0));
        float latitude = vPosition.y * 2.6 + warp * 1.1;
        float band = fract(latitude * 0.62);

        vec3 surface = uBandA;
        surface = mix(surface, uBandB, step(0.33, band));
        surface = mix(surface, uBandC, step(0.66, band));

        // One hard terminator, no falloff. The unlit side is a flat ink
        // colour rather than a darkened version of the surface.
        float lambert = dot(normal, normalize(uLight));
        float day = smoothstep(-0.02, 0.06, lambert);
        surface = mix(uShadow, surface, day);

        gl_FragColor = vec4(surface, 1.0);
    }
`;

// The ring: concentric ink bands with hard gaps, alpha-cut so the gaps
// are actually transparent rather than dark.
const RING_VERTEX = /* glsl */ `
    varying vec2 vUv;
    varying vec3 vWorld;
    void main() {
        vUv = uv;
        vWorld = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;

const RING_FRAGMENT = /* glsl */ `
    uniform vec3 uInk0;
    uniform vec3 uInk1;
    uniform vec3 uInk2;
    varying vec3 vWorld;

    // Coverage for one ring, soft-edged by exactly one pixel. fw is the
    // pixel's footprint in t-space, so the edge stays a single pixel
    // wide however compressed the ring is on the far side of the tilt.
    // A hard discard() here is what turned thin rings into scribble.
    // (No backticks in this file: the shader lives in a template
    // literal, so one would terminate the string.)
    float ringAlpha(float t, float lo, float hi, float fw) {
        return smoothstep(lo - fw, lo + fw, t) *
               (1.0 - smoothstep(hi - fw, hi + fw, t));
    }

    void main() {
        float radius = length(vWorld.xy);
        // Normalised across the ring's own inner/outer radii.
        float t = clamp((radius - 2.5) / (3.35 - 2.5), 0.0, 1.0);
        float fw = fwidth(t);

        // Five rings at DELIBERATELY uneven widths and gaps. An evenly
        // divided ring reads as a machine gradient; real ring systems —
        // and 1970s illustrations of them — are irregular, and that
        // irregularity is most of the charm. Hand-authored, not fract().
        float a0 = ringAlpha(t, 0.00, 0.13, fw);
        float a1 = ringAlpha(t, 0.20, 0.29, fw);
        float a2 = ringAlpha(t, 0.36, 0.59, fw);
        float a3 = ringAlpha(t, 0.66, 0.73, fw);
        float a4 = ringAlpha(t, 0.80, 1.00, fw);

        float alpha = clamp(a0 + a1 + a2 + a3 + a4, 0.0, 1.0);
        if (alpha < 0.01) discard;

        // Weighted blend rather than a branch, so the one-pixel edges
        // cross-fade between inks instead of stair-stepping.
        vec3 ink = uInk0 * a0 + uInk1 * a1 + uInk2 * a2 + uInk1 * a3 + uInk0 * a4;
        gl_FragColor = vec4(ink / max(alpha, 0.001), alpha);
    }
`;

const Planet = () => {
    const system = useRef<Group>(null);
    const planet = useRef<Mesh>(null);
    const material = useRef<ShaderMaterial>(null);

    const uniforms = useMemo(
        () => ({
            uTime: { value: 0 },
            // Grazing from the upper left, so the disc carries a crescent
            // of shadow on its lower right — the classic poster framing.
            uLight: { value: [-0.55, 0.42, 0.72] },
            uBandA: { value: new Color('#f37d59') },
            uBandB: { value: new Color('#faca78') },
            uBandC: { value: new Color('#dd5341') },
            uShadow: { value: new Color('#764838') },
        }),
        [],
    );

    const ringUniforms = useMemo(
        () => ({
            uInk0: { value: new Color('#faca78') },
            uInk1: { value: new Color('#68c7c1') },
            uInk2: { value: new Color('#f37d59') },
        }),
        [],
    );

    useFrame((_, delta) => {
        if (material.current) material.current.uniforms.uTime!.value += delta;
        // Slow enough that it reads as a real body rather than as an
        // animation. Only the planet spins; the ring system holds still.
        if (planet.current) planet.current.rotation.y += delta * 0.045;
    });

    return (
        // The whole system is tilted, which is what makes the ring read
        // as a ring rather than as a line through the middle.
        <group ref={system} rotation={[-0.42, 0, 0.28]}>
            <mesh ref={planet}>
                <sphereGeometry args={[2, 96, 96]} />
                <shaderMaterial
                    ref={material}
                    vertexShader={VERTEX}
                    fragmentShader={FRAGMENT}
                    uniforms={uniforms}
                />
            </mesh>
            {/* Outer radius stays inside the camera's half-height (3.68 at
                this z and fov) or the ring gets sliced off by the frame
                edge. Grow the ring and the camera has to pull back, which
                shrinks the planet — so the ring is what gives. */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[2.5, 3.35, 160]} />
                <shaderMaterial
                    vertexShader={RING_VERTEX}
                    fragmentShader={RING_FRAGMENT}
                    uniforms={ringUniforms}
                    transparent
                    side={DoubleSide}
                />
            </mesh>
        </group>
    );
};

const PlanetScene = () => (
    <Canvas
        // Framed so the ring's widest span just fits — the planet is
        // meant to sit INSIDE its rings, not overflow the box.
        camera={{ position: [0, 0, 9.6], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        dpr={[1, 1.75]}
        style={{ pointerEvents: 'none' }}
    >
        <Planet />
    </Canvas>
);

export default PlanetScene;
