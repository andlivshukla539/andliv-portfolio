import { THEMES, PROJECTS, VISIT_LINES, type Theme, type VariantName } from './content';

export const MUTATION_KEY = 'andliv.mutation.v1';

/* Deterministic PRNG so every visit number maps to one exact,
   reproducible configuration — same visit, same page. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface MutationState {
  visitNumber: number;
  seed: number;
  seedHex: string;
  theme: Theme;
  variant: VariantName;
  projectOrder: number[];
  greeting: string;
  /* 0..1 decorative scatter amount for this configuration */
  chaos: number;
  /* every GEN visits the organism evolves into a new generation */
  generation: number;
  /* particle formation for this configuration's 3D genome */
  formation: 'helix' | 'knot' | 'lattice';
}

export const GEN_LENGTH = 6;

export function readVisitCount(): number {
  try {
    const raw = localStorage.getItem(MUTATION_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { count?: number };
    return typeof parsed.count === 'number' && parsed.count >= 0 ? parsed.count : 0;
  } catch {
    return 0;
  }
}

export function computeState(visitNumber: number): MutationState {
  const seed = visitNumber * 2654435761 + 97;
  const rnd = mulberry32(seed);
  /* visit 1 lands on the default theme, then the accent rotates */
  const theme = THEMES[(visitNumber - 1) % THEMES.length];

  const variants: VariantName[] = ['left', 'center', 'split'];
  const variant = variants[Math.floor(rnd() * variants.length)];

  // Fisher–Yates with the seeded rng
  const order = PROJECTS.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  const greeting = VISIT_LINES[Math.floor(rnd() * VISIT_LINES.length)];
  const chaos = 0.35 + rnd() * 0.65;
  /* formation cycles deterministically with the visit number — the
     pre-paint script in index.html must be able to derive the same one */
  const formations = ['helix', 'knot', 'lattice'] as const;
  const formation = formations[(visitNumber - 1) % formations.length];

  return {
    visitNumber,
    seed,
    seedHex: (seed >>> 0).toString(16).toUpperCase().padStart(8, '0'),
    theme,
    variant,
    projectOrder: order,
    greeting,
    chaos,
    generation: Math.ceil(visitNumber / GEN_LENGTH),
    formation,
  };
}

/* Called once on app boot: counts this visit and persists it. */
export function initMutation(): MutationState {
  const visitNumber = readVisitCount() + 1;
  try {
    localStorage.setItem(MUTATION_KEY, JSON.stringify({ count: visitNumber }));
  } catch {
    /* storage unavailable — the page still renders, just won't count */
  }
  return computeState(visitNumber);
}

/* Force the next configuration: bump the counter and reload. */
export function forceMutation(): void {
  const next = readVisitCount() + 1;
  try {
    localStorage.setItem(MUTATION_KEY, JSON.stringify({ count: next }));
  } catch {
    /* ignore */
  }
  window.location.reload();
}

/* Theme colours live in index.css so night mode can swap them without
   inline overrides. React only sets the theme name, same as the pre-paint
   script in index.html. */
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme.name;
}
