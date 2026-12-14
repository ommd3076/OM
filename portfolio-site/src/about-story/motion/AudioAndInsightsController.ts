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
  private trgSound: HTMLElement | null;
  private insightOverlay: HTMLElement | null;
  private trgInsights: NodeListOf<HTMLElement>;
  private insightTextEl: HTMLElement | null;
  private counterDynamicEl: HTMLElement | null;
  private indicators: NodeListOf<HTMLElement>;
  private wave = new SoundWaveVisualizer();
  private tracker: InsightTrackerState;
  private cleanupFns: Array<() => void> = [];
  private insightSplit: SplitText | null = null;

  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;

  constructor() {
    this.trgSound = document.querySelector<HTMLElement>('.trg-sound');
    this.insightOverlay = document.querySelector<HTMLElement>('.insights');
    this.trgInsights = document.querySelectorAll<HTMLElement>('[data-insight]');
    this.insightTextEl = document.querySelector<HTMLElement>('.insights__insight__text');
    this.counterDynamicEl = document.querySelector<HTMLElement>('.insights__counter__dyna');
    this.indicators = document.querySelectorAll<HTMLElement>('.insigh-pannel__each');
    this.tracker = {
      discoveredIndices: [],
      totalInsights: Math.max(6, this.trgInsights.length),
    };

    document.body.classList.add('is-muted');
    if (this.insightOverlay) {
      gsap.set(this.insightOverlay, { autoAlpha: 0 });
    }
    this.bindEvents();
  }

  private ensureDrone(): void {
    if (this.audioCtx) return;
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return;

    const ctx = new AudioContextCtor();
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.connect(ctx.destination);

    const o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.setValueAtTime(110, ctx.currentTime);
    o1.connect(gain);
    o1.start();

    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(165, ctx.currentTime);
    o2.connect(gain);
    o2.start();

    this.audioCtx = ctx;
    this.masterGain = gain;
    this.osc1 = o1;
    this.osc2 = o2;
  }

  private setDroneGain(target: number, fadeSeconds: number): void {
    if (!this.audioCtx || !this.masterGain) return;
    const now = this.audioCtx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(target, now + fadeSeconds);
  }

  private bindEvents(): void {
    const onSoundClick = (e: Event) => {
      e.stopPropagation();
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

        const quote = el.dataset.insight || '';
        if (this.insightTextEl) {
          this.insightTextEl.textContent = quote;
        }
        this.animateInsightReveal(quote);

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
    const awayTitle = 'Still calibrating\u2026';
    const onFocus = () => {
      document.title = originalTitle;
      if (this.wave.isAnimating && this.audioCtx) {
        void this.audioCtx.resume().catch(() => {});
        this.setDroneGain(0.04, 1.0);
      }
    };
    const onBlur = () => {
      document.title = awayTitle;
      if (this.audioCtx && this.wave.isAnimating) {
        this.setDroneGain(0, 0.5);
        void this.audioCtx.suspend().catch(() => {});
      }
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
      this.ensureDrone();
      if (this.audioCtx) {
        void this.audioCtx.resume().catch(() => {});
        this.setDroneGain(0.04, 4);
      }
      gsap.to(this.wave.params, {
        amplitude: this.wave.params.targetAmplitude,
        frequency: this.wave.params.highFrequency,
        duration: 0.6,
        ease: 'power2.inOut',
        onStart: () => this.wave.start(),
      });
    } else {
      document.body.classList.add('is-muted');
      this.setDroneGain(0, 1.4);
      gsap.to(this.wave.params, {
        amplitude: 0,
        frequency: this.wave.params.lowFrequency,
        duration: 1.4,
        ease: 'power3.inOut',
        onComplete: () => this.wave.stop(),
      });
    }
  }

  private animateInsightReveal(quote: string): void {
    if (!this.insightTextEl || !this.insightOverlay) return;
    const words = quote.trim().split(/\s+/).filter(Boolean).length;
    const duration = Math.max(3.5, words * 0.32);

    this.insightSplit?.revert();
    const split = SplitText.create(this.insightTextEl, {
      type: 'chars, words',
      wordsClass: 'js-words',
    });
    this.insightSplit = split;

    const tl = gsap
      .timeline({ paused: true })
      .from(split.chars, { opacity: 0, duration: 1, ease: 'power1.out', stagger: 0.05 })
      .to(this.insightOverlay, { autoAlpha: 1, duration: 0.5 }, 0);

    tl.tweenTo(tl.totalDuration(), {
      duration: Math.min(duration * 0.6, 2.2),
      ease: 'power1.inOut',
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
    this.insightSplit?.revert();
    this.insightSplit = null;
    this.wave.stop();
    try {
      this.osc1?.stop();
      this.osc2?.stop();
      void this.audioCtx?.close();
    } catch {
      // Ignore WebAudio teardown errors
    }
    this.cleanupFns.forEach((fn) => fn());
    this.cleanupFns = [];
  }
}
