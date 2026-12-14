import Lenis from 'lenis';

const rafIds = new WeakMap<Lenis, number>();

export function startLenis(): Lenis | null {
  if (typeof window === 'undefined') return null;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return null;
  }

  const lenis = new Lenis();

  function raf(time: number) {
    lenis.raf(time);
    const id = window.requestAnimationFrame(raf);
    rafIds.set(lenis, id);
  }

  const id = window.requestAnimationFrame(raf);
  rafIds.set(lenis, id);

  return lenis;
}

export function stopLenis(lenis: Lenis | null): void {
  if (!lenis) return;
  const id = rafIds.get(lenis);
  if (id !== undefined) {
    window.cancelAnimationFrame(id);
    rafIds.delete(lenis);
  }
  lenis.destroy();
}
