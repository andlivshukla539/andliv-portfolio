import { PROFILE } from '../lib/content';
import { forceMutation } from '../lib/mutation';
import { tick, mutateSting } from '../lib/audio';
import { ResumeLink } from './ResumeLink';

const NAV = [
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#work' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
];

export function Header({ configLabel, night = false }: { configLabel: string; night?: boolean }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 hairline-b bg-[rgb(var(--bg))]/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1500px] items-center justify-between gap-4 px-4 sm:px-8">
        <a
          href="#top"
          className="font-monoed text-[14px] font-medium tracking-[0.12em] uppercase"
          onClick={() => tick(1400)}
        >
          {PROFILE.short}
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              className="slide-link font-monoed text-[14px] uppercase tracking-[0.16em] text-muted-warm hover:text-[rgb(var(--ink))]"
              onClick={() => tick(1600)}
            >
              <span className="slide-inner">
                <span>{n.label}</span>
                <span aria-hidden="true">{n.label}</span>
              </span>
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          {night && (
            <span
              className="night-flicker hidden font-monoed text-[14px] uppercase tracking-[0.14em] sm:flex"
              title="Night corrupt: the page misbehaves between 23:00 and 06:00"
            >
              night
            </span>
          )}
          <span className="hidden items-center gap-2 font-monoed text-[14px] uppercase tracking-[0.14em] text-muted-warm sm:flex">
            <span className="pulse-dot" aria-hidden="true" />
            open to work
          </span>
          <ResumeLink className="hairline hidden h-9 items-center gap-2 px-3 font-monoed text-[14px] uppercase tracking-[0.14em] transition-colors duration-200 hover:border-[rgb(var(--accent-rgb))] hover:text-[rgb(var(--accent-rgb))] sm:flex">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
              <path d="M12 3v12" />
              <path d="M7 11l5 5 5-5" />
              <path d="M4 20h16" />
            </svg>
            résumé
          </ResumeLink>
          <button
            type="button"
            onClick={() => {
              mutateSting();
              forceMutation();
            }}
            className="hairline group flex h-9 items-center gap-2 px-3 font-monoed text-[14px] uppercase tracking-[0.14em] transition-colors duration-200 hover:border-[rgb(var(--accent-rgb))] hover:text-[rgb(var(--accent-rgb))]"
            title={`Current theme: ${configLabel}. Click to switch accent theme.`}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className="transition-transform duration-500 group-hover:rotate-180" aria-hidden="true">
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <path d="M21 3v6h-6" />
            </svg>
            theme
          </button>
        </div>
      </div>
      {/* mobile nav row */}
      <nav
        className="flex items-center gap-6 overflow-x-auto px-4 pb-2 pt-1 md:hidden"
        aria-label="Primary mobile"
      >
        {NAV.map((n) => (
          <a
            key={n.href}
            href={n.href}
            className="whitespace-nowrap font-monoed text-[14px] uppercase tracking-[0.16em] text-muted-warm"
          >
            <span className="accent mr-1">/</span>
            {n.label}
          </a>
        ))}
        <ResumeLink className="whitespace-nowrap font-monoed text-[14px] uppercase tracking-[0.16em] text-[rgb(var(--accent-rgb))]">
          <span className="mr-1">/</span>
          résumé ↓
        </ResumeLink>
      </nav>
    </header>
  );
}
