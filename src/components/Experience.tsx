import { EXPERIENCE } from '../lib/content';

export function Experience() {
  return (
    <section id="experience" className="border-t border-[rgb(var(--ink)/0.1)]">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-20 sm:px-10 md:py-28 lg:grid-cols-12 lg:gap-12">
        <div className="reveal lg:col-span-4">
          <h2 className="font-display text-[clamp(2rem,4.5vw,3.25rem)] font-bold leading-[1] tracking-[-0.03em]">
            Experience
          </h2>
          <p className="mt-4 max-w-[34ch] text-[15px] leading-[1.55] text-[rgb(var(--muted))]">
            Education, plus three software and data virtual experience programs. No internships yet.
          </p>
        </div>

        <ol className="reveal border-t border-[rgb(var(--ink)/0.12)] lg:col-span-8" data-clearzone>
          {EXPERIENCE.map((e) => (
            <li
              key={e.org}
              className="grid gap-2 border-b border-[rgb(var(--ink)/0.12)] py-6 md:grid-cols-[150px_1fr] md:gap-8"
            >
              <span className="font-mono text-[12px] leading-[1.6] text-[rgb(var(--muted))]">
                {e.period}
              </span>
              <div>
                <h3 className="font-display text-[20px] font-semibold leading-tight tracking-[-0.01em]">
                  {e.org}
                </h3>
                <p className="mt-1 text-[14px] text-[rgb(var(--muted))]">
                  <span className="font-medium text-[rgb(var(--accent-rgb))]">{e.role}</span>,{' '}
                  {e.kind}
                </p>
                <ul className="mt-3 space-y-1.5">
                  {e.lines.map((l, j) => (
                    <li key={j} className="max-w-[62ch] text-[15px] leading-[1.55] text-[rgb(var(--ink)/0.85)]">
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
