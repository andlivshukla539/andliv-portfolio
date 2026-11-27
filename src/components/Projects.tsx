import { useCallback, useEffect, useRef, useState } from 'react';
import type { Project } from '../lib/content';
import { tick } from '../lib/audio';

export function Projects({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [selected, setSelected] = useState<Project | null>(null);
  const [openId, setOpenId] = useState<string | null>(null); // mobile tap accordion
  const cardRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const raf = useRef<number>(0);

  const onMove = useCallback((e: React.MouseEvent) => {
    pos.current.tx = e.clientX;
    pos.current.ty = e.clientY;
  }, []);

  useEffect(() => {
    const loop = () => {
      pos.current.x += (pos.current.tx - pos.current.x) * 0.16;
      pos.current.y += (pos.current.ty - pos.current.y) * 0.16;
      if (cardRef.current) {
        cardRef.current.style.transform = `translate(${pos.current.x + 24}px, ${pos.current.y - 90}px)`;
      }
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, []);

  /* Esc closes the case-study modal */
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSelected(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <section id="work" className="hairline-t">
      <div className="mx-auto max-w-[1500px] px-4 py-20 sm:px-8 md:py-28">
        <div className="reveal mb-14 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="label-mono">02 / Selected work</span>
            <h2 data-clearzone className="mt-3 font-display text-[clamp(2.4rem,6vw,5rem)] font-semibold uppercase leading-[0.9]">
              Things I&apos;ve <span className="accent">shipped</span>
            </h2>
          </div>
          <p className="max-w-xs font-monoed text-[11px] uppercase leading-relaxed tracking-[0.12em] text-muted-warm">
            order reshuffles on every visit — hover a line to inspect
          </p>
        </div>

        <ol className="hairline-t" onMouseMove={onMove}>
          {projects.map((p, i) => (
            <li key={p.id} className="hairline-b">
              <button
                type="button"
                className="reveal group flex w-full flex-col gap-2 py-7 text-left transition-colors duration-200 hover:bg-[rgb(var(--ink)/0.03)] sm:py-9 md:grid md:grid-cols-[70px_130px_1fr_auto] md:items-baseline md:gap-6"
                onMouseEnter={() => {
                  setActive(i);
                  tick(1800 + i * 120);
                }}
                onMouseLeave={() => setActive((a) => (a === i ? null : a))}
                onClick={() => setOpenId(openId === p.id ? null : p.id)}
                aria-expanded={openId === p.id}
              >
                <span className="font-monoed text-[11px] text-muted-warm">{String(i + 1).padStart(2, '0')}</span>
                <span className="font-monoed text-[11px] tracking-[0.1em]">
                  <span className={active === i ? 'accent' : 'text-muted-warm'}>{p.ticker}</span>{' '}
                  <span className="text-muted-warm">/{p.year}</span>
                </span>
                <span className="font-serifed text-[clamp(1.6rem,4vw,3rem)] leading-none">
                  <span className="italic transition-colors duration-200 group-hover:text-[rgb(var(--accent-rgb))]">
                    {p.title}
                  </span>
                  <span className="ml-3 hidden align-middle font-monoed text-[11px] not-italic uppercase tracking-[0.12em] text-muted-warm md:inline">
                    {p.role}
                  </span>
                </span>
                <span className="font-monoed text-[11px] uppercase tracking-[0.12em] text-muted-warm md:text-right">
                  {p.stack.slice(0, 3).join(' · ')}
                </span>
              </button>

              {/* inline detail (tap / open) */}
              <div
                className={`grid transition-[grid-template-rows] duration-300 ${
                  openId === p.id ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="grid gap-6 px-1 pb-8 md:grid-cols-[200px_1fr] md:pl-[196px]">
                    <p className="font-serifed text-lg leading-relaxed text-[rgb(var(--ink)/0.85)]">{p.description}</p>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelected(p)}
                        className="accent-bg px-5 py-2.5 font-monoed text-[11px] font-medium uppercase tracking-[0.14em] text-[rgb(var(--bg))] transition-opacity duration-200 hover:opacity-85"
                      >
                        Case study →
                      </button>
                      <a
                        href={p.repo}
                        target="_blank"
                        rel="noreferrer"
                        className="hairline px-5 py-2.5 font-monoed text-[11px] uppercase tracking-[0.14em] transition-colors duration-200 hover:border-[rgb(var(--accent-rgb))] hover:text-[rgb(var(--accent-rgb))]"
                      >
                        Source ↗
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* floating hover preview — desktop only, follows cursor */}
      {!reduced && (
        <div
          ref={cardRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-30 hidden w-[270px] transition-opacity duration-150 lg:block"
          style={{ opacity: active !== null ? 1 : 0 }}
        >
          {active !== null && (
            <div className="hairline bg-[rgb(var(--bg2))] p-5">
              <div className="mb-2 flex items-center justify-between font-monoed text-[10px] uppercase tracking-[0.14em]">
                <span className="accent">{projects[active].ticker}</span>
                <span className="text-muted-warm">{projects[active].year}</span>
              </div>
              <p className="font-serifed text-[15px] leading-snug">{projects[active].description}</p>
              <div className="accent mt-4 font-monoed text-[10px] uppercase tracking-[0.14em]">
                {projects[active].metric.value} {projects[active].metric.label}
              </div>
            </div>
          )}
        </div>
      )}

      {/* case-study modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[rgb(var(--bg)/0.82)] p-0 backdrop-blur-sm sm:items-center sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`${selected.title} case study`}
          onClick={() => setSelected(null)}
        >
          <div
            className="hairline max-h-[88dvh] w-full max-w-2xl overflow-y-auto bg-[rgb(var(--bg2))] p-6 sm:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between gap-6">
              <div>
                <span className="font-monoed text-[10px] uppercase tracking-[0.16em] text-muted-warm">
                  {selected.ticker} · {selected.year} · {selected.role}
                </span>
                <h3 className="mt-2 font-display text-4xl font-semibold uppercase leading-none sm:text-5xl">
                  {selected.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close case study"
                className="hairline flex h-10 w-10 shrink-0 items-center justify-center font-monoed text-sm transition-colors duration-200 hover:border-[rgb(var(--accent-rgb))] hover:text-[rgb(var(--accent-rgb))]"
              >
                ✕
              </button>
            </div>

            <p className="font-serifed text-lg leading-relaxed">{selected.longDescription}</p>

            <div className="accent-bg mt-6 inline-block px-4 py-2 font-monoed text-[11px] font-medium uppercase tracking-[0.12em] text-[rgb(var(--bg))]">
              {selected.metric.value} {selected.metric.label}
            </div>

            <ul className="mt-8 space-y-3">
              {selected.highlights.map((h, i) => (
                <li key={i} className="flex gap-3 font-serifed text-[16px] leading-relaxed">
                  <span className="accent mt-[2px] font-monoed text-[11px]">→</span>
                  {h}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-2">
              {selected.stack.map((s) => (
                <span key={s} className="hairline px-3 py-1.5 font-monoed text-[10px] uppercase tracking-[0.1em] text-muted-warm">
                  {s}
                </span>
              ))}
            </div>

            <a
              href={selected.repo}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-block font-monoed text-[12px] uppercase tracking-[0.14em] text-[rgb(var(--accent-rgb))] underline decoration-dotted underline-offset-4"
            >
              View source on GitHub ↗
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
