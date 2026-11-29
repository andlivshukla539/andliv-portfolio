import { PROFILE } from '../lib/content';
import { forceMutation } from '../lib/mutation';
import { mutateSting } from '../lib/audio';
import type { GenomeState } from '../lib/genome';
import type { MutationState } from '../lib/mutation';

interface FooterProps {
  state: MutationState;
  genome?: GenomeState;
  night?: boolean;
  onBurn?: () => void;
}

export function Footer({ state }: FooterProps) {
  return (
    <footer className="hairline-t relative z-10">
      <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="font-monoed text-[14px] uppercase leading-[1.9] tracking-[0.14em] text-muted-warm">
            <div className="text-[rgb(var(--ink))]">
              {PROFILE.name} · <span className="accent">B.Tech IT (2023–2027)</span>
            </div>
            <div>
              {PROFILE.location} · theme <span className="accent">{state.theme.label}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                mutateSting();
                forceMutation();
              }}
              className="hairline group flex h-10 items-center gap-2 px-4 font-monoed text-[14px] uppercase tracking-[0.12em] transition-colors duration-200 hover:border-[rgb(var(--accent-rgb))] hover:text-[rgb(var(--accent-rgb))]"
              title={`Current theme: ${state.theme.label}. Click to switch accent theme.`}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className="transition-transform duration-500 group-hover:rotate-180" aria-hidden="true">
                <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                <path d="M21 3v6h-6" />
              </svg>
              switch theme
            </button>
          </div>
        </div>

        <div className="hairline-b mt-8" />

        <div className="mt-6 flex flex-col items-start justify-between gap-3 font-monoed text-[14px] uppercase tracking-[0.14em] text-muted-warm sm:flex-row sm:items-center">
          <span>© 2026 {PROFILE.name}</span>
          <span className="flex items-center gap-5">
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className="hover:text-[rgb(var(--accent-rgb))]">github</a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="hover:text-[rgb(var(--accent-rgb))]">linkedin</a>
            <a href={`mailto:${PROFILE.email}`} className="hover:text-[rgb(var(--accent-rgb))]">email</a>
            <a href="#top" className="hover:text-[rgb(var(--accent-rgb))]">top ↑</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
