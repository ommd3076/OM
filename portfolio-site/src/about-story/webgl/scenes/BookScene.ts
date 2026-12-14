import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Particles } from '../Particles';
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
      particleCount: 15,
      areaX: 0.3,
      areaZ: 3,
      uSize: 15,
    });
    this.particles.particles.position.set(0, 0.1, 0);
    this.particles.particles.rotation.set(0, 0, Math.PI);
    this.particles.particles.scale.setScalar(0.1);
    const atlas = document.createElement('canvas');
    const tileSize = 64;
    atlas.width = tileSize * 3;
    atlas.height = tileSize;
    const atlasCtx = atlas.getContext('2d');
    if (atlasCtx) {
      atlasCtx.clearRect(0, 0, atlas.width, atlas.height);
      const specs: Array<{ size: number; color: string }> = [
        { size: 14, color: '#fef1d0' },
        { size: 22, color: '#0042af' },
        { size: 32, color: '#fef1d0' },
      ];
      specs.forEach(({ size, color }, idx) => {
        const cx = idx * tileSize + (tileSize - size) / 2;
        const cy = (tileSize - size) / 2;
        atlasCtx.fillStyle = color;
        atlasCtx.fillRect(cx, cy, size, size);
      });
    }
    this.particles.useCanvasAtlas(atlas, 3, 1);

    const bookGltf = this.app.resources.items.Book;
    this.book = bookGltf.scene;
    this.replaceBookTextures(this.book);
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

  private replaceBookTextures(book: THREE.Object3D): void {
    const meshNames: string[] = [];
    const materialNames: string[] = [];
    const replacedMaterials = new Set<THREE.Material>();

    book.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        meshNames.push(child.name || '(unnamed mesh)');
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((mat) => {
          if (!mat || replacedMaterials.has(mat)) return;
          materialNames.push(mat.name || '(unnamed material)');
          const stdMat = mat as THREE.MeshStandardMaterial;
          if (!stdMat.map) return;

          const oldMap = stdMat.map;
          const img = oldMap.image as { width?: number; height?: number } | undefined;
          const w = img?.width && img.width > 0 ? img.width : 1024;
          const h = img?.height && img.height > 0 ? img.height : 1024;

          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          const tex = new THREE.CanvasTexture(canvas);
          tex.flipY = oldMap.flipY;
          tex.colorSpace = THREE.SRGBColorSpace;

          const draw = () => {
            if (!ctx) return;
            ctx.fillStyle = '#fef1d0';
            ctx.fillRect(0, 0, w, h);

            ctx.strokeStyle = 'rgba(0, 66, 175, 0.28)';
            ctx.lineWidth = Math.max(1, w * 0.002);
            ctx.beginPath();
            ctx.moveTo(w * 0.5, h * 0.06);
            ctx.lineTo(w * 0.5, h * 0.94);
            ctx.stroke();

            // Left page: "Research notes" + 6 ruled lines
            const leftX = w * 0.07;
            const leftW = w * 0.36;
            ctx.fillStyle = '#0042af';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.font = `400 ${Math.round(w * 0.038)}px Editorial, Georgia, serif`;
            ctx.fillText('Research notes', leftX, h * 0.14);

            const lineStartY = h * 0.26;
            const lineGap = h * 0.09;
            for (let i = 0; i < 6; i++) {
              const ly = lineStartY + i * lineGap;
              ctx.beginPath();
              ctx.moveTo(leftX, ly);
              ctx.lineTo(leftX + leftW, ly);
              ctx.stroke();
            }

            // Right page: papers note in Editorial font, wrapped (flipped 180deg for GLTF UV)
            ctx.save();
            ctx.translate(w * 0.75, h * 0.5);
            ctx.rotate(Math.PI);
            ctx.translate(-w * 0.75, -h * 0.5);

            const rightX = w * 0.57;
            const rightW = w * 0.36;
            const fontSize = Math.round(w * 0.032);
            ctx.font = `400 ${fontSize}px Editorial, Georgia, serif`;
            const text =
              'A few papers are under review. One is accepted at Elsevier and not yet published.';
            const words = text.split(' ');
            const lines: string[] = [];
            let current = '';
            for (const word of words) {
              const candidate = current ? `${current} ${word}` : word;
              if (ctx.measureText(candidate).width > rightW && current) {
                lines.push(current);
                current = word;
              } else {
                current = candidate;
              }
            }
            if (current) lines.push(current);

            const lineH = fontSize * 1.45;
            lines.forEach((line, idx) => {
              ctx.fillText(line, rightX, h * 0.22 + idx * lineH);
            });
            ctx.restore();

            tex.needsUpdate = true;
          };

          draw();
          if (typeof document !== 'undefined' && document.fonts?.ready) {
            void document.fonts.ready.then(draw);
          }

          stdMat.map = tex;
          stdMat.needsUpdate = true;
          replacedMaterials.add(mat);
        });
      }
    });

    console.info('[BookScene] meshes:', meshNames, 'materials:', materialNames);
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
