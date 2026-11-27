import { PROFILE } from '../lib/content';
import { forceMutation } from '../lib/mutation';
import { tick, mutateSting } from '../lib/audio';
import { genomeHex, type GenomeState } from '../lib/genome';
import type { MutationState } from '../lib/mutation';

function pad(n: number, w = 4): string {
  return String(n).padStart(w, '0');
}

interface FooterProps {
  state: MutationState;
  genome: GenomeState;
  night: boolean;
  onBurn: () => void;
}

export function Footer({ state, genome, night, onBurn }: FooterProps) {
  const integrityPct = Math.round(genome.integrity * 100);

  return (
    <footer className="hairline-t relative z-10">
      <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="font-monoed text-[11px] uppercase leading-[1.9] tracking-[0.14em] text-muted-warm">
            <div>
              config <span className="accent">#{pad(state.visitNumber)}</span> · generation{' '}
              <span className="accent">{state.generation}</span> · theme{' '}
              <span className="accent">{state.theme.label}</span>
              {night && <span className="night-flicker"> · night-corrupt</span>}
            </div>
            <div>
              your genome <span className="text-[rgb(var(--ink))]">0x{genomeHex(genome)}</span> ·{' '}
              {genome.entropy} mutations · integrity{' '}
              <span className={integrityPct < 35 ? 'accent' : 'text-[rgb(var(--ink))]'}>{integrityPct}%</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                mutateSting();
                forceMutation();
              }}
              className="hairline group flex h-10 items-center gap-2 px-4 font-monoed text-[11px] uppercase tracking-[0.12em] transition-colors duration-200 hover:border-[rgb(var(--accent-rgb))] hover:text-[rgb(var(--accent-rgb))]"
              title={`Current configuration: #${state.visitNumber} · ${state.theme.label} · ${state.variant}. Click to regenerate.`}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className="transition-transform duration-500 group-hover:rotate-180" aria-hidden="true">
                <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                <path d="M21 3v6h-6" />
              </svg>
              mutate
            </button>

            <button
              type="button"
              onClick={() => {
                tick(300);
                onBurn();
              }}
              disabled={genome.burning}
              className="accent-bg flex h-10 items-center gap-2 px-4 font-monoed text-[11px] font-medium uppercase tracking-[0.12em] text-[rgb(var(--bg))] transition-opacity duration-200 hover:opacity-85 disabled:opacity-40"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                <path d="M12 2c1 4-4 5-4 10a4 4 0 0 0 8 0c0-2-1-3-1-3s3 1 3 5a6 6 0 0 1-12 0c0-6 5-8 6-12z" />
              </svg>
              {genome.burned ? 'fossil record' : genome.burning ? 'burning…' : 'burn configuration'}
            </button>
          </div>
        </div>

        <div className="hairline-b mt-8" />

        <div className="mt-6 flex flex-col items-start justify-between gap-3 font-monoed text-[10px] uppercase tracking-[0.14em] text-muted-warm sm:flex-row sm:items-center">
          <span>© 2026 {PROFILE.name} — built with a mutation engine, not a template</span>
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
