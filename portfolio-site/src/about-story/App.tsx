import { useEffect, useRef } from 'react';
import { HudAndPreloader } from './components/HudAndPreloader';
import { HeroAndStats } from './components/HeroAndStats';
import { ImportanceAndClock } from './components/ImportanceAndClock';
import { EncounterAndCans } from './components/EncounterAndCans';
import { BalanceAndCycle } from './components/BalanceAndCycle';
import { SolutionAndFooter } from './components/SolutionAndFooter';
import { initSleepWellExperience } from './motion/initExperience';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const target = event.target as HTMLElement | null;
      if (!target || target.getAttribute('role') !== 'button') return;
      event.preventDefault();
      target.click();
    };

    document.addEventListener('keydown', handleKeyDown);
    const dispose = initSleepWellExperience(canvas);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      dispose();
    };
  }, []);

  return (
    <>
      <div className="w-embed">
        <canvas
          ref={canvasRef}
          className="webgl"
          data-testid="webgl-canvas"
          aria-hidden="true"
        />
      </div>
      <HudAndPreloader />
      <HeroAndStats />
      <ImportanceAndClock />
      <EncounterAndCans />
      <BalanceAndCycle />
      <SolutionAndFooter />
    </>
  );
}
