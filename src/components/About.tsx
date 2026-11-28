import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { SKILLS } from '../lib/content';
import { mulberry32 } from '../lib/mutation';
import { subscribeGenome, getGenome, genomeHex } from '../lib/genome';
import { useGlitch } from '../hooks/useGlitch';
import type { MutationState } from '../lib/mutation';

const ABOUT_TEXT =
  "I'm a B.Tech IT student at ABES Engineering College (2023–2027) who treats side projects like a lab — a stock trading simulator with AI insights here, a distributed rate limiter there, and an offline-first collaborative Flutter app in between. Every build is an excuse to learn one layer deeper than the last.";

/* Words erode as integrity falls — your presence is literally wearing
   the page down. Erosion order is seeded so it looks organic but stable. */
function useErodedWords(text: string, seed: number) {
  const words = useMemo(() => text.split(' '), []);
  const order = useMemo(() => {
    const rnd = mulberry32(seed ^ 0x5bd1e995);
    return words.map((_, i) => [rnd(), i] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  }, [words, seed]);

  const genome = useSyncExternalStore(subscribeGenome, getGenome);
  const [erodedCount, setErodedCount] = useState(0);
  const raf = useRef(0);

  useEffect(() => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      setErodedCount(Math.floor((1 - genome.integrity) * words.length * 0.85));
    });
    return () => cancelAnimationFrame(raf.current);
  }, [genome.integrity, words.length]);

  const eroded = useMemo(() => {
    const set = new Set(order.slice(0, erodedCount));
    return set;
  }, [order, erodedCount]);

  return { words, eroded, integrity: genome.integrity };
}

function ErodingParagraph({ text, seed }: { text: string; seed: number }) {
  const { words, eroded } = useErodedWords(text, seed);
  return (
    <p data-clearzone className="reveal font-serifed text-[clamp(1.5rem,3.2vw,2.6rem)] leading-[1.25]">
      {words.map((w, i) => (
        <span
          key={i}
          className="inline-block transition-opacity duration-700"
          style={{ opacity: eroded.has(i) ? 0.13 : 1 }}
        >
          {w}
          {i < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </p>
  );
}

export function About({ state, night }: { state: MutationState; night: boolean }) {
  const genome = useSyncExternalStore(subscribeGenome, getGenome);
  const glitchOrg = useGlitch('Organism', night);

  return (
    <section id="about" className="hairline-t">
      <div className="mx-auto grid max-w-[1500px] gap-12 px-4 py-20 sm:px-8 md:py-28 lg:grid-cols-[220px_1fr]">
        <div className="reveal">
          <span className="label-mono">01 / {glitchOrg}</span>
          <p className="mt-4 font-monoed text-[11px] leading-relaxed text-muted-warm">
            your genome
            <br />
            <span className="accent">0x{genomeHex(genome)}</span>
          </p>
          <p className="mt-3 font-monoed text-[11px] leading-relaxed text-muted-warm">
            integrity consumed
            <br />
            <span className="accent">{Math.round((1 - genome.integrity) * 100)}%</span> by your visit
          </p>
          <p className="mt-3 font-monoed text-[11px] leading-relaxed text-muted-warm">
            formation
            <br />
            <span className="accent">{state.formation}</span> · chaos {state.chaos.toFixed(3)}
          </p>
        </div>

        <div>
          <ErodingParagraph key={state.visitNumber} text={ABOUT_TEXT} seed={state.seed} />

          <div className="reveal mt-14 grid gap-10 sm:grid-cols-3">
            {[
              { n: '4', l: 'featured projects built' },
              { n: '5', l: 'rate-limiting algorithms engineered' },
              { n: '2027', l: 'b.tech it · abes engineering college' },
            ].map((s) => (
              <div key={s.l} className="hairline-t pt-4">
                <div className="font-display text-4xl font-semibold">
                  <span className="accent">{s.n}</span>
                </div>
                <div className="mt-1 font-monoed text-[10px] uppercase tracking-[0.14em] text-muted-warm">{s.l}</div>
              </div>
            ))}
          </div>

          {/* skill allocation */}
          <div className="reveal mt-16">
            <div className="mb-5 flex items-center justify-between">
              <span className="label-mono">Stack allocation — this configuration</span>
              <span className="font-monoed text-[10px] uppercase tracking-[0.14em] text-muted-warm">
                seed 0x{state.seedHex}
              </span>
            </div>
            <div className="space-y-5">
              {SKILLS.map((s, i) => {
                const width = Math.round(s.share * (0.85 + state.chaos * 0.3) * 2.4);
                return (
                  <div key={s.name}>
                    <div className="mb-1.5 flex items-baseline justify-between gap-4">
                      <span className="font-serifed text-lg italic">{s.name}</span>
                      <span className="font-monoed text-[10px] uppercase tracking-[0.12em] text-muted-warm">
                        {s.items.join(' · ')}
                      </span>
                    </div>
                    <div className="h-px w-full bg-[rgb(var(--ink)/0.12)]">
                      <div
                        className="accent-bg h-px transition-[width] duration-1000 ease-out"
                        style={{ width: `${Math.min(100, width)}%`, transitionDelay: `${i * 90}ms` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 font-monoed text-[10px] uppercase tracking-[0.12em] text-muted-warm">
              * allocation drifts slightly every visit — so does this portfolio
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
