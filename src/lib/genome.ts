/* The genome engine — the site's nervous system.
   Every visitor carries a mutagen: their pointer, scrolls and keystrokes
   feed an incremental FNV-1a hash (the "visitor genome", shown live on
   page) and slowly erode the configuration's integrity. When integrity
   dies, the configuration can be burned — archived to a fossil record
   and reborn as the next visit. */

export const GENOME_KEY = 'andliv.genome.v1';

/* Full erosion takes ~7 minutes of active presence; interactions chip in too. */
const DECAY_MS = 420_000;
const EVENT_HIT = 0.0016;
const FLOOR = 0.1;

export interface GenomeState {
  hash: number;
  entropy: number;
  integrity: number;
  bornAt: number;
  burning: boolean;
  burned: boolean;
  /* the visit this genome belongs to — a new visit is a new organism */
  v: number;
}

interface Fossil {
  v: number;
  g: string;
  i: number;
  e: number;
  t: string;
  d: number;
}

function fresh(visit = 0): GenomeState {
  return {
    hash: 0x811c9dc5,
    entropy: 0,
    integrity: 1,
    bornAt: Date.now(),
    burning: false,
    burned: false,
    v: visit,
  };
}

function load(): GenomeState {
  try {
    const raw = localStorage.getItem(GENOME_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<GenomeState>;
      if (typeof p.hash === 'number' && typeof p.integrity === 'number') {
        return { ...fresh(), ...p, burning: false };
      }
    }
  } catch {
    /* fresh genome */
  }
  return fresh();
}

let state: GenomeState = load();
let clock: number | null = null;
let lastTick = Date.now();

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function persist() {
  try {
    localStorage.setItem(GENOME_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable — the organism still lives for this session */
  }
}

/* incremental FNV-1a */
function fnv(h: number, s: string): number {
  let x = h >>> 0;
  for (let i = 0; i < s.length; i++) {
    x ^= s.charCodeAt(i);
    x = Math.imul(x, 16777619);
  }
  return x >>> 0;
}

export function genomeHex(s: GenomeState = state): string {
  return (s.hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
}

export function getGenome(): GenomeState {
  return state;
}

/* A genome belongs to one configuration. When the visit number changes
   (rebirth, mutate), the old genome — burned or not — is replaced by a
   fresh organism. */
export function resetGenomeForVisit(visit: number): void {
  if (state.v !== visit) {
    state = fresh(visit);
    persist();
    emit();
  }
}

export function subscribeGenome(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

/* One interaction = one mutation of the visitor genome + a chip of integrity. */
export function recordEvent(kind: string): void {
  if (state.burned) return;
  state = {
    ...state,
    hash: fnv(state.hash, `${kind}:${state.entropy}:${Date.now() & 0xffff}`),
    entropy: state.entropy + 1,
    integrity: Math.max(FLOOR, state.integrity - EVENT_HIT),
  };
  emit();
}

export function startGenomeClock(): () => void {
  if (clock !== null) return stopGenomeClock;
  lastTick = Date.now();
  clock = window.setInterval(() => {
    const now = Date.now();
    const dt = now - lastTick;
    lastTick = now;
    if (document.hidden || state.burned || state.burning) return;
    const next = state.integrity - dt / DECAY_MS;
    if (next <= FLOOR && state.integrity <= FLOOR) return;
    state = { ...state, integrity: Math.max(FLOOR, next) };
    emit();
  }, 1000);
  return stopGenomeClock;
}

function stopGenomeClock(): void {
  if (clock !== null) {
    window.clearInterval(clock);
    clock = null;
  }
}

export function beginBurn(): void {
  if (state.burning || state.burned) return;
  state = { ...state, burning: true };
  emit();
}

export function finishBurn(meta: { visit: number; theme: string }): Fossil[] {
  const fossil: Fossil = {
    v: meta.visit,
    g: genomeHex(),
    i: Math.round(state.integrity * 100),
    e: state.entropy,
    t: meta.theme,
    d: Date.now(),
  };
  const fossils = [fossil, ...readFossils()].slice(0, 12);
  try {
    localStorage.setItem(`${GENOME_KEY}.fossils`, JSON.stringify(fossils));
  } catch {
    /* ignore */
  }
  state = { ...state, burning: false, burned: true, integrity: 0 };
  persist();
  emit();
  return fossils;
}

export function readFossils(): Fossil[] {
  try {
    const raw = localStorage.getItem(`${GENOME_KEY}.fossils`);
    if (raw) return JSON.parse(raw) as Fossil[];
  } catch {
    /* ignore */
  }
  return [];
}

/* Between 23:00 and 06:00 the page misbehaves: leetspeak glitch words, a
   denser scanline veil and flickering labels. A reference to sites that only
   break at night. `?night=1` and `?night=0` force it on or off, so the mode
   can be seen (and checked) at any hour. */
export function isNightCorrupt(now = new Date()): boolean {
  try {
    const forced = new URLSearchParams(window.location.search).get('night');
    if (forced === '1') return true;
    if (forced === '0') return false;
  } catch {
    /* no window — fall through to the clock */
  }
  const h = now.getHours();
  return h >= 23 || h < 6;
}


