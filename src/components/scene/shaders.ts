import * as THREE from "three";

export interface FlameShaderBundle {
  material: THREE.ShaderMaterial;
  uniforms: {
    uTime: { value: number };
    uIntensity: { value: number };
  };
  dispose: () => void;
}

export interface EmberShaderBundle {
  geometry: THREE.BufferGeometry;
  material: THREE.ShaderMaterial;
  uniforms: {
    uTime: { value: number };
    uIntensity: { value: number };
    uPixelRatio: { value: number };
  };
  dispose: () => void;
}

const FLAME_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;

  float hash(float n) {
    return fract(sin(n) * 43758.5453123);
  }

  float noise1D(float x) {
    float i = floor(x);
    float f = fract(x);
    float u = f * f * (3.0 - 2.0 * f);
    return mix(hash(i), hash(i + 1.0), u);
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Keep base anchored at wick (uv.y = 0) and gently dance tip upward.
    float tipWeight = smoothstep(0.0, 1.0, uv.y);
    float sway = (sin(uTime * 5.2) * 0.6 + sin(uTime * 9.7 + 1.3) * 0.4) * 0.055;
    float jitter = (noise1D(uTime * 7.5) - 0.5) * 0.04;
    pos.x += (sway + jitter) * tipWeight;

    // Subtle vertical breathing flicker.
    float breathe = 1.0 + (sin(uTime * 8.1) * 0.06 + (noise1D(uTime * 11.3) - 0.5) * 0.12);
    pos.y *= mix(1.0, breathe, tipWeight) * (0.9 + 0.15 * uIntensity);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FLAME_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 3; i++) {
      value += amplitude * noise(p);
      p *= 2.02;
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    // Remap X to [-1, 1], Y keeps [0, 1] from base to tip.
    vec2 p = vec2((vUv.x - 0.5) * 2.0, vUv.y);

    // Upward scrolling noise distorts the teardrop contour organically.
    float n = fbm(vec2(p.x * 2.4, p.y * 3.2 - uTime * 3.4));
    float sway = (n - 0.5) * 0.28 * smoothstep(0.05, 0.9, p.y);
    p.x += sway;

    // Teardrop width profile: plump near base, sharp tapered flame tip.
    float baseRound = pow(max(0.0, 1.0 - p.y), 0.72);
    float tipTaper = smoothstep(0.0, 0.16, p.y);
    float halfWidth = mix(0.18, 0.56 * baseRound, tipTaper);
    float dist = abs(p.x) / max(halfWidth, 0.001);

    // Outer halo (#FF8A2B) -> warm marigold gold -> bright ivory core (#F2E6D0).
    float verticalMask = smoothstep(0.0, 0.09, p.y) * smoothstep(1.0, 0.62, p.y);
    float outerShape = (1.0 - smoothstep(0.35, 1.15, dist)) * verticalMask;
    float midShape = (1.0 - smoothstep(0.1, 0.75, dist)) * smoothstep(0.03, 0.14, p.y) * smoothstep(0.84, 0.36, p.y);
    float coreShape = (1.0 - smoothstep(0.0, 0.48, dist)) * smoothstep(0.05, 0.18, p.y) * smoothstep(0.56, 0.20, p.y);

    // Soft ambient radial glow surrounding the diya wick.
    float haloDist = length(vec2((vUv.x - 0.5) * 1.9, (vUv.y - 0.32) * 1.4));
    float halo = exp(-haloDist * haloDist * 5.2) * 0.36;

    vec3 outerColor = vec3(1.0, 0.541, 0.169);   // Flame #FF8A2B
    vec3 midColor = vec3(1.0, 0.76, 0.32);      // Warm marigold gold
    vec3 coreColor = vec3(0.949, 0.902, 0.816); // Ivory #F2E6D0

    vec3 color = outerColor * (outerShape * 1.15 + halo);
    color = mix(color, midColor * 1.25, clamp(midShape, 0.0, 1.0));
    color = mix(color, coreColor * 1.45, clamp(coreShape, 0.0, 1.0));

    float alpha = clamp((outerShape * 0.95 + halo) * uIntensity, 0.0, 1.0);
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(color * uIntensity, alpha);
  }
`;

const EMBER_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uPixelRatio;

  attribute float aScale;
  attribute float aSpeed;
  attribute float aPhase;
  attribute float aColorMix;

  varying float vAlpha;
  varying float vColorMix;

  void main() {
    vec3 pos = position;

    // Gentle upward drift looping continuously within a soft vertical band.
    float loopY = fract((pos.y + 2.2) / 4.8 + uTime * aSpeed * 0.08);
    pos.y = loopY * 4.8 - 2.2;

    // Slow lateral swirl as if caught in warm lamp convection currents.
    pos.x += sin(uTime * aSpeed * 0.45 + aPhase) * 0.22;
    pos.z += cos(uTime * aSpeed * 0.38 + aPhase * 1.7) * 0.16;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float distScale = 140.0 / max(-mvPosition.z, 1.0);
    gl_PointSize = clamp(aScale * distScale * uPixelRatio, 1.5, 16.0);

    // Soft fade at bottom and top of loop + gentle twinkle.
    float edgeFade = smoothstep(0.0, 0.14, loopY) * smoothstep(1.0, 0.80, loopY);
    float twinkle = 0.55 + 0.45 * sin(uTime * (1.8 + aSpeed) + aPhase * 3.1);
    vAlpha = edgeFade * twinkle * uIntensity;
    vColorMix = aColorMix;

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const EMBER_FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  varying float vColorMix;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float d = length(centered);
    if (d > 0.5) discard;

    // Soft glowing circular mote.
    float glow = pow(max(0.0, 1.0 - d * 2.0), 2.1);

    vec3 flame = vec3(1.0, 0.541, 0.169);  // #FF8A2B
    vec3 gold = vec3(1.0, 0.82, 0.50);
    vec3 ivory = vec3(0.949, 0.902, 0.816); // #F2E6D0

    vec3 color = vColorMix < 0.5
      ? mix(flame, gold, vColorMix * 2.0)
      : mix(gold, ivory, (vColorMix - 0.5) * 2.0);

    gl_FragColor = vec4(color, glow * vAlpha);
  }
`;

export function createFlameMaterial(): FlameShaderBundle {
  const uniforms = {
    uTime: { value: 0 },
    uIntensity: { value: 1 },
  };

  const material = new THREE.ShaderMaterial({
    vertexShader: FLAME_VERTEX_SHADER,
    fragmentShader: FLAME_FRAGMENT_SHADER,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  return {
    material,
    uniforms,
    dispose: () => {
      material.dispose();
    },
  };
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function createEmberParticles(count = 44): EmberShaderBundle {
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);
  const colorMix = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const r1 = seededRandom(i * 3.17 + 1.1);
    const r2 = seededRandom(i * 7.23 + 2.7);
    const r3 = seededRandom(i * 5.41 + 4.3);
    const r4 = seededRandom(i * 11.13 + 0.9);
    const r5 = seededRandom(i * 13.71 + 3.5);
    const r6 = seededRandom(i * 17.07 + 6.2);

    positions[i * 3] = (r1 - 0.5) * 6.2;
    positions[i * 3 + 1] = r2 * 4.8 - 2.2;
    positions[i * 3 + 2] = (r3 - 0.32) * 3.2;

    scales[i] = 0.08 + r4 * 0.24;
    speeds[i] = 0.55 + r5 * 1.15;
    phases[i] = r6 * Math.PI * 2;
    colorMix[i] = seededRandom(i * 19.31 + 8.4);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aColorMix", new THREE.BufferAttribute(colorMix, 1));

  const uniforms = {
    uTime: { value: 0 },
    uIntensity: { value: 0.72 },
    uPixelRatio: { value: 1 },
  };

  const material = new THREE.ShaderMaterial({
    vertexShader: EMBER_VERTEX_SHADER,
    fragmentShader: EMBER_FRAGMENT_SHADER,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  return {
    geometry,
    material,
    uniforms,
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}
