interface WebkitWindow extends Window {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
}

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let isUnlocked = false;
let isSoundEnabled = false;

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function getAudioContextConstructor(): typeof AudioContext | null {
  if (!isBrowser()) return null;
  const win = window as WebkitWindow;
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

function ensureContext(): AudioContext | null {
  if (!isBrowser()) return null;
  if (audioCtx) return audioCtx;

  const AudioCtx = getAudioContextConstructor();
  if (!AudioCtx) return null;

  try {
    audioCtx = new AudioCtx();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = isSoundEnabled ? 0.72 : 0;
    masterGain.connect(audioCtx.destination);
    return audioCtx;
  } catch {
    return null;
  }
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 1.2);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

function canPlay(): { ctx: AudioContext; out: GainNode } | null {
  if (!isBrowser() || !isSoundEnabled || !isUnlocked) return null;
  if (!audioCtx || !masterGain) return null;
  if (audioCtx.state !== "running") return null;
  return { ctx: audioCtx, out: masterGain };
}

export function unlockSound(): void {
  const ctx = ensureContext();
  if (!ctx) return;

  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {
      // Ignore browser autoplay rejection until a later gesture.
    });
  }

  if (!isUnlocked) {
    try {
      const silent = ctx.createBuffer(1, 1, ctx.sampleRate);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // Ignore unlock buffer errors.
    }
    isUnlocked = true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  isSoundEnabled = enabled;
  if (!audioCtx || !masterGain) return;
  const now = audioCtx.currentTime;
  masterGain.gain.cancelScheduledValues(now);
  masterGain.gain.setValueAtTime(masterGain.gain.value, now);
  masterGain.gain.linearRampToValueAtTime(enabled ? 0.72 : 0, now + 0.04);
}

export function playLatchClick(): void {
  const active = canPlay();
  if (!active) return;
  const { ctx, out } = active;
  const now = ctx.currentTime;

  // Crisp brass snap noise burst
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.setValueAtTime(3400, now);
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.28, now + 0.003);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
  noise.connect(hp);
  hp.connect(noiseGain);
  noiseGain.connect(out);
  noise.start(now);
  noise.stop(now + 0.04);

  // Brass metallic transient ring
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(2480, now);
  osc.frequency.exponentialRampToValueAtTime(920, now + 0.045);
  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(0.0001, now);
  oscGain.gain.exponentialRampToValueAtTime(0.22, now + 0.002);
  oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
  osc.connect(oscGain);
  oscGain.connect(out);
  osc.start(now);
  osc.stop(now + 0.06);

  // Secondary brass catch release tick
  const tickTime = now + 0.038;
  const tickOsc = ctx.createOscillator();
  tickOsc.type = "sine";
  tickOsc.frequency.setValueAtTime(1650, tickTime);
  tickOsc.frequency.exponentialRampToValueAtTime(780, tickTime + 0.025);
  const tickGain = ctx.createGain();
  tickGain.gain.setValueAtTime(0.0001, tickTime);
  tickGain.gain.exponentialRampToValueAtTime(0.11, tickTime + 0.002);
  tickGain.gain.exponentialRampToValueAtTime(0.0001, tickTime + 0.03);
  tickOsc.connect(tickGain);
  tickGain.connect(out);
  tickOsc.start(tickTime);
  tickOsc.stop(tickTime + 0.035);
}

export function playWoodClack(intensity = 1): void {
  const active = canPlay();
  if (!active) return;
  const { ctx, out } = active;
  const now = ctx.currentTime;
  const level = Math.min(1.5, Math.max(0.15, intensity));

  const triggerHit = (time: number, amp: number, pitchScale: number): void => {
    // Filtered wood impact noise
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(480 * pitchScale, time);
    bp.frequency.exponentialRampToValueAtTime(220 * pitchScale, time + 0.09);
    bp.Q.setValueAtTime(2.8, time);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, time);
    nGain.gain.exponentialRampToValueAtTime(0.32 * amp, time + 0.004);
    nGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.095);
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(out);
    noise.start(time);
    noise.stop(time + 0.11);

    // Hollow wooden box resonance
    const body = ctx.createOscillator();
    body.type = "triangle";
    body.frequency.setValueAtTime(172 * pitchScale, time);
    body.frequency.exponentialRampToValueAtTime(86 * pitchScale, time + 0.12);
    const bGain = ctx.createGain();
    bGain.gain.setValueAtTime(0.0001, time);
    bGain.gain.exponentialRampToValueAtTime(0.34 * amp, time + 0.003);
    bGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);
    body.connect(bGain);
    bGain.connect(out);
    body.start(time);
    body.stop(time + 0.15);

    // Upper woody knock overtone
    const knock = ctx.createOscillator();
    knock.type = "sine";
    knock.frequency.setValueAtTime(345 * pitchScale, time);
    knock.frequency.exponentialRampToValueAtTime(205 * pitchScale, time + 0.065);
    const kGain = ctx.createGain();
    kGain.gain.setValueAtTime(0.0001, time);
    kGain.gain.exponentialRampToValueAtTime(0.16 * amp, time + 0.002);
    kGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.075);
    knock.connect(kGain);
    kGain.connect(out);
    knock.start(time);
    knock.stop(time + 0.08);
  };

  triggerHit(now, level, 1);
  // Soft physical rebound settle
  triggerHit(now + 0.068, level * 0.28, 1.14);
}

export function playPaperRustle(): void {
  const active = canPlay();
  if (!active) return;
  const { ctx, out } = active;
  const now = ctx.currentTime;

  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(920, now);
  bp.frequency.exponentialRampToValueAtTime(2450, now + 0.12);
  bp.frequency.exponentialRampToValueAtTime(1250, now + 0.34);
  bp.Q.setValueAtTime(1.5, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.13, now + 0.05);
  gain.gain.linearRampToValueAtTime(0.075, now + 0.14);
  gain.gain.linearRampToValueAtTime(0.11, now + 0.2);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

  noise.connect(bp);
  bp.connect(gain);
  gain.connect(out);
  noise.start(now, Math.random() * 0.4, 0.38);
  noise.stop(now + 0.4);
}

export function playFlameCrackle(): void {
  const active = canPlay();
  if (!active) return;
  const { ctx, out } = active;
  const now = ctx.currentTime;

  const pops = 2 + Math.floor(Math.random() * 2);
  for (let i = 0; i < pops; i++) {
    const start = now + i * (0.045 + Math.random() * 0.055);
    const dur = 0.008 + Math.random() * 0.012;
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);

    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(2600 + Math.random() * 2400, start);

    const gain = ctx.createGain();
    const peak = 0.045 + Math.random() * 0.04;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    noise.connect(hp);
    hp.connect(gain);
    gain.connect(out);
    noise.start(start, Math.random() * 0.6, dur + 0.01);
    noise.stop(start + dur + 0.015);
  }
}
