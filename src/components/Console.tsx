import { useEffect, useRef, useState } from 'react';
import { keyClack } from '../lib/audio';

interface ConsoleLine {
  prompt?: string;
  text: string;
  accent?: string;
}

/* Types each line character-by-character with randomized delays,
   like a boot log. Respects prefers-reduced-motion (prints instantly). */
export function Console({ lines, speed = 26 }: { lines: ConsoleLine[]; speed?: number }) {
  const [out, setOut] = useState<ConsoleLine[]>([]);
  const [current, setCurrent] = useState('');
  const doneRef = useRef(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setOut(lines);
      doneRef.current = true;
      return;
    }

    let cancelled = false;
    let timer: number;

    const typeLine = (li: number, ci: number) => {
      if (cancelled) return;
      if (li >= lines.length) {
        doneRef.current = true;
        return;
      }
      const line = lines[li];
      if (ci <= line.text.length) {
        if (ci > 0) keyClack();
        setCurrent(line.text.slice(0, ci));
        const jitter = Math.random() * speed * 1.4;
        timer = window.setTimeout(() => typeLine(li, ci + 1), speed * 0.4 + jitter);
      } else {
        setOut((prev) => [...prev, line]);
        setCurrent('');
        timer = window.setTimeout(() => typeLine(li + 1, 0), 140 + Math.random() * 220);
      }
    };
    timer = window.setTimeout(() => typeLine(0, 0), 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="font-monoed text-[12px] leading-[1.9] text-muted-warm" aria-live="off">
      {out.map((l, i) => (
        <div key={i}>
          {l.prompt !== undefined && <span className="accent">{l.prompt} </span>}
          <span className={l.accent ? 'accent' : ''}>{l.text}</span>
        </div>
      ))}
      {!doneRef.current && (
        <div>
          {lines[out.length]?.prompt !== undefined && <span className="accent">{lines[out.length].prompt} </span>}
          <span className={lines[out.length]?.accent ? 'accent' : ''}>{current}</span>
          <span className="caret" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
