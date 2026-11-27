import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { subscribeGenome, getGenome, genomeHex } from '../lib/genome';

/* Live readout of the visitor's own genome — the hash of everything
   they've done on this page. Fixed to the lower-left, terminal style. */

export function GenomeHUD() {
  const genome = useSyncExternalStore(subscribeGenome, getGenome);
  const [flash, setFlash] = useState(false);
  const lastHash = useRef(genome.hash);

  useEffect(() => {
    if (genome.hash !== lastHash.current) {
      lastHash.current = genome.hash;
      setFlash(true);
      const t = window.setTimeout(() => setFlash(false), 140);
      return () => window.clearTimeout(t);
    }
  }, [genome.hash]);

  const integrityPct = Math.round(genome.integrity * 100);

  return (
    <div
      aria-hidden="true"
      className="fixed bottom-4 left-4 z-40 hidden select-none font-monoed text-[10px] uppercase tracking-[0.14em] text-muted-warm sm:block"
    >
      <div className="hairline bg-[rgb(var(--bg)/0.75)] px-3 py-2 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <span className={`transition-opacity duration-150 ${flash ? 'opacity-100' : 'opacity-60'}`}>
            genome <span className="accent">0x{genomeHex(genome)}</span>
          </span>
          <span className="opacity-60">mut {genome.entropy}</span>
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <span className="opacity-60">integrity</span>
          <span className="relative h-[3px] w-24 bg-[rgb(var(--ink)/0.12)]">
            <span
              className="absolute inset-y-0 left-0 accent-bg transition-[width] duration-500"
              style={{ width: `${integrityPct}%` }}
            />
          </span>
          <span className={integrityPct < 35 ? 'accent' : ''}>{integrityPct}%</span>
        </div>
      </div>
    </div>
  );
}
