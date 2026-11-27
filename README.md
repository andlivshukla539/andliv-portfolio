# andliv.shukla/GENOME — a portfolio with a genome

A personal portfolio that behaves like a living organism. Every visit is a
**configuration** that has never existed before (seeded mutation: accent theme,
hero layout, project order, greeting, particle formation). Every visitor is a
**mutagen**: their cursor, scrolls and keystrokes feed a live FNV-1a hash — the
*visitor genome*, shown on screen in real time — while slowly eroding the
configuration's **integrity**. Words rot, particles tear out of formation,
scanline corruption rises. When the configuration has had its life, you can
**burn it**: the genome explodes, the configuration is archived to a fossil
record, and rebirth loads the next one. Between 23:00 and 06:00 the site enters
**night-corrupt** mode — glitching leetspeak, jitter, flicker.

## Goal

Demonstrate full-stack and systems-engineering skills *through the site itself*:
the mutation engine (seeded PRNG + localStorage), the genome entropy stream,
the integrity decay model, the token-bucket rate limiter on the contact form
(the same algorithm family as the TrafficShield project), and the console-style
boot log are all working code, not decoration.

## Signature mechanics

- **Seeded mutation** — mulberry32 PRNG over the visit number: theme (signal /
  aqua / amber / volt), hero layout (left / center / split), project order,
  greeting, chaos factor, particle formation (helix / knot / lattice). Applied
  pre-paint so there is no flash of the previous configuration.
- **Visitor genome** — every pointer move, scroll, click and keystroke mutates
  an incremental FNV-1a hash, displayed live in the hero, the organism section
  and the corner HUD, next to an integrity meter.
- **Integrity decay** — interactions chip at integrity; time erodes it fully in
  ~7 minutes of presence. Decay drives word erosion (seeded shuffle), particle
  scatter, and a scanline corruption veil.
- **Burn ritual & fossil record** — burn explodes the particle genome, archives
  the configuration (visit #, genome, integrity, mutation count, theme, date)
  and offers rebirth into the next configuration. Fossils persist across visits.
- **Generations** — every 6 visits the organism evolves to a new generation.
- **Night corrupt** — 23:00–06:00 local: leetspeak glitch words, page jitter,
  flicker, heavier veil.
- **Three.js genome canvas** — 2,400-point particle organism (double helix with
  rungs, torus knot, or lattice per configuration) that morphs toward a
  scattered cloud with scroll, tears apart as integrity falls, and explodes on
  burn. Portrait-aware camera, reduced-motion still frame, WebGL-failure safe.

## Structure

- `index.html` — pre-paint inline script applies the visit's theme + formation
- `src/lib/mutation.ts` — mulberry32 PRNG, visit counting, configuration, `forceMutation()`
- `src/lib/genome.ts` — entropy stream, FNV-1a genome, integrity decay, fossils, night window
- `src/lib/ratelimit.ts` — token bucket: 3 messages, 1 token per 20s refill
- `src/lib/audio.ts` — the sonic genome: a generative Web Audio soundscape
  (detuned drone + breath noise with slow LFOs) whose mood tracks genome
  integrity and night-corrupt mode; ritual stings for mutate / burn / rebirth;
  console keystroke clacks; hover/confirm/error ticks; footer sound switch
- `src/lib/content.ts` — all portfolio content (projects, experience, skills)
- `src/components/` — Header, Hero (3 layout variants), About (word erosion),
  Projects (typographic stream + cursor-follow preview + case-study modal),
  Experience, Contact, Footer (burn ritual entry), GenomeCanvas, GenomeHUD, Collapse
- `src/hooks/useReveal.ts` — IntersectionObserver scroll reveals
- `src/hooks/useGlitch.ts` — night-corrupt leetspeak flicker

## Run

```bash
npm install
npm run dev      # dev server
npm run build    # production build -> dist/
```

Click **burn configuration** (footer) to archive this configuration and rebirth
into the next. Click **mutate** (header/footer) to skip straight to the next
configuration.

## Techniques

Seeded deterministic mutation · incremental FNV-1a entropy hashing ·
integrity-driven content erosion · Three.js particle formation with
scroll-morph, decay scatter and explosion · pre-paint theme application ·
token-bucket rate limiting · randomized-delay console typing · cursor-follow
floating preview (lerped rAF loop) · text-slide hover links · scroll reveals
gated behind a JS flag (content never hidden without JS) · leetspeak glitch
with localStorage-free session timing · full `prefers-reduced-motion` support ·
375/768/1024/1440 responsive.
