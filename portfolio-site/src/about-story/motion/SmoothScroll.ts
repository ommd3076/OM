import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export class SmoothScrollController {
  private lenis: Lenis | null = null;
  private tickerCb: ((time: number) => void) | null = null;
  private onResizeVh: () => void;

  constructor() {
    const updateVh = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
    };
    this.onResizeVh = updateVh;
    updateVh();
    window.addEventListener('resize', this.onResizeVh, false);

    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (window.innerWidth > 1024 && !reducedMotion) {
      this.lenis = new Lenis({});
      this.lenis.on('scroll', ScrollTrigger.update);
      this.tickerCb = (time: number) => {
        this.lenis?.raf(time * 1000);
      };
      gsap.ticker.add(this.tickerCb);
      gsap.ticker.lagSmoothing(0);
    }
  }

  destroy(): void {
    window.removeEventListener('resize', this.onResizeVh);
    if (this.tickerCb) {
      gsap.ticker.remove(this.tickerCb);
      this.tickerCb = null;
    }
    this.lenis?.destroy();
    this.lenis = null;
  }
}
