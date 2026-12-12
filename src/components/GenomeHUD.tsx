import { useEffect, useState, useSyncExternalStore } from 'react';
import { subscribeGenome, getGenome, genomeHex } from '../lib/genome';

/* Live readout of the visitor's own genome — the hash of everything
   they've done on this page. Fixed to the lower-left, terminal style. */

export function GenomeHUD() {
  const genome = useSyncExternalStore(subscribeGenome, getGenome);
  const [overFooter, setOverFooter] = useState(false);

  /* the chip floats over the footer's meta lines at the end of the page */
  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer) return;
    const io = new IntersectionObserver(([entry]) => setOverFooter(entry.isIntersecting));
    io.observe(footer);
    return () => io.disconnect();
  }, []);

  const integrityPct = Math.round(genome.integrity * 100);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed bottom-4 left-4 z-40 hidden select-none font-monoed text-[14px] uppercase tracking-[0.14em] text-muted-warm transition-opacity duration-200 sm:block ${
        overFooter ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="hairline bg-[rgb(var(--bg)/0.75)] px-3 py-2 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <span className="opacity-60">
            genome <span className="accent">0x{genomeHex(genome)}</span>
          </span>
          <span className="opacity-60">mut {genome.entropy}</span>
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <span className="opacity-60">integrity</span>
          <span className="relative h-[3px] w-24 overflow-hidden bg-[rgb(var(--ink)/0.12)]">
            <span
              className="absolute inset-0 origin-left accent-bg transition-transform duration-500"
              style={{ transform: `scaleX(${genome.integrity})` }}
            />
          </span>
          <span className={integrityPct < 35 ? 'accent' : ''}>{integrityPct}%</span>
        </div>
      </div>
    </div>
  );
}
