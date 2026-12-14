import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

export class SectionAnimations {
  private cleanupFns: Array<() => void> = [];
  private splits: SplitText[] = [];
  private readonly reducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  constructor() {
    this.initTypographyAndIndices();
    this.initStatsSection();
    this.initStatsLines();
    this.initImportanceBeats();
    this.initEncounterPendulums();
    this.initOnClockSection();
    this.initBalanceSection();
    this.initCycleSection();
    this.initSolutionHeroDecor();
    this.initTypogTravel();
    this.initEnderSection();
    this.initFooterAnimations();
  }

  private initTypographyAndIndices(): void {
    const titleSections = document.querySelectorAll(
      'section:has(.title_serif), section:has(.title_sans), section:has(.description)',
    );
    titleSections.forEach((sec) => {
      const targets = sec.querySelectorAll('.title_serif, .title_sans, .description');
      if (!targets.length) return;
      const split = SplitText.create(targets, { type: 'chars, words', wordsClass: 'js-words' });
      this.splits.push(split);
      const tl = gsap
        .timeline({
          scrollTrigger: this.reducedMotion
            ? undefined
            : {
                trigger: sec,
                start: 'top 80%',
              },
        })
        .from(split.chars, { opacity: 0, duration: 2, ease: 'power1.out', stagger: 0.02 });
      if (this.reducedMotion) tl.progress(1);
    });

    const parags = document.querySelectorAll('.parag');
    parags.forEach((p) => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: p,
            start: 'top 80%',
          },
        })
        .to(p, {
          duration: 3,
          ease: 'sine.out',
          '--mask': 'linear-gradient(-15deg, transparent -50%, black 0%)',
        });
    });

    const subtitles = document.querySelectorAll('.subtitle');
    subtitles.forEach((sub) => {
      const txt = sub.querySelector('.subtitle__text');
      if (!txt) return;
      const split = SplitText.create(txt, { type: 'chars, words', wordsClass: 'js-words' });
      this.splits.push(split);
      const tl = gsap
        .timeline({ paused: true })
        .from(split.chars, { opacity: 0, duration: 2, ease: 'power1.out', stagger: 0.02 });
      if (this.reducedMotion) {
        tl.progress(1);
      }
      ScrollTrigger.create({
        trigger: sub,
        start: 'top 100%',
        toggleClass: 'is-subt',
        onEnter: () => tl.play(),
      });
    });

    const sectionIndices = document.querySelectorAll('.section-index');
    sectionIndices.forEach((idxEl) => {
      const num = idxEl.querySelector('.section-index__index');
      const solidPath = idxEl.querySelector('.index_path__solid');
      const svg = idxEl.querySelector('.section-index__svg');
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: idxEl,
          start: 'top 80%',
        },
      });
      if (solidPath) tl.from(solidPath, { duration: 2, drawSVG: '0%', ease: 'power3.inOut' }, 0);
      if (svg) tl.from(svg, { duration: 2, rotation: -360, ease: 'power3.inOut' }, '<');
      if (num) tl.from(num, { duration: 0.8, opacity: 0 }, '<50%');
    });
  }

  private initStatsSection(): void {
    const section = document.querySelector('.stats');
    if (!section) return;
    const parags = document.querySelectorAll('.small-parag');
    const spanList = document.querySelectorAll('.stats__stats__ul');
    const spans = document.querySelectorAll('.stats__stats__number');
    const circles = document.querySelectorAll(
      '.stats_stats__pattern, .stats_stats__solid, .stats_stats__border',
    );
    const imgPattern = document.querySelector('.stats_stats__pattern img');

    const tlsSplits: gsap.core.Timeline[] = [];
    const rowStride = 110;
    spans.forEach((el, i) => {
      gsap.set(el, { yPercent: rowStride * i });
      const split = SplitText.create(el, { type: 'chars, words', wordsClass: 'js-words' });
      this.splits.push(split);
      const tl = gsap.timeline({ paused: true }).to(split.chars, {
        delay: i * 0.1,
        duration: 2,
        yPercent: `-=${rowStride * Math.max(0, spans.length - 1)}`,
        ease: 'power3.out',
        stagger: 0.075,
      });
      if (this.reducedMotion) tl.progress(1);
      tlsSplits.push(tl);
    });

    gsap
      .timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 70%',
        },
      })
      .from(circles, { scale: 0, duration: 2, ease: 'expo.out', stagger: 0.2 }, '<')
      .from(imgPattern, { scale: 2, duration: 2, ease: 'expo.out' }, '<')
      .from(spanList, { scale: 0, duration: 2, ease: 'expo.out' }, '<25%')
      .add(() => tlsSplits.forEach((t) => t.play()), '<')
      .from(parags, { duration: 3, opacity: 0 }, 1.5);
  }

  private initStatsLines(): void {
    const trigger = document.querySelector('.stats');
    if (!trigger) return;
    const lineOpac = document.querySelectorAll('.stats .stats__opac__line');
    const lineSvg = document.querySelectorAll('.stats .stats__solid');
    if (!lineOpac.length && !lineSvg.length) return;

    const animaLines = gsap
      .timeline({ paused: true, repeat: -1 })
      .fromTo(lineSvg, { drawSVG: '0% 0%' }, { duration: 1.5, drawSVG: '100% 0%', ease: 'power3.in', stagger: 0.175 })
      .to(lineSvg, { duration: 3, drawSVG: '100% 100%', ease: 'power3.out', stagger: 0.175 }, '<50%');

    gsap.set(lineSvg, { drawSVG: '0% 0%' });

    const tlLines = gsap
      .timeline({ paused: true })
      .from(lineOpac, { duration: 3, drawSVG: '0% 0%', stagger: 0.2, ease: 'power3.inOut' })
      .add(() => {
        animaLines.play();
      }, 0);

    ScrollTrigger.create({
      trigger,
      start: 'top 80%',
      end: 'bottom top',
      onEnter: () => {
        tlLines.play();
        animaLines.play();
      },
      onEnterBack: () => animaLines.play(),
      onLeave: () => animaLines.pause(),
      onLeaveBack: () => animaLines.pause(),
    });
  }

  private initImportanceBeats(): void {
    const trigger = document.querySelector('.importance__beats');
    const lineOpac = document.querySelector('.importance__beats__svg__opac path');
    const lineSvg = document.querySelector('.importance__beats__svg__solid path');
    if (!trigger || !lineOpac || !lineSvg) return;

    gsap.set(lineSvg, { drawSVG: '0% 0%' });
    gsap
      .timeline({
        scrollTrigger: {
          trigger,
          start: 'top 90%',
        },
      })
      .from(lineOpac, { duration: 1.8, drawSVG: '0% 0%' })
      .add(() => {
        gsap
          .timeline({ repeat: -1, delay: 1 })
          .fromTo(lineSvg, { drawSVG: '0% 0%' }, { duration: 1.5, drawSVG: '100% 0%', ease: 'power3.in' })
          .to(lineSvg, { duration: 3, drawSVG: '100% 100%', ease: 'power3.out' }, '<85%');
      }, 0);
  }

  private initEncounterPendulums(): void {
    const section = document.querySelector('.encounter') || document.querySelector('.encouter');
    const eachPend = document.querySelectorAll('.encounter__pendulum__each');
    const imgPend = document.querySelectorAll('.pendulum__ball__img');
    if (!section || eachPend.length < 3 || imgPend.length < 3) return;

    gsap.set([imgPend[2]], { opacity: 0 });

    const tlPendulum = gsap
      .timeline({ repeat: -1, paused: true, defaults: { duration: 0.85 } })
      .to(eachPend[0], {
        onStart: () => {
          gsap.set(imgPend[0], { opacity: 1 });
        },
        rotation: 35,
        transformOrigin: 'top right',
        ease: 'power1.out',
      })
      .to(eachPend[0], {
        onComplete: () => {
          gsap.set(imgPend[0], { opacity: 0 });
        },
        rotation: 0,
        transformOrigin: 'top right',
        ease: 'power1.in',
      })
      .to(eachPend[2], {
        onStart: () => {
          gsap.set(imgPend[2], { opacity: 1 });
        },
        rotation: -35,
        transformOrigin: 'top left',
        ease: 'power1.out',
      })
      .to(eachPend[2], {
        onComplete: () => {
          gsap.set(imgPend[2], { opacity: 0 });
        },
        rotation: 0,
        transformOrigin: 'top left',
        ease: 'power1.in',
      });

    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      onEnter: () => tlPendulum.play(),
      onEnterBack: () => tlPendulum.play(),
      onLeave: () => tlPendulum.pause(),
      onLeaveBack: () => tlPendulum.pause(),
    });
  }

  private initOnClockSection(): void {
    const trigger = document.querySelector('.onclock');
    if (!trigger) return;
    const lineOpac = document.querySelectorAll('.onclock__spiral__original .onclock__lines__opac path');
    const lineSvg = document.querySelectorAll('.onclock__spiral__original .onclock__lines__solid path');
    const eachText = document.querySelectorAll<HTMLElement>('.onclock__word');

    const istFormatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    eachText.forEach((wordEl) => {
      const textNode = wordEl.querySelector<HTMLElement>('.onclock__word__text');
      if (!textNode) return;
      const originalLabel = textNode.textContent || '';
      const onEnter = () => {
        textNode.textContent = istFormatter.format(new Date());
      };
      const onLeave = () => {
        textNode.textContent = originalLabel;
      };
      wordEl.addEventListener('mouseenter', onEnter);
      wordEl.addEventListener('mouseleave', onLeave);
      wordEl.addEventListener('focus', onEnter);
      wordEl.addEventListener('blur', onLeave);
      this.cleanupFns.push(() => {
        wordEl.removeEventListener('mouseenter', onEnter);
        wordEl.removeEventListener('mouseleave', onLeave);
        wordEl.removeEventListener('focus', onEnter);
        wordEl.removeEventListener('blur', onLeave);
      });
    });

    const wordsContainer = document.querySelector<HTMLElement>('.onclock__words');
    if (wordsContainer) {
      const words = Array.from(wordsContainer.querySelectorAll<HTMLElement>('.onclock__word'));
      const layoutOval = () => {
        const count = words.length;
        const radius = (wordsContainer.getBoundingClientRect().width / 2) * 1.6;
        words.forEach((el, i) => {
          const angle = (i / count) * 2 * Math.PI;
          const transformVal = `rotate(${angle}rad) translate(0, ${-radius}px) rotate(${-angle}rad)`;
          el.style.setProperty('--_rest', transformVal);
          el.style.transform = `translate(-50%, -50%) ${transformVal}`;
        });
      };
      layoutOval();
      window.addEventListener('resize', layoutOval);
      this.cleanupFns.push(() => window.removeEventListener('resize', layoutOval));
    }

    const animaLines = gsap
      .timeline({ paused: true, repeat: -1 })
      .fromTo(lineSvg, { drawSVG: '0% 0%' }, { duration: 1.5, drawSVG: '100% 0%', ease: 'power3.in', stagger: 0.175 })
      .to(lineSvg, { duration: 3, drawSVG: '100% 100%', ease: 'power3.out', stagger: 0.175 }, '<50%');

    gsap.set(lineSvg, { drawSVG: '0% 0%' });

    const tlLines = gsap
      .timeline({ paused: true })
      .from(lineOpac, { duration: 3, drawSVG: '0% 0%', stagger: 0.2, ease: 'power3.inOut' })
      .add(() => {
        animaLines.play();
      }, 0)
      .from(
        '.onclock__word__text',
        {
          duration: 1.2,
          scale: 0,
          opacity: 0,
          stagger: { amount: 1, from: 'start' },
          ease: 'power3.out',
        },
        1.5,
      );

    ScrollTrigger.create({
      trigger,
      start: 'top 80%',
      end: 'bottom top',
      onEnter: () => {
        tlLines.play();
        animaLines.play();
      },
      onEnterBack: () => animaLines.play(),
      onLeave: () => animaLines.pause(),
      onLeaveBack: () => animaLines.pause(),
    });
  }

  private initBalanceSection(): void {
    const trigger = document.querySelector('.the-balance');
    if (!trigger) return;
    const svgs = document.querySelectorAll('.the-balance__pointers__svg');
    const lineOpac = document.querySelectorAll('.point-opac');
    const lineSvg = document.querySelectorAll('.point-solid');

    if (svgs.length >= 3) {
      gsap.set([svgs[0], svgs[2]], { rotateX: 180 });
    }
    gsap.set(lineSvg, { drawSVG: '0% 0%' });

    const animaLines = gsap.timeline({ paused: true, repeat: -1 }).timeScale(0.5);
    if (lineSvg.length >= 4) {
      animaLines
        .fromTo(
          [lineSvg[0], lineSvg[2]],
          { drawSVG: '100% 80%' },
          { duration: 1.5, drawSVG: '15% 15%', ease: 'power2.inOut', stagger: 0.15 },
        )
        .fromTo(
          [lineSvg[1], lineSvg[3]],
          { drawSVG: '30% 50%' },
          { duration: 1.5, drawSVG: '85% 85%', ease: 'power2.inOut', stagger: 0.175 },
          0,
        );
    }

    const tlLines = gsap
      .timeline({ paused: true })
      .from(lineOpac, { duration: 3, drawSVG: '0% 0%', stagger: 0.2, ease: 'power3.inOut' })
      .add(() => {
        animaLines.play();
      }, 0);

    ScrollTrigger.create({
      trigger,
      start: 'top 80%',
      end: 'bottom top',
      onEnter: () => {
        tlLines.play();
        animaLines.play();
      },
      onEnterBack: () => animaLines.play(),
      onLeave: () => animaLines.pause(),
      onLeaveBack: () => animaLines.pause(),
    });
  }

  private initCycleSection(): void {
    const trigger = document.querySelector('.cycle__wrapper');
    if (!trigger) return;
    ScrollTrigger.create({
      trigger,
      start: 'top 100%',
      toggleClass: 'is-cycles-active',
      end: 'bottom 0%',
    });
  }

  private initSolutionHeroDecor(): void {
    const trigger = document.querySelector('.solution__hero');
    if (!trigger) return;
    const decorCtn = document.querySelectorAll('.solution__decor');
    const decorCircles = document.querySelectorAll('.solution__decor circle');

    const tl = gsap
      .timeline({ paused: true })
      .from(decorCircles, {
        duration: 3,
        transformOrigin: 'center',
        scale: 0.6,
        stagger: 0.2,
        ease: 'elastic.out(0.6,0.4)',
      })
      .from(decorCtn, { duration: 0.5, ease: 'power1.inOut', opacity: 0, y: 20 }, '<');

    ScrollTrigger.create({
      trigger,
      start: 'top 80%',
      onEnter: () => tl.play(),
    });
  }

  private initTypogTravel(): void {
    const trigger = document.querySelector('.typog__travel');
    if (!trigger) return;
    const items = document.querySelectorAll('.typog__word > *');
    const ctn = document.querySelectorAll('.typog__words');

    gsap
      .timeline({
        defaults: { ease: 'power4.inOut', duration: 1 },
        scrollTrigger: {
          trigger,
          start: 'top top',
          end: 'bottom -25%',
          scrub: true,
        },
      })
      .to(items, { y: 0, x: '-5rem', scale: 0.75, rotateX: 90, rotateY: 45, stagger: 0.1 })
      .to(items, { opacity: 0, duration: 0.8, stagger: 0.1 }, '<')
      .to(ctn, { scale: 0.6, yPercent: 10, duration: 2, ease: 'linear' }, 0);
  }

  private initEnderSection(): void {
    const trigger = document.querySelector('.ender');
    if (!trigger) return;
    const descr1 = document.querySelectorAll('.ender__content__descr');
    const descr2 = document.querySelectorAll('.ender__content__descr2');
    const medias = document.querySelectorAll('.ender__media');

    const tlEnder = gsap
      .timeline({ paused: true, defaults: { ease: 'linear', duration: 1 } })
      .fromTo(medias, { y: '50svh', yPercent: 50 }, { y: '-50svh', yPercent: -50, stagger: 0.6 })
      .from(
        medias,
        { x: gsap.utils.wrap(['15vw', '-15vw']), duration: 0.5, stagger: 0.6, ease: 'power1.out' },
        0,
      )
      .to(
        medias,
        { x: gsap.utils.wrap(['15vw', '-15vw']), duration: 0.5, stagger: 0.6, ease: 'power1.in' },
        0.5,
      )
      .from(descr2, { opacity: 0, duration: 0.2 }, 1.5)
      .to(descr1, { opacity: 0, duration: 0.2 }, '<');

    ScrollTrigger.create({
      trigger,
      start: 'top 100%',
      end: 'bottom 0%',
      onUpdate: (self) => tlEnder.progress(self.progress),
    });
  }

  private initFooterAnimations(): void {
    const trigger = document.querySelector('.footer');
    if (!trigger) return;
    const lineSvg = document.querySelectorAll('.footer-decor-solid');
    const ctaLines = document.querySelectorAll('.cta-button');
    const yearEl = document.querySelector('.year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    const animaLines = gsap
      .timeline({ paused: true, repeat: -1 })
      .fromTo(lineSvg, { drawSVG: '0% 0%' }, { duration: 2, drawSVG: '50% 100%', ease: 'power3.in', stagger: 0.3 })
      .to(lineSvg, { duration: 3, drawSVG: '100% 100%', ease: 'power3.out', stagger: 0.3 }, '<75%');

    const animaCta = gsap
      .timeline({ paused: true, repeat: -1 })
      .fromTo(ctaLines, { drawSVG: '0% 0%' }, { duration: 2, drawSVG: '50% 100%', ease: 'power3.inOut', stagger: 0.2 })
      .to(ctaLines, { duration: 2, drawSVG: '100% 100%', ease: 'power3.out', stagger: 0.3 }, '<50%');

    ScrollTrigger.create({
      trigger,
      start: 'top 100%',
      onEnter: () => {
        animaLines.play();
        animaCta.play();
      },
      onEnterBack: () => {
        animaLines.play();
        animaCta.play();
      },
      onLeave: () => {
        animaLines.pause();
        animaCta.pause();
      },
      onLeaveBack: () => {
        animaLines.pause();
        animaCta.pause();
      },
    });
  }

  destroy(): void {
    this.splits.forEach((s) => s.revert());
    this.splits = [];
    this.cleanupFns.forEach((fn) => fn());
    this.cleanupFns = [];
  }
}
