import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Experience } from '../webgl/Experience';
import { CustomCursor } from './CustomCursor';
import { SmoothScrollController } from './SmoothScroll';
import { SectionAnimations } from './SectionAnimations';
import { NoteModalController } from './NoteModalController';
import { AudioAndInsightsController } from './AudioAndInsightsController';

export function initSleepWellExperience(canvas: HTMLCanvasElement): () => void {
  let disposed = false;

  const cursor = new CustomCursor();
  let experience: Experience | null = null;
  let fallbackPreloaderCleanup: (() => void) | null = null;
  try {
    experience = new Experience(canvas, cursor);
  } catch (err) {
    console.warn('WebGL unavailable, running HTML/GSAP fallback:', err);
    document.body.classList.add('webgl-ready');
    document.body.dataset.experienceState = 'ready';
    const preloader = document.querySelector<HTMLElement>('.preloader');
    const onFallbackEnter = () => {
      if (preloader) preloader.style.display = 'none';
      document.body.classList.remove('is-loading');
      document.body.dataset.experienceState = 'entered';
    };
    if (preloader) {
      preloader.addEventListener('click', onFallbackEnter, { once: true });
      fallbackPreloaderCleanup = () => preloader.removeEventListener('click', onFallbackEnter);
    }
  }
  const smoothScroll = new SmoothScrollController();

  let sectionAnimations: SectionAnimations | null = null;
  let noteModal: NoteModalController | null = null;
  let audioAndInsights: AudioAndInsightsController | null = null;

  document.fonts.ready.then(() => {
    if (disposed) return;
    sectionAnimations = new SectionAnimations();
    noteModal = new NoteModalController();
    audioAndInsights = new AudioAndInsightsController();
    ScrollTrigger.refresh();
  });

  const lazyVideos = Array.from(document.querySelectorAll<HTMLVideoElement>('video[data-lazy-video]'));
  let videoObserver: IntersectionObserver | null = null;
  if ('IntersectionObserver' in window && lazyVideos.length > 0) {
    videoObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const vid = entry.target as HTMLVideoElement;
          if (entry.isIntersecting) {
            void vid.play().catch(() => {});
          } else {
            vid.pause();
          }
        });
      },
      { rootMargin: '200px 0px' },
    );
    lazyVideos.forEach((vid) => videoObserver?.observe(vid));
  }

  return () => {
    disposed = true;
    fallbackPreloaderCleanup?.();
    videoObserver?.disconnect();
    sectionAnimations?.destroy();
    noteModal?.destroy();
    audioAndInsights?.destroy();
    smoothScroll.destroy();
    cursor.destroy();
    experience?.destroy();
    ScrollTrigger.getAll().forEach((st) => st.kill());
  };
}
