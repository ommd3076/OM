import gsap from 'gsap';

export class NoteModalController {
  private noteEl: HTMLElement | null;
  private triggerEl: HTMLElement | null;
  private faderEl: HTMLElement | null;
  private videoWrap: HTMLElement | null;
  private paragraphEl: HTMLElement | null;
  private closeEl: HTMLElement | null;
  private musicBg: HTMLAudioElement | null;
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

    if (this.noteEl) {
      this.noteEl.style.display = 'block';
      gsap.set(this.noteEl, { autoAlpha: 0 });
    }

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

    this.triggerEl?.addEventListener('click', onOpen);
    this.closeEl?.addEventListener('click', onClose);
    window.addEventListener('keydown', onKeyDown);

    this.cleanupFns.push(() => {
      this.triggerEl?.removeEventListener('click', onOpen);
      this.closeEl?.removeEventListener('click', onClose);
      window.removeEventListener('keydown', onKeyDown);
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
