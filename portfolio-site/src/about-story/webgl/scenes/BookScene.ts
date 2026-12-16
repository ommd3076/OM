import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Particles } from '../Particles';
import { buildPageTexture, samplePaperColor } from '../objects/BookPages';
import type { Experience } from '../Experience';

gsap.registerPlugin(ScrollTrigger);

export class BookScene {
  private app: Experience;
  group: THREE.Group;
  groupWrap: THREE.Group;
  private book: THREE.Object3D;
  private mixer: THREE.AnimationMixer;
  private actions: THREE.AnimationAction[] = [];
  private particles: Particles;
  private tlOpenBook!: gsap.core.Timeline;
  private sectionTrigger: HTMLElement | null = null;
  private isReady = false;

  constructor(app: Experience) {
    this.app = app;
    this.group = new THREE.Group();
    this.groupWrap = new THREE.Group();
    this.groupWrap.add(this.group);
    this.app.scene.add(this.groupWrap);

    this.particles = new Particles(this.group, {
      particleCount: 6,
      areaX: 0.3,
      areaZ: 3,
      uSize: 15,
    });
    this.particles.particles.position.set(0, 0.1, 0);
    this.particles.particles.rotation.set(0, 0, Math.PI);
    this.particles.particles.scale.setScalar(0.1);

    const pixelCanvas = document.createElement('canvas');
    pixelCanvas.width = 32;
    pixelCanvas.height = 32;
    const pCtx = pixelCanvas.getContext('2d');
    if (pCtx) {
      pCtx.clearRect(0, 0, 32, 32);
      pCtx.fillStyle = '#fef1d0';
      pCtx.fillRect(14, 14, 4, 4);
    }
    this.particles.useCanvasAtlas(pixelCanvas, 1, 1);

    const bookGltf = this.app.resources.items.Book;
    this.book = bookGltf.scene;
    this.applyBookPageTextures(this.book);
    this.group.add(this.book);

    this.mixer = new THREE.AnimationMixer(this.book);
    bookGltf.animations.forEach((clip) => {
      const action = this.mixer.clipAction(clip);
      action.reset();
      action.setLoop(THREE.LoopOnce, 0);
      action.clampWhenFinished = true;
      this.actions.push(action);
    });

    this.createInteraction();
    this.scrollGroup();
    this.isReady = true;
  }

  private createInteraction(): void {
    const scaleState = { scale: 0.6 };
    this.tlOpenBook = gsap
      .timeline({ paused: true, defaults: { duration: 3, ease: 'linear' } })
      .fromTo(
        this.book.rotation,
        { x: Math.PI * 0.5, y: 0, z: Math.PI * 2 },
        { x: 0.54, y: 0, z: 0.1, ease: 'power1.in' },
        0,
      )
      .fromTo(this.book.position, { x: -0.2, y: 0 }, { x: 0.71, y: -0.9, ease: 'power4.in' }, 0)
      .fromTo(
        scaleState,
        { scale: 0.55 },
        {
          scale: 0.79,
          ease: 'power2.in',
          onUpdate: () => this.book.scale.setScalar(scaleState.scale),
        },
        0,
      );

    this.actions.forEach((action) => {
      const clip = action.getClip();
      action.reset();
      action.play();
      action.paused = true;
      this.tlOpenBook.fromTo(action, { time: 0 }, { ease: 'power2.in', time: clip.duration * 0.8 }, 0);
    });
  }

  private scrollGroup(): void {
    const distance = 1.85;
    this.sectionTrigger = document.querySelector('.footer');
    if (this.sectionTrigger) {
      let endHeight = this.sectionTrigger.getBoundingClientRect().height * 1.01;
      if (window.innerWidth < 570) {
        this.group.position.set(0, -0.315, 0);
        endHeight = this.sectionTrigger.getBoundingClientRect().height * 1.05;
        this.group.scale.setScalar(0.5);
      }

      const tlScroll = gsap
        .timeline({ paused: true, defaults: { duration: 1, ease: 'linear' } })
        .from(this.group.position, { y: -distance });

      ScrollTrigger.create({
        trigger: this.sectionTrigger,
        start: 'clamp(top bottom)',
        toggleClass: 'is-footer-active',
        end: `+=${endHeight}`,
        onEnter: () => {
          this.group.visible = true;
        },
        onLeaveBack: () => {
          this.group.visible = false;
        },
        scrub: true,
        onUpdate: (self) => {
          this.tlOpenBook.progress(self.progress);
          tlScroll.progress(self.progress);
        },
      });
    }
    this.group.visible = false;
  }

  private applyBookPageTextures(book: THREE.Object3D): void {
    const meshLog: Array<{ mesh: string; mat: string; map: string }> = [];
    let pageAssigned = 0;

    book.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      const nextMats = mats.map((mat) => {
        if (!mat) return mat;
        const std = mat as THREE.MeshStandardMaterial;
        meshLog.push({
          mesh: child.name || '(unnamed)',
          mat: mat.name || '(unnamed)',
          map: std.map?.name || '(none)',
        });

        const lowerMesh = (child.name || '').toLowerCase();
        const lowerMat = (mat.name || '').toLowerCase();
        const isCover = lowerMesh.includes('cover') || lowerMat.includes('cover');
        const isPageNamed =
          lowerMesh.includes('page') ||
          lowerMat.includes('page') ||
          lowerMesh.includes('paper') ||
          lowerMat.includes('paper') ||
          lowerMesh.includes('sheet') ||
          lowerMat.includes('sheet');
        if (isCover || (!std.map && !isPageNamed)) return mat;

        const isLeft =
          lowerMesh.includes('left') ||
          lowerMat.includes('left') ||
          (!lowerMesh.includes('right') && !lowerMat.includes('right') && pageAssigned === 0);
        const side: 'left' | 'right' = isLeft ? 'left' : 'right';
        pageAssigned += 1;

        const paperColor = std.map ? samplePaperColor(std.map) : '#f4efe4';
        const flipY = std.map ? std.map.flipY : true;
        const cloned = std.clone();
        if (cloned.color) {
          cloned.color.set('#ffffff');
        }
        cloned.map = buildPageTexture(side, paperColor, flipY, side === 'right');
        cloned.needsUpdate = true;
        return cloned;
      });
      child.material = Array.isArray(child.material) ? nextMats : nextMats[0];
    });

    console.info('[BookScene] page/cover inventory:', meshLog);
  }

  update(deltaMs: number): void {
    if (!this.isReady || !this.sectionTrigger?.classList.contains('is-footer-active')) return;
    this.particles.update(this.app.time.elapsed * 12);
    gsap.to(this.groupWrap.rotation, {
      duration: 3,
      ease: 'expo.out',
      y: gsap.utils.mapRange(0, this.app.sizes.width, -0.05, 0.05, this.app.sizes.mouse.x),
      x: gsap.utils.mapRange(0, this.app.sizes.height, -0.025, 0.025, this.app.sizes.mouse.y),
    });
    this.mixer.update(deltaMs * 0.001);
  }
}
