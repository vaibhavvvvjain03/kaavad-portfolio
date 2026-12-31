"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createCourtyardLayerTexture } from "@/lib/textures";
import { useKaavadStore } from "@/lib/store";
import { createFlameMaterial } from "./shaders";

export const COURTYARD_FLOOR_Y = -1.32;

export interface PopUpHandle {
  getLayers: () => {
    floor: THREE.Group | null;
    arch: THREE.Group | null;
    tree: THREE.Group | null;
    lamp: THREE.Group | null;
  };
  setFlameMultiplier: (value: number) => void;
}

/**
 * Handcrafted 4-layer Rajasthani paper-theatre courtyard pop-up.
 * Upright cut-outs hinge from their bottom edges on the floor (y = -1.32)
 * with clean back-to-front Z stepping to prevent z-fighting.
 */
const PopUp = forwardRef<PopUpHandle>(function PopUp(_props, ref) {
  const floorRef = useRef<THREE.Group>(null);
  const archRef = useRef<THREE.Group>(null);
  const treeRef = useRef<THREE.Group>(null);
  const lampRef = useRef<THREE.Group>(null);
  const flameLightRef = useRef<THREE.PointLight>(null);
  const flameMeshRef = useRef<THREE.Mesh>(null);
  const flameMultiplier = useRef(0);

  const textures = useMemo(() => {
    return {
      floor: createCourtyardLayerTexture("floor"),
      arch: createCourtyardLayerTexture("arch"),
      tree: createCourtyardLayerTexture("tree"),
      lamp: createCourtyardLayerTexture("lamp"),
    };
  }, []);

  const flameBundle = useMemo(() => createFlameMaterial(), []);

  useEffect(() => {
    return () => {
      flameBundle.dispose();
    };
  }, [flameBundle]);

  useImperativeHandle(ref, () => ({
    getLayers: () => ({
      floor: floorRef.current,
      arch: archRef.current,
      tree: treeRef.current,
      lamp: lampRef.current,
    }),
    setFlameMultiplier: (value: number) => {
      flameMultiplier.current = Math.max(0, Math.min(1, value));
    },
  }));

  useFrame((clockState) => {
    const t = clockState.clock.elapsedTime;
    const isReduced = useKaavadStore.getState().reducedMotion;
    const m = flameMultiplier.current;

    const flicker = isReduced
      ? 1.0
      : 0.9 +
        Math.sin(t * 7.3) * 0.06 +
        Math.sin(t * 13.7 + 0.8) * 0.04 +
        Math.cos(t * 19.1) * 0.025;

    flameBundle.uniforms.uTime.value = isReduced ? 0.5 : t;
    flameBundle.uniforms.uIntensity.value = m * (0.95 + flicker * 0.15);

    if (flameMeshRef.current) {
      flameMeshRef.current.visible = m > 0.03;
    }

    if (flameLightRef.current) {
      flameLightRef.current.intensity = m * 5.2 * flicker;
    }
  });

  return (
    <group name="kaavad_courtyard_popup">
      {/* Layer 1: Terracotta courtyard floor + crisp true-circle rangoli mandala */}
      <group
        ref={floorRef}
        name="popup_layer_floor"
        position={[0, COURTYARD_FLOOR_Y, 0.04]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        {/* Full-width terracotta tile runner beneath the square mandala */}
        <mesh position={[0, 0, -0.004]}>
          <planeGeometry args={[3.64, 1.24]} />
          <meshStandardMaterial
            color="#6F2015"
            roughness={0.88}
            metalness={0.04}
          />
        </mesh>
        {/* Subtle peacock inlay strip framing the courtyard floor */}
        <mesh position={[0, 0, -0.002]}>
          <planeGeometry args={[3.52, 1.14]} />
          <meshStandardMaterial
            color="#0F5C56"
            roughness={0.82}
            metalness={0.06}
          />
        </mesh>
        {/* True 1:1 square mandala rangoli rug centered cleanly */}
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[1.18, 1.18]} />
          <meshStandardMaterial
            map={textures.floor}
            roughness={0.82}
            metalness={0.04}
          />
        </mesh>
      </group>

      {/* Layer 2: Cusped jharokha archway cut-out (exact 768x512 = 3:2 ratio) */}
      <group
        ref={archRef}
        name="popup_layer_arch"
        position={[0, COURTYARD_FLOOR_Y, -0.34]}
        rotation={[Math.PI / 2, 0, 0]}
        visible={false}
      >
        <mesh position={[0, 1.18, 0]}>
          <planeGeometry args={[3.54, 2.36]} />
          <meshStandardMaterial
            map={textures.arch}
            alphaTest={0.45}
            side={THREE.DoubleSide}
            roughness={0.86}
            metalness={0.02}
          />
        </mesh>
      </group>

      {/* Layer 3: Stylized peacock-teal peepal tree cut-out (exact 512x512 = 1:1 ratio) */}
      <group
        ref={treeRef}
        name="popup_layer_tree"
        position={[0, COURTYARD_FLOOR_Y, -0.02]}
        rotation={[Math.PI / 2, 0, 0]}
        visible={false}
      >
        <mesh position={[0, 1.01, 0]}>
          <planeGeometry args={[2.02, 2.02]} />
          <meshStandardMaterial
            map={textures.tree}
            alphaTest={0.45}
            side={THREE.DoubleSide}
            roughness={0.84}
            metalness={0.02}
          />
        </mesh>
      </group>

      {/* Layer 4: Ornate brass diya lamp cut-out (exact 512x512 = 1:1 ratio) + live GLSL flame */}
      <group
        ref={lampRef}
        name="popup_layer_lamp"
        position={[0, COURTYARD_FLOOR_Y, 0.3]}
        rotation={[Math.PI / 2, 0, 0]}
        visible={false}
      >
        <mesh position={[0, 0.58, 0]}>
          <planeGeometry args={[1.16, 1.16]} />
          <meshStandardMaterial
            map={textures.lamp}
            alphaTest={0.62}
            side={THREE.DoubleSide}
            roughness={0.56}
            metalness={0.22}
          />
        </mesh>

        {/* Live flickering GLSL diya flame anchored precisely at canvas wick y=210 (world y=0.684) */}
        <mesh
          ref={flameMeshRef}
          position={[0, 0.86, 0.032]}
          material={flameBundle.material}
          visible={false}
        >
          <planeGeometry args={[0.28, 0.38]} />
        </mesh>

        {/* Warm local point light bathing the paper archway, tree & painted doors */}
        <pointLight
          ref={flameLightRef}
          position={[0, 0.88, 0.24]}
          color="#FF8A2B"
          intensity={0}
          distance={5.8}
          decay={1.75}
        />
      </group>
    </group>
  );
});

export default PopUp;
