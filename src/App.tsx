import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Projects } from './components/Projects';
import { Experience } from './components/Experience';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { GenomeCanvas, syncGenomeDrive } from './components/GenomeCanvas';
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
  setMood,
  setAudioSleep,
  integrityWarning,
  resetIntegrityWarning,
} from './lib/audio';

export default function App() {
  const [state] = useState(() => initMutation());
  const genome = useSyncExternalStore(subscribeGenome, getGenome);
  const [progress, setProgress] = useState(0);
  const [night, setNight] = useState(() => isNightCorrupt());
  const [collapseOpen, setCollapseOpen] = useState(false);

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

  /* the soundscape tracks the organism's health and the hour */
  useEffect(() => {
    setMood({ integrity: genome.integrity, night });
    integrityWarning(genome.integrity);
    if (genome.integrity > 0.6) resetIntegrityWarning();
  }, [genome.integrity, night]);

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

  /* night corruption window check */
  useEffect(() => {
    const iv = window.setInterval(() => setNight(isNightCorrupt()), 30_000);
    return () => window.clearInterval(iv);
  }, []);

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

  const orderedProjects = useMemo(
    () => state.projectOrder.map((i) => PROJECTS[i]),
    [state],
  );

  useReveal([state.visitNumber]);

  const closeCollapse = useCallback(() => setCollapseOpen(false), []);

  const decay = 1 - genome.integrity;

  return (
    <>
      <GenomeCanvas />

      {/* integrity-driven corruption veil */}
      <div
        aria-hidden="true"
        className="corrupt-veil pointer-events-none fixed inset-0 z-30"
        style={{ opacity: Math.min(0.6, decay * 0.55 + (night ? 0.18 : 0)) }}
      />

      {/* right-edge scroll rail */}
      <div className="fixed inset-y-0 right-0 z-40 hidden w-[3px] bg-[rgb(var(--ink)/0.08)] sm:block" aria-hidden="true">
        <div
          className="accent-bg w-full"
          style={{ height: `${progress * 100}%`, transition: 'height 80ms linear' }}
        />
      </div>

      {/* in-flow content — the night-corrupt jitter is scoped to this
          wrapper so it can never break position:fixed overlays */}
      <div className="relative min-h-[100dvh]" data-corrupt={night ? 'night' : 'no'}>
        <Header
          configLabel={`#${state.visitNumber} · ${state.theme.label} · gen ${state.generation}`}
          night={night}
        />
        <main className="relative z-10">
          <Hero state={state} projects={orderedProjects} genome={genome} />
          <About state={state} night={night} />
          <Projects projects={orderedProjects} />
          <Experience />
          <Contact />
        </main>
        <Footer
          state={state}
          genome={genome}
          night={night}
          onBurn={() => setCollapseOpen(true)}
        />
      </div>

      <GenomeHUD />
      <Collapse genome={genome} state={state} open={collapseOpen} onClose={closeCollapse} />
    </>
  );
}
