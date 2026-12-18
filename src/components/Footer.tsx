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
    <footer className="relative z-10 border-t border-[rgb(var(--ink)/0.1)] bg-[rgb(var(--bg))]">
      <div className="mx-auto max-w-[1320px] px-5 py-10 sm:px-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div>
            <p className="font-display text-[18px] font-semibold tracking-[-0.01em]">
              {PROFILE.name}
            </p>
            <p className="mt-1 text-[14px] text-[rgb(var(--muted))]">
              {PROFILE.location}. B.Tech IT, 2023 to 2027.
            </p>
            <p className="mt-3 font-mono text-[11px] text-[rgb(var(--muted))]">
              Visit #{String(state.visitNumber).padStart(4, '0')}, theme {state.theme.label}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBurn}
              className="btn btn-primary h-10 px-4 text-[13px]"
              title="Archive this configuration and load the next one"
            >
              Burn configuration
            </button>
            <button
              type="button"
              onClick={() => {
                mutateSting();
                forceMutation();
              }}
              className="btn btn-secondary h-10 px-4 text-[13px]"
              title={`Change accent. Current theme: ${state.theme.label}`}
            >
              Change theme
            </button>
          </div>
        </div>

        <p className="mt-8 max-w-[72ch] border-t border-[rgb(var(--ink)/0.1)] pt-5 text-[13px] leading-[1.55] text-[rgb(var(--muted))]">
          Built with React, Vite and Three.js. The accent rotation, genome counter and burn record
          on this page are real code that runs in your browser, not a mockup.
        </p>
      </div>
    </footer>
  );
}
