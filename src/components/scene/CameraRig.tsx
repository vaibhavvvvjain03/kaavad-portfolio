"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useKaavadStore } from "@/lib/store";

const BASE_FOV_DEG = 45;
const HALF_FOV_TAN = Math.tan(((BASE_FOV_DEG / 2) * Math.PI) / 180);

// Target framing dimensions with generous breathing room for UI hint & top tab.
const CLOSED_BOX_HALF_WIDTH = 2.85;
const CLOSED_BOX_HALF_HEIGHT = 3.25;
const POPUP_HALF_WIDTH = 2.25;
const POPUP_HALF_HEIGHT = 2.15;

// Camera look-around limits (radians).
const POPUP_MAX_YAW = 0.28;
const POPUP_MAX_PITCH = 0.14;
const CLOSED_MAX_YAW = 0.1;
const CLOSED_MAX_PITCH = 0.05;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export default function CameraRig() {
  const { camera, size, gl } = useThree();
  const state = useKaavadStore((s) => s.state);
  const reducedMotion = useKaavadStore((s) => s.reducedMotion);

  const dragOffset = useRef({ yaw: 0, pitch: 0 });
  const hoverOffset = useRef({ yaw: 0, pitch: 0 });
  const currentAngles = useRef({ yaw: 0, pitch: 0 });
  const currentDist = useRef(12);
  const currentTarget = useRef(new THREE.Vector3(0, 0.1, 0));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.1, 0));
  const initialized = useRef(false);

  const dragging = useRef({
    active: false,
    pointerId: -1,
    lastX: 0,
    lastY: 0,
  });

  // Recompute responsive portrait-first framing whenever viewport aspect changes.
  const framing = useMemo(() => {
    const aspect = Math.max(0.32, size.width / Math.max(1, size.height));
    const isPortrait = aspect < 0.85;

    const closedHorizontalDist = CLOSED_BOX_HALF_WIDTH / (HALF_FOV_TAN * aspect);
    const closedVerticalDist = CLOSED_BOX_HALF_HEIGHT / HALF_FOV_TAN;
    const closedDist = Math.max(closedHorizontalDist, closedVerticalDist);

    const popupHorizontalDist = POPUP_HALF_WIDTH / (HALF_FOV_TAN * aspect);
    const popupVerticalDist = POPUP_HALF_HEIGHT / HALF_FOV_TAN;
    const popupDist = Math.min(
      closedDist * 0.72,
      Math.max(popupHorizontalDist, popupVerticalDist)
    );

    return {
      closedDist,
      popupDist,
      closedTargetY: isPortrait ? 0.05 : 0.1,
      popupTargetY: isPortrait ? -0.1 : -0.08,
    };
  }, [size.width, size.height]);

  // Reset drag angles cleanly whenever returning to closed overview.
  useEffect(() => {
    if (state === "closed" || state === "opening") {
      dragOffset.current.yaw = 0;
      dragOffset.current.pitch = 0;
    }
  }, [state]);

  // Bind touch & pointer drag handlers on the WebGL canvas.
  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (useKaavadStore.getState().state !== "popup") return;
      dragging.current.active = true;
      dragging.current.pointerId = e.pointerId;
      dragging.current.lastX = e.clientX;
      dragging.current.lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const sceneState = useKaavadStore.getState().state;

      if (
        dragging.current.active &&
        e.pointerId === dragging.current.pointerId &&
        sceneState === "popup"
      ) {
        const dx = e.clientX - dragging.current.lastX;
        const dy = e.clientY - dragging.current.lastY;
        dragging.current.lastX = e.clientX;
        dragging.current.lastY = e.clientY;

        const sensitivity = 0.0042;
        dragOffset.current.yaw = clamp(
          dragOffset.current.yaw - dx * sensitivity,
          -POPUP_MAX_YAW,
          POPUP_MAX_YAW
        );
        dragOffset.current.pitch = clamp(
          dragOffset.current.pitch + dy * sensitivity,
          -POPUP_MAX_PITCH,
          POPUP_MAX_PITCH
        );
        return;
      }

      if (sceneState === "closed" && e.pointerType === "mouse") {
        const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
        const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
        hoverOffset.current.yaw = clamp(nx * CLOSED_MAX_YAW, -CLOSED_MAX_YAW, CLOSED_MAX_YAW);
        hoverOffset.current.pitch = clamp(ny * CLOSED_MAX_PITCH, -CLOSED_MAX_PITCH, CLOSED_MAX_PITCH);
      }
    };

    const endDrag = (e: PointerEvent) => {
      if (e.pointerId === dragging.current.pointerId) {
        dragging.current.active = false;
        dragging.current.pointerId = -1;
      }
    };

    const onPointerLeave = () => {
      hoverOffset.current.yaw = 0;
      hoverOffset.current.pitch = 0;
    };

    dom.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", endDrag, { passive: true });
    window.addEventListener("pointercancel", endDrag, { passive: true });
    dom.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
      dom.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [gl]);

  // Keep camera FOV pinned cleanly.
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = BASE_FOV_DEG;
      camera.near = 0.2;
      camera.far = 60;
      camera.updateProjectionMatrix();
    }
  }, [camera]);

  useFrame((clockState, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const sceneState = useKaavadStore.getState().state;
    const isReduced = useKaavadStore.getState().reducedMotion;

    const isInside = sceneState === "open" || sceneState === "popup";
    const targetDist = isInside ? framing.popupDist : framing.closedDist;
    desiredTarget.current.set(
      0,
      isInside ? framing.popupTargetY : framing.closedTargetY,
      isInside ? -0.1 : 0
    );

    if (!initialized.current) {
      currentDist.current = targetDist;
      currentTarget.current.copy(desiredTarget.current);
      initialized.current = true;
    }

    // Gentle idle breathing sway only when motion is allowed.
    const t = clockState.clock.elapsedTime;
    const idleYaw =
      !isReduced && !dragging.current.active && sceneState === "closed"
        ? Math.sin(t * 0.45) * 0.025
        : 0;
    const idlePitch =
      !isReduced && !dragging.current.active && sceneState === "closed"
        ? Math.cos(t * 0.36) * 0.014
        : 0;

    let goalYaw = 0;
    let goalPitch = 0;
    if (!isReduced) {
      if (sceneState === "popup") {
        goalYaw = dragOffset.current.yaw;
        goalPitch = dragOffset.current.pitch;
      } else if (sceneState === "closed") {
        goalYaw = hoverOffset.current.yaw + idleYaw;
        goalPitch = hoverOffset.current.pitch + idlePitch;
      }
    }

    // Forward/back dolly speed tuned for cinematic weight (or instant on reduced motion).
    const distLerp = isReduced ? 1 : 1 - Math.exp(-delta * (isInside ? 3.2 : 3.6));
    const angleLerp = isReduced ? 1 : 1 - Math.exp(-delta * 6.5);

    currentDist.current = THREE.MathUtils.lerp(currentDist.current, targetDist, distLerp);
    currentTarget.current.lerp(desiredTarget.current, distLerp);
    currentAngles.current.yaw = THREE.MathUtils.lerp(currentAngles.current.yaw, goalYaw, angleLerp);
    currentAngles.current.pitch = THREE.MathUtils.lerp(currentAngles.current.pitch, goalPitch, angleLerp);

    // Compute spherical camera position relative to target (never clips behind box).
    const cosPitch = Math.cos(currentAngles.current.pitch);
    const camX = currentTarget.current.x + Math.sin(currentAngles.current.yaw) * cosPitch * currentDist.current;
    const camY = currentTarget.current.y + Math.sin(currentAngles.current.pitch) * currentDist.current + (reducedMotion ? 0 : 0.14);
    const camZ = currentTarget.current.z + Math.cos(currentAngles.current.yaw) * cosPitch * currentDist.current;

    camera.position.set(camX, camY, camZ);
    camera.lookAt(currentTarget.current);
  });

  return null;
}
