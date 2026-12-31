"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import { useKaavadStore } from "@/lib/store";
import {
  playFlameCrackle,
  playLatchClick,
  playPaperRustle,
  playWoodClack,
} from "@/lib/sound";
import {
  createShrineInteriorTexture,
  createWoodTexture,
} from "@/lib/textures";
import Door, { DOOR_MAX_ANGLE_RAD } from "./Door";
import PopUp, { type PopUpHandle } from "./PopUp";

// Kaavad outer body dimensions (exact Phase 0 contract: 4 x 3 x 1.5 units).
const BOX_W = 4.0;
const BOX_H = 3.0;
const BOX_D = 1.5;
const WALL_T = 0.14;
const INNER_W = BOX_W - WALL_T * 2;
const INNER_H = BOX_H - WALL_T * 2;

export default function Kaavad() {
  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const latchGroupRef = useRef<THREE.Group>(null);
  const latchBarRef = useRef<THREE.Mesh>(null);
  const latchRingMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const latchHaloMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const popUpRef = useRef<PopUpHandle>(null);

  const activeTimeline = useRef<gsap.core.Timeline | null>(null);
  const handledOpenTrigger = useRef(useKaavadStore.getState().triggerOpenRequest);
  const handledCloseTrigger = useRef(useKaavadStore.getState().triggerCloseRequest);
  const flameProxy = useRef({ value: 0 });
  const doorProxy = useRef({ value: 0 });

  const [hovered, setHovered] = useState(false);

  const sceneState = useKaavadStore((s) => s.state);
  const triggerOpenRequest = useKaavadStore((s) => s.triggerOpenRequest);
  const triggerCloseRequest = useKaavadStore((s) => s.triggerCloseRequest);

  const textures = useMemo(() => {
    const outerWood = createWoodTexture("#7B2418", "#3B0F0A");
    const darkTrim = createWoodTexture("#44140E", "#1F0806");
    const interiorBack = createShrineInteriorTexture();
    return { outerWood, darkTrim, interiorBack };
  }, []);

  // Reset cursor when leaving hover or when shrine opens.
  useEffect(() => {
    if (hovered && sceneState === "closed") {
      document.body.style.cursor = "pointer";
      return () => {
        document.body.style.cursor = "auto";
      };
    }
    document.body.style.cursor = "auto";
    return undefined;
  }, [hovered, sceneState]);

  // Sync shrine state machine on mount/unmount so route navigation (/ -> /skip -> /)
  // always starts cleanly closed while preserving audio unlock/sound preferences.
  useEffect(() => {
    const resetSceneState = () => {
      const store = useKaavadStore.getState();
      handledOpenTrigger.current = store.triggerOpenRequest;
      handledCloseTrigger.current = store.triggerCloseRequest;
      doorProxy.current.value = 0;
      flameProxy.current.value = 0;
      store.setState("closed");
      store.setDoorProgress(0);
      store.setIsClosing(false);
    };

    resetSceneState();

    return () => {
      activeTimeline.current?.kill();
      activeTimeline.current = null;
      resetSceneState();
    };
  }, []);

  // Subtle breathing pulse on the brass latch when closed.
  useFrame((clockState) => {
    const t = clockState.clock.elapsedTime;
    const isReduced = useKaavadStore.getState().reducedMotion;
    const isClosed = useKaavadStore.getState().state === "closed";

    const pulse = isReduced ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2.8);

    if (latchRingMatRef.current) {
      const targetEmissive = isClosed
        ? hovered
          ? 0.95
          : 0.22 + pulse * 0.28
        : 0.04;
      latchRingMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        latchRingMatRef.current.emissiveIntensity,
        targetEmissive,
        0.12
      );
    }

    if (latchHaloMatRef.current) {
      const targetOpacity = isClosed
        ? hovered
          ? 0.5
          : 0.12 + pulse * 0.18
        : 0;
      latchHaloMatRef.current.opacity = THREE.MathUtils.lerp(
        latchHaloMatRef.current.opacity,
        targetOpacity,
        0.12
      );
    }
  });

  // Master OPEN timeline driven by triggerOpenRequest.
  useEffect(() => {
    if (
      triggerOpenRequest === 0 ||
      triggerOpenRequest === handledOpenTrigger.current
    ) {
      return;
    }
    handledOpenTrigger.current = triggerOpenRequest;

    const store = useKaavadStore.getState();
    if (store.state !== "closed") return;

    const leftDoor = leftDoorRef.current;
    const rightDoor = rightDoorRef.current;
    const latchBar = latchBarRef.current;
    const layers = popUpRef.current?.getLayers();
    if (!leftDoor || !rightDoor || !layers) return;

    activeTimeline.current?.kill();

    const isReduced = store.reducedMotion;
    const doorDur = isReduced ? 0.1 : 1.2;
    const doorEase = isReduced ? "none" : "back.out(1.22)";
    const stagger = isReduced ? 0 : 0.08;
    const layerDur = isReduced ? 0.08 : 0.62;
    const layerEase = isReduced ? "none" : "back.out(1.3)";

    const tl = gsap.timeline();
    activeTimeline.current = tl;

    store.setIsClosing(false);
    playLatchClick();

    // 1. Subtle brass latch unhook twist.
    if (latchBar) {
      tl.to(
        latchBar.rotation,
        {
          z: 0.55,
          duration: isReduced ? 0.04 : 0.2,
          ease: isReduced ? "none" : "power2.out",
        },
        0
      );
    }

    if (latchGroupRef.current) {
      tl.to(
        latchGroupRef.current.scale,
        {
          x: 0.001,
          y: 0.001,
          z: 0.001,
          duration: isReduced ? 0.04 : 0.16,
          ease: isReduced ? "none" : "power2.in",
          onComplete: () => {
            if (latchGroupRef.current) latchGroupRef.current.visible = false;
          },
        },
        isReduced ? 0.03 : 0.14
      );
    }

    // 2. Heavy wooden doors swing outward 110°, staggered 40ms for human realism.
    const doorsStart = isReduced ? 0.05 : 0.2;
    tl.add(() => {
      useKaavadStore.getState().setState("opening");
    }, doorsStart);

    tl.to(
      doorProxy.current,
      {
        value: 1,
        duration: doorDur,
        ease: doorEase,
        onUpdate: () => {
          useKaavadStore.getState().setDoorProgress(doorProxy.current.value);
        },
      },
      doorsStart
    );

    tl.to(
      leftDoor.rotation,
      {
        y: -DOOR_MAX_ANGLE_RAD,
        duration: doorDur,
        ease: doorEase,
      },
      doorsStart
    );

    tl.to(
      rightDoor.rotation,
      {
        y: DOOR_MAX_ANGLE_RAD,
        duration: doorDur,
        ease: doorEase,
      },
      doorsStart + (isReduced ? 0 : 0.04)
    );

    // 3. Doors settle with a resonant wooden clack; camera starts gliding inside.
    const doorsDoneAt = doorsStart + doorDur + (isReduced ? 0 : 0.04);
    tl.add(() => {
      playWoodClack(1);
      useKaavadStore.getState().setState("open");
    }, doorsDoneAt);

    // 4. Transition to popup courtyard and unfold 4 paper layers (80ms stagger).
    const popupStart = doorsDoneAt + (isReduced ? 0.04 : 0.34);
    tl.add(() => {
      useKaavadStore.getState().setState("popup");
      playPaperRustle();
    }, popupStart);

    if (layers.floor) {
      tl.fromTo(
        layers.floor.scale,
        { x: 0.92, y: 0.85, z: 1 },
        {
          x: 1,
          y: 1,
          z: 1,
          duration: isReduced ? 0.06 : 0.45,
          ease: isReduced ? "none" : "power2.out",
        },
        popupStart
      );
    }

    const uprightSequence: Array<THREE.Group | null> = [
      layers.arch,
      layers.tree,
      layers.lamp,
    ];

    uprightSequence.forEach((layer, index) => {
      if (!layer) return;
      const startTime = popupStart + stagger * (index + 1);
      tl.add(() => {
        layer.visible = true;
      }, startTime);

      tl.fromTo(
        layer.rotation,
        { x: Math.PI / 2 },
        {
          x: 0,
          duration: layerDur,
          ease: layerEase,
        },
        startTime
      );
    });

    // 5. Ignite the interior courtyard diya flame & soft ember glow.
    const flameStart = popupStart + stagger * 3 + layerDur * 0.45;
    tl.add(() => {
      playFlameCrackle();
    }, flameStart);

    tl.to(
      flameProxy.current,
      {
        value: 1,
        duration: isReduced ? 0.08 : 0.55,
        ease: isReduced ? "none" : "power2.out",
        onUpdate: () => {
          popUpRef.current?.setFlameMultiplier(flameProxy.current.value);
        },
      },
      flameStart
    );
  }, [triggerOpenRequest]);

  // Master CLOSE timeline driven by triggerCloseRequest.
  useEffect(() => {
    if (
      triggerCloseRequest === 0 ||
      triggerCloseRequest === handledCloseTrigger.current
    ) {
      return;
    }
    handledCloseTrigger.current = triggerCloseRequest;

    const store = useKaavadStore.getState();
    if (store.state === "closed" || store.isClosing) return;

    const leftDoor = leftDoorRef.current;
    const rightDoor = rightDoorRef.current;
    const latchBar = latchBarRef.current;
    const layers = popUpRef.current?.getLayers();
    if (!leftDoor || !rightDoor || !layers) return;

    activeTimeline.current?.kill();

    const isReduced = store.reducedMotion;
    const stagger = isReduced ? 0 : 0.06;
    const foldDur = isReduced ? 0.06 : 0.34;
    const doorDur = isReduced ? 0.1 : 0.95;

    const tl = gsap.timeline();
    activeTimeline.current = tl;

    store.setIsClosing(true);

    // 1. Gently dim the courtyard diya flame first.
    tl.to(
      flameProxy.current,
      {
        value: 0,
        duration: isReduced ? 0.05 : 0.22,
        ease: "power2.in",
        onUpdate: () => {
          popUpRef.current?.setFlameMultiplier(flameProxy.current.value);
        },
      },
      0
    );

    // 2. Fold pop-up layers flat back-to-front (reverse order).
    const foldOrder: Array<THREE.Group | null> = [
      layers.lamp,
      layers.tree,
      layers.arch,
    ];

    const foldStart = isReduced ? 0.04 : 0.08;
    foldOrder.forEach((layer, idx) => {
      if (!layer) return;
      const tStart = foldStart + idx * stagger;
      tl.to(
        layer.rotation,
        {
          x: Math.PI / 2,
          duration: foldDur,
          ease: isReduced ? "none" : "power2.in",
          onComplete: () => {
            layer.visible = false;
          },
        },
        tStart
      );
    });

    // 3. Pull camera out to closed overview & swing wooden doors shut.
    const swingStart = foldStart + foldOrder.length * stagger + foldDur * 0.85;
    tl.add(() => {
      useKaavadStore.getState().setState("opening");
    }, swingStart);

    tl.to(
      doorProxy.current,
      {
        value: 0,
        duration: doorDur,
        ease: isReduced ? "none" : "power2.inOut",
        onUpdate: () => {
          useKaavadStore.getState().setDoorProgress(doorProxy.current.value);
        },
      },
      swingStart
    );

    tl.to(
      leftDoor.rotation,
      {
        y: 0,
        duration: doorDur,
        ease: isReduced ? "none" : "power2.inOut",
      },
      swingStart
    );

    tl.to(
      rightDoor.rotation,
      {
        y: 0,
        duration: doorDur,
        ease: isReduced ? "none" : "power2.inOut",
      },
      swingStart + (isReduced ? 0 : 0.03)
    );

    // 4. Doors settle shut with softer wood clack; restore brass latch.
    const shutAt = swingStart + doorDur + (isReduced ? 0 : 0.03);
    tl.add(() => {
      playWoodClack(0.8);
      if (latchGroupRef.current) {
        latchGroupRef.current.visible = true;
      }
    }, shutAt);

    if (latchGroupRef.current) {
      tl.to(
        latchGroupRef.current.scale,
        {
          x: 1,
          y: 1,
          z: 1,
          duration: isReduced ? 0.04 : 0.16,
          ease: isReduced ? "none" : "back.out(1.4)",
        },
        shutAt
      );
    }

    if (latchBar) {
      tl.to(
        latchBar.rotation,
        {
          z: 0,
          duration: isReduced ? 0.04 : 0.18,
          ease: isReduced ? "none" : "power2.out",
        },
        shutAt + (isReduced ? 0 : 0.04)
      );
    }

    tl.add(() => {
      const s = useKaavadStore.getState();
      s.setState("closed");
      s.setDoorProgress(0);
      s.setIsClosing(false);
    }, shutAt + (isReduced ? 0.06 : 0.22));
  }, [triggerCloseRequest]);

  const handleLatchActivate = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    const store = useKaavadStore.getState();
    store.unlockAudio();
    if (store.state === "closed") {
      store.requestOpen();
    }
  };

  return (
    <group name="kaavad_shrine_root">
      {/* Subtle carved dark plinth table beneath the shrine in Soot #0B0907 */}
      <mesh
        position={[0, -1.66, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        name="shrine_table_surface"
      >
        <planeGeometry args={[32, 32]} />
        <meshStandardMaterial
          color="#0F0B09"
          roughness={0.78}
          metalness={0.08}
        />
      </mesh>

      {/* Low beveled pedestal block directly beneath the Kaavad base */}
      <mesh position={[0, -1.62, 0]}>
        <boxGeometry args={[4.52, 0.08, 2.02]} />
        <meshStandardMaterial
          color="#17100C"
          roughness={0.68}
          metalness={0.14}
        />
      </mesh>

      {/* === Hollow Carved Wooden Kaavad Body (4 x 3 x 1.5 units) === */}
      <group name="kaavad_body">
        {/* Back wall structural slab */}
        <mesh position={[0, 0, -BOX_D / 2 + WALL_T / 2]}>
          <boxGeometry args={[BOX_W, BOX_H, WALL_T]} />
          <meshStandardMaterial
            map={textures.outerWood}
            color="#722017"
            roughness={0.62}
            metalness={0.08}
          />
        </mesh>

        {/* Painted Rajasthani night-courtyard interior back panel */}
        <mesh position={[0, 0, -BOX_D / 2 + WALL_T + 0.006]}>
          <planeGeometry args={[INNER_W, INNER_H]} />
          <meshStandardMaterial
            map={textures.interiorBack}
            roughness={0.68}
            metalness={0.04}
          />
        </mesh>

        {/* Top wall slab */}
        <mesh position={[0, BOX_H / 2 - WALL_T / 2, 0]}>
          <boxGeometry args={[BOX_W, WALL_T, BOX_D]} />
          <meshStandardMaterial
            map={textures.outerWood}
            color="#88261A"
            roughness={0.58}
            metalness={0.08}
          />
        </mesh>

        {/* Bottom wall slab (inner top at y = -1.36, beneath popup floor at -1.32) */}
        <mesh position={[0, -BOX_H / 2 + WALL_T / 2, 0]}>
          <boxGeometry args={[BOX_W, WALL_T, BOX_D]} />
          <meshStandardMaterial
            map={textures.outerWood}
            color="#7A2217"
            roughness={0.6}
            metalness={0.08}
          />
        </mesh>

        {/* Left side wall */}
        <mesh position={[-BOX_W / 2 + WALL_T / 2, 0, 0]}>
          <boxGeometry args={[WALL_T, INNER_H, BOX_D]} />
          <meshStandardMaterial
            map={textures.outerWood}
            color="#8A2519"
            roughness={0.56}
            metalness={0.08}
          />
        </mesh>

        {/* Right side wall */}
        <mesh position={[BOX_W / 2 - WALL_T / 2, 0, 0]}>
          <boxGeometry args={[WALL_T, INNER_H, BOX_D]} />
          <meshStandardMaterial
            map={textures.outerWood}
            color="#8A2519"
            roughness={0.56}
            metalness={0.08}
          />
        </mesh>

        {/* Peacock accent trim strip framing the inner shrine opening */}
        <mesh position={[0, BOX_H / 2 - WALL_T - 0.02, BOX_D / 2 - 0.02]}>
          <boxGeometry args={[INNER_W, 0.04, 0.04]} />
          <meshStandardMaterial color="#0F5C56" roughness={0.52} metalness={0.14} />
        </mesh>
        <mesh position={[0, -BOX_H / 2 + WALL_T + 0.02, BOX_D / 2 - 0.02]}>
          <boxGeometry args={[INNER_W, 0.04, 0.04]} />
          <meshStandardMaterial color="#0F5C56" roughness={0.52} metalness={0.14} />
        </mesh>

        {/* === Traditional Stepped Top Cornice & Rajasthani Ridge Crown === */}
        <mesh position={[0, BOX_H / 2 + 0.06, 0]}>
          <boxGeometry args={[BOX_W + 0.24, 0.12, BOX_D + 0.2]} />
          <meshStandardMaterial
            map={textures.darkTrim}
            color="#6A1C13"
            roughness={0.54}
            metalness={0.12}
          />
        </mesh>
        <mesh position={[0, BOX_H / 2 + 0.15, 0]}>
          <boxGeometry args={[BOX_W + 0.06, 0.06, BOX_D + 0.08]} />
          <meshStandardMaterial color="#B5301F" roughness={0.48} metalness={0.12} />
        </mesh>
        {/* Stepped pediment crest */}
        <mesh position={[0, BOX_H / 2 + 0.26, 0]}>
          <boxGeometry args={[2.55, 0.16, 1.02]} />
          <meshStandardMaterial color="#9E291B" roughness={0.48} metalness={0.1} />
        </mesh>
        <mesh position={[0, BOX_H / 2 + 0.4, 0]}>
          <boxGeometry args={[1.48, 0.12, 0.72]} />
          <meshStandardMaterial color="#B5301F" roughness={0.46} metalness={0.12} />
        </mesh>
        {/* Thin antique brass ridge trim */}
        <mesh position={[0, BOX_H / 2 + 0.185, BOX_D / 2 + 0.042]}>
          <boxGeometry args={[BOX_W + 0.04, 0.024, 0.02]} />
          <meshStandardMaterial color="#C88A2E" roughness={0.34} metalness={0.82} />
        </mesh>

        {/* Central brass Kalash finial spire */}
        <group position={[0, BOX_H / 2 + 0.46, 0]}>
          <mesh position={[0, 0.04, 0]}>
            <cylinderGeometry args={[0.16, 0.22, 0.08, 12]} />
            <meshStandardMaterial color="#C88A2E" roughness={0.32} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <sphereGeometry args={[0.11, 14, 10]} />
            <meshStandardMaterial color="#E0AB4F" roughness={0.28} metalness={0.88} />
          </mesh>
          <mesh position={[0, 0.29, 0]}>
            <coneGeometry args={[0.055, 0.22, 12]} />
            <meshStandardMaterial color="#E5B662" roughness={0.26} metalness={0.9} />
          </mesh>
        </group>

        {/* Flanking miniature brass kalash finials on cornice corners */}
        {[-1.58, 1.58].map((fx) => (
          <group key={`finial-${fx}`} position={[fx, BOX_H / 2 + 0.18, 0]}>
            <mesh position={[0, 0.03, 0]}>
              <cylinderGeometry args={[0.09, 0.12, 0.06, 10]} />
              <meshStandardMaterial color="#C88A2E" roughness={0.34} metalness={0.84} />
            </mesh>
            <mesh position={[0, 0.095, 0]}>
              <sphereGeometry args={[0.065, 10, 8]} />
              <meshStandardMaterial color="#E0AB4F" roughness={0.28} metalness={0.88} />
            </mesh>
            <mesh position={[0, 0.185, 0]}>
              <coneGeometry args={[0.034, 0.12, 10]} />
              <meshStandardMaterial color="#E5B662" roughness={0.26} metalness={0.9} />
            </mesh>
          </group>
        ))}

        {/* === Stepped Bottom Plinth Molding === */}
        <mesh position={[0, -BOX_H / 2 - 0.05, 0]}>
          <boxGeometry args={[BOX_W + 0.24, 0.1, BOX_D + 0.2]} />
          <meshStandardMaterial
            map={textures.darkTrim}
            color="#5C1811"
            roughness={0.58}
            metalness={0.1}
          />
        </mesh>
        <mesh position={[0, -BOX_H / 2 + 0.015, BOX_D / 2 + 0.03]}>
          <boxGeometry args={[BOX_W + 0.22, 0.025, 0.02]} />
          <meshStandardMaterial color="#C88A2E" roughness={0.36} metalness={0.8} />
        </mesh>

        {/* === Decorative Brass Corner Brackets === */}
        {[
          [-BOX_W / 2 - 0.004, BOX_H / 2 - 0.09],
          [BOX_W / 2 + 0.004, BOX_H / 2 - 0.09],
          [-BOX_W / 2 - 0.004, -BOX_H / 2 + 0.09],
          [BOX_W / 2 + 0.004, -BOX_H / 2 + 0.09],
        ].map(([cx, cy], idx) => (
          <mesh
            key={`corner-${idx}`}
            position={[cx ?? 0, cy ?? 0, BOX_D / 2 - 0.09]}
          >
            <boxGeometry args={[0.035, 0.2, 0.2]} />
            <meshStandardMaterial color="#C88A2E" roughness={0.34} metalness={0.84} />
          </mesh>
        ))}

        {/* Small decorative peacock side-panel inlays */}
        {[-BOX_W / 2 - 0.004, BOX_W / 2 + 0.004].map((sx, idx) => (
          <mesh
            key={`side-inlay-${idx}`}
            position={[sx, 0, 0]}
            rotation={[0, idx === 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
          >
            <planeGeometry args={[BOX_D - 0.42, BOX_H - 0.62]} />
            <meshStandardMaterial
              color="#0F5C56"
              roughness={0.62}
              metalness={0.12}
            />
          </mesh>
        ))}
      </group>

      {/* === Hinged Painted Wooden Doors (Outer Edge Pivots at ±2.0) === */}
      <Door ref={leftDoorRef} side="left" />
      <Door ref={rightDoorRef} side="right" />

      {/* === Central Brass & Sacred Thread Latch Assembly === */}
      <group
        ref={latchGroupRef}
        name="kaavad_latch"
        position={[0, 0, BOX_D / 2 + 0.165]}
      >
        {/* Warm pulsing halo ring behind the latch when closed */}
        <mesh position={[0, 0, 0.002]}>
          <ringGeometry args={[0.21, 0.34, 32]} />
          <meshBasicMaterial
            ref={latchHaloMatRef}
            color="#FF8A2B"
            transparent
            opacity={0.22}
            depthWrite={false}
          />
        </mesh>

        {/* Left & right brass anchor staple plates */}
        <mesh position={[-0.22, 0, 0]}>
          <boxGeometry args={[0.16, 0.26, 0.024]} />
          <meshStandardMaterial color="#C4872A" roughness={0.32} metalness={0.86} />
        </mesh>
        <mesh position={[0.22, 0, 0]}>
          <boxGeometry args={[0.16, 0.26, 0.024]} />
          <meshStandardMaterial color="#C4872A" roughness={0.32} metalness={0.86} />
        </mesh>

        {/* Rotating hinged brass clasp bar across the door seam */}
        <mesh ref={latchBarRef} position={[0, 0, 0.024]}>
          <boxGeometry args={[0.56, 0.095, 0.028]} />
          <meshStandardMaterial color="#DFAA4E" roughness={0.28} metalness={0.88} />
        </mesh>

        {/* Central glowing brass medallion pull ring */}
        <mesh position={[0, 0, 0.048]}>
          <torusGeometry args={[0.135, 0.026, 12, 28]} />
          <meshStandardMaterial
            ref={latchRingMatRef}
            color="#E8B960"
            emissive="#FF8A2B"
            emissiveIntensity={0.32}
            roughness={0.26}
            metalness={0.88}
          />
        </mesh>

        {/* Small crimson & gold sacred thread tassel hanging from the ring */}
        <mesh position={[0, -0.22, 0.042]}>
          <cylinderGeometry args={[0.012, 0.012, 0.16, 8]} />
          <meshStandardMaterial color="#B5301F" roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.34, 0.042]}>
          <coneGeometry args={[0.046, 0.12, 10]} />
          <meshStandardMaterial color="#B5301F" roughness={0.86} />
        </mesh>
        <mesh position={[0, -0.295, 0.042]}>
          <torusGeometry args={[0.024, 0.008, 8, 12]} />
          <meshStandardMaterial color="#E0AB4F" roughness={0.32} metalness={0.85} />
        </mesh>

        {/* Generous invisible touch/click hitbox (1.6 x 1.8 units) for effortless phone taps */}
        <mesh
          position={[0, -0.05, 0.06]}
          onClick={handleLatchActivate}
          onPointerOver={(e) => {
            e.stopPropagation();
            if (useKaavadStore.getState().state === "closed") {
              setHovered(true);
            }
          }}
          onPointerOut={() => setHovered(false)}
        >
          <boxGeometry args={[1.6, 1.8, 0.5]} />
          <meshBasicMaterial transparent opacity={0} colorWrite={false} depthWrite={false} />
        </mesh>
      </group>

      {/* === 4-Layer Paper-Theatre Courtyard Pop-Up Inside the Shrine === */}
      <PopUp ref={popUpRef} />
    </group>
  );
}
