"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type * as THREE from "three";
import { useKaavadStore } from "@/lib/store";
import { disposeTextureCache } from "@/lib/textures";
import CameraRig from "./CameraRig";
import Kaavad from "./Kaavad";
import { createEmberParticles } from "./shaders";

function WarmAtmosphere() {
  const { gl } = useThree();
  const keyFlameLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);

  const emberBundle = useMemo(() => createEmberParticles(44), []);

  useEffect(() => {
    emberBundle.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 1.5);
  }, [gl, emberBundle]);

  useEffect(() => {
    return () => {
      emberBundle.dispose();
    };
  }, [emberBundle]);

  useFrame((clockState) => {
    const t = clockState.clock.elapsedTime;
    const isReduced = useKaavadStore.getState().reducedMotion;
    const sceneState = useKaavadStore.getState().state;

    // Gentle flame flicker driving both the room lamp and dust particles.
    const flicker = isReduced
      ? 1.0
      : 0.92 +
        Math.sin(t * 4.7) * 0.05 +
        Math.sin(t * 9.3 + 1.1) * 0.03 +
        Math.cos(t * 14.9) * 0.018;

    const isInside = sceneState === "open" || sceneState === "popup";

    if (keyFlameLightRef.current) {
      // Warm front-left lamp pool illuminates the red doors when closed and softens inside.
      const baseIntensity = isInside ? 15.5 : 22.0;
      keyFlameLightRef.current.intensity = baseIntensity * flicker;
      if (!isReduced) {
        keyFlameLightRef.current.position.x = -1.6 + Math.sin(t * 1.9) * 0.08;
        keyFlameLightRef.current.position.y = 1.65 + Math.cos(t * 2.4) * 0.06;
      }
    }

    if (rimLightRef.current) {
      rimLightRef.current.intensity = isInside ? 1.15 : 0.95;
    }

    emberBundle.uniforms.uTime.value = isReduced ? 0.5 : t;
    emberBundle.uniforms.uIntensity.value = isInside ? 0.92 : 0.62;
  });

  return (
    <>
      {/* Soot #0B0907 dark room + soft radial atmospheric depth */}
      <color attach="background" args={["#0B0907"]} />
      <fog attach="fog" args={["#0B0907", 9.5, 25]} />

      {/* Soft warm hemisphere fill so painted wood grain never crushes to pure black */}
      <hemisphereLight args={["#F2E6D0", "#1E1410", 0.55]} />
      <ambientLight color="#332219" intensity={0.38} />

      {/* Primary warm flickering flame light (#FF8A2B) */}
      <pointLight
        ref={keyFlameLightRef}
        position={[-1.6, 1.65, 4.35]}
        color="#FF8A2B"
        intensity={22}
        distance={16}
        decay={1.45}
      />

      {/* Subtle peacock rim light (#0F5C56) outlining carved moldings & brass corners */}
      <directionalLight
        ref={rimLightRef}
        position={[4.2, 3.0, -3.5]}
        color="#2B9C92"
        intensity={0.95}
      />

      {/* Delicate floating warm dust/ember motes */}
      <points
        geometry={emberBundle.geometry}
        material={emberBundle.material}
        frustumCulled={false}
      />
    </>
  );
}

/**
 * Full R3F scene contents rendered inside `<Canvas>`.
 * Disposes cached procedural textures cleanly on unmount.
 */
export default function Experience() {
  useEffect(() => {
    return () => {
      disposeTextureCache();
    };
  }, []);

  return (
    <>
      <WarmAtmosphere />
      <CameraRig />
      <Kaavad />
    </>
  );
}
