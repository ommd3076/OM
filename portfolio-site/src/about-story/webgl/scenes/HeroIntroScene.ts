import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { RevealModelWrapper, type RevealShaderManager } from '../RevealMaterial';
import { Particles } from '../Particles';
import { deformWomanToMan } from '../objects/DeformMan';
import { shouldAutostartFromSearch } from '../../utils/sleepExperienceLogic';
import type { Experience } from '../Experience';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

class NevoaMist {
  group: THREE.Group;
  material: THREE.ShaderMaterial;
  vaporTrail: THREE.Mesh;

  constructor(parentGroup: THREE.Group) {
    this.group = new THREE.Group();
    parentGroup.add(this.group);

    const geometry = new THREE.PlaneGeometry(14, 10, 64, 64);
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uTrailLength: { value: 8 },
        uTrailWidth: { value: 1 },
        uFlowSpeed: { value: 1.5 },
        uOpacity: { value: 0 },
        uColorStart: { value: new THREE.Color(0xffffff) },
        uColorEnd: { value: new THREE.Color(0x87ceeb) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uTrailLength;
        uniform float uTrailWidth;
        uniform float uFlowSpeed;
        uniform float uOpacity;
        uniform vec3 uColorStart;
        uniform vec3 uColorEnd;
        varying vec2 vUv;

        float getTrailShape(vec2 pos, float time) {
          float curve1 = sin(pos.y * 0.4 + time * uFlowSpeed) * 0.2;
          float trail1 = 1.0 - smoothstep(0.0, uTrailWidth * 0.5, abs(pos.x - curve1));

          float curve2 = sin(pos.y * 0.6 + time * uFlowSpeed * 0.8 + 1.5) * 0.4;
          float trail2 = 1.0 - smoothstep(0.0, uTrailWidth * 0.3, abs(pos.x - curve2 - 0.8));

          float curve3 = sin(pos.y * 0.5 + time * uFlowSpeed * 0.7 - 1.0) * 0.3;
          float trail3 = 1.0 - smoothstep(0.0, uTrailWidth * 0.25, abs(pos.x - curve3 + 0.6));

          float combinedTrail = max(trail1, max(trail2 * 0.6, trail3 * 0.4));
          float lengthFade = smoothstep(-uTrailLength * 0.5, -uTrailLength * 0.1, pos.y);
          lengthFade *= smoothstep(uTrailLength * 0.5, uTrailLength * 0.1, pos.y);
          return combinedTrail * lengthFade;
        }

        void main() {
          vec2 pos = (vUv - 0.5) * vec2(uTrailWidth * 2.5, uTrailLength);
          float trailShape = getTrailShape(pos, uTime);
          float colorMix = smoothstep(-uTrailLength * 0.3, uTrailLength * 0.3, pos.y);
          vec3 color = mix(uColorStart, uColorEnd, colorMix);
          float alpha = trailShape * uOpacity;
          gl_FragColor = vec4(color, alpha);
          if (alpha < 0.01) discard;
        }
      `,
      transparent: true,
      depthWrite: true,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

    this.vaporTrail = new THREE.Mesh(geometry, this.material);
    this.vaporTrail.position.set(0, 0, -5);
    this.vaporTrail.renderOrder = 0;
    this.vaporTrail.rotation.x = -Math.PI / 1.8;
    this.group.add(this.vaporTrail);
  }

  update(elapsedMs: number): void {
    this.material.uniforms.uTime.value = elapsedMs * 0.001;
  }
}

export class HeroIntroScene {
  private app: Experience;
  group: THREE.Group;
  groupWrap: THREE.Group;
  particles: Particles;
  nevoa!: NevoaMist;
  revealer!: RevealModelWrapper;
  revealerClone!: RevealModelWrapper;
  material!: RevealShaderManager;
  materialClone!: RevealShaderManager;
  tlRevealScene!: gsap.core.Timeline;
  private tlScrollGroup!: gsap.core.Timeline;
  private sectionTrigger: HTMLElement | null = null;
  private isReady = false;
  private cleanupFns: Array<() => void> = [];

  constructor(app: Experience) {
    this.app = app;
    this.group = new THREE.Group();
    this.groupWrap = new THREE.Group();
    this.groupWrap.add(this.group);
    this.app.scene.add(this.groupWrap);

    this.particles = new Particles(this.group, { particleCount: 6000 });
    const introModel = this.app.resources.items.IntroScene.scene;
    deformWomanToMan(introModel);
    this.group.add(introModel);

    const rimLight = new THREE.DirectionalLight('#cfe0ff', 0.55);
    rimLight.name = 'HeroRimLight';
    rimLight.position.set(-2, 3, -3);
    this.group.add(rimLight);

    // Dark blue silhouette clone revealed slightly ahead of the textured model
    const cloned = introModel.clone();
    cloned.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = new THREE.MeshBasicMaterial({
          color: new THREE.Color('#00025b'),
          side: THREE.DoubleSide,
        });
      }
    });
    this.revealerClone = new RevealModelWrapper(this.group, cloned, {
      noiseAmp: 0.9,
      noiseFreq: 0.5,
    });
    this.materialClone = this.revealerClone.material;
    this.revealerClone.model.position.set(0, -0.01, -0.1);

    this.revealer = new RevealModelWrapper(this.group, introModel, {
      noiseAmp: 0.9,
      noiseFreq: 0.5,
    });
    this.material = this.revealer.material;
    this.revealer.group.renderOrder = 2;

    this.group.position.set(0, -0.6, 0);
    this.group.scale.setScalar(1);

    this.nevoa = new NevoaMist(this.group);
    this.createAnimations();
    this.scrollGroup();
    this.setupPreloaderTransition();
    this.isReady = true;
  }

  private createAnimations(): void {
    const duration = 6;
    const scaleState = { scale: 0.7 };

    this.tlRevealScene = gsap
      .timeline({ defaults: { duration, ease: 'power4.out' } })
      .from(this.revealerClone.model.rotation, {
        y: Math.PI * 0.5,
        duration: duration * 0.5,
      })
      .fromTo(
        this.materialClone,
        { progress: -0.8 },
        {
          progress: 0.8,
          onUpdate: () => this.revealOnProgress(this.revealerClone, this.materialClone),
          onComplete: () => {
            this.revealerClone.group.remove(this.revealerClone.model);
          },
        },
        0,
      )
      .fromTo(
        this.material,
        { progress: -0.8 },
        {
          progress: 0.8,
          onUpdate: () => this.revealOnProgress(this.revealer, this.material),
        },
        '<5%',
      )
      .from(
        this.revealer.model.rotation,
        {
          y: Math.PI * 0.5,
          duration: duration * 0.5,
        },
        0.25,
      )
      .fromTo(
        scaleState,
        { scale: 0.7 },
        {
          scale: 1,
          duration: duration * 0.5,
          ease: 'power4.inOut',
          onUpdate: () => {
            this.revealerClone.model.scale.setScalar(scaleState.scale);
            this.revealer.model.scale.setScalar(scaleState.scale);
          },
        },
        0,
      )
      .fromTo(
        this.nevoa.material.uniforms.uOpacity,
        { value: 0 },
        { value: 0.3, duration: duration * 0.5, ease: 'power4.inOut' },
        '<20%',
      )
      .fromTo(
        this.particles.material.uniforms.uOpacity,
        { value: 0 },
        { value: 1, duration: duration * 0.5, ease: 'power4.inOut' },
        '<20%',
      );
  }

  private revealOnProgress(wrapper: RevealModelWrapper, manager: RevealShaderManager): void {
    manager.revealRadius = wrapper.revealRadius;
    for (const mat of manager.patchedMaterials) {
      const uniforms = mat.userData?.revealUniforms;
      if (uniforms) {
        uniforms.uTime.value = this.app.time.elapsed * 0.001;
        uniforms.uProgress.value = manager.progress;
      }
    }
  }

  private scrollGroup(): void {
    const distance = 1.5;
    this.sectionTrigger = document.querySelector('.hero');
    const heroContent = document.querySelector('.hero__content');
    const heroScroll = document.querySelector('.hero__scroll');
    const scaleState = { scale: 1 };

    this.tlScrollGroup = gsap
      .timeline({ paused: true, defaults: { duration: 1, ease: 'linear' } })
      .to(this.group.position, { y: distance })
      .to(this.group.rotation, { x: Math.PI * 0.1, y: -Math.PI * 0.1 }, '<')
      .fromTo(
        scaleState,
        { scale: 1 },
        {
          immediateRender: false,
          scale: 1.1,
          ease: 'power3.out',
          onUpdate: () => this.group.scale.setScalar(scaleState.scale),
        },
        '<',
      )
      .to(heroContent, { duration: 0.85, y: '80vh', opacity: 0 }, '<')
      .to(heroScroll, { duration: 0.2, opacity: 0 }, '<');

    if (this.sectionTrigger) {
      ScrollTrigger.create({
        trigger: this.sectionTrigger,
        start: 'top 1%',
        toggleClass: 'is-hero',
        end: 'bottom 0%',
        onEnterBack: () => {
          this.group.visible = true;
        },
        onLeaveBack: () => {
          this.group.visible = true;
        },
        onLeave: () => {
          this.group.visible = false;
        },
        scrub: true,
        onUpdate: (self) => {
          this.tlScrollGroup.progress(self.progress);
        },
      });
    }
  }

  private setupPreloaderTransition(): void {
    const lineLogo = document.querySelectorAll('.preloader .rect-solid');
    const titles = document.querySelectorAll<HTMLElement>('.hero__title__h1');
    const heroSubt = document.querySelector('.hero__subt');
    const itemsToAppear = document.querySelectorAll(
      '.hero__scroll, .trg-sound, .insigh-pannel, .main-logo, .trg-note',
    );
    const preloader = document.querySelector<HTMLElement>('.preloader');
    const wordmark = document.querySelector<HTMLElement>('.preloader__wordmark');
    const counterEl = document.querySelector<HTMLElement>('.preloader__count');
    const loadingSpan = document.querySelector<HTMLElement>('.preloader__span');
    const enterEl = document.querySelector<HTMLElement>('.preloader__enter');

    const maskState = { mask_transparent: 100, mask_black: 150 };

    const animalines = gsap
      .timeline({ repeat: -1 })
      .timeScale(0.5)
      .fromTo(
        lineLogo,
        { drawSVG: '100% 80%' },
        { duration: 0.7, drawSVG: '0% 20%', ease: 'power2.in', stagger: 0.15 },
      )
      .to(lineLogo, { duration: 1.5, drawSVG: '0% 0%', ease: 'power2.out', stagger: 0.15 });

    if (wordmark) {
      gsap.fromTo(
        wordmark,
        { clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0% 0 0)', duration: 2.2, ease: 'power2.out' },
      );
    }

    if (enterEl) {
      gsap.set(enterEl, { autoAlpha: 0 });
    }

    let counterRaf = 0;
    const cancelCounter = () => {
      if (counterRaf) {
        window.cancelAnimationFrame(counterRaf);
        counterRaf = 0;
      }
    };
    if (counterEl) {
      const startTime = performance.now();
      const countDuration = 1800;
      const tickCounter = (now: number) => {
        const progress = Math.min(1, (now - startTime) / countDuration);
        const val = Math.round(progress * 100);
        counterEl.textContent = String(val).padStart(3, '0');
        if (progress < 1) {
          counterRaf = window.requestAnimationFrame(tickCounter);
        } else {
          counterRaf = 0;
          const fadeTargets = [counterEl, loadingSpan].filter(Boolean);
          gsap.to(fadeTargets, {
            opacity: 0,
            duration: 0.4,
            ease: 'power2.out',
            onComplete: () => {
              if (enterEl) {
                gsap.to(enterEl, { autoAlpha: 1, duration: 0.4, ease: 'power2.out' });
              }
            },
          });
        }
      };
      counterRaf = window.requestAnimationFrame(tickCounter);
    }
    this.cleanupFns.push(cancelCounter);

    const masterIntro = gsap
      .timeline({ paused: true, defaults: { duration: 1.2, ease: 'expo.out' } })
      .timeScale(0.75)
      .to(preloader, {
        autoAlpha: 0,
        scale: 1.1,
        ease: 'power2.inOut',
        duration: 0.6,
        onComplete: () => {
          cancelCounter();
          if (preloader) preloader.style.display = 'none';
          animalines.pause();
          document.body.classList.remove('is-loading');
          document.body.dataset.experienceState = 'entered';
        },
      })
      .add(this.tlRevealScene)
      .fromTo(
        maskState,
        { mask_transparent: 100, mask_black: 150 },
        {
          duration: 6,
          mask_transparent: 0,
          mask_black: 0,
          onUpdate: () => {
            titles.forEach((el, idx) => {
              gsap.delayedCall(idx * 0.2, () => {
                el.style.setProperty(
                  '--mask',
                  `linear-gradient(-15deg, transparent ${maskState.mask_transparent}%, black ${maskState.mask_black}%)`,
                );
              });
            });
          },
        },
        '<25%',
      )
      .to(
        heroSubt,
        {
          duration: 3,
          ease: 'sine.out',
          '--mask': 'linear-gradient(-15deg, transparent -50%, black 0%)',
        },
        '<',
      )
      .from(itemsToAppear, { ease: 'sine.out', opacity: 0 }, '<30%');

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onEnterClick = () => {
      if (masterIntro.progress() === 0 && !masterIntro.isActive()) {
        if (prefersReducedMotion) {
          masterIntro.progress(1);
          this.revealOnProgress(this.revealer, this.material);
          if (preloader) preloader.style.display = 'none';
          animalines.pause();
          document.body.classList.remove('is-loading');
          document.body.dataset.experienceState = 'entered';
          return;
        }
        document.body.dataset.experienceState = 'entering';
        masterIntro.play();
      }
    };

    if (preloader) {
      preloader.addEventListener('click', onEnterClick);
      this.cleanupFns.push(() => preloader.removeEventListener('click', onEnterClick));
    }

    document.body.classList.add('webgl-ready');
    document.body.dataset.experienceState = 'ready';

    if (shouldAutostartFromSearch(window.location.search)) {
      masterIntro.progress(1);
      this.revealOnProgress(this.revealer, this.material);
      if (preloader) preloader.style.display = 'none';
      animalines.pause();
      document.body.classList.remove('is-loading');
      document.body.dataset.experienceState = 'entered';
    }
  }

  update(elapsedMs: number): void {
    if (!this.isReady) return;
    if (!this.sectionTrigger || !this.sectionTrigger.classList.contains('is-hero')) return;
    this.nevoa.update(elapsedMs);
    this.particles.update(elapsedMs);
    gsap.to(this.groupWrap.rotation, {
      duration: 3,
      ease: 'expo.out',
      y: gsap.utils.mapRange(0, this.app.sizes.width, -0.1, 0.1, this.app.sizes.mouse.x),
      x: gsap.utils.mapRange(0, this.app.sizes.height, -0.1, 0.05, this.app.sizes.mouse.y),
    });
  }

  destroy(): void {
    this.cleanupFns.forEach((fn) => fn());
    this.cleanupFns = [];
  }
}
