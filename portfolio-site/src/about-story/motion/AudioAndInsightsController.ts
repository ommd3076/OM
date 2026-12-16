import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import {
  formatInsightCounter,
  generateSoundWavePoints,
  recordDiscoveredInsight,
  type InsightTrackerState,
} from '../utils/sleepExperienceLogic';

gsap.registerPlugin(SplitText);

class SoundWaveVisualizer {
  wavePath: SVGPolylineElement | null;
  isAnimating = false;
  private rafId = 0;
  private time = 0;
  params = {
    amplitude: 0,
    frequency: 0.6,
    targetAmplitude: 10,
    lowFrequency: 0.6,
    highFrequency: 1.2,
  };

  constructor() {
    this.wavePath = document.querySelector<SVGPolylineElement>('.wave');
  }

  start(): void {
    this.stop();
    const tick = () => {
      this.time += 0.02;
      if (this.wavePath) {
        this.wavePath.setAttribute(
          'points',
          generateSoundWavePoints(this.time, this.params.amplitude, this.params.frequency, 15),
        );
      }
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  stop(): void {
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }
}

export class AudioAndInsightsController {
  private allAudios: NodeListOf<HTMLAudioElement>;
  private trgSound: HTMLElement | null;
  private musicBg: HTMLAudioElement | null;
  private insightOverlay: HTMLElement | null;
  private trgInsights: NodeListOf<HTMLElement>;
  private insightTextEl: HTMLElement | null;
  private counterDynamicEl: HTMLElement | null;
  private indicators: NodeListOf<HTMLElement>;
  private wave = new SoundWaveVisualizer();
  private firstClick = true;
  private tracker: InsightTrackerState;
  private cleanupFns: Array<() => void> = [];

  constructor() {
    this.allAudios = document.querySelectorAll<HTMLAudioElement>('audio');
    this.trgSound = document.querySelector<HTMLElement>('.trg-sound');
    this.musicBg = document.querySelector<HTMLAudioElement>('.audio-bg');
    this.insightOverlay = document.querySelector<HTMLElement>('.insights');
    this.trgInsights = document.querySelectorAll<HTMLElement>('[data-insight]');
    this.insightTextEl = document.querySelector<HTMLElement>('.insights__insight__text');
    this.counterDynamicEl = document.querySelector<HTMLElement>('.insights__counter__dyna');
    this.indicators = document.querySelectorAll<HTMLElement>('.insigh-pannel__each');
    this.tracker = {
      discoveredIndices: [],
      totalInsights: Math.max(6, this.trgInsights.length),
    };

    if (this.insightOverlay) {
      gsap.set(this.insightOverlay, { autoAlpha: 0 });
    }
    this.bindEvents();
  }

  private bindEvents(): void {
    const onFirstBodyClick = () => {
      if (!this.firstClick) return;
      this.firstClick = false;
      if (this.musicBg) {
        this.musicBg.currentTime = 0;
        void this.musicBg.play().catch(() => {});
      }
      this.toggleSound();
    };
    document.body.addEventListener('click', onFirstBodyClick);
    this.cleanupFns.push(() => document.body.removeEventListener('click', onFirstBodyClick));

    const onSoundClick = (e: Event) => {
      e.stopPropagation();
      if (this.firstClick) {
        this.firstClick = false;
        if (this.musicBg) {
          this.musicBg.currentTime = 0;
          void this.musicBg.play().catch(() => {});
        }
      }
      this.toggleSound();
    };
    this.trgSound?.addEventListener('click', onSoundClick);
    this.cleanupFns.push(() => this.trgSound?.removeEventListener('click', onSoundClick));

    this.trgInsights.forEach((el, idx) => {
      const onInsightClick = () => {
        if (!this.insightOverlay || this.insightOverlay.classList.contains('is-insight-active')) {
          return;
        }
        this.insightOverlay.classList.add('is-insight-active');

        const audioKey = el.dataset.audio;
        const audioEl = audioKey
          ? document.querySelector<HTMLAudioElement>(`.audios audio[data-audio="${audioKey}"]`)
          : null;
        const quote = el.dataset.insight || '';

        if (this.insightTextEl) {
          this.insightTextEl.textContent = quote;
        }
        this.playInsightAudio(audioEl);
        this.animateInsightReveal(audioEl);

        this.indicators[idx]?.classList.add('is-active');
        this.tracker = recordDiscoveredInsight(this.tracker, idx);
        if (this.counterDynamicEl) {
          this.counterDynamicEl.textContent = formatInsightCounter(
            this.tracker.discoveredIndices.length,
          );
        }
      };

      el.addEventListener('click', onInsightClick);
      this.cleanupFns.push(() => el.removeEventListener('click', onInsightClick));
    });

    const originalTitle = document.title;
    const awayTitle = 'Still calibrating…';
    const onFocus = () => {
      document.title = originalTitle;
      if (this.wave.isAnimating) {
        void this.musicBg?.play().catch(() => {});
      }
    };
    const onBlur = () => {
      document.title = awayTitle;
      this.musicBg?.pause();
    };
    window.addEventListener('focus', onFocus);
    window.addEventListener('blur', onBlur);
    this.cleanupFns.push(() => {
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('blur', onBlur);
    });
  }

  private toggleSound(): void {
    this.wave.isAnimating = !this.wave.isAnimating;
    this.wave.wavePath?.classList.toggle('active', this.wave.isAnimating);
    this.trgSound?.setAttribute('aria-pressed', String(this.wave.isAnimating));

    if (this.wave.isAnimating) {
      document.body.classList.remove('is-muted');
      this.allAudios.forEach((a) => {
        a.volume = 1;
      });
      gsap.to(this.wave.params, {
        amplitude: this.wave.params.targetAmplitude,
        frequency: this.wave.params.highFrequency,
        duration: 0.6,
        ease: 'power2.inOut',
        onStart: () => this.wave.start(),
      });
    } else {
      document.body.classList.add('is-muted');
      this.allAudios.forEach((a) => {
        a.volume = 0;
      });
      gsap.to(this.wave.params, {
        amplitude: 0,
        frequency: this.wave.params.lowFrequency,
        duration: 1.4,
        ease: 'power3.inOut',
        onComplete: () => this.wave.stop(),
      });
    }
  }

  private playInsightAudio(audioEl: HTMLAudioElement | null): void {
    if (!this.wave.isAnimating) return;
    if (this.musicBg) {
      this.musicBg.volume = 0.3;
      this.musicBg.playbackRate = 0.5;
    }
    if (!audioEl) return;
    audioEl.currentTime = 0;
    void audioEl.play().catch(() => {});
  }

  private animateInsightReveal(audioEl: HTMLAudioElement | null): void {
    if (!this.insightTextEl || !this.insightOverlay) return;
    const duration =
      audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : 4.2;

    const split = SplitText.create(this.insightTextEl, {
      type: 'chars, words',
      wordsClass: 'js-words',
    });

    const tl = gsap
      .timeline({ paused: true })
      .from(split.chars, { opacity: 0, duration: 1, ease: 'power1.out', stagger: 0.1 })
      .to(this.insightOverlay, { autoAlpha: 1, duration: 0.5 }, 0);

    tl.tweenTo(tl.totalDuration(), {
      duration: duration * 1.2,
      ease: 'power1.inOut',
      onComplete: () => {
        if (this.wave.isAnimating && this.musicBg) {
          this.musicBg.volume = 1;
          this.musicBg.playbackRate = 1;
        }
      },
    });

    gsap.delayedCall(duration, () => {
      gsap.to(this.insightOverlay, {
        autoAlpha: 0,
        duration: 1,
        ease: 'power1.out',
        onComplete: () => {
          this.insightOverlay?.classList.remove('is-insight-active');
        },
      });
    });
  }

  destroy(): void {
    this.wave.stop();
    this.cleanupFns.forEach((fn) => fn());
    this.cleanupFns = [];
  }
}
