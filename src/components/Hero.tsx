import { PROFILE, TICKER_ITEMS, type Project } from '../lib/content';
import type { MutationState } from '../lib/mutation';
import { useGlitch } from '../hooks/useGlitch';

interface HeroProps {
  state: MutationState;
  projects: Project[];
  night?: boolean;
}

/* decorative ticker words dissolve into leetspeak during the night window;
   clear-zone text (name, role, contact) never glitches */
function TickerWord({ text, active }: { text: string; active: boolean }) {
  const out = useGlitch(text, active);
  return <>{out}</>;
}

export function Hero({ state, projects, night = false }: HeroProps) {
  const featured = projects[0];
  const v = state.variant;

  return (
    <section id="top" className="scanlines relative flex min-h-[100dvh] flex-col justify-between overflow-hidden pt-28 md:pt-14">
      <div className="mx-auto w-full max-w-[1500px] px-4 sm:px-8">
        {/* role & location bar */}
        <div className="hairline-b flex flex-wrap items-center justify-between gap-2 pb-4 pt-6 font-monoed text-[14px] uppercase tracking-[0.14em] text-muted-warm">
          <span>full-stack · ai security · cross-platform mobile</span>
          <span className="accent">b.tech it · 2023–2027</span>
        </div>

        {/* massive display name — arrangement permutates */}
        <div
          className={
            v === 'center'
              ? 'flex flex-col items-center py-14 text-center sm:py-20'
              : v === 'split'
                ? 'grid gap-10 py-14 sm:py-20 lg:grid-cols-[1fr_300px] lg:items-end'
                : 'flex flex-col items-start py-14 sm:py-20'
          }
        >
          <h1 data-clearzone className="font-display font-semibold uppercase leading-[0.86] tracking-[-0.02em]">
            <span className="block text-[clamp(3.4rem,13vw,12.5rem)]">Andliv</span>
            <span
              className={`block text-[clamp(3.4rem,13vw,12.5rem)] ${v === 'split' ? 'text-[rgb(var(--accent-rgb))]' : 'text-[rgb(var(--ink))]'}`}
            >
              Shukla
            </span>
          </h1>

          <div data-clearzone className={v === 'center' ? 'mt-10 max-w-xl' : v === 'split' ? 'lg:pb-4 lg:text-left' : 'mt-10 max-w-xl'}>
            <p className="font-serifed text-[clamp(1.15rem,2.2vw,1.6rem)] leading-snug text-[rgb(var(--ink))]">
              {PROFILE.tagline} AI security gates, trading simulators, distributed rate limiters,
              offline-first mobile apps — <em className="accent not-italic">shipped, not just started.</em>
            </p>
          </div>
        </div>
      </div>

      {/* bottom meta strip */}
      <div className="hairline-t">
        <div className="mx-auto grid max-w-[1500px] grid-cols-2 gap-4 px-4 py-4 font-monoed text-[14px] uppercase tracking-[0.14em] text-muted-warm sm:grid-cols-4 sm:px-8">
          <span>loc — {PROFILE.location}</span>
          <span>
            featured — <span className="accent">{featured.ticker}</span> {featured.title}
          </span>
          <span className="hidden sm:block">
            b.tech it — class of <span className="text-[rgb(var(--ink))]">2027</span>
          </span>
          <span className="text-right">
            theme — <span className="accent">{state.theme.label}</span>
          </span>
        </div>
        {/* ticker */}
        <div className="hairline-t overflow-hidden py-2" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((k) => (
              <span key={k} className="flex shrink-0 items-center">
                {TICKER_ITEMS.map((t, i) => (
                  <span key={i} className="flex items-center font-monoed text-[14px] uppercase tracking-[0.18em] text-muted-warm">
                    <span className="px-6">
                      <TickerWord text={t} active={night} />
                    </span>
                    <span className="accent">✦</span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
