# Andliv Shukla, portfolio

A personal portfolio for a B.Tech IT student, built as a daylight proof sheet
with a living dot-wave hero. The page stays light by default, and a header
button swaps to a dark theme.

## What is real on the page

- **Seeded visit configuration**: mulberry32 PRNG over the visit number. The
  accent theme rotates per visit (signal, aqua, amber, volt, cobalt, mapped to
  Ultramarine, Pine, Ochre, Moss, Plum) and is applied before first paint so
  there is no flash of the old theme.
- **White or dark theme**: the header button swaps the paper ground for the
  near-black night ground with lighter accents. `?night=1` and `?night=0` pick
  a theme from the URL.
- **Visitor genome**: pointer moves, scrolls, clicks and keys feed an
  incremental FNV-1a hash and erode integrity. The live readout sits in a slim
  strip fixed to the bottom edge.
- **Integrity decay**: interactions chip at integrity; time erodes it over about
  seven minutes. Decay makes the wave dots jitter.
- **Burn ritual and fossil record**: burn scatters the wave, archives the visit
  (number, genome, integrity, mutation count, theme, date) to localStorage and
  offers rebirth as the next configuration.
- **Dot wave hero**: Three.js scene with 64 by 36 accent dots on a tilted plane
  at the right of the hero. Layered swells roll through the dots, the pointer
  tilts the field and makes a ripple, scroll lifts it into one peak and fades
  it, and burn blows the dots apart. On phones it sits above the hero copy.
  Reduced motion draws one still frame, and a WebGL failure hides the canvas.
- **Contact form**: sends through Web3Forms when `VITE_WEB3FORMS_KEY` is set.
  Without the key it shows an honest error and a Gmail compose link.
- **Résumé**: any PDF in `src/assets` becomes the download link, so a missing
  file hides the button instead of leading to a 404.
- **Sound**: short Web Audio stings for actions, unlocked on the first pointer
  press.

## Sections

Hero, About and technical skills, Selected work (expandable rows plus a case
study dialog), Experience and education, Contact, Footer with the burn ritual.
The genome readout is a slim strip fixed to the bottom edge; the page keeps
bottom padding so it never covers content.

## Structure

- `index.html`: metadata and a pre-paint script that sets the visit theme
- `src/lib/mutation.ts`: PRNG, visit counting, configuration, `forceMutation()`
- `src/lib/genome.ts`: entropy stream, FNV-1a genome, integrity decay, fossils
- `src/lib/genomeDrive.ts`: live values the canvas reads each frame
- `src/lib/audio.ts`: Web Audio stings
- `src/lib/content.ts`: all portfolio content and the accent themes
- `src/components/`: Header, Hero, About, Projects, Experience, Contact, Footer,
  GenomeCanvas (lazy chunk), GenomeHUD, Collapse, ResumeLink, Resume
- `src/hooks/useReveal.ts`, `src/hooks/useGlitch.ts`: scroll reveals and the
  dark-theme ticker glitch
- `DESIGN.md`: design system and 3D layer notes

## Run

```bash
npm install
npm run dev      # dev server
npm run build    # production build to dist/
```

Open the footer and press **Burn configuration** to archive this visit and
rebirth into the next one. **Theme** in the header or **Change theme** in the
footer moves to the next accent.

## Stack

Vite, React 19, Tailwind 3.4, Three.js. No backend, no database, no analytics.
State is per-browser in localStorage.
