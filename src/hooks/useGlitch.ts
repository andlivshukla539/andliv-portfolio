import { useEffect, useState } from 'react';

/* Night corruption: between 23:00 and 06:00 marked words periodically
   collapse into leetspeak for a moment before resolving — a page that
   only misbehaves at night. */

const LEET: Record<string, string> = {
  a: '4', e: '3', i: '1', o: '0', s: '5', t: '7', l: '1', n: 'И',
};

function toLeet(s: string): string {
  return [...s]
    .map((c) => {
      const low = c.toLowerCase();
      if (LEET[low] && Math.random() < 0.75) return LEET[low];
      return c;
    })
    .join('');
}

export function useGlitch(text: string, active: boolean): string {
  const [out, setOut] = useState(text);

  useEffect(() => {
    if (!active) {
      setOut(text);
      return;
    }
    let show: number | null = null;
    const iv = window.setInterval(() => {
      if (document.hidden) return;
      if (Math.random() < 0.5) {
        setOut(toLeet(text));
        show = window.setTimeout(() => setOut(text), 500 + Math.random() * 600);
      }
    }, 1600 + Math.random() * 1400);
    return () => {
      window.clearInterval(iv);
      if (show !== null) window.clearTimeout(show);
    };
  }, [text, active]);

  return out;
}
