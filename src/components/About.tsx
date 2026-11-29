import { SKILLS } from '../lib/content';
import type { MutationState } from '../lib/mutation';

const ABOUT_TEXT =
  "I'm a B.Tech IT student at ABES Engineering College (2023–2027) who treats side projects like a lab — an AI security gate for resume screeners here, a stock trading simulator there, a distributed rate limiter and an offline-first collaborative Flutter app in between. Every build is an excuse to learn one layer deeper than the last.";

export function About({ state }: { state: MutationState; night?: boolean }) {
  return (
    <section id="about" className="hairline-t">
      <div className="mx-auto grid max-w-[1500px] gap-12 px-4 py-20 sm:px-8 md:py-28 lg:grid-cols-[220px_1fr]">
        <div className="reveal">
          <span className="label-mono">01 / About</span>
          <p className="mt-4 font-monoed text-[14px] leading-relaxed text-muted-warm">
            Education
            <br />
            <span className="accent">ABES Engineering College</span>
          </p>
          <p className="mt-3 font-monoed text-[14px] leading-relaxed text-muted-warm">
            Degree
            <br />
            <span className="text-[rgb(var(--ink))]">B.Tech IT (2023–2027)</span>
          </p>
          <p className="mt-3 font-monoed text-[14px] leading-relaxed text-muted-warm">
            Focus
            <br />
            <span className="accent">Full-Stack · Backend · Mobile</span>
          </p>
        </div>

        <div>
          <p data-clearzone className="reveal font-serifed text-[clamp(1.5rem,3.2vw,2.6rem)] leading-[1.25]">
            {ABOUT_TEXT}
          </p>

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
                <div className="mt-1 font-monoed text-[14px] uppercase tracking-[0.14em] text-muted-warm">{s.l}</div>
              </div>
            ))}
          </div>

            {/* technical skills */}
            <div className="reveal mt-16">
              <div className="mb-5 flex items-center justify-between">
                <span className="label-mono">Technical skills</span>
              </div>
              <div className="space-y-5">
                {SKILLS.map((s, i) => {
                  const width = Math.round(s.share * (0.85 + state.chaos * 0.3) * 2.4);
                  return (
                    <div key={s.name}>
                      <div className="mb-1.5 flex items-baseline justify-between gap-4">
                        <span className="font-serifed text-lg italic">{s.name}</span>
                        <span className="font-monoed text-[14px] uppercase tracking-[0.12em] text-muted-warm">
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
          </div>
        </div>
      </div>
    </section>
  );
}
