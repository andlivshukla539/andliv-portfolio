import { EXPERIENCE } from '../lib/content';

export function Experience() {
  return (
    <section id="experience" className="hairline-t">
      <div className="mx-auto grid max-w-[1500px] gap-12 px-4 py-20 sm:px-8 md:py-28 lg:grid-cols-[220px_1fr]">
        <div className="reveal">
          <span className="label-mono">03 / Experience</span>
          <p className="mt-4 font-monoed text-[11px] leading-relaxed text-muted-warm">
            simulations, cohorts
            <br />& leadership
          </p>
        </div>

        <ol data-clearzone className="hairline-t">
          {EXPERIENCE.map((e, i) => (
            <li key={e.org} className="reveal hairline-b grid gap-3 py-7 md:grid-cols-[150px_1fr] md:gap-8 md:py-9">
              <span className="font-monoed text-[11px] uppercase tracking-[0.12em] text-muted-warm">
                {String(i + 1).padStart(2, '0')} · {e.period}
              </span>
              <div>
                <h3 className="font-serifed text-2xl italic leading-tight md:text-3xl">{e.org}</h3>
                <p className="mt-1 font-monoed text-[11px] uppercase tracking-[0.12em]">
                  <span className="accent">{e.role}</span>
                  <span className="text-muted-warm"> — {e.kind}</span>
                </p>
                <ul className="mt-4 max-w-2xl space-y-1.5">
                  {e.lines.map((l, j) => (
                    <li key={j} className="flex gap-3 font-serifed text-[16px] leading-relaxed text-[rgb(var(--ink)/0.85)]">
                      <span className="accent mt-[3px] font-monoed text-[10px]">→</span>
                      {l}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
