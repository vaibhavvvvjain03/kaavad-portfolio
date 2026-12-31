"use client";

import { forwardRef, useMemo } from "react";
import type * as THREE from "three";
import {
  createDoorInnerTexture,
  createDoorOuterTexture,
  createWoodTexture,
} from "@/lib/textures";

export const DOOR_MAX_ANGLE_RAD = (110 * Math.PI) / 180;
export const DOOR_WIDTH = 2.0;
export const DOOR_HEIGHT = 3.0;
export const DOOR_DEPTH = 0.14;
const LEAF_WIDTH = DOOR_WIDTH - 0.014; // Hairline center seam for crisp carpentry.
const LEAF_HEIGHT = DOOR_HEIGHT - 0.02;

export interface DoorProps {
  side: "left" | "right";
}

/**
 * Hinged painted wooden Kaavad door.
 * The pivot group sits mathematically at the outer hinge edge:
 *   left:  x = -2.0, z = +0.75 (swings outward via negative rotation.y)
 *   right: x = +2.0, z = +0.75 (swings outward via positive rotation.y)
 */
const Door = forwardRef<THREE.Group, DoorProps>(function Door({ side }, ref) {
  const isLeft = side === "left";
  const pivotX = isLeft ? -2.0 : 2.0;
  const leafOffsetX = isLeft ? LEAF_WIDTH / 2 + 0.002 : -LEAF_WIDTH / 2 - 0.002;
  const outerEdgeX = isLeft ? 0.08 : -0.08;
  const innerEdgeX = isLeft ? LEAF_WIDTH - 0.08 : -(LEAF_WIDTH - 0.08);
  const frameCenterX = isLeft ? LEAF_WIDTH / 2 : -LEAF_WIDTH / 2;

  const textures = useMemo(() => {
    const outer = createDoorOuterTexture(side);
    const inner = createDoorInnerTexture(side);
    const wood = createWoodTexture("#5A1C15", "#2B0C09");
    return { outer, inner, wood };
  }, [side]);

  const hingeYs = [-1.05, 0, 1.05] as const;

  return (
    <group
      ref={ref}
      name={isLeft ? "door_left_pivot" : "door_right_pivot"}
      position={[pivotX, 0, 0.75]}
    >
      {/* Solid thick wooden door slab offset from the hinge edge */}
      <group position={[leafOffsetX, 0, DOOR_DEPTH / 2]}>
        <mesh>
          <boxGeometry args={[LEAF_WIDTH, LEAF_HEIGHT, DOOR_DEPTH]} />
          <meshStandardMaterial
            map={textures.wood}
            color="#6E2118"
            roughness={0.62}
            metalness={0.08}
          />
        </mesh>

        {/* Outer hand-painted Rajasthani panel facing viewer when closed (+Z) */}
        <mesh position={[0, 0, DOOR_DEPTH / 2 + 0.003]}>
          <planeGeometry args={[LEAF_WIDTH - 0.14, LEAF_HEIGHT - 0.14]} />
          <meshStandardMaterial
            map={textures.outer}
            roughness={0.48}
            metalness={0.06}
          />
        </mesh>

        {/* Inner hand-painted panel facing courtyard when closed (-Z), revealed when open */}
        <mesh
          position={[0, 0, -(DOOR_DEPTH / 2 + 0.003)]}
          rotation={[0, Math.PI, 0]}
        >
          <planeGeometry args={[LEAF_WIDTH - 0.14, LEAF_HEIGHT - 0.14]} />
          <meshStandardMaterial
            map={textures.inner}
            roughness={0.56}
            metalness={0.04}
          />
        </mesh>

        {/* Raised outer carved wood border frame strips */}
        <mesh position={[0, LEAF_HEIGHT / 2 - 0.045, DOOR_DEPTH / 2 + 0.016]}>
          <boxGeometry args={[LEAF_WIDTH, 0.09, 0.032]} />
          <meshStandardMaterial color="#8A2418" roughness={0.5} metalness={0.1} />
        </mesh>
        <mesh position={[0, -(LEAF_HEIGHT / 2 - 0.045), DOOR_DEPTH / 2 + 0.016]}>
          <boxGeometry args={[LEAF_WIDTH, 0.09, 0.032]} />
          <meshStandardMaterial color="#8A2418" roughness={0.5} metalness={0.1} />
        </mesh>
        <mesh position={[-(LEAF_WIDTH / 2 - 0.045), 0, DOOR_DEPTH / 2 + 0.016]}>
          <boxGeometry args={[0.09, LEAF_HEIGHT - 0.18, 0.032]} />
          <meshStandardMaterial color="#8A2418" roughness={0.5} metalness={0.1} />
        </mesh>
        <mesh position={[LEAF_WIDTH / 2 - 0.045, 0, DOOR_DEPTH / 2 + 0.016]}>
          <boxGeometry args={[0.09, LEAF_HEIGHT - 0.18, 0.032]} />
          <meshStandardMaterial color="#8A2418" roughness={0.5} metalness={0.1} />
        </mesh>

        {/* Raised inner painted frame strips */}
        <mesh position={[0, LEAF_HEIGHT / 2 - 0.045, -(DOOR_DEPTH / 2 + 0.012)]}>
          <boxGeometry args={[LEAF_WIDTH, 0.08, 0.024]} />
          <meshStandardMaterial color="#5E1B13" roughness={0.58} metalness={0.08} />
        </mesh>
        <mesh position={[0, -(LEAF_HEIGHT / 2 - 0.045), -(DOOR_DEPTH / 2 + 0.012)]}>
          <boxGeometry args={[LEAF_WIDTH, 0.08, 0.024]} />
          <meshStandardMaterial color="#5E1B13" roughness={0.58} metalness={0.08} />
        </mesh>
        <mesh position={[-(LEAF_WIDTH / 2 - 0.045), 0, -(DOOR_DEPTH / 2 + 0.012)]}>
          <boxGeometry args={[0.08, LEAF_HEIGHT - 0.16, 0.024]} />
          <meshStandardMaterial color="#5E1B13" roughness={0.58} metalness={0.08} />
        </mesh>
        <mesh position={[LEAF_WIDTH / 2 - 0.045, 0, -(DOOR_DEPTH / 2 + 0.012)]}>
          <boxGeometry args={[0.08, LEAF_HEIGHT - 0.16, 0.024]} />
          <meshStandardMaterial color="#5E1B13" roughness={0.58} metalness={0.08} />
        </mesh>

        {/* Subtle antique brass trim studs along outer door corners */}
        {[
          [-LEAF_WIDTH / 2 + 0.06, LEAF_HEIGHT / 2 - 0.06],
          [LEAF_WIDTH / 2 - 0.06, LEAF_HEIGHT / 2 - 0.06],
          [-LEAF_WIDTH / 2 + 0.06, -LEAF_HEIGHT / 2 + 0.06],
          [LEAF_WIDTH / 2 - 0.06, -LEAF_HEIGHT / 2 + 0.06],
        ].map(([bx, by], idx) => (
          <mesh
            key={idx}
            position={[bx ?? 0, by ?? 0, DOOR_DEPTH / 2 + 0.035]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.024, 0.028, 0.018, 10]} />
            <meshStandardMaterial color="#D49A3D" roughness={0.32} metalness={0.82} />
          </mesh>
        ))}
      </group>

      {/* Brass strap plates wrapping slightly onto the front face near hinges */}
      {hingeYs.map((hy) => (
        <group key={`strap-${hy}`} position={[0, hy, 0]}>
          {/* Hinge barrel aligned exactly along the x=0, z=0 mathematical axis */}
          <mesh position={[0, 0, 0.012]}>
            <cylinderGeometry args={[0.042, 0.042, 0.24, 12]} />
            <meshStandardMaterial color="#C88A2E" roughness={0.34} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.135, 0.012]}>
            <sphereGeometry args={[0.04, 10, 8]} />
            <meshStandardMaterial color="#E0AB4F" roughness={0.28} metalness={0.88} />
          </mesh>
          <mesh position={[0, -0.135, 0.012]}>
            <sphereGeometry args={[0.04, 10, 8]} />
            <meshStandardMaterial color="#E0AB4F" roughness={0.28} metalness={0.88} />
          </mesh>

          {/* Short decorative brass strap onto the front edge of the door */}
          <mesh position={[outerEdgeX * 1.15, 0, DOOR_DEPTH + 0.036]}>
            <boxGeometry args={[0.18, 0.075, 0.014]} />
            <meshStandardMaterial color="#C88A2E" roughness={0.36} metalness={0.82} />
          </mesh>
        </group>
      ))}

      {/* Subtle brass edge bead near the center seam */}
      <mesh position={[innerEdgeX + (isLeft ? 0.06 : -0.06), 0, DOOR_DEPTH + 0.02]}>
        <boxGeometry args={[0.016, 0.56, 0.012]} />
        <meshStandardMaterial color="#B87D28" roughness={0.38} metalness={0.78} />
      </mesh>
      <mesh position={[frameCenterX, LEAF_HEIGHT / 2 - 0.008, DOOR_DEPTH / 2]}>
        <boxGeometry args={[LEAF_WIDTH * 0.92, 0.012, DOOR_DEPTH * 0.55]} />
        <meshStandardMaterial color="#A87022" roughness={0.44} metalness={0.68} />
      </mesh>
    </group>
  );
});

export default Door;
