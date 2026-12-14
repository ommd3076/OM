import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PORTFOLIO_DATA } from '../../../data/portfolio';
import type { Experience } from '../Experience';

gsap.registerPlugin(ScrollTrigger);

export class CansScene {
  private app: Experience;
  group: THREE.Group;
  private mouse = new THREE.Vector2();
  private raycaster = new THREE.Raycaster();
  private hoveredCan: THREE.Object3D | null = null;
  private cansArray: THREE.Object3D[] = [];
  private carouselGroup!: THREE.Group;
  private tlMoveCans!: gsap.core.Timeline;
  private onMouseMoveBound: (e: MouseEvent) => void;

  constructor(app: Experience) {
    this.app = app;
    this.group = new THREE.Group();
    this.app.scene.add(this.group);

    const projects = PORTFOLIO_DATA.showcaseProjects;
    const cardGeo = new THREE.BoxGeometry(1, 1.4, 0.04);
    const sideMat = new THREE.MeshStandardMaterial({ color: 0xfef1d0, roughness: 0.65, metalness: 0.05 });
    const backMat = new THREE.MeshStandardMaterial({ color: 0x0042af, roughness: 0.65, metalness: 0.05 });

    const createCardTexture = (project: (typeof projects)[number]): THREE.CanvasTexture => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 716;
      const ctx = canvas.getContext('2d');
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;

      const draw = () => {
        if (!ctx) return;
        const w = canvas.width;
        const h = canvas.height;

        ctx.fillStyle = '#fef1d0';
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = 'rgba(0, 66, 175, 0.25)';
        ctx.lineWidth = 2;
        ctx.strokeRect(16, 16, w - 32, h - 32);

        ctx.fillStyle = '#0042af';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.font = '500 22px "Geist Mono", ui-monospace, monospace';
        ctx.fillText(project.entryNumber, 36, 36);

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const shortTitle = project.title.replace(/\s*\([^)]*\)/, '');
        ctx.font = '400 54px Editorial, Georgia, serif';
        const words = shortTitle.split(' ');
        const lines: string[] = [];
        let current = '';
        for (const word of words) {
          const candidate = current ? `${current} ${word}` : word;
          if (ctx.measureText(candidate).width > w - 88 && current) {
            lines.push(current);
            current = word;
          } else {
            current = candidate;
          }
        }
        if (current) lines.push(current);

        const lineHeight = 62;
        const startY = h / 2 - ((lines.length - 1) * lineHeight) / 2;
        lines.forEach((line, idx) => {
          ctx.fillText(line, w / 2, startY + idx * lineHeight);
        });

        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.font = '400 18px "Geist", system-ui, sans-serif';
        const oneLiner = project.subtitle;
        const subWords = oneLiner.split(' ');
        const subLines: string[] = [];
        let subCurr = '';
        for (const sw of subWords) {
          const cand = subCurr ? `${subCurr} ${sw}` : sw;
          if (ctx.measureText(cand).width > w - 72 && subCurr) {
            subLines.push(subCurr);
            subCurr = sw;
          } else {
            subCurr = cand;
          }
        }
        if (subCurr) subLines.push(subCurr);
        const subLineH = 24;
        subLines.slice(0, 3).forEach((line, idx, arr) => {
          const y = h - 36 - (arr.length - 1 - idx) * subLineH;
          ctx.fillText(line, 36, y);
        });

        texture.needsUpdate = true;
      };

      draw();
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        void document.fonts.ready.then(draw);
      }

      return texture;
    };

    const cardMaterials = projects.map((project) => {
      const frontMat = new THREE.MeshStandardMaterial({
        map: createCardTexture(project),
        roughness: 0.65,
        metalness: 0.05,
      });
      return [sideMat, sideMat, sideMat, sideMat, frontMat, backMat];
    });

    const canWidth = 1;
    const count = 64;
    const spacing = canWidth * 1.1;
    const totalWidth = count * spacing;

    this.carouselGroup = new THREE.Group();
    for (let i = 0; i < count; i++) {
      const card = new THREE.Mesh(cardGeo, cardMaterials[i % cardMaterials.length]);
      card.position.x = i * spacing - totalWidth / 2 + spacing / 2;
      this.carouselGroup.add(card);
      this.cansArray.push(card);
    }
    this.group.add(this.carouselGroup);
    this.group.scale.setScalar(0.5);
    this.group.rotation.set(0.3, -0.5, 0);

    const shiftDist = spacing * 16;
    this.tlMoveCans = gsap.timeline({ paused: true }).to(this.carouselGroup.position, {
      x: -shiftDist,
      duration: shiftDist / 2,
      repeat: -1,
      ease: 'none',
      immediateRender: false,
      onRepeat: () => {
        this.carouselGroup.position.x = 0;
      },
    });

    this.scrollGroup();

    this.onMouseMoveBound = (e: MouseEvent) => {
      if (!this.group.visible) return;
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
      this.checkMouseIntersection();
    };
    window.addEventListener('mousemove', this.onMouseMoveBound, { passive: true });
  }

  private scrollGroup(): void {
    const distance = 4.5;
    const trigger = document.querySelector('.drop-cans__svg');
    const tlScroll = gsap
      .timeline({ paused: true, defaults: { duration: 1, ease: 'linear' } })
      .fromTo(this.group.position, { y: -distance }, { y: distance });

    if (trigger) {
      ScrollTrigger.create({
        trigger,
        start: 'top 100%',
        toggleClass: 'is-cans-active',
        end: 'bottom 0%',
        onEnter: () => {
          this.tlMoveCans.play();
          this.group.visible = true;
        },
        onLeave: () => {
          this.tlMoveCans.pause();
          this.group.visible = false;
        },
        onEnterBack: () => {
          this.tlMoveCans.play();
          this.group.visible = true;
        },
        onLeaveBack: () => {
          this.tlMoveCans.pause();
          this.group.visible = false;
        },
        scrub: true,
        onUpdate: (self) => {
          tlScroll.progress(self.progress);
        },
      });
    }
    this.group.visible = false;
  }

  private checkMouseIntersection(): void {
    this.raycaster.setFromCamera(this.mouse, this.app.camera.instance);
    const hits = this.raycaster.intersectObjects(this.cansArray, true);
    if (hits.length > 0) {
      let target: THREE.Object3D | null = hits[0].object;
      while (target && target.parent && !this.cansArray.includes(target)) {
        target = target.parent;
      }
      if (target && this.cansArray.includes(target)) {
        if (target.userData.isAnimating) return;
        if (this.hoveredCan !== target) {
          if (this.hoveredCan) this.resetCanHover(this.hoveredCan);
          this.hoveredCan = target;
          this.onCanHover(this.hoveredCan);
        }
      }
    } else if (this.hoveredCan) {
      this.resetCanHover(this.hoveredCan);
      this.hoveredCan = null;
    }
  }

  private onCanHover(can: THREE.Object3D): void {
    can.userData.isHovered = true;
    can.userData.isAnimating = true;
    gsap
      .timeline()
      .to(can.position, { y: 2, z: -1, duration: 0.25, ease: 'power3.out' })
      .to(can.position, { y: 0, z: 0, duration: 0.5, ease: 'power1.out' });
    gsap.to(can.rotation, {
      x: can.rotation.x + Math.PI * 2,
      y: can.rotation.y + Math.PI,
      duration: 1,
      ease: 'power2.out',
      onComplete: () => {
        can.userData.isAnimating = false;
      },
    });
    document.body.style.cursor = 'pointer';
  }

  private resetCanHover(can: THREE.Object3D): void {
    can.userData.isHovered = false;
    document.body.style.cursor = 'default';
  }

  update(): void {
    // Carousel driven by GSAP timeline
  }

  destroy(): void {
    window.removeEventListener('mousemove', this.onMouseMoveBound);
  }
}
