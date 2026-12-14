import gsap from 'gsap';
import { formatMediaTime } from '../utils/sleepExperienceLogic';

export class NoteModalController {
  private noteEl: HTMLElement | null;
  private triggerEl: HTMLElement | null;
  private faderEl: HTMLElement | null;
  private videoWrap: HTMLElement | null;
  private paragraphEl: HTMLElement | null;
  private closeEl: HTMLElement | null;
  private musicBg: HTMLAudioElement | null;
  private videoEl: HTMLVideoElement | null;
  private cleanupFns: Array<() => void> = [];
  private readonly maskInitial = 'linear-gradient(-15deg, transparent 100%, black 150%)';

  constructor() {
    this.noteEl = document.querySelector<HTMLElement>('.note');
    this.triggerEl = document.querySelector<HTMLElement>('.trg-note');
    this.faderEl = document.querySelector<HTMLElement>('.note__fader__soft');
    this.videoWrap = document.querySelector<HTMLElement>('.note__video__wrap');
    this.paragraphEl = document.querySelector<HTMLElement>('.note__parag');
    this.closeEl = document.querySelector<HTMLElement>('.note__close');
    this.musicBg = document.querySelector<HTMLAudioElement>('.audio-bg');
    this.videoEl = document.querySelector<HTMLVideoElement>('.bunny-player__video');

    if (this.noteEl) {
      this.noteEl.style.display = 'block';
      gsap.set(this.noteEl, { autoAlpha: 0 });
    }

    this.initBunnyPlayerControls();
    this.bindEvents();
  }

  private bindEvents(): void {
    const onOpen = (e: Event) => {
      e.preventDefault();
      this.enterNote();
    };
    const onClose = () => this.exitNote();
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Escape' || e.key === 'Esc') && document.body.classList.contains('is-note-open')) {
        this.exitNote();
      }
    };
    const onBlur = () => {
      this.videoEl?.pause();
    };

    this.triggerEl?.addEventListener('click', onOpen);
    this.closeEl?.addEventListener('click', onClose);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('blur', onBlur);

    this.cleanupFns.push(() => {
      this.triggerEl?.removeEventListener('click', onOpen);
      this.closeEl?.removeEventListener('click', onClose);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('blur', onBlur);
    });
  }

  private initBunnyPlayerControls(): void {
    const player = document.querySelector<HTMLElement>('[data-bunny-player-init]');
    const video = player?.querySelector<HTMLVideoElement>('video');
    if (!player || !video) return;

    const setStatus = (status: string) => {
      if (player.getAttribute('data-player-status') !== status) {
        player.setAttribute('data-player-status', status);
      }
    };

    const progressEl = player.querySelector<HTMLElement>('.bunny-player__timeline-progress');
    const bufferedEl = player.querySelector<HTMLElement>('.bunny-player__timeline-buffered');
    const handleEl = player.querySelector<HTMLElement>('.bunny-player__timeline-handle');
    const durationEl = player.querySelector<HTMLElement>('[data-player-time-duration]');
    const currentEl = player.querySelector<HTMLElement>('[data-player-time-progress]');
    const timelineEl = player.querySelector<HTMLElement>('[data-player-timeline]');

    let hoverTimer = 0;
    const setHoverActive = () => {
      player.setAttribute('data-player-hover', 'active');
      window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => {
        player.setAttribute('data-player-hover', 'idle');
      }, 2500);
    };

    const togglePlay = () => {
      player.setAttribute('data-player-activated', 'true');
      if (video.paused || video.ended) {
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    const toggleMute = () => {
      video.muted = !video.muted;
      player.setAttribute('data-player-muted', video.muted ? 'true' : 'false');
    };

    const onPlayerClick = (e: Event) => {
      const target = e.target as HTMLElement | null;
      const control = target?.closest<HTMLElement>('[data-player-control]');
      if (!control) return;
      const type = control.getAttribute('data-player-control');
      if (type === 'play' || type === 'pause' || type === 'playpause') {
        togglePlay();
      } else if (type === 'mute') {
        toggleMute();
      } else if (type === 'fullscreen') {
        if (document.fullscreenElement) {
          void document.exitFullscreen().catch(() => {});
        } else {
          void player.requestFullscreen?.().catch(() => {});
        }
      }
    };

    const onTimeUpdate = () => {
      const dur = video.duration || 0;
      const cur = video.currentTime || 0;
      if (currentEl) currentEl.textContent = formatMediaTime(cur);
      if (durationEl && dur > 0) durationEl.textContent = formatMediaTime(dur);
      const pct = dur > 0 ? (cur / dur) * 100 : 0;
      if (progressEl) progressEl.style.transform = `translateX(${pct - 100}%)`;
      if (handleEl) handleEl.style.left = `${pct}%`;
      if (bufferedEl && dur > 0 && video.buffered.length > 0) {
        const bEnd = video.buffered.end(video.buffered.length - 1);
        bufferedEl.style.transform = `translateX(${(bEnd / dur) * 100 - 100}%)`;
      }
    };

    const onTimelineClick = (e: MouseEvent) => {
      if (!timelineEl || !video.duration) return;
      const rect = timelineEl.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      video.currentTime = ratio * video.duration;
      onTimeUpdate();
    };

    const onPlay = () => setStatus('playing');
    const onPause = () => setStatus('paused');
    const onEnded = () => setStatus('paused');
    const onLoadedMeta = () => {
      if (durationEl && video.duration) {
        durationEl.textContent = formatMediaTime(video.duration);
      }
      setStatus('ready');
    };

    player.addEventListener('click', onPlayerClick);
    player.addEventListener('mousemove', setHoverActive, { passive: true });
    timelineEl?.addEventListener('click', onTimelineClick);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('ended', onEnded);
    video.addEventListener('loadedmetadata', onLoadedMeta);

    this.cleanupFns.push(() => {
      window.clearTimeout(hoverTimer);
      player.removeEventListener('click', onPlayerClick);
      player.removeEventListener('mousemove', setHoverActive);
      timelineEl?.removeEventListener('click', onTimelineClick);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('ended', onEnded);
      video.removeEventListener('loadedmetadata', onLoadedMeta);
    });
  }

  enterNote(): void {
    const mask = { mask_transparent: 100, mask_black: 150 };
    if (!document.body.classList.contains('is-muted') && this.musicBg) {
      this.musicBg.volume = 0.15;
      this.musicBg.playbackRate = 0.5;
    }
    document.body.classList.add('is-note-open');
    if (this.noteEl) gsap.set(this.noteEl, { autoAlpha: 1 });

    const descr = document.querySelectorAll('.note__descr .js-words div');
    const credits = document.querySelectorAll('.note__list__a .js-words div');

    gsap
      .timeline({ defaults: { duration: 3, ease: 'sine.out' } })
      .fromTo(this.faderEl, { autoAlpha: 0 }, { autoAlpha: 1, pointerEvents: 'auto', duration: 0.6 })
      .fromTo(descr, { opacity: 0 }, { duration: 1.2, opacity: 1, stagger: 0.02 }, 0)
      .fromTo(
        mask,
        { mask_transparent: 100, mask_black: 150 },
        {
          mask_transparent: 0,
          mask_black: 0,
          onUpdate: () => {
            const val = `linear-gradient(-15deg, transparent ${mask.mask_transparent}%, black ${mask.mask_black}%)`;
            this.videoWrap?.style.setProperty('--mask', val);
            this.paragraphEl?.style.setProperty('--mask', val);
          },
        },
        0,
      )
      .fromTo([credits, this.closeEl], { opacity: 0 }, { duration: 1.2, opacity: 1, stagger: 0.02 }, '<50%');
  }

  exitNote(): void {
    if (!document.body.classList.contains('is-muted') && this.musicBg) {
      const musicState = { vol: this.musicBg.volume };
      this.musicBg.playbackRate = 1;
      gsap.to(musicState, {
        vol: 1,
        duration: 1,
        ease: 'sine.out',
        onUpdate: () => {
          if (this.musicBg) this.musicBg.volume = musicState.vol;
        },
      });
    }
    this.videoEl?.pause();

    const descr = document.querySelectorAll('.note__descr .js-words div');
    const credits = document.querySelectorAll('.note__list__a .js-words div');

    gsap
      .timeline({
        defaults: { duration: 0.6, ease: 'sine.out' },
        onComplete: () => {
          document.body.classList.remove('is-note-open');
        },
      })
      .to([this.noteEl, this.faderEl], { autoAlpha: 0 }, 0)
      .to([this.videoWrap, this.paragraphEl], { '--mask': this.maskInitial })
      .to(descr, { opacity: 0 }, 0)
      .to([credits, this.closeEl], { opacity: 0 }, 0);
  }

  destroy(): void {
    this.cleanupFns.forEach((fn) => fn());
    this.cleanupFns = [];
  }
}
