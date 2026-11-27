import { useEffect } from 'react';

/* Adds .in to .reveal elements as they enter the viewport.
   The initial hidden state only exists when html.js-anim is set,
   so content is never gated on JS. */
export function useReveal(deps: unknown[] = []): void {
  useEffect(() => {
    document.documentElement.classList.add('js-anim');
    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal:not(.in)'));
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
