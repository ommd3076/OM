import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RevealModelWrapper, type RevealShaderManager } from '../RevealMaterial';
import type { Experience } from '../Experience';

gsap.registerPlugin(ScrollTrigger);

export class WomanScene {
  private app: Experience;
  group: THREE.Group;
  groupWrap: THREE.Group;
  private revealer: RevealModelWrapper;
  private revealerClone: RevealModelWrapper;
  private material: RevealShaderManager;
  private materialClone: RevealShaderManager;
  private tlRevealScene!: gsap.core.Timeline;
  private sectionTrigger: HTMLElement | null = null;
  private isReady = false;

  constructor(app: Experience) {
    this.app = app;
    this.group = new THREE.Group();
    this.groupWrap = new THREE.Group();
    this.groupWrap.add(this.group);
    this.app.scene.add(this.groupWrap);

    const height = 2.2;
    const planeGeo = new THREE.PlaneGeometry(height, height, 1, 1);
    const uvAttr = planeGeo.attributes.uv;
    for (let i = 0; i < uvAttr.count; i++) {
      uvAttr.setXY(i, uvAttr.getX(i) * 0.86, uvAttr.getY(i) * 0.86);
    }
    uvAttr.needsUpdate = true;

    const portraitMesh = new THREE.Mesh(
      planeGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
      }),
    );

    const clonedMesh = new THREE.Mesh(
      planeGeo.clone(),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#00025b'),
        side: THREE.DoubleSide,
      }),
    );

    new THREE.TextureLoader().load('/om-portrait.png', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      const img = tex.image as { width?: number; height?: number } | undefined;
      if (img?.width && img?.height) {
        const aspect = img.width / img.height;
        portraitMesh.scale.x = aspect;
        clonedMesh.scale.x = aspect;
      }
      (portraitMesh.material as THREE.MeshBasicMaterial).map = tex;
      (portraitMesh.material as THREE.MeshBasicMaterial).needsUpdate = true;
    });

    const portraitGroup = new THREE.Group();
    portraitGroup.add(portraitMesh);

    const cloned = new THREE.Group();
    cloned.add(clonedMesh);

    this.revealerClone = new RevealModelWrapper(this.group, cloned, {
      noiseAmp: 0.598,
      noiseFreq: 2.5,
    });
    this.materialClone = this.revealerClone.material;
    this.revealerClone.model.position.set(0, -0.01, -0.1);

    this.revealer = new RevealModelWrapper(this.group, portraitGroup, {
      noiseAmp: 0.598,
      noiseFreq: 2.5,
    });
    this.material = this.revealer.material;
    this.revealer.group.renderOrder = 2;

    this.createAnimations();
    this.scrollGroup();
    this.isReady = true;
  }

  private createAnimations(): void {
    this.tlRevealScene = gsap
      .timeline({ paused: true })
      .from(this.revealerClone.model.rotation, { y: Math.PI * 0.5, duration: 3, ease: 'power4.out' })
      .fromTo(
        this.materialClone,
        { progress: -0.58 },
        {
          duration: 8,
          ease: 'power3.out',
          progress: 0.7,
          onUpdate: () => this.revealOnProgress(this.revealerClone, this.materialClone),
          onComplete: () => {
            this.revealerClone.group.remove(this.revealerClone.model);
          },
        },
        0,
      )
      .fromTo(
        this.material,
        { progress: -0.58 },
        {
          duration: 8,
          ease: 'power3.out',
          progress: 0.7,
          onUpdate: () => this.revealOnProgress(this.revealer, this.material),
        },
        '<5%',
      )
      .from(this.revealer.model.rotation, { y: Math.PI * 0.5, duration: 3, ease: 'power4.out' }, 0.25);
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
    this.sectionTrigger = document.querySelector('.scene-woman');
    const scaleState = { scale: 1 };

    const tlScroll = gsap
      .timeline({ paused: true, defaults: { duration: 1, ease: 'linear' } })
      .fromTo(this.group.position, { y: -distance }, { y: distance * 0.5 })
      .to(this.group.rotation, { y: -Math.PI * 0.1 }, '<')
      .to(
        scaleState,
        {
          scale: 1.1,
          ease: 'power3.out',
          onUpdate: () => this.group.scale.setScalar(scaleState.scale),
        },
        '<',
      );

    if (this.sectionTrigger) {
      ScrollTrigger.create({
        trigger: this.sectionTrigger,
        start: 'top 100%',
        toggleClass: 'is-woman-active',
        end: 'bottom 0%',
        onEnter: () => {
          this.tlRevealScene.play();
          this.group.visible = true;
        },
        onEnterBack: () => {
          this.group.visible = true;
        },
        onLeave: () => {
          this.group.visible = false;
        },
        onLeaveBack: () => {
          this.group.visible = false;
        },
        scrub: true,
        onUpdate: (self) => tlScroll.progress(self.progress),
      });
    }
    this.group.visible = false;
  }

  update(): void {
    if (!this.isReady || !this.sectionTrigger?.classList.contains('is-woman-active')) return;
    gsap.to(this.groupWrap.rotation, {
      duration: 3,
      ease: 'expo.out',
      y: gsap.utils.mapRange(0, this.app.sizes.width, -0.05, 0.05, this.app.sizes.mouse.x),
      x: gsap.utils.mapRange(0, this.app.sizes.height, -0.05, 0.05, this.app.sizes.mouse.y),
    });
  }
}
