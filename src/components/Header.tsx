import { forceMutation } from '../lib/mutation';
import { tick, mutateSting } from '../lib/audio';
import { ResumeLink } from './ResumeLink';

const NAV = [
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#work' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
];

export function Header({
  configLabel,
  night = false,
  onToggleNight,
}: {
  configLabel: string;
  night?: boolean;
  onToggleNight: () => void;
}) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[rgb(var(--ink)/0.1)] bg-[rgb(var(--bg)/0.92)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-6 px-5 sm:px-10">
        <a
          href="#top"
          className="font-display text-[16px] font-semibold tracking-[-0.01em]"
          onClick={() => tick(1400)}
        >
          Andliv Shukla
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="nav-link" onClick={() => tick(1600)}>
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onToggleNight}
            className="btn btn-secondary h-9 px-3 text-[13px]"
            title={night ? 'Switch to the white theme' : 'Switch to the dark theme'}
          >
            {night ? 'White' : 'Dark'}
          </button>
          <span className="hidden items-center gap-2 text-[13px] text-[rgb(var(--muted))] lg:flex">
            <span className="inline-block h-[7px] w-[7px] rounded-full accent-bg" aria-hidden="true" />
            Open to work
          </span>
          <ResumeLink className="btn btn-secondary hidden h-9 px-3.5 text-[13px] sm:inline-flex">
            Resume
          </ResumeLink>
          <button
            type="button"
            onClick={() => {
              mutateSting();
              forceMutation();
            }}
            className="btn btn-secondary h-9 px-3 text-[13px]"
            title={`Change accent. Current theme: ${configLabel}`}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <path d="M21 3v6h-6" />
            </svg>
            Theme
          </button>
        </div>
      </div>

      {/* mobile nav row */}
      <nav
        className="flex items-center gap-6 overflow-x-auto border-t border-[rgb(var(--ink)/0.08)] px-5 py-2.5 md:hidden"
        aria-label="Primary mobile"
      >
        {NAV.map((n) => (
          <a
            key={n.href}
            href={n.href}
            className="inline-flex min-h-[24px] items-center whitespace-nowrap text-[13px] font-medium text-[rgb(var(--muted))]"
          >
            {n.label}
          </a>
        ))}
        <ResumeLink className="inline-flex min-h-[24px] items-center whitespace-nowrap text-[13px] font-semibold text-[rgb(var(--accent-rgb))]">
          Resume
        </ResumeLink>
      </nav>
    </header>
  );
}
