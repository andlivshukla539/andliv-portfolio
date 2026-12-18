import { useEffect, useState, useSyncExternalStore } from 'react';
import { subscribeGenome, getGenome, genomeHex } from '../lib/genome';

/* Live readout of the visitor's own genome: the hash of everything they
   have done on this page. Fixed to the lower-left as a small paper chip.
   It appears once the hero has scrolled away and steps aside over the
   footer, so it never sits on top of page text. */

export function GenomeHUD() {
  const genome = useSyncExternalStore(subscribeGenome, getGenome);
  const [heroInView, setHeroInView] = useState(true);
  const [overFooter, setOverFooter] = useState(false);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const on = entry.isIntersecting;
          if (entry.target.id === 'top') setHeroInView(on);
          else setOverFooter(on);
        });
      },
      { threshold: 0.12 },
    );
    const hero = document.getElementById('top');
    const footer = document.querySelector('footer');
    if (hero) io.observe(hero);
    if (footer) io.observe(footer);
    return () => io.disconnect();
  }, []);

  const visible = !heroInView && !overFooter;
  const integrityPct = Math.round(genome.integrity * 100);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed bottom-4 left-4 z-40 hidden select-none transition-opacity duration-200 sm:block ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div className="rounded-[6px] border border-[rgb(var(--ink)/0.12)] bg-[rgb(var(--bg2)/0.92)] px-3 py-2 font-mono text-[11px] leading-[1.5] text-[rgb(var(--muted))] backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <span>
            genome <span className="text-[rgb(var(--ink))]">0x{genomeHex(genome)}</span>
          </span>
          <span>mutations {genome.entropy}</span>
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <span>integrity</span>
          <span className="relative h-[4px] w-24 overflow-hidden rounded-full bg-[rgb(var(--ink)/0.12)]">
            <span
              className="accent-bg absolute inset-0 origin-left rounded-full transition-transform duration-500"
              style={{ transform: `scaleX(${genome.integrity})` }}
            />
          </span>
          <span className={integrityPct < 35 ? 'text-[rgb(var(--accent-rgb))]' : undefined}>
            {integrityPct}%
          </span>
        </div>
      </div>
    </div>
  );
}
