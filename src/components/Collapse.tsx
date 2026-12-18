import { useEffect, useRef, useState } from 'react';
import { beginBurn, finishBurn, readFossils, type GenomeState } from '../lib/genome';
import { forceMutation } from '../lib/mutation';
import { errorBuzz, burnRumble, rebirthChime } from '../lib/audio';
import type { MutationState } from '../lib/mutation';

/* The burn ritual. Triggered from the footer whenever the visitor chooses.
   The genome explodes on the canvas behind this overlay, the configuration
   is archived as a fossil, and rebirth loads the next visit's configuration. */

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

const BTN_PRIMARY = 'btn btn-primary h-10 px-4 text-[13px]';
const BTN_GHOST = 'btn btn-secondary h-10 px-4 text-[13px]';

export function Collapse({ genome, state, open, onClose }: Props) {
  const [fossils, setFossils] = useState<Fossil[]>(() => readFossils());
  /* a configuration that was burned in a previous session opens
     straight onto its ashes */
  const [stage, setStage] = useState<'idle' | 'collapsing' | 'ashes'>(() =>
    genome.burned ? 'ashes' : 'idle',
  );

  const panelRef = useRef<HTMLDivElement>(null);

  /* the page keeps scrolling behind the overlay otherwise; focus stays inside */
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();
    const onTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !panelRef.current) return;
      const items = [...panelRef.current.querySelectorAll<HTMLElement>('button, a[href]')];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (
        e.shiftKey &&
        (document.activeElement === first || document.activeElement === panelRef.current)
      ) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onTab);
    return () => {
      window.removeEventListener('keydown', onTab);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    /* onClose must be stable (useCallback in App): a new onClose on each render
       removed this listener mid-keypress, because keys re-render the page */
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0b0a]/70 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="burn-title"
      onClick={() => stage !== 'collapsing' && onClose()}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="panel relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto p-7 outline-none sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        {stage === 'collapsing' ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
            <span className="font-mono text-[11px] text-[rgb(var(--accent-rgb))]">
              Integrity 0%. Detaching.
            </span>
            <h3
              id="burn-title"
              className="mt-3 font-display text-[clamp(2.2rem,6vw,3.6rem)] font-bold leading-[0.95] tracking-[-0.03em]"
            >
              Genome collapsing
            </h3>
            <div className="mt-8 h-[4px] w-full max-w-xs overflow-hidden rounded-full bg-[rgb(var(--ink)/0.1)]">
              <div className="burn-bar accent-bg h-full" />
            </div>
          </div>
        ) : (
          <>
            <h3
              id="burn-title"
              className="font-display text-[clamp(2rem,5vw,3.2rem)] font-bold leading-[0.98] tracking-[-0.03em]"
            >
              {stage === 'ashes' ? (
                <>It is fossilized</>
              ) : (
                <>Burn configuration #{String(state.visitNumber).padStart(4, '0')}?</>
              )}
            </h3>

            {stage === 'ashes' ? (
              <p className="mt-4 max-w-[52ch] text-[16px] leading-[1.6] text-[rgb(var(--ink)/0.85)]">
                Configuration #{state.visitNumber} is in the fossil record now. Rebirth loads the
                next visit with a new theme, formation and visit number.
              </p>
            ) : (
              <p className="mt-4 max-w-[52ch] text-[16px] leading-[1.6] text-[rgb(var(--ink)/0.85)]">
                Theme <span className="font-medium text-[rgb(var(--accent-rgb))]">{state.theme.label}</span>,
                genome formation <span className="font-medium text-[rgb(var(--accent-rgb))]">{state.formation}</span>{' '}
                and visit #{state.visitNumber} get archived together. The next visit loads a fresh
                configuration.
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {stage !== 'ashes' ? (
                <>
                  <button type="button" onClick={burn} className={BTN_PRIMARY}>
                    Burn it
                  </button>
                  <button type="button" onClick={onClose} className={BTN_GHOST}>
                    Keep it alive
                  </button>
                </>
              ) : (
                <>
                  <button type="button" onClick={rebirth} className={BTN_PRIMARY}>
                    Rebirth as the next visit
                  </button>
                  <button type="button" onClick={onClose} className={BTN_GHOST}>
                    Stay on the ashes
                  </button>
                </>
              )}
            </div>

            {/* fossil record */}
            <div className="mt-9 border-t border-[rgb(var(--ink)/0.1)] pt-5">
              <h4 className="text-[14px] font-semibold">
                Fossil record, {fossils.length} archived
              </h4>
              {fossils.length === 0 ? (
                <p className="mt-2 text-[13px] text-[rgb(var(--muted))]">
                  No records yet. The first burn writes the first one.
                </p>
              ) : (
                <ul className="mt-3 max-h-52 space-y-2 overflow-y-auto pr-2">
                  {fossils.map((f, i) => (
                    <li
                      key={i}
                      className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-[12px] text-[rgb(var(--muted))]"
                    >
                      <span className="text-[rgb(var(--ink))]">
                        #{String(f.v).padStart(4, '0')}
                      </span>
                      <span className="text-[rgb(var(--accent-rgb))]">0x{f.g}</span>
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
              <p className="mt-5 text-[13px] text-[rgb(var(--muted))]">
                This configuration is ash. Rebirth is the only way forward.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
