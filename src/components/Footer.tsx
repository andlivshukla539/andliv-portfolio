import { PROFILE } from '../lib/content';
import { forceMutation } from '../lib/mutation';
import { mutateSting } from '../lib/audio';
import type { MutationState } from '../lib/mutation';

interface FooterProps {
  state: MutationState;
  /* opens the burn ritual overlay (Collapse) */
  onBurn?: () => void;
}

export function Footer({ state, onBurn }: FooterProps) {
  return (
    <footer className="hairline-t relative z-10">
      <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="font-monoed text-[14px] uppercase leading-[1.9] tracking-[0.14em] text-muted-warm">
            <div className="text-[rgb(var(--ink))]">
              {PROFILE.name} · <span className="accent">B.Tech IT (2023–2027)</span>
            </div>
            <div>
              {PROFILE.location} · theme <span className="accent">{state.theme.label}</span> · visit{' '}
              <span className="text-[rgb(var(--ink))]">#{String(state.visitNumber).padStart(4, '0')}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBurn}
              className="accent-bg group flex h-10 items-center gap-2 px-4 font-monoed text-[14px] font-medium uppercase tracking-[0.12em] text-[rgb(var(--bg))] transition-opacity duration-200 hover:opacity-85"
              title="Archive this configuration to the fossil record, then rebirth into the next one"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                className="transition-transform duration-300 group-hover:scale-110"
                aria-hidden="true"
              >
                <path d="M12 2c1 4-4 5-4 10a4 4 0 0 0 8 0c0-2-1-3-1-3s3 1 3 5a6 6 0 0 1-12 0c0-6 5-8 6-12z" />
              </svg>
              burn configuration
            </button>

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
      </div>
    </footer>
  );
}
