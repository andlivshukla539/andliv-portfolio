import { lazy, Suspense, useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Projects } from './components/Projects';
import { Experience } from './components/Experience';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { syncGenomeDrive } from './lib/genomeDrive';
import { GenomeHUD } from './components/GenomeHUD';
import { Collapse } from './components/Collapse';
import { initMutation, applyTheme } from './lib/mutation';
import { PROJECTS } from './lib/content';
import {
  subscribeGenome,
  getGenome,
  recordEvent,
  startGenomeClock,
  isNightCorrupt,
  resetGenomeForVisit,
} from './lib/genome';
import { useReveal } from './hooks/useReveal';
import {
  unlockAudio,
  loadAudioPref,
  setAudioSleep,
  integrityWarning,
  resetIntegrityWarning,
} from './lib/audio';

/* three.js is ~600 kB: load the organism after first paint instead of inside
   the entry chunk */
const GenomeCanvas = lazy(() =>
  import('./components/GenomeCanvas').then((m) => ({ default: m.GenomeCanvas })),
);

export default function App() {
  const [state] = useState(() => initMutation());
  const genome = useSyncExternalStore(subscribeGenome, getGenome);
  const [progress, setProgress] = useState(0);
  /* night corruption: the page misbehaves between 23:00 and 06:00 */
  const [night, setNight] = useState(() => isNightCorrupt());
  /* the burn ritual overlay: opened from the footer */
  const [burnOpen, setBurnOpen] = useState(false);
  const closeBurn = useCallback(() => setBurnOpen(false), []);

  useEffect(() => {
    applyTheme(state.theme);
    syncGenomeDrive(state);
    resetGenomeForVisit(state.visitNumber);
    document.documentElement.dataset.formation = state.formation;
    loadAudioPref();
    const unlock = () => {
      unlockAudio();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, [state]);

  /* the soundscape tracks the organism's health */
  useEffect(() => {
    integrityWarning(genome.integrity);
    if (genome.integrity > 0.6) resetIntegrityWarning();
  }, [genome.integrity]);

  /* the organism sleeps while the tab is hidden */
  useEffect(() => {
    const onVis = () => setAudioSleep(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  /* the visitor is the mutagen: every gesture feeds the genome */
  useEffect(() => {
    const stop = startGenomeClock();
    let lastMove = 0;
    let lastScroll = 0;
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMove < 140) return;
      lastMove = now;
      recordEvent(`m${Math.round(e.clientX)}x${Math.round(e.clientY)}`);
    };
    const onScroll = () => {
      const now = performance.now();
      if (now - lastScroll < 600) return;
      lastScroll = now;
      recordEvent(`s${Math.round(window.scrollY)}`);
    };
    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      recordEvent(`c:${el.tagName.toLowerCase()}`);
    };
    const onKey = (e: KeyboardEvent) => recordEvent(`k:${e.key}`);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('click', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      stop();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  /* night corruption: a root flag the CSS hangs on, plus a white/black toggle */
  useEffect(() => {
    if (night) document.documentElement.dataset.corrupt = 'night';
    else delete document.documentElement.dataset.corrupt;
  }, [night]);

  const toggleNight = () => {
    const next = !night;
    const url = new URL(window.location.href);
    url.searchParams.set('night', next ? '1' : '0');
    window.history.replaceState(null, '', url);
    setNight(next);
  };

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useReveal([state.visitNumber]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-[6px] focus:bg-[rgb(var(--ink))] focus:px-4 focus:py-2 focus:text-[14px] focus:font-medium focus:text-[rgb(var(--bg))]"
      >
        Skip to content
      </a>

      <Suspense fallback={null}>
        <GenomeCanvas />
      </Suspense>
      <GenomeHUD />

      {/* dense scanline veil in the black theme */}
      {night && (
        <div className="night-veil pointer-events-none fixed inset-0 z-30" aria-hidden="true" />
      )}

      <Collapse
        genome={genome}
        state={state}
        open={burnOpen}
        onClose={closeBurn}
      />

      {/* right-edge scroll rail */}
      <div
        className="fixed inset-y-0 right-0 z-40 hidden w-[3px] bg-[rgb(var(--ink)/0.08)] sm:block"
        aria-hidden="true"
      >
        <div
          className="accent-bg w-full"
          style={{ height: `${progress * 100}%`, transition: 'height 80ms linear' }}
        />
      </div>

      <div className="relative min-h-[100dvh]">
        <Header configLabel={state.theme.label} night={night} onToggleNight={toggleNight} />
        <main id="main" className="relative z-10">
          <Hero night={night} />
          <About />
          <Projects projects={PROJECTS} />
          <Experience />
          <Contact />
        </main>
        <Footer state={state} onBurn={() => setBurnOpen(true)} />
      </div>
    </>
  );
}
