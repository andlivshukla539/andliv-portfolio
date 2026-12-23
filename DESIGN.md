# Design notes

**Concept:** a clean proof sheet with a living 3D organism behind it. The site
is a daylight engineering sheet where every claim is dated, checked and
linked, and the Three.js genome keeps moving across it.

**Stack:** the existing project stack (Vite, React 19, Tailwind 3.4,
Three.js). No new dependencies.

## System

- Ground: paper `#f2f2ee`; raised sheet `#fbfbf8`.
- Ink: `#101210`; muted text: `#666a61`.
- Accent: `#1f33ff` ultramarine, rotates per visit with four AA-safe
  alternatives (Pine `#0b6e58`, Ochre `#a34a00`, Moss `#4d6b00`, Plum
  `#6f2da8`). White is the default theme. The header button swaps to the dark
  theme (`?night=1` also opens it, `?night=0` forces white).
- Highlight: `#ffe94a` with dark ink text, used on the case-study metric badge.
- Type: Archivo (display and UI) with IBM Plex Mono for numbers and metadata.
- Grid: 1320 px max, 20 px page padding on small screens and 40 px on desktop.
- Shape: 6 px controls, 14 px panels.
- Motion: one ease `cubic-bezier(0.22, 1, 0.36, 1)`. Hover 160 ms, press
  scale 0.97 at 140 ms, reveals 500 ms with a 10 px rise. No looping motion in
  the DOM. Under reduced motion, all motion is off.

## The 3D layer

- One fixed full-viewport Three.js canvas behind the content.
- The scene is a wide field of about 2,000 accent dots that form a calm 3D
  wave. The wave rolls in layered swells, tilts with the pointer, and the pointer makes a
  ripple where it crosses the wave. Integrity drops make the dots shiver.
- On wide screens the wave sits in the right half of the hero and fades back
  as you scroll into dense text. On phones it sits above the hero at a
  smaller scale. Scrolling through the hero lifts the wave into one peak.
- Burning blows the dots apart and fades them out, matching the burn ritual.

## Kept mechanics (wired, not decorative)

- Seeded visit configuration: accent theme and formation rotate per visit.
- Visitor genome: pointer, scroll, click and key events feed the hash and erode
  integrity, shown in a slim strip fixed to the bottom edge. The page keeps
  bottom padding, so the strip never covers content.
- Dark theme: the wave dots read the live CSS accent, so they use the lighter
  dark-theme accent.
- Burn ritual: archives the visit to the fossil record and loads the next
  configuration.
- Contact form: Web3Forms when `VITE_WEB3FORMS_KEY` is set, honest error with
  a Gmail compose link when it is not.
- Email links: open Gmail compose in a new tab, because a `mailto:` link opens
  a dead "select an app" dialog on PCs with no mail app set.

## Notes

- The status tape under the hero is static and scrolls horizontally only when
  it does not fit. No marquee loop.
