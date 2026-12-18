import { useEffect, useRef, useState } from 'react';
import type { Project } from '../lib/content';
import { tick } from '../lib/audio';

export function Projects({ projects }: { projects: Project[] }) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  /* Esc closes the dialog, the page behind stops scrolling, and focus stays inside */
  useEffect(() => {
    if (!selected) return;
    const el = dialogRef.current;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    el?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelected(null);
        return;
      }
      if (e.key !== 'Tab' || !el) return;
      const items = [...el.querySelectorAll<HTMLElement>('button, a[href]')];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === el)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus();
    };
  }, [selected]);

  return (
    <section id="work" className="border-t border-[rgb(var(--ink)/0.1)]">
      <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-10 md:py-28">
        <div className="reveal">
          <h2 className="font-display text-[clamp(2rem,4.5vw,3.25rem)] font-bold leading-[1] tracking-[-0.03em]">
            Selected work
          </h2>
          <p className="mt-3 max-w-[54ch] text-[15px] leading-[1.55] text-[rgb(var(--muted))]">
            Four shipped projects with public source. Open a row for the summary, or open the full
            case study.
          </p>
        </div>

        <ol className="reveal mt-10 border-t border-[rgb(var(--ink)/0.12)]" data-clearzone>
          {projects.map((p, i) => {
            const open = openId === p.id;
            return (
              <li key={p.id} className="border-b border-[rgb(var(--ink)/0.12)]">
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`detail-${p.id}`}
                  onClick={() => {
                    setOpenId(open ? null : p.id);
                    tick(1700 + i * 100);
                  }}
                  className="group grid w-full grid-cols-[32px_1fr_auto] items-baseline gap-x-4 gap-y-2 px-1 py-6 text-left transition-colors duration-200 hover:bg-[rgb(var(--ink)/0.03)] sm:grid-cols-[48px_1fr_auto] sm:px-2"
                >
                  <span className="font-mono text-[12px] tabular-nums text-[rgb(var(--muted))]">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>
                    <span className="block font-display text-[clamp(1.6rem,3.2vw,2.4rem)] font-bold leading-none tracking-[-0.02em] transition-colors duration-200 group-hover:text-[rgb(var(--accent-rgb))]">
                      {p.title}
                    </span>
                    <span className="mt-2 block text-[14px] text-[rgb(var(--muted))]">
                      {p.role}, {p.year}
                    </span>
                    <span className="mt-1 block font-mono text-[12px] text-[rgb(var(--muted))]">
                      {p.stack.join(', ')}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[rgb(var(--ink)/0.16)] text-[16px] leading-none transition-colors duration-200 group-hover:border-[rgb(var(--accent-rgb))] group-hover:text-[rgb(var(--accent-rgb))]"
                  >
                    {open ? '−' : '+'}
                  </span>
                </button>

                <div
                  id={`detail-${p.id}`}
                  inert={!open}
                  aria-hidden={!open}
                  className={`grid transition-[grid-template-rows] duration-300 ${
                    open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="grid gap-5 px-1 pb-7 sm:pl-[68px] sm:pr-2 md:grid-cols-[1fr_auto] md:items-start">
                      <p className="max-w-[62ch] text-[16px] leading-[1.6] text-[rgb(var(--ink)/0.85)]">
                        {p.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSelected(p)}
                          className="btn btn-primary h-10 px-4 text-[13px]"
                        >
                          Case study
                        </button>
                        <a
                          href={p.repo}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-secondary h-10 px-4 text-[13px]"
                        >
                          Source
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* case-study dialog */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0b0b0a]/60 backdrop-blur-sm sm:items-center sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          onClick={() => setSelected(null)}
        >
          <div
            ref={dialogRef}
            tabIndex={-1}
            className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-[14px] border border-[rgb(var(--ink)/0.12)] bg-[rgb(var(--bg2))] p-6 outline-none sm:rounded-[14px] sm:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="font-mono text-[12px] text-[rgb(var(--muted))]">
                  {selected.year}, {selected.role}
                </p>
                <h3
                  id="case-study-title"
                  className="mt-2 font-display text-[clamp(2rem,4vw,2.75rem)] font-bold leading-none tracking-[-0.02em]"
                >
                  {selected.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="btn btn-secondary h-9 shrink-0 px-3 text-[13px]"
              >
                Close
              </button>
            </div>

            <p className="mt-5 text-[16px] leading-[1.6] text-[rgb(var(--ink)/0.88)]">
              {selected.longDescription}
            </p>

            <div className="mt-6 inline-flex items-baseline gap-2 rounded-[6px] bg-[rgb(var(--mark-rgb))] px-3 py-1.5 text-[13px] font-medium text-[#17170f]">
              <span className="font-display text-[20px] font-bold leading-none tabular-nums">
                {selected.metric.value}
              </span>
              {selected.metric.label}
            </div>

            <ul className="mt-7 space-y-2.5">
              {selected.highlights.map((h, i) => (
                <li key={i} className="flex gap-3 text-[15px] leading-[1.55]">
                  <span className="mt-[9px] h-[5px] w-[5px] shrink-0 rounded-full accent-bg" aria-hidden="true" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>

            <ul className="mt-7 flex flex-wrap gap-2">
              {selected.stack.map((s) => (
                <li
                  key={s}
                  className="rounded-[5px] border border-[rgb(var(--ink)/0.14)] px-2.5 py-1 font-mono text-[11px] text-[rgb(var(--muted))]"
                >
                  {s}
                </li>
              ))}
            </ul>

            <a
              href={selected.repo}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary mt-8"
            >
              View source on GitHub
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
