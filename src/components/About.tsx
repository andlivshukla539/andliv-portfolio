import { SKILLS, PROFILE } from '../lib/content';

const FACTS = [
  { label: 'Education', value: 'ABES Engineering College' },
  { label: 'Degree', value: 'B.Tech IT, 2023 to 2027' },
  { label: 'Based in', value: PROFILE.location },
  { label: 'Focus', value: 'Full-stack, backend, AI security, mobile' },
];

const STATS = [
  { value: '4', label: 'shipped projects with public source' },
  { value: '5', label: 'rate-limiting algorithms in TrafficShield' },
  { value: '2027', label: 'B.Tech graduation year' },
];

export function About() {
  return (
    <section id="about" className="border-t border-[rgb(var(--ink)/0.1)]">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-20 sm:px-10 md:py-28 lg:grid-cols-12 lg:gap-12">
        <div className="reveal lg:col-span-4">
          <h2 className="font-display text-[clamp(2rem,4.5vw,3.25rem)] font-bold leading-[1] tracking-[-0.03em]">
            About
          </h2>
          <dl className="mt-8 space-y-4 text-[14px]">
            {FACTS.map((f) => (
              <div key={f.label}>
                <dt className="text-[rgb(var(--muted))]">{f.label}</dt>
                <dd className="mt-0.5 font-medium">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-8">
          <p
            data-clearzone
            className="reveal max-w-[60ch] font-display text-[clamp(1.35rem,2.4vw,2rem)] font-medium leading-[1.32] tracking-[-0.01em]"
          >
            I am a B.Tech IT student at ABES Engineering College, Ghaziabad. I treat side projects
            like a lab: an AI security gate for resume screeners, a stock trading simulator, a
            distributed rate limiter and an offline-first Flutter app. Each build takes me one
            layer deeper into how software works.
          </p>

          <div className="reveal mt-12 grid gap-8 border-t border-[rgb(var(--ink)/0.1)] pt-8 sm:grid-cols-3">
            {STATS.map((s) => (
              <div key={s.label}>
                <div className="font-display text-[44px] font-bold leading-none tracking-[-0.03em] tabular-nums">
                  {s.value}
                </div>
                <div className="mt-2 text-[13px] leading-[1.45] text-[rgb(var(--muted))]">
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          <div className="reveal mt-12">
            <h3 className="text-[15px] font-semibold">Technical skills</h3>
            <dl className="mt-4 grid gap-x-10 sm:grid-cols-2">
              {SKILLS.map((s) => (
                <div key={s.name} className="border-t border-[rgb(var(--ink)/0.1)] py-3.5">
                  <dt className="text-[13px] font-medium text-[rgb(var(--muted))]">{s.name}</dt>
                  <dd className="mt-1 text-[15px] leading-[1.5]">{s.items.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
