import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './ease';

export function startSmooth(): () => void {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let disposed = false;
  let rafCallback: ((time: number) => void) | null = null;
  let lenisInstance: import('lenis').default | null = null;

  const cleanup = () => {
    if (rafCallback) {
      gsap.ticker.remove(rafCallback);
      rafCallback = null;
    }
    if (lenisInstance) {
      lenisInstance.destroy();
      lenisInstance = null;
    }
    gsap.ticker.lagSmoothing(500, 33);
    document.documentElement.classList.remove(
      'lenis',
      'lenis-smooth',
      'lenis-stopped',
      'lenis-scrolling',
      'lenis-autoToggle',
    );
    ScrollTrigger.clearScrollMemory();
  };

  const start = async () => {
    if (media.matches || disposed) return;
    const { default: Lenis } = await import('lenis');
    if (disposed || media.matches || lenisInstance) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
      anchors: true,
      stopInertiaOnNavigate: true,
    });

    lenisInstance = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    rafCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafCallback);
    gsap.ticker.lagSmoothing(0);
  };

  const onChange = () => {
    if (media.matches) {
      cleanup();
    } else {
      void start();
    }
  };

  onChange();
  media.addEventListener('change', onChange);

  return () => {
    disposed = true;
    media.removeEventListener('change', onChange);
    cleanup();
  };
}
