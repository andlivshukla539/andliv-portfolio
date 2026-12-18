import { useSyncExternalStore } from 'react';
import { subscribeGenome, getGenome, genomeHex } from '../lib/genome';

/* Live readout of the visitor's own genome: the hash of everything they
   have done on this page. It sits in a slim strip fixed to the bottom edge;
   the page keeps bottom padding so the strip never covers content. */

export function GenomeHUD() {
  const genome = useSyncExternalStore(subscribeGenome, getGenome);
  const integrityPct = Math.round(genome.integrity * 100);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 select-none border-t border-[rgb(var(--ink)/0.1)] bg-[rgb(var(--bg)/0.92)] backdrop-blur-sm"
    >
      <div className="mx-auto flex h-8 max-w-[1320px] items-center justify-between gap-4 px-5 font-mono text-[11px] text-[rgb(var(--muted))] sm:px-10">
        <span className="truncate">
          genome <span className="text-[rgb(var(--ink))]">0x{genomeHex(genome)}</span>
          <span className="hidden sm:inline">, mutations {genome.entropy}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span>integrity</span>
          <span className="relative h-[4px] w-16 overflow-hidden rounded-full bg-[rgb(var(--ink)/0.12)] sm:w-24">
            <span
              className="accent-bg absolute inset-0 origin-left rounded-full transition-transform duration-500"
              style={{ transform: `scaleX(${genome.integrity})` }}
            />
          </span>
          <span className={integrityPct < 35 ? 'text-[rgb(var(--accent-rgb))]' : undefined}>
            {integrityPct}%
          </span>
        </span>
      </div>
    </div>
  );
}
