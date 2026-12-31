import * as THREE from "three";

const PALETTE = {
  soot: "#0B0907",
  flame: "#FF8A2B",
  labelRed: "#B5301F",
  deepRed: "#7A1C12",
  ivory: "#F2E6D0",
  agedIvory: "#E2D0AF",
  peacock: "#0F5C56",
  deepPeacock: "#093B37",
  sage: "#2D6B60",
  gold: "#E0A83E",
  warmAmber: "#FFBE62",
  woodDark: "#24150E",
  woodMid: "#4A2B1B",
  sandstone: "#C8A97E",
} as const;

const textureCache = new Map<string, THREE.CanvasTexture>();

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createCanvas(
  width: number,
  height: number
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  return { canvas, ctx };
}

function createFallbackTexture(): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(
    { width: 1, height: 1 } as unknown as HTMLCanvasElement
  );
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = false;
  return tex;
}

function finalizeTexture(
  cacheKey: string,
  canvas: HTMLCanvasElement,
  repeat = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  } else {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  tex.needsUpdate = true;
  textureCache.set(cacheKey, tex);
  return tex;
}

function drawSpeckleGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: () => number,
  count: number,
  darkAlpha = 0.08,
  lightAlpha = 0.06
): void {
  for (let i = 0; i < count; i++) {
    const x = rng() * width;
    const y = rng() * height;
    const r = 0.6 + rng() * 1.6;
    if (rng() > 0.45) {
      ctx.fillStyle = `rgba(11,9,7,${(rng() * darkAlpha).toFixed(3)})`;
    } else {
      ctx.fillStyle = `rgba(242,230,208,${(rng() * lightAlpha).toFixed(3)})`;
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawAntiqueEdgeWear(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rng: () => number
): void {
  // Subtle edge darkening vignette
  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    Math.min(width, height) * 0.34,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.72
  );
  grad.addColorStop(0, "rgba(11,9,7,0)");
  grad.addColorStop(1, "rgba(11,9,7,0.34)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Hand-worn chipped pigment along borders
  for (let i = 0; i < 120; i++) {
    const edge = Math.floor(rng() * 4);
    let x = 0;
    let y = 0;
    if (edge === 0) {
      x = rng() * width;
      y = rng() * 10;
    } else if (edge === 1) {
      x = rng() * width;
      y = height - rng() * 10;
    } else if (edge === 2) {
      x = rng() * 10;
      y = rng() * height;
    } else {
      x = width - rng() * 10;
      y = rng() * height;
    }
    ctx.fillStyle =
      rng() > 0.35 ? "rgba(36,21,14,0.35)" : "rgba(226,208,175,0.22)";
    ctx.beginPath();
    ctx.ellipse(
      x,
      y,
      1.5 + rng() * 5,
      1 + rng() * 3,
      rng() * Math.PI,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}

function drawLotusRosette(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  petalCount = 8,
  outerColor: string = PALETTE.ivory,
  innerColor: string = PALETTE.flame,
  centerColor: string = PALETTE.peacock
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Subtle dark backing halo
  ctx.fillStyle = PALETTE.soot;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.08, 0, Math.PI * 2);
  ctx.fill();

  // Outer petals
  for (let i = 0; i < petalCount; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / petalCount);
    ctx.fillStyle = outerColor;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.16);
    ctx.quadraticCurveTo(radius * 0.34, -radius * 0.56, 0, -radius);
    ctx.quadraticCurveTo(-radius * 0.34, -radius * 0.56, 0, -radius * 0.16);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = PALETTE.labelRed;
    ctx.lineWidth = Math.max(1, radius * 0.05);
    ctx.stroke();
    ctx.restore();
  }

  // Inner flame petals
  for (let i = 0; i < petalCount; i++) {
    ctx.save();
    ctx.rotate(((i + 0.5) * Math.PI * 2) / petalCount);
    ctx.fillStyle = innerColor;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.12);
    ctx.quadraticCurveTo(radius * 0.2, -radius * 0.4, 0, -radius * 0.62);
    ctx.quadraticCurveTo(-radius * 0.2, -radius * 0.4, 0, -radius * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Center jewel
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ivory;
  ctx.lineWidth = Math.max(1, radius * 0.06);
  ctx.stroke();

  ctx.fillStyle = PALETTE.warmAmber;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.11, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawCuspedArchPath(
  ctx: CanvasRenderingContext2D,
  left: number,
  right: number,
  bottom: number,
  shoulderY: number,
  apexY: number,
  lobes = 7
): void {
  const cx = (left + right) * 0.5;
  const halfW = (right - left) * 0.5;
  const archH = shoulderY - apexY;

  ctx.beginPath();
  ctx.moveTo(left, bottom);
  ctx.lineTo(left, shoulderY);

  // Scalloped left arc ascending to apex
  const halfLobes = Math.max(2, Math.floor(lobes / 2));
  const points: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= halfLobes * 2; i++) {
    const t = i / (halfLobes * 2);
    const angle = Math.PI - t * Math.PI;
    const x = cx + Math.cos(angle) * halfW;
    const sinA = Math.sin(angle);
    const pointedLift = Math.pow(sinA, 1.35) * 0.16 * archH;
    const y = shoulderY - sinA * archH - pointedLift;
    points.push({ x, y });
  }

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    if (!p0 || !p1) continue;
    const mx = (p0.x + p1.x) * 0.5;
    const my = (p0.y + p1.y) * 0.5;
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const len = Math.hypot(dx, dy) || 1;
    // Outward normal for scalloped multifoil cusp
    const nx = dy / len;
    const ny = -dx / len;
    const bulge = Math.min(18, len * 0.36);
    ctx.quadraticCurveTo(mx + nx * bulge, my + ny * bulge, p1.x, p1.y);
  }

  ctx.lineTo(right, bottom);
  ctx.closePath();
}

function drawFolkPeacock(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  facingRight: boolean
): void {
  ctx.save();
  ctx.translate(cx, cy);
  if (!facingRight) {
    ctx.scale(-1, 1);
  }
  ctx.scale(scale, scale);

  // Sweeping tail fan behind body
  const fanAngles = [-2.55, -2.28, -2.02, -1.78, -1.55, -1.32, -1.1];
  for (let i = 0; i < fanAngles.length; i++) {
    const a = fanAngles[i];
    if (a === undefined) continue;
    const len = 108 + (i === 3 ? 16 : i % 2 === 0 ? 4 : -4);
    const tx = -20 + Math.cos(a) * len;
    const ty = 12 + Math.sin(a) * len;

    // Feather stem
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-18, 12);
    ctx.quadraticCurveTo(tx * 0.45 - 12, ty * 0.5 + 8, tx, ty);
    ctx.stroke();

    // Feather vane
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(a + Math.PI * 0.5);
    ctx.fillStyle = PALETTE.peacock;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ivory;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Morpankh eye spot
    ctx.fillStyle = PALETTE.flame;
    ctx.beginPath();
    ctx.ellipse(0, -2, 8.5, 11.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.deepPeacock;
    ctx.beginPath();
    ctx.ellipse(0, -3, 4.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.labelRed;
    ctx.beginPath();
    ctx.arc(0, -4, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Stylized legs
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(4, 38);
  ctx.lineTo(10, 74);
  ctx.moveTo(-6, 36);
  ctx.lineTo(-10, 72);
  ctx.moveTo(10, 74);
  ctx.lineTo(22, 76);
  ctx.moveTo(-10, 72);
  ctx.lineTo(2, 75);
  ctx.stroke();

  // Plump teardrop peacock body
  ctx.fillStyle = PALETTE.peacock;
  ctx.beginPath();
  ctx.moveTo(16, -24);
  ctx.bezierCurveTo(42, -16, 46, 28, 12, 42);
  ctx.bezierCurveTo(-24, 54, -48, 28, -32, 6);
  ctx.bezierCurveTo(-18, -14, -4, -12, 16, -24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.ivory;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Decorative folk wing
  ctx.fillStyle = PALETTE.deepPeacock;
  ctx.beginPath();
  ctx.moveTo(6, 2);
  ctx.quadraticCurveTo(-26, 2, -26, 24);
  ctx.quadraticCurveTo(-2, 38, 20, 18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Wing scallops
  ctx.strokeStyle = PALETTE.ivory;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-8 + i * 7, 16 + i * 2, 7, Math.PI * 0.15, Math.PI * 0.95);
    ctx.stroke();
  }

  // Graceful S-curve neck
  ctx.fillStyle = PALETTE.peacock;
  ctx.beginPath();
  ctx.moveTo(10, -8);
  ctx.bezierCurveTo(30, -24, 16, -54, 34, -70);
  ctx.bezierCurveTo(48, -80, 56, -66, 42, -56);
  ctx.bezierCurveTo(30, -48, 42, -22, 26, 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.ivory;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Head
  ctx.fillStyle = PALETTE.peacock;
  ctx.beginPath();
  ctx.ellipse(42, -66, 13, 11, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ivory;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Crown crest (3 tiny plume beads)
  const crestOffsets = [
    { x: 34, y: -92 },
    { x: 24, y: -88 },
    { x: 18, y: -79 },
  ];
  for (const pt of crestOffsets) {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(36, -73);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.fillStyle = PALETTE.flame;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Beak
  ctx.fillStyle = PALETTE.flame;
  ctx.beginPath();
  ctx.moveTo(53, -68);
  ctx.lineTo(67, -62);
  ctx.lineTo(52, -59);
  ctx.closePath();
  ctx.fill();

  // Expressive folk eye
  ctx.fillStyle = PALETTE.ivory;
  ctx.beginPath();
  ctx.ellipse(44, -67, 4.4, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.soot;
  ctx.beginPath();
  ctx.arc(45, -67, 1.9, 0, Math.PI * 2);
  ctx.fill();

  // Gold chest necklace dots
  ctx.fillStyle = PALETTE.warmAmber;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(24 + i * 3, -18 - i * 4, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function createWoodTexture(
  baseHex = "#3E2417",
  grainHex = "#1E100A"
): THREE.CanvasTexture {
  const key = `wood:${baseHex}:${grainHex}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const surface = createCanvas(512, 512);
  if (!surface) return createFallbackTexture();
  const { canvas, ctx } = surface;
  const rng = createRng(104729);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Broad warm tonal planks
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, "rgba(11,9,7,0.22)");
  grad.addColorStop(0.25, "rgba(255,138,43,0.05)");
  grad.addColorStop(0.5, "rgba(11,9,7,0.12)");
  grad.addColorStop(0.75, "rgba(242,230,208,0.04)");
  grad.addColorStop(1, "rgba(11,9,7,0.25)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Longitudinal hand-carved wood grain waves
  for (let x = 0; x < 512; x += 3.5) {
    const phase = rng() * Math.PI * 2;
    const freq = 0.008 + rng() * 0.012;
    const amp = 2 + rng() * 6;
    ctx.strokeStyle = grainHex;
    ctx.globalAlpha = 0.14 + rng() * 0.28;
    ctx.lineWidth = 0.8 + rng() * 1.9;
    ctx.beginPath();
    for (let y = 0; y <= 512; y += 16) {
      const offset = Math.sin(y * freq + phase) * amp;
      if (y === 0) {
        ctx.moveTo(x + offset, y);
      } else {
        ctx.lineTo(x + offset, y);
      }
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Subtle knot ellipses
  for (let i = 0; i < 3; i++) {
    const kx = 70 + rng() * 372;
    const ky = 70 + rng() * 372;
    for (let r = 1; r <= 6; r++) {
      ctx.strokeStyle = grainHex;
      ctx.globalAlpha = 0.26 - r * 0.035;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(kx, ky, r * 4.5, r * 14, 0.06, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  // Fine lacquer pores
  drawSpeckleGrain(ctx, 512, 512, rng, 1800, 0.12, 0.05);

  return finalizeTexture(key, canvas, true);
}

export function createDoorOuterTexture(
  side: "left" | "right"
): THREE.CanvasTexture {
  const key = `doorOuter:${side}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const w = 512;
  const h = 768;
  const surface = createCanvas(w, h);
  if (!surface) return createFallbackTexture();
  const { canvas, ctx } = surface;
  const rng = createRng(side === "left" ? 20261 : 20269);

  // Lacquered label red ground
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#C13622");
  bg.addColorStop(0.5, PALETTE.labelRed);
  bg.addColorStop(1, "#8D2216");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical wood grain under red lacquer
  for (let x = 0; x < w; x += 6) {
    ctx.strokeStyle = PALETTE.deepRed;
    ctx.globalAlpha = 0.1 + rng() * 0.14;
    ctx.lineWidth = 1 + rng() * 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 4, h * 0.33, x - 4, h * 0.66, x, h);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Outer soot border
  ctx.strokeStyle = PALETTE.soot;
  ctx.lineWidth = 16;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  // Flame-gold band
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  // Peacock band
  ctx.strokeStyle = PALETTE.peacock;
  ctx.lineWidth = 22;
  ctx.strokeRect(42, 42, w - 84, h - 84);

  // Ivory dotted line along peacock band
  ctx.fillStyle = PALETTE.ivory;
  for (let x = 58; x <= w - 58; x += 22) {
    ctx.beginPath();
    ctx.arc(x, 42, 3.2, 0, Math.PI * 2);
    ctx.arc(x, h - 42, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let y = 58; y <= h - 58; y += 22) {
    ctx.beginPath();
    ctx.arc(42, y, 3.2, 0, Math.PI * 2);
    ctx.arc(w - 42, y, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp ivory inner border line
  ctx.strokeStyle = PALETTE.ivory;
  ctx.lineWidth = 4;
  ctx.strokeRect(62, 62, w - 124, h - 124);

  // Sawtooth mandana trim inside frame
  ctx.fillStyle = PALETTE.flame;
  const tooth = 18;
  for (let x = 68; x < w - 80; x += tooth) {
    ctx.beginPath();
    ctx.moveTo(x, 64);
    ctx.lineTo(x + tooth * 0.5, 76);
    ctx.lineTo(x + tooth, 64);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, h - 64);
    ctx.lineTo(x + tooth * 0.5, h - 76);
    ctx.lineTo(x + tooth, h - 64);
    ctx.closePath();
    ctx.fill();
  }

  // Central deep red / soot-tinted cusped arch niche
  ctx.save();
  drawCuspedArchPath(ctx, 84, w - 84, h - 98, 250, 108, 7);
  const nicheGrad = ctx.createLinearGradient(0, 108, 0, h - 98);
  nicheGrad.addColorStop(0, "#751B12");
  nicheGrad.addColorStop(0.65, "#9A2719");
  nicheGrad.addColorStop(1, "#69160E");
  ctx.fillStyle = nicheGrad;
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = PALETTE.ivory;
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.flame;
  ctx.stroke();
  ctx.restore();

  // Golden painted sunburst stars above the arch
  const starPositions = [
    { x: 118, y: 122 },
    { x: w - 118, y: 122 },
    { x: w * 0.5, y: 92 },
  ];
  for (const s of starPositions) {
    ctx.fillStyle = PALETTE.warmAmber;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y - 10);
    ctx.lineTo(s.x + 3, s.y - 3);
    ctx.lineTo(s.x + 10, s.y);
    ctx.lineTo(s.x + 3, s.y + 3);
    ctx.lineTo(s.x, s.y + 10);
    ctx.lineTo(s.x - 3, s.y + 3);
    ctx.lineTo(s.x - 10, s.y);
    ctx.lineTo(s.x - 3, s.y - 3);
    ctx.closePath();
    ctx.fill();
  }

  // Decorative folk dots arching around the niche interior
  ctx.fillStyle = PALETTE.agedIvory;
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const angle = Math.PI - t * Math.PI;
    const dx = w * 0.5 + Math.cos(angle) * 144;
    const dy = 266 - Math.sin(angle) * 134;
    ctx.beginPath();
    ctx.arc(dx, dy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stylized lotus pedestal beneath the peacock
  ctx.save();
  ctx.translate(w * 0.5, 594);
  for (let i = -3; i <= 3; i++) {
    ctx.save();
    ctx.rotate(i * 0.24);
    ctx.fillStyle = i % 2 === 0 ? PALETTE.ivory : PALETTE.flame;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(18, -32, 0, -56);
    ctx.quadraticCurveTo(-18, -32, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.deepRed;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = PALETTE.peacock;
  ctx.beginPath();
  ctx.ellipse(0, 4, 82, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Central stylized geometric peacock facing the center seam!
  const facingRight = side === "left";
  drawFolkPeacock(
    ctx,
    facingRight ? w * 0.54 : w * 0.46,
    438,
    1.18,
    facingRight
  );

  // Subtle brass latch-plate half-mandala halo along meeting edge
  const seamX = side === "left" ? w : 0;
  ctx.save();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(seamX, h * 0.5, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.soot;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.peacock;
  ctx.beginPath();
  ctx.arc(seamX, h * 0.5, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ivory;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Corner lotus rosettes
  const rosettePos = [
    { x: 42, y: 42 },
    { x: w - 42, y: 42 },
    { x: 42, y: h - 42 },
    { x: w - 42, y: h - 42 },
  ];
  for (const p of rosettePos) {
    drawLotusRosette(ctx, p.x, p.y, 26, 8, PALETTE.ivory, PALETTE.flame, PALETTE.peacock);
  }

  // Painted pigment speckle & antique edge wear
  drawSpeckleGrain(ctx, w, h, rng, 2200, 0.09, 0.06);
  drawAntiqueEdgeWear(ctx, w, h, rng);

  return finalizeTexture(key, canvas, false);
}

export function createDoorInnerTexture(
  side: "left" | "right"
): THREE.CanvasTexture {
  const key = `doorInner:${side}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const w = 512;
  const h = 768;
  const surface = createCanvas(w, h);
  if (!surface) return createFallbackTexture();
  const { canvas, ctx } = surface;
  const rng = createRng(side === "left" ? 30341 : 30347);

  // Warm ivory gesso base
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, PALETTE.ivory);
  grad.addColorStop(0.55, "#ECDCC1");
  grad.addColorStop(1, "#E0CAA3");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Label red outer frame
  ctx.strokeStyle = PALETTE.labelRed;
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, w - 22, h - 22);

  // Peacock inner frame
  ctx.strokeStyle = PALETTE.peacock;
  ctx.lineWidth = 10;
  ctx.strokeRect(30, 30, w - 60, h - 60);

  // Delicate red hairline frame
  ctx.strokeStyle = PALETTE.labelRed;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(46, 46, w - 92, h - 92);

  // Gold beads along frame
  ctx.fillStyle = PALETTE.gold;
  for (let x = 60; x <= w - 60; x += 28) {
    ctx.beginPath();
    ctx.arc(x, 30, 3, 0, Math.PI * 2);
    ctx.arc(x, h - 30, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let y = 60; y <= h - 60; y += 28) {
    ctx.beginPath();
    ctx.arc(30, y, 3, 0, Math.PI * 2);
    ctx.arc(w - 30, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Scalloped jharokha interior arch frame
  ctx.save();
  drawCuspedArchPath(ctx, 74, w - 74, h - 148, 250, 96, 7);
  ctx.fillStyle = "rgba(255,248,234,0.65)";
  ctx.fill();
  ctx.strokeStyle = PALETTE.peacock;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.labelRed;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();

  // Climbing botanical vines on both sides of the arch
  const drawVine = (vx: number, dir: number): void => {
    ctx.save();
    ctx.strokeStyle = PALETTE.peacock;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(vx, h - 154);
    for (let y = h - 154; y >= 250; y -= 64) {
      ctx.bezierCurveTo(
        vx + dir * 24,
        y - 16,
        vx - dir * 16,
        y - 44,
        vx,
        y - 64
      );
    }
    ctx.stroke();

    for (let y = h - 180; y >= 270; y -= 58) {
      // Leaf pair
      ctx.fillStyle = PALETTE.sage;
      ctx.beginPath();
      ctx.ellipse(vx + dir * 13, y, 9, 4.5, dir * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(vx - dir * 11, y - 16, 8, 4, -dir * 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Tiny red blossom bud
      ctx.fillStyle = PALETTE.labelRed;
      ctx.beginPath();
      ctx.arc(vx + dir * 6, y - 28, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.warmAmber;
      ctx.beginPath();
      ctx.arc(vx + dir * 6, y - 28, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  drawVine(96, 1);
  drawVine(w - 96, -1);

  // Central storytelling folk medallion
  const mcx = w * 0.5;
  const mcy = 376;
  drawLotusRosette(
    ctx,
    mcx,
    mcy,
    98,
    12,
    PALETTE.peacock,
    PALETTE.labelRed,
    PALETTE.ivory
  );

  // Medallion inner disc
  ctx.fillStyle = PALETTE.deepPeacock;
  ctx.beginPath();
  ctx.arc(mcx, mcy, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  if (side === "left") {
    // Stylized diya lamp & crescent moon inside left medallion
    ctx.fillStyle = PALETTE.warmAmber;
    ctx.beginPath();
    ctx.arc(mcx - 16, mcy - 18, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.deepPeacock;
    ctx.beginPath();
    ctx.arc(mcx - 11, mcy - 21, 10, 0, Math.PI * 2);
    ctx.fill();

    // Small painted lamp bowl
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.moveTo(mcx - 24, mcy + 14);
    ctx.quadraticCurveTo(mcx, mcy + 34, mcx + 24, mcy + 14);
    ctx.closePath();
    ctx.fill();

    // Painted flame teardrop
    ctx.fillStyle = PALETTE.flame;
    ctx.beginPath();
    ctx.moveTo(mcx, mcy - 10);
    ctx.quadraticCurveTo(mcx + 12, mcy + 6, mcx, mcy + 14);
    ctx.quadraticCurveTo(mcx - 12, mcy + 6, mcx, mcy - 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.ivory;
    ctx.beginPath();
    ctx.ellipse(mcx, mcy + 5, 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Stylized blooming lotus & compass star inside right medallion
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.translate(mcx, mcy);
      ctx.rotate((i * Math.PI * 2) / 8);
      ctx.fillStyle = i % 2 === 0 ? PALETTE.ivory : PALETTE.flame;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(10, -28, 0, -44);
      ctx.quadraticCurveTo(-10, -28, 0, -10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = PALETTE.labelRed;
    ctx.beginPath();
    ctx.arc(mcx, mcy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.warmAmber;
    ctx.beginPath();
    ctx.arc(mcx, mcy, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lower horizontal storytelling register band
  ctx.fillStyle = PALETTE.labelRed;
  ctx.fillRect(62, h - 134, w - 124, 68);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(62, h - 134, w - 124, 68);

  // Geometric Rajasthani chevron motif inside register band
  ctx.strokeStyle = PALETTE.ivory;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 70; x <= w - 70; x += 26) {
    ctx.lineTo(x, ((x - 70) / 26) % 2 === 0 ? h - 116 : h - 84);
  }
  ctx.stroke();

  ctx.fillStyle = PALETTE.warmAmber;
  for (let x = 83; x <= w - 83; x += 52) {
    ctx.beginPath();
    ctx.arc(x, h - 100, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Small corner lotuses
  drawLotusRosette(ctx, 48, 48, 16, 6, PALETTE.ivory, PALETTE.flame, PALETTE.labelRed);
  drawLotusRosette(ctx, w - 48, 48, 16, 6, PALETTE.ivory, PALETTE.flame, PALETTE.labelRed);

  drawSpeckleGrain(ctx, w, h, rng, 2000, 0.06, 0.07);
  drawAntiqueEdgeWear(ctx, w, h, rng);

  return finalizeTexture(key, canvas, false);
}

export function createShrineInteriorTexture(): THREE.CanvasTexture {
  const key = "shrineInterior";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const w = 1024;
  const h = 768;
  const surface = createCanvas(w, h);
  if (!surface) return createFallbackTexture();
  const { canvas, ctx } = surface;
  const rng = createRng(40499);

  // Deep peacock night-courtyard sky with gentle amber courtyard glow near horizon
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#082E2B");
  sky.addColorStop(0.45, PALETTE.peacock);
  sky.addColorStop(0.72, "#1C6B62");
  sky.addColorStop(0.84, "#3B5243");
  sky.addColorStop(1, "#1F1510");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Warm soft glow pool behind the central domes & courtyard diya
  const halo = ctx.createRadialGradient(w * 0.5, h * 0.68, 24, w * 0.5, h * 0.62, 420);
  halo.addColorStop(0, "rgba(255,138,43,0.42)");
  halo.addColorStop(0.45, "rgba(255,190,98,0.14)");
  halo.addColorStop(1, "rgba(15,92,86,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // Painted ivory stars & subtle gold sparkles
  for (let i = 0; i < 86; i++) {
    const sx = 64 + rng() * (w - 128);
    const sy = 56 + rng() * 340;
    const sr = 1 + rng() * 2.2;
    ctx.fillStyle = rng() > 0.25 ? PALETTE.ivory : PALETTE.warmAmber;
    ctx.globalAlpha = 0.45 + rng() * 0.5;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Larger 4-point painted folk stars
  const bigStars = [
    { x: 210, y: 150, s: 12 },
    { x: 820, y: 140, s: 13 },
    { x: 340, y: 230, s: 9 },
    { x: 700, y: 210, s: 10 },
    { x: 512, y: 112, s: 14 },
  ];
  for (const st of bigStars) {
    ctx.fillStyle = PALETTE.ivory;
    ctx.beginPath();
    ctx.moveTo(st.x, st.y - st.s);
    ctx.lineTo(st.x + st.s * 0.25, st.y - st.s * 0.25);
    ctx.lineTo(st.x + st.s, st.y);
    ctx.lineTo(st.x + st.s * 0.25, st.y + st.s * 0.25);
    ctx.lineTo(st.x, st.y + st.s);
    ctx.lineTo(st.x - st.s * 0.25, st.y + st.s * 0.25);
    ctx.lineTo(st.x - st.s, st.y);
    ctx.lineTo(st.x - st.s * 0.25, st.y - st.s * 0.25);
    ctx.closePath();
    ctx.fill();
  }

  // Stylized ivory crescent moon
  ctx.save();
  ctx.fillStyle = PALETTE.ivory;
  ctx.beginPath();
  ctx.arc(760, 180, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0B3A36";
  ctx.beginPath();
  ctx.arc(746, 170, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Distant scalloped palace silhouette & chhatri domes
  const drawDome = (dx: number, baseY: number, r: number, color: string): void => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(dx, baseY, r, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    // Onion spire finial
    ctx.beginPath();
    ctx.moveTo(dx, baseY - r - r * 0.48);
    ctx.quadraticCurveTo(dx + r * 0.28, baseY - r - r * 0.1, dx + r * 0.2, baseY - r * 0.8);
    ctx.lineTo(dx - r * 0.2, baseY - r * 0.8);
    ctx.quadraticCurveTo(dx - r * 0.28, baseY - r - r * 0.1, dx, baseY - r - r * 0.48);
    ctx.closePath();
    ctx.fill();
    // Finial gold dot
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(dx, baseY - r - r * 0.5, Math.max(2.5, r * 0.08), 0, Math.PI * 2);
    ctx.fill();
  };

  // Far ridge wall
  ctx.fillStyle = "#0A3330";
  ctx.fillRect(42, 470, w - 84, 240);
  drawDome(205, 470, 48, "#0A3330");
  drawDome(815, 470, 48, "#0A3330");
  drawDome(385, 470, 62, "#0A3330");
  drawDome(635, 470, 62, "#0A3330");
  drawDome(512, 456, 86, "#0A3330");

  // Mid courtyard palace facade with warm glowing windows
  ctx.fillStyle = "#162A27";
  ctx.fillRect(42, 520, w - 84, 198);
  ctx.strokeStyle = PALETTE.agedIvory;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(42, 520);
  ctx.lineTo(w - 42, 520);
  ctx.stroke();

  // Miniature illuminated arched windows
  const winXs = [150, 225, 315, 412, 512, 612, 709, 799, 874];
  for (let i = 0; i < winXs.length; i++) {
    const wx = winXs[i];
    if (wx === undefined) continue;
    const isCenter = i === 4;
    const ww = isCenter ? 32 : 20;
    const wh = isCenter ? 54 : 38;
    const wy = 568;
    ctx.fillStyle = isCenter ? PALETTE.flame : "rgba(255,190,98,0.68)";
    ctx.beginPath();
    ctx.arc(wx, wy, ww * 0.5, Math.PI, 0, false);
    ctx.lineTo(wx + ww * 0.5, wy + wh);
    ctx.lineTo(wx - ww * 0.5, wy + wh);
    ctx.closePath();
    ctx.fill();
  }

  // Painted scalloped parapet frieze along bottom
  ctx.fillStyle = "#2E1C14";
  ctx.fillRect(42, 646, w - 84, 80);
  ctx.fillStyle = PALETTE.labelRed;
  ctx.fillRect(42, 640, w - 84, 14);
  for (let x = 64; x < w - 64; x += 48) {
    ctx.fillStyle = PALETTE.ivory;
    ctx.beginPath();
    ctx.arc(x, 647, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer painted Kaavad lotus border framing the backdrop
  ctx.strokeStyle = PALETTE.labelRed;
  ctx.lineWidth = 34;
  ctx.strokeRect(17, 17, w - 34, h - 34);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 5;
  ctx.strokeRect(36, 36, w - 72, h - 72);
  ctx.strokeStyle = PALETTE.ivory;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(46, 46, w - 92, h - 92);

  // Border ivory lotus dots
  ctx.fillStyle = PALETTE.ivory;
  for (let x = 60; x <= w - 60; x += 36) {
    ctx.beginPath();
    ctx.arc(x, 17, 5, 0, Math.PI * 2);
    ctx.arc(x, h - 17, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let y = 60; y <= h - 60; y += 36) {
    ctx.beginPath();
    ctx.arc(17, y, 5, 0, Math.PI * 2);
    ctx.arc(w - 17, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  drawLotusRosette(ctx, 32, 32, 22, 8, PALETTE.ivory, PALETTE.flame, PALETTE.peacock);
  drawLotusRosette(ctx, w - 32, 32, 22, 8, PALETTE.ivory, PALETTE.flame, PALETTE.peacock);
  drawLotusRosette(ctx, 32, h - 32, 22, 8, PALETTE.ivory, PALETTE.flame, PALETTE.peacock);
  drawLotusRosette(ctx, w - 32, h - 32, 22, 8, PALETTE.ivory, PALETTE.flame, PALETTE.peacock);

  drawSpeckleGrain(ctx, w, h, rng, 2800, 0.08, 0.05);
  return finalizeTexture(key, canvas, false);
}

function createFloorLayerCanvas(): HTMLCanvasElement | null {
  const s = 512;
  const surface = createCanvas(s, s);
  if (!surface) return null;
  const { canvas, ctx } = surface;
  const rng = createRng(51101);

  // Terracotta courtyard tile ground
  ctx.fillStyle = "#8C2A1B";
  ctx.fillRect(0, 0, s, s);

  // Checkered diamond sandstone & peacock inlay tiles
  const tile = 64;
  for (let y = 0; y < s; y += tile) {
    for (let x = 0; x < s; x += tile) {
      ctx.strokeStyle = "rgba(242,230,208,0.28)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, tile, tile);

      ctx.fillStyle =
        ((x + y) / tile) % 2 === 0
          ? "rgba(200,169,126,0.28)"
          : "rgba(15,92,86,0.26)";
      ctx.beginPath();
      ctx.moveTo(x + tile * 0.5, y + 6);
      ctx.lineTo(x + tile - 6, y + tile * 0.5);
      ctx.lineTo(x + tile * 0.5, y + tile - 6);
      ctx.lineTo(x + 6, y + tile * 0.5);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Border framing band
  ctx.strokeStyle = PALETTE.ivory;
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, s - 28, s - 28);
  ctx.strokeStyle = PALETTE.peacock;
  ctx.lineWidth = 6;
  ctx.strokeRect(26, 26, s - 52, s - 52);

  // Central Rajasthani rangoli mandala
  const cx = s * 0.5;
  const cy = s * 0.5;
  ctx.fillStyle = PALETTE.deepRed;
  ctx.beginPath();
  ctx.arc(cx, cy, 178, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ivory;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Outer dot ring
  ctx.fillStyle = PALETTE.warmAmber;
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI * 2) / 32;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 162, cy + Math.sin(a) * 162, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Radiating ivory & peacock lotus petals
  for (let i = 0; i < 16; i++) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((i * Math.PI * 2) / 16);
    ctx.fillStyle = i % 2 === 0 ? PALETTE.ivory : PALETTE.peacock;
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.quadraticCurveTo(22, -108, 0, -148);
    ctx.quadraticCurveTo(-22, -108, 0, -56);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  drawLotusRosette(
    ctx,
    cx,
    cy,
    82,
    8,
    PALETTE.flame,
    PALETTE.ivory,
    PALETTE.peacock
  );

  drawSpeckleGrain(ctx, s, s, rng, 1800, 0.08, 0.07);
  return canvas;
}

function createArchLayerCanvas(): HTMLCanvasElement | null {
  const w = 768;
  const h = 512;
  const surface = createCanvas(w, h);
  if (!surface) return null;
  const { canvas, ctx } = surface;
  const rng = createRng(61211);

  ctx.clearRect(0, 0, w, h);

  // Build solid carved sandstone/ivory surround, then punch cusped center opening
  ctx.save();
  // Outer silhouette with scalloped top parapet edge
  ctx.beginPath();
  ctx.moveTo(28, h);
  ctx.lineTo(28, 62);
  ctx.quadraticCurveTo(28, 24, 72, 24);
  ctx.lineTo(w - 72, 24);
  ctx.quadraticCurveTo(w - 28, 24, w - 28, 62);
  ctx.lineTo(w - 28, h);
  ctx.lineTo(w - 138, h);
  ctx.lineTo(w - 138, h - 18);
  ctx.lineTo(138, h - 18);
  ctx.lineTo(138, h);
  ctx.closePath();

  const wallGrad = ctx.createLinearGradient(0, 24, 0, h);
  wallGrad.addColorStop(0, PALETTE.ivory);
  wallGrad.addColorStop(0.5, PALETTE.agedIvory);
  wallGrad.addColorStop(1, "#C9B086");
  ctx.fillStyle = wallGrad;
  ctx.fill();

  // Punch transparent cusped jharokha center opening
  ctx.globalCompositeOperation = "destination-out";
  drawCuspedArchPath(ctx, 138, w - 138, h + 10, 252, 86, 7);
  ctx.fill();
  ctx.restore();

  // Decorative peacock-teal spandrels on left and right upper corners
  ctx.save();
  // Clip to the arch body so spandrel paint stays crisp inside the carved sandstone
  ctx.beginPath();
  ctx.moveTo(46, h);
  ctx.lineTo(46, 42);
  ctx.lineTo(w - 46, 42);
  ctx.lineTo(w - 46, h);
  ctx.closePath();
  ctx.clip();

  // Upper peacock spandrel panels
  ctx.fillStyle = PALETTE.peacock;
  ctx.fillRect(58, 52, w - 116, 178);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.strokeRect(58, 52, w - 116, 178);

  // Re-punch transparent center cleanly after painting spandrels
  ctx.globalCompositeOperation = "destination-out";
  drawCuspedArchPath(ctx, 138, w - 138, h + 10, 252, 86, 7);
  ctx.fill();
  ctx.restore();

  // Draw crisp red & gold trim directly around the cusped arch opening
  ctx.save();
  drawCuspedArchPath(ctx, 138, w - 138, h, 252, 86, 7);
  ctx.strokeStyle = PALETTE.labelRed;
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // Corner lotus spandrel medallions
  drawLotusRosette(ctx, 128, 108, 28, 8, PALETTE.ivory, PALETTE.flame, PALETTE.labelRed);
  drawLotusRosette(ctx, w - 128, 108, 28, 8, PALETTE.ivory, PALETTE.flame, PALETTE.labelRed);

  // Fluted pillars on left & right sides
  const drawPillar = (px: number): void => {
    const pw = 66;
    ctx.fillStyle = "#DFCAA6";
    ctx.fillRect(px, 248, pw, h - 248);
    ctx.strokeStyle = PALETTE.labelRed;
    ctx.lineWidth = 3;
    ctx.strokeRect(px, 248, pw, h - 248);

    // Fluting lines
    ctx.strokeStyle = "rgba(122,28,18,0.35)";
    ctx.lineWidth = 2;
    for (let f = 14; f < pw; f += 14) {
      ctx.beginPath();
      ctx.moveTo(px + f, 260);
      ctx.lineTo(px + f, h - 38);
      ctx.stroke();
    }

    // Capital & lotus base
    ctx.fillStyle = PALETTE.peacock;
    ctx.fillRect(px - 8, 232, pw + 16, 20);
    ctx.fillStyle = PALETTE.labelRed;
    ctx.fillRect(px - 10, h - 42, pw + 20, 42);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.strokeRect(px - 8, 232, pw + 16, 20);
    ctx.strokeRect(px - 10, h - 42, pw + 20, 42);
  };

  drawPillar(56);
  drawPillar(w - 122);

  // Festive scalloped marigold/red toran along very top of opening
  for (let x = 216; x <= w - 216; x += 68) {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 34, 88, 34, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.fillStyle = PALETTE.flame;
    ctx.beginPath();
    ctx.arc(x + 34, 122, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.labelRed;
    ctx.beginPath();
    ctx.arc(x + 34, 132, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer carved edge stroke
  ctx.strokeStyle = PALETTE.soot;
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 24, w - 56, h - 24);

  // Apply light pigment speckle strictly onto painted pixels
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  drawSpeckleGrain(ctx, w, h, rng, 1500, 0.08, 0.06);
  ctx.restore();

  return canvas;
}

function createTreeLayerCanvas(): HTMLCanvasElement | null {
  const s = 512;
  const surface = createCanvas(s, s);
  if (!surface) return null;
  const { canvas, ctx } = surface;
  const rng = createRng(71333);

  ctx.clearRect(0, 0, s, s);

  // Small terracotta lotus-painted base mound so the cut-out grounds cleanly
  ctx.fillStyle = PALETTE.deepPeacock;
  ctx.beginPath();
  ctx.ellipse(256, 488, 126, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Twisted folk-art tree trunk & main branches
  ctx.fillStyle = "#3E2417";
  ctx.beginPath();
  ctx.moveTo(222, 488);
  ctx.bezierCurveTo(234, 420, 228, 355, 240, 286);
  ctx.lineTo(272, 286);
  ctx.bezierCurveTo(280, 360, 278, 424, 294, 488);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.soot;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Stylized ivory bark curves
  ctx.strokeStyle = PALETTE.agedIvory;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(246, 466);
  ctx.quadraticCurveTo(240, 398, 250, 326);
  ctx.moveTo(268, 464);
  ctx.quadraticCurveTo(262, 405, 262, 342);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Layered folk-art canopy clusters (deep teal back -> peacock mid -> sage highlights)
  const clusters = [
    { x: 256, y: 170, r: 112, c: PALETTE.deepPeacock },
    { x: 162, y: 230, r: 84, c: PALETTE.deepPeacock },
    { x: 350, y: 230, r: 84, c: PALETTE.deepPeacock },
    { x: 205, y: 138, r: 72, c: PALETTE.peacock },
    { x: 308, y: 142, r: 72, c: PALETTE.peacock },
    { x: 256, y: 206, r: 96, c: PALETTE.peacock },
    { x: 176, y: 244, r: 62, c: PALETTE.sage },
    { x: 336, y: 244, r: 62, c: PALETTE.sage },
    { x: 256, y: 148, r: 68, c: PALETTE.sage },
  ];
  for (const cl of clusters) {
    ctx.fillStyle = cl.c;
    ctx.beginPath();
    ctx.arc(cl.x, cl.y, cl.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.soot;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Hand-painted peepal leaf accents & ivory highlights inside canopy
  for (let i = 0; i < 42; i++) {
    const angle = rng() * Math.PI * 2;
    const dist = rng() * 112;
    const lx = 256 + Math.cos(angle) * dist * 1.15;
    const ly = 202 + Math.sin(angle) * dist * 0.85;
    if (ly < 72 || ly > 316) continue;

    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rng() * Math.PI * 2);
    ctx.fillStyle = i % 3 === 0 ? PALETTE.ivory : "#4C8C7E";
    ctx.globalAlpha = i % 3 === 0 ? 0.72 : 0.65;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(10, -2, 0, 11);
    ctx.quadraticCurveTo(-10, -2, 0, -10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // Label-red Rajasthani blossoms & flame-gold buds dotted across the tree
  const blossoms = [
    { x: 256, y: 112 },
    { x: 184, y: 162 },
    { x: 326, y: 164 },
    { x: 226, y: 204 },
    { x: 288, y: 206 },
    { x: 146, y: 242 },
    { x: 364, y: 242 },
    { x: 206, y: 266 },
    { x: 306, y: 268 },
    { x: 256, y: 248 },
    { x: 256, y: 162 },
  ];
  for (const b of blossoms) {
    ctx.fillStyle = PALETTE.labelRed;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.warmAmber;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ivory;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 10, 0, Math.PI * 2);
    ctx.stroke();
  }

  return canvas;
}

function createLampLayerCanvas(): HTMLCanvasElement | null {
  const s = 512;
  const surface = createCanvas(s, s);
  if (!surface) return null;
  const { canvas, ctx } = surface;

  ctx.clearRect(0, 0, s, s);

  const cx = s * 0.5;

  // Soft warm painted halo behind the flame bowl
  const glow = ctx.createRadialGradient(cx, 178, 12, cx, 178, 148);
  glow.addColorStop(0, "rgba(242,230,208,0.85)");
  glow.addColorStop(0.28, "rgba(255,190,98,0.65)");
  glow.addColorStop(0.62, "rgba(255,138,43,0.28)");
  glow.addColorStop(1, "rgba(255,138,43,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, 178, 148, 0, Math.PI * 2);
  ctx.fill();

  // Brass pedestal base
  const brass = ctx.createLinearGradient(cx - 80, 0, cx + 80, 0);
  brass.addColorStop(0, "#7C5214");
  brass.addColorStop(0.32, PALETTE.gold);
  brass.addColorStop(0.55, PALETTE.warmAmber);
  brass.addColorStop(0.82, "#B37A22");
  brass.addColorStop(1, "#623E0E");

  ctx.fillStyle = brass;
  ctx.strokeStyle = PALETTE.soot;
  ctx.lineWidth = 3;

  // Stepped lotus foot
  ctx.beginPath();
  ctx.ellipse(cx, 480, 96, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - 64, 470);
  ctx.quadraticCurveTo(cx - 34, 424, cx - 18, 412);
  ctx.lineTo(cx + 18, 412);
  ctx.quadraticCurveTo(cx + 34, 424, cx + 64, 470);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Turned brass deepstambh stem with decorative collars
  ctx.fillRect(cx - 12, 240, 24, 176);
  ctx.strokeRect(cx - 12, 240, 24, 176);

  const rings = [276, 326, 376];
  for (const ry of rings) {
    ctx.beginPath();
    ctx.ellipse(cx, ry, 28, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.labelRed;
    ctx.beginPath();
    ctx.arc(cx, ry, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = brass;
  }

  // Ornate scalloped diya oil bowl
  ctx.beginPath();
  ctx.moveTo(cx - 88, 224);
  ctx.quadraticCurveTo(cx - 56, 266, cx, 266);
  ctx.quadraticCurveTo(cx + 56, 266, cx + 88, 224);
  ctx.quadraticCurveTo(cx, 206, cx - 88, 224);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Side spout lips
  ctx.beginPath();
  ctx.moveTo(cx - 82, 224);
  ctx.lineTo(cx - 104, 212);
  ctx.lineTo(cx - 72, 232);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 82, 224);
  ctx.lineTo(cx + 104, 212);
  ctx.lineTo(cx + 72, 232);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing golden oil surface inside bowl
  ctx.fillStyle = PALETTE.flame;
  ctx.beginPath();
  ctx.ellipse(cx, 222, 62, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dark wick stub
  ctx.fillStyle = PALETTE.soot;
  ctx.fillRect(cx - 4, 204, 8, 20);

  // Subtle painted flame base teardrop (3D GLSL flame shader layers above it)
  ctx.fillStyle = PALETTE.flame;
  ctx.beginPath();
  ctx.moveTo(cx, 132);
  ctx.quadraticCurveTo(cx + 28, 182, cx, 210);
  ctx.quadraticCurveTo(cx - 28, 182, cx, 132);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.ivory;
  ctx.beginPath();
  ctx.moveTo(cx, 158);
  ctx.quadraticCurveTo(cx + 12, 186, cx, 202);
  ctx.quadraticCurveTo(cx - 12, 186, cx, 158);
  ctx.closePath();
  ctx.fill();

  return canvas;
}

export function createCourtyardLayerTexture(
  layer: "floor" | "arch" | "tree" | "lamp"
): THREE.CanvasTexture {
  const key = `courtyard:${layer}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  let canvas: HTMLCanvasElement | null = null;
  if (layer === "floor") {
    canvas = createFloorLayerCanvas();
  } else if (layer === "arch") {
    canvas = createArchLayerCanvas();
  } else if (layer === "tree") {
    canvas = createTreeLayerCanvas();
  } else {
    canvas = createLampLayerCanvas();
  }

  if (!canvas) return createFallbackTexture();
  return finalizeTexture(key, canvas, false);
}

export function disposeTextureCache(): void {
  for (const tex of textureCache.values()) {
    tex.dispose();
  }
  textureCache.clear();
}
