import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { computeLabelAspect, createCanLabelTextures } from '../objects/CanLabels';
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

    const canModel = this.app.resources.items.CanCoffee.scene;
    const box = new THREE.Box3().setFromObject(canModel);
    const canWidth = Math.max(0.5, box.max.x - box.min.x);
    const count = 64;
    const spacing = canWidth * 1.1;
    const totalWidth = count * spacing;

    let frontLabelMesh: THREE.Mesh | null = null;
    canModel.traverse((child) => {
      if (child instanceof THREE.Mesh && child.name === 'label_energy_front') {
        frontLabelMesh = child;
      }
    });
    const labelAspect = computeLabelAspect(frontLabelMesh);
    const labelTextures = createCanLabelTextures(labelAspect);
    const baseLabelMat = (frontLabelMesh as THREE.Mesh | null)?.material;
    const labelMaterials = labelTextures.map((tex) => {
      const clonedMat =
        baseLabelMat && !Array.isArray(baseLabelMat)
          ? (baseLabelMat.clone() as THREE.MeshStandardMaterial)
          : new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.1 });
      clonedMat.map = tex;
      clonedMat.needsUpdate = true;
      return clonedMat;
    });

    this.carouselGroup = new THREE.Group();
    for (let i = 0; i < count; i++) {
      const can = i === 0 ? canModel : canModel.clone();
      const k = i % 8;
      const labelMat = labelMaterials[k];
      can.traverse((child) => {
        if (
          child instanceof THREE.Mesh &&
          (child.name === 'label_energy_front' || child.name === 'label_energy_back')
        ) {
          child.material = labelMat;
        }
      });
      can.position.x = i * spacing - totalWidth / 2 + spacing / 2;
      this.carouselGroup.add(can);
      this.cansArray.push(can);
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
