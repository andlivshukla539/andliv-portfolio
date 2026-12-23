import { PROFILE, TICKER_ITEMS, emailLink } from '../lib/content';
import { useGlitch } from '../hooks/useGlitch';
import { tick } from '../lib/audio';
import { ResumeLink } from './ResumeLink';

/* Decorative status-tape words dissolve into leetspeak during the night
   window; name, role and contact text never glitch. */
function TickerWord({ text, active }: { text: string; active: boolean }) {
  const out = useGlitch(text, active);
  return <>{out}</>;
}

export function Hero({ night = false }: { night?: boolean }) {
  return (
    <section id="top" className="flex min-h-[100dvh] flex-col justify-between pt-[120px] md:pt-16">
      <div className="mx-auto flex w-full max-w-[1320px] flex-1 items-center px-5 py-10 sm:px-10 lg:py-14">
        <div className="max-w-[820px]" data-clearzone>
          <p className="flex items-center gap-2 text-[13px] text-[rgb(var(--muted))]">
            <span className="inline-block h-[7px] w-[7px] rounded-full accent-bg" aria-hidden="true" />
            Open to internships and 2027 new-grad roles
          </p>

          <h1 className="mt-5 font-display text-[clamp(3.6rem,10.6vw,9.25rem)] font-extrabold uppercase leading-[0.84] tracking-[-0.045em]">
            Andliv
            <br />
            Shukla
          </h1>

          <p className="mt-7 max-w-[48ch] text-[clamp(1.05rem,1.5vw,1.25rem)] leading-[1.5] text-[rgb(var(--ink)/0.86)]">
            B.Tech IT student at ABES Engineering College, Ghaziabad. I build full-stack web apps,
            backend systems, AI security gates and mobile apps, and I ship them in public.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-3">
            <a
              href={emailLink()}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
              onClick={() => tick(1500)}
            >
              Email me
            </a>
            <ResumeLink className="btn btn-secondary">Download resume</ResumeLink>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="ml-1 inline-flex min-h-[24px] items-center text-[14px] font-medium text-[rgb(var(--muted))] underline-offset-4 transition-colors duration-200 hover:text-[rgb(var(--ink))] hover:underline"
            >
              GitHub
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[24px] items-center text-[14px] font-medium text-[rgb(var(--muted))] underline-offset-4 transition-colors duration-200 hover:text-[rgb(var(--ink))] hover:underline"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>

      {/* status tape */}
      <div className="border-t border-[rgb(var(--ink)/0.1)]">
        <div className="no-scrollbar mx-auto flex max-w-[1320px] items-center gap-6 overflow-x-auto px-5 py-3.5 font-mono text-[11px] text-[rgb(var(--muted))] sm:px-10">
          {TICKER_ITEMS.map((t, i) => (
            <span key={i} className="flex shrink-0 items-center gap-3 whitespace-nowrap">
              {i > 0 && (
                <span className="inline-block h-[5px] w-[5px] accent-bg" aria-hidden="true" />
              )}
              <TickerWord text={t} active={night} />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
