/* The sonic genome — optimized Web Audio engine with shared pink noise,
   procedural stereo reverb, sample-accurate scheduling, and click-free
   envelopes. Every entry point is fail-safe and preserves the original API. */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let reverbSend: GainNode | null = null;
let pinkNoiseBuf: AudioBuffer | null = null;
let enabled = true;

const PREFS_KEY = 'andliv.audio.v1';

/* ---------- preference ---------- */

export function loadAudioPref(): boolean {
  // Always enabled — clear any stale 'off' pref from previous visits
  enabled = true;
  try {
    localStorage.removeItem(PREFS_KEY);
  } catch {
    /* ignore */
  }
  return enabled;
}

export function setAudioEnabled(on: boolean): void {
  enabled = on;
  try {
    localStorage.setItem(PREFS_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
  if (master && ctx) {
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setTargetAtTime(on ? 1 : 0, t, 0.08);
  }
  if (!on) stopAmbient();
}

export function isAudioEnabled(): boolean {
  return enabled;
}

/* ---------- shared buffers & space ---------- */

/* Paul Kellet's pink noise filter — warmer and more organic than white noise. */
function buildPinkNoise(ac: AudioContext, seconds = 3): AudioBuffer {
  const len = Math.floor(ac.sampleRate * seconds);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const out = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
  }
  return buf;
}

/* Lightweight procedural stereo impulse response for subtle atmospheric depth. */
function buildReverbIR(ac: AudioContext, duration = 2.2, decay = 2.8): AudioBuffer {
  const len = Math.floor(ac.sampleRate * duration);
  const ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, decay);
      data[i] = (Math.random() * 2 - 1) * env;
    }
  }
  return ir;
}

/* ---------- context ---------- */

function ensureCtx(): AudioContext | null {
  if (!enabled) return null;
  try {
    if (!ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AudioCtx();

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -20;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.005;
      comp.release.value = 0.15;

      master = ctx.createGain();
      master.gain.value = enabled ? 1 : 0;

      /* Warm damped reverb bus */
      const convolver = ctx.createConvolver();
      convolver.buffer = buildReverbIR(ctx);
      const reverbFilter = ctx.createBiquadFilter();
      reverbFilter.type = 'lowpass';
      reverbFilter.frequency.value = 2400;

      reverbSend = ctx.createGain();
      reverbSend.gain.value = 0.35;
      reverbSend.connect(convolver).connect(reverbFilter).connect(master);

      master.connect(comp).connect(ctx.destination);
      pinkNoiseBuf = buildPinkNoise(ctx, 3);
    }

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    return ctx;
  } catch {
    return null;
  }
}

export function unlockAudio(): void {
  ensureCtx();
}

export function setAudioSleep(sleep: boolean): void {
  if (!ctx) return;
  try {
    if (sleep) void ctx.suspend();
    else if (enabled) void ctx.resume();
  } catch {
    /* ignore */
  }
}

/* ---------- primitives ---------- */

interface ToneOpts {
  freq: number;
  dur: number;
  gain?: number;
  type?: OscillatorType;
  slideTo?: number;
  slideMs?: number;
  delay?: number;   // seconds from now (sample-accurate)
  attack?: number;  // seconds, prevents click
  reverb?: number;  // 0..1 wet send
  pan?: number;     // -1..1
}

function tone({
  freq,
  dur,
  gain = 0.03,
  type = 'sine',
  slideTo,
  slideMs = 120,
  delay = 0,
  attack = 0.006,
  reverb = 0,
  pan = 0,
}: ToneOpts): void {
  const ac = ensureCtx();
  if (!ac || ac.state !== 'running' || !master) return;
  try {
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);

    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t0 + slideMs / 1000);
    }

    /* Click-free envelope */
    const atk = Math.min(attack, dur * 0.4);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    let out: AudioNode = g;
    if (pan !== 0 && typeof ac.createStereoPanner === 'function') {
      const panner = ac.createStereoPanner();
      panner.pan.setValueAtTime(pan, t0);
      g.connect(panner);
      out = panner;
    }

    osc.connect(g);
    out.connect(master);

    if (reverb > 0 && reverbSend) {
      const wet = ac.createGain();
      wet.gain.setValueAtTime(reverb, t0);
      out.connect(wet).connect(reverbSend);
    }

    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch {
    /* ignore */
  }
}

function noiseBurst(
  dur: number,
  gain: number,
  filterFreq: number,
  type: BiquadFilterType = 'lowpass',
  slideTo?: number,
  delay = 0,
  reverb = 0
): void {
  const ac = ensureCtx();
  if (!ac || ac.state !== 'running' || !master || !pinkNoiseBuf) return;
  try {
    const t0 = ac.currentTime + delay;
    const src = ac.createBufferSource();
    src.buffer = pinkNoiseBuf;
    src.loop = true;

    const filter = ac.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(filterFreq, t0);
    if (slideTo) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    }
    filter.Q.value = 0.8;

    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.01, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(filter).connect(g).connect(master);
    if (reverb > 0 && reverbSend) {
      const wet = ac.createGain();
      wet.gain.setValueAtTime(reverb, t0);
      g.connect(wet).connect(reverbSend);
    }

    /* Randomize offset so repeated bursts never sound identical */
    const offset = Math.random() * Math.max(0.1, pinkNoiseBuf.duration - 0.1);
    src.start(t0, offset);
    src.stop(t0 + dur + 0.05);
  } catch {
    /* ignore */
  }
}

/* ---------- existing API (unchanged signatures) ---------- */

export function tick(freq = 1900, dur = 0.045, gain = 0.024): void {
  tone({ freq, dur, gain, type: 'triangle', attack: 0.003 });
}

export function confirmChord(): void {
  tone({ freq: 1568, dur: 0.14, gain: 0.028, type: 'triangle', reverb: 0.35, pan: -0.2 });
  tone({ freq: 2093, dur: 0.22, gain: 0.025, type: 'triangle', delay: 0.08, reverb: 0.45, pan: 0.2 });
}

export function errorBuzz(): void {
  tone({ freq: 220, dur: 0.2, gain: 0.038, type: 'sawtooth', slideTo: 185, slideMs: 180 });
  noiseBurst(0.18, 0.03, 500, 'lowpass', 180);
}

/* ---------- sonic genome: ambient (disabled — interaction sounds only) ---------- */

interface Mood {
  integrity: number;
  night: boolean;
}

export function startAmbient(): void { /* disabled */ }
export function stopAmbient(): void { /* disabled */ }

export function setMood(_mood: Mood): void { /* no ambient to update */ }

/* ---------- ritual stings ---------- */

export function mutateSting(): void {
  tone({ freq: 880, dur: 0.34, gain: 0.032, type: 'sawtooth', slideTo: 110, slideMs: 300, reverb: 0.3 });
  tone({ freq: 1760, dur: 0.08, gain: 0.018, type: 'triangle', delay: 0.3, reverb: 0.4 });
  noiseBurst(0.28, 0.025, 2800, 'highpass', 900, 0, 0.25);
}

export function burnRumble(): void {
  tone({ freq: 95, dur: 1.5, gain: 0.075, type: 'sine', slideTo: 26, slideMs: 1300, attack: 0.02 });
  noiseBurst(1.65, 0.07, 1800, 'lowpass', 110, 0, 0.4);
  tone({ freq: 220, dur: 0.22, gain: 0.035, type: 'sawtooth', slideTo: 170, slideMs: 200, delay: 1.45 });
  noiseBurst(0.18, 0.025, 450, 'lowpass', 150, 1.45);
}

/* Lush major-9th arpeggio into reverb. */
export function rebirthChime(): void {
  const notes = [523.25, 659.25, 783.99, 987.77, 1174.66]; // C5 E5 G5 B5 D6
  notes.forEach((freq, i) => {
    const pan = -0.4 + i * 0.2;
    tone({
      freq,
      dur: 0.9,
      gain: 0.022,
      type: 'triangle',
      delay: i * 0.095,
      attack: 0.015,
      reverb: 0.7,
      pan,
    });
  });
}

/* Crisp mechanical/terminal keystroke — short filtered noise click + soft body. */
let lastClack = 0;
export function keyClack(): void {
  const now = performance.now();
  if (now - lastClack < 45) return;
  lastClack = now;
  noiseBurst(0.018, 0.028, 2200 + Math.random() * 700, 'bandpass');
  tone({ freq: 320 + Math.random() * 80, dur: 0.015, gain: 0.01, type: 'triangle', attack: 0.002 });
}

let warned = false;
export function integrityWarning(level: number): void {
  if (warned || level > 0.25) return;
  warned = true;
  tone({ freq: 440, dur: 0.45, gain: 0.028, type: 'triangle', slideTo: 415, slideMs: 360, reverb: 0.4 });
  tone({ freq: 415, dur: 0.6, gain: 0.024, type: 'triangle', slideTo: 392, slideMs: 450, delay: 0.38, reverb: 0.5 });
}

export function resetIntegrityWarning(): void {
  warned = false;
}
