import { useEffect, useState } from 'react';
import { beginBurn, finishBurn, readFossils, type GenomeState } from '../lib/genome';
import { forceMutation } from '../lib/mutation';
import { errorBuzz, burnRumble, rebirthChime } from '../lib/audio';
import type { MutationState } from '../lib/mutation';

/* The burn ritual. Triggered from the footer when the configuration has
   eroded (or whenever the visitor chooses). The genome explodes on the
   canvas behind this overlay, the configuration is archived as a fossil,
   and rebirth loads the next visit's configuration. */

interface Props {
  genome: GenomeState;
  state: MutationState;
  open: boolean;
  onClose: () => void;
}

interface Fossil {
  v: number;
  g: string;
  i: number;
  e: number;
  t: string;
  d: number;
}

const BTN_PRIMARY =
  'accent-bg flex h-11 items-center gap-2 px-5 font-monoed text-[14px] font-medium uppercase tracking-[0.14em] text-[rgb(var(--bg))] transition-opacity duration-200 hover:opacity-85';
const BTN_GHOST =
  'hairline flex h-11 items-center px-5 font-monoed text-[14px] uppercase tracking-[0.14em] transition-colors duration-200 hover:border-[rgb(var(--accent-rgb))]';

export function Collapse({ genome, state, open, onClose }: Props) {
  const [fossils, setFossils] = useState<Fossil[]>(() => readFossils());
  /* a configuration that was burned in a previous session opens
     straight onto its ashes */
  const [stage, setStage] = useState<'idle' | 'collapsing' | 'ashes'>(() =>
    genome.burned ? 'ashes' : 'idle',
  );

  /* the page keeps scrolling behind the overlay otherwise */
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && stage !== 'collapsing') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, stage, onClose]);

  useEffect(() => {
    if (stage !== 'collapsing') return;
    const t = window.setTimeout(() => {
      const f = finishBurn({ visit: state.visitNumber, theme: state.theme.name });
      setFossils(f);
      setStage('ashes');
      errorBuzz();
    }, 2100);
    return () => window.clearTimeout(t);
  }, [stage, state]);

  if (!open) return null;

  const burn = () => {
    burnRumble();
    beginBurn();
    setStage('collapsing');
  };

  const rebirth = () => {
    rebirthChime();
    forceMutation();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgb(var(--bg)/0.92)] px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Burn this configuration"
      onClick={() => stage !== 'collapsing' && onClose()}
    >
      <div
        className="hairline relative w-full max-w-2xl bg-[rgb(var(--bg2))] p-8 sm:p-12"
        onClick={(e) => e.stopPropagation()}
      >
        {stage === 'collapsing' ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
            <span className="accent font-monoed text-[14px] uppercase tracking-[0.2em]">
              integrity 0% — detaching
            </span>
            <h3 className="mt-4 font-display text-[clamp(2.2rem,7vw,4.5rem)] font-semibold uppercase leading-[0.9]">
              Genome
              <br />
              collapsing
            </h3>
            <div className="mt-8 h-[3px] w-full max-w-xs bg-[rgb(var(--ink)/0.1)]">
              <div className="burn-bar accent-bg h-full" />
            </div>
          </div>
        ) : (
          <>
            <span className="label-mono">final ritual</span>
            <h3 className="mt-3 font-display text-[clamp(2rem,6vw,3.8rem)] font-semibold uppercase leading-[0.9]">
              {stage === 'ashes' ? (
                <>
                  It is <span className="accent">fossilized</span>
                </>
              ) : (
                <>
                  Burn <span className="accent">configuration</span>
                  <br />
                  #{String(state.visitNumber).padStart(4, '0')}?
                </>
              )}
            </h3>

            {stage === 'ashes' ? (
              <p className="mt-5 max-w-md font-serifed text-lg leading-relaxed">
                Configuration #{state.visitNumber} is in the fossil record now. What replaces it
                has never existed — rebirth loads the next genome.
              </p>
            ) : (
              <p className="mt-5 max-w-md font-serifed text-lg leading-relaxed">
                This exact page — theme <em className="accent not-italic">{state.theme.label}</em>, layout{' '}
                <em className="accent not-italic">{state.variant}</em>, order of everything — will
                be archived and never rendered again. Your erosion made it unique.
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {stage !== 'ashes' ? (
                <>
                  <button
                    type="button"
                    onClick={burn}
                    className={BTN_PRIMARY}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                      <path d="M12 2c1 4-4 5-4 10a4 4 0 0 0 8 0c0-2-1-3-1-3s3 1 3 5a6 6 0 0 1-12 0c0-6 5-8 6-12z" />
                    </svg>
                    burn it
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className={BTN_GHOST}
                  >
                    keep it alive
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={rebirth}
                    className={BTN_PRIMARY}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                      <path d="M21 3v6h-6" />
                    </svg>
                    rebirth — next configuration
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className={BTN_GHOST}
                  >
                    sit with the ashes
                  </button>
                </>
              )}
            </div>

            {/* fossil record */}
            <div className="hairline-t mt-10 pt-6">
              <div className="label-mono mb-4">fossil record — {fossils.length} configuration{fossils.length === 1 ? '' : 's'} archived</div>
              {fossils.length === 0 ? (
                <p className="font-monoed text-[14px] uppercase tracking-[0.12em] text-muted-warm">
                  no fossils yet — the first burn writes the first entry
                </p>
              ) : (
                <ul className="max-h-56 space-y-2 overflow-y-auto pr-2">
                  {fossils.map((f, i) => (
                    <li key={i} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-monoed text-[14px] uppercase tracking-[0.1em] text-muted-warm">
                      <span className="text-[rgb(var(--ink))]">#{String(f.v).padStart(4, '0')}</span>
                      <span className="accent">0x{f.g}</span>
                      <span>integrity {f.i}%</span>
                      <span>{f.e} mutations</span>
                      <span>{f.t}</span>
                      <span className="ml-auto">{new Date(f.d).toLocaleDateString()}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {genome.burned && (
              <p className="mt-6 font-monoed text-[14px] uppercase tracking-[0.14em] text-muted-warm">
                this configuration is ash — rebirth is the only forward path
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
