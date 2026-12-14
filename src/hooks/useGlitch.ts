import { useEffect, useState } from 'react';

/* Night corruption: between 23:00 and 06:00 marked words periodically
   collapse into leetspeak for a moment before resolving — a page that
   only misbehaves at night. */

const LEET: Record<string, string> = {
  a: '4', e: '3', i: '1', o: '0', s: '5', t: '7', l: '1', n: 'И',
};

function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function toLeet(s: string): string {
  return [...s]
    .map((c) => {
      const low = c.toLowerCase();
      if (LEET[low] && Math.random() < 0.75) return LEET[low];
      return c;
    })
    .join('');
}

/* Returns the text, or its leetspeak wreck while a glitch is showing.
   Nothing runs outside the night window or under reduced motion. */
export function useGlitch(text: string, active: boolean): string {
  const [wreck, setWreck] = useState<string | null>(null);

  useEffect(() => {
    if (!active || reducedMotion()) return;
    let show = 0;
    const iv = window.setInterval(() => {
      if (document.hidden) return;
      if (Math.random() < 0.5) {
        setWreck(toLeet(text));
        window.clearTimeout(show);
        show = window.setTimeout(() => setWreck(null), 500 + Math.random() * 600);
      }
    }, 1600 + Math.random() * 1400);
    return () => {
      window.clearInterval(iv);
      window.clearTimeout(show);
    };
  }, [text, active]);

  return active && wreck !== null ? wreck : text;
}
