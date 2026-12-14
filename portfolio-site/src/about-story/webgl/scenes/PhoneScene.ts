import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Particles } from '../Particles';
import type { Experience } from '../Experience';

gsap.registerPlugin(ScrollTrigger);

class PhoneNoiseWipe {
  group: THREE.Group;
  material: THREE.ShaderMaterial;
  private mesh: THREE.Mesh;
  private camera: THREE.PerspectiveCamera;
  private onResizeBound: () => void;

  constructor(parentGroup: THREE.Group, camera: THREE.PerspectiveCamera) {
    this.camera = camera;
    this.group = new THREE.Group();
    this.group.renderOrder = 1;
    parentGroup.add(this.group);

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0.14 },
        uNoiseAmp: { value: 0.212 },
        uNoiseFreq: { value: 0.66 },
        uSolidColor: { value: new THREE.Color('#0042AF') },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        varying vec2 vUv;
        uniform float uTime;
        uniform float uProgress;
        uniform float uNoiseAmp;
        uniform float uNoiseFreq;
        uniform vec3 uSolidColor;

        float random(in vec2 st) {
          return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }

        float noise(in vec2 st) {
          vec2 i = floor(st);
          vec2 f = fract(st);
          float a = random(i);
          float b = random(i + vec2(1.0, 0.0));
          float c = random(i + vec2(0.0, 1.0));
          float d = random(i + vec2(1.0, 1.0));
          vec2 u = f * f * (8.0 - 2.0 * f);
          return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
        }

        float mapVal(float value, float inMin, float inMax, float outMin, float outMax) {
          return outMin + (outMax - outMin) * (value - inMin) / (inMax - inMin);
        }

        void main() {
          vec2 st = vUv;
          float noisyY = st.y + noise(st * vec2(uNoiseFreq) + vec2(uTime * 0.2, -uTime * 0.1)) * uNoiseAmp;
          float progress = mapVal(uProgress, 0.0, 1.0, -uNoiseAmp, 1.0 + uNoiseAmp);
          float alpha = step(noisyY, progress);
          gl_FragColor = vec4(uSolidColor, alpha);
        }
      `,
      depthWrite: false,
      depthTest: false,
      transparent: true,
      side: THREE.DoubleSide,
    });

    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 1), this.material);
    this.group.add(this.mesh);
    this.fitPlaneToView();

    this.onResizeBound = () => this.fitPlaneToView();
    window.addEventListener('resize', this.onResizeBound, false);
  }

  private fitPlaneToView(): void {
    const dist = Math.abs(this.camera.position.z - this.mesh.position.z);
    const height = 2 * dist * Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5));
    const width = height * this.camera.aspect;
    this.mesh.scale.set(width, height, 1);
  }

  destroy(): void {
    window.removeEventListener('resize', this.onResizeBound);
  }
}

export class PhoneScene {
  private app: Experience;
  group: THREE.Group;
  groupWrap: THREE.Group;
  private handsPhoneGroup: THREE.Group;
  private assetsGroup: THREE.Group;
  private bendPlanes: THREE.Object3D | null = null;
  private particles: Particles;
  private revealScene: PhoneNoiseWipe;
  private tlRevealAssets: gsap.core.Timeline;
  private tlAnimatePhone!: gsap.core.Timeline;
  private sectionBefore: HTMLElement | null = null;
  private isReady = false;

  constructor(app: Experience) {
    this.app = app;
    this.group = new THREE.Group();
    this.groupWrap = new THREE.Group();
    this.group.add(this.groupWrap);
    this.app.scene.add(this.group);
    this.group.visible = false;

    this.particles = new Particles(this.groupWrap, { particleCount: 6000 });

    this.handsPhoneGroup = new THREE.Group();
    this.handsPhoneGroup.add(this.app.resources.items.HandsPhone.scene);
    this.groupWrap.add(this.handsPhoneGroup);

    this.assetsGroup = new THREE.Group();
    this.assetsGroup.add(this.app.resources.items.AssetsPhoneScene.scene);
    this.assetsGroup.position.set(0, 0.92, 0);
    this.assetsGroup.scale.setScalar(0.27);
    this.assetsGroup.rotation.set(0.47, 0.4, 0.02);
    this.groupWrap.add(this.assetsGroup);

    this.tlRevealAssets = gsap.timeline({ defaults: { duration: 3, ease: 'power3.out' } });
    let indexAsset = 0;

    const childNames: string[] = [];
    const propTargets: Array<{ parent: THREE.Object3D; pos: THREE.Vector3; rot: THREE.Euler }> = [];

    this.assetsGroup.traverse((child) => {
      if (child.name) {
        childNames.push(child.name);
      }
      if (child instanceof THREE.Group) {
        if (child.name.includes('STOP_BLACK')) {
          child.position.set(7.2, 0.1, -1.58);
          child.rotation.set(0, 0, 0);
          child.scale.setScalar(0.69);
        }
        if (child.name.includes('Z_BEGE')) {
          child.position.set(2.1, 0.5, 5.8);
          child.rotation.set(0, 0, 0);
          child.scale.setScalar(0.69);
        }
        if (child.name.includes('Z_BLUE')) {
          child.position.set(-5.84, 0.5, 5.8);
          child.rotation.set(0, 0, 0);
          child.scale.setScalar(0.69);
        }
        if (child.name === 'STOP') {
          child.position.set(-3.97, -0.06, -4.9);
          child.rotation.set(0, 0.49, 0);
          child.scale.setScalar(0.64);
        }
        if (child.name === 'BEND_PLANES') {
          this.bendPlanes = child;
          this.tlRevealAssets
            .fromTo(
              child.position,
              { x: 0, y: -5, z: 0 },
              { x: child.position.x, y: child.position.y, z: child.position.z },
              indexAsset * 0.12,
            )
            .fromTo(
              child.scale,
              { x: 0.001, y: 0.001, z: 0.001 },
              { x: child.scale.x, y: child.scale.y, z: child.scale.z, duration: 1.5 },
              '<',
            );
          indexAsset += 1;
        }
      }
      if (
        child.name.startsWith('STOP') ||
        child.name.startsWith('Z_') ||
        child.name.startsWith('BALLZ')
      ) {
        child.visible = false;
        if (
          child.name === 'STOP_BLACK' ||
          child.name === 'Z_BEGE' ||
          child.name === 'Z_BLUE' ||
          child.name === 'STOP'
        ) {
          propTargets.push({
            parent: child.parent ?? this.assetsGroup,
            pos: child.position.clone(),
            rot: child.rotation.clone(),
          });
        }
      }
    });

    console.info('[PhoneScene] AssetsPhoneScene children:', childNames);

    const cardLabels = ['BUILD', 'TEST', 'SHIP', 'VERIFY'];
    const cardGeo = new THREE.BoxGeometry(0.5, 0.5, 0.04);
    const sideMat = new THREE.MeshStandardMaterial({ color: 0xfef1d0, roughness: 0.6, metalness: 0.05 });

    const createWordCardTexture = (label: string): THREE.CanvasTexture => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      const draw = () => {
        if (!ctx) return;
        ctx.fillStyle = '#fef1d0';
        ctx.fillRect(0, 0, 256, 256);
        ctx.strokeStyle = 'rgba(0, 66, 175, 0.35)';
        ctx.lineWidth = 4;
        ctx.strokeRect(10, 10, 236, 236);
        ctx.fillStyle = '#0042af';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '600 44px NM_Medium, NM_Regular, Arial, sans-serif';
        ctx.fillText(label, 128, 128);
        tex.needsUpdate = true;
      };
      draw();
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        void document.fonts.ready.then(draw);
      }
      return tex;
    };

    const fallbackPositions = [
      new THREE.Vector3(7.2, 0.1, -1.58),
      new THREE.Vector3(2.1, 0.5, 5.8),
      new THREE.Vector3(-5.84, 0.5, 5.8),
      new THREE.Vector3(-3.97, -0.06, -4.9),
    ];

    cardLabels.forEach((label, idx) => {
      const slot = propTargets[idx];
      const targetPos = slot ? slot.pos : fallbackPositions[idx];
      const targetRot = slot ? slot.rot : new THREE.Euler(0, 0, 0);
      const frontMat = new THREE.MeshStandardMaterial({
        map: createWordCardTexture(label),
        roughness: 0.6,
        metalness: 0.05,
      });
      const card = new THREE.Mesh(cardGeo, [sideMat, sideMat, sideMat, sideMat, frontMat, frontMat]);
      card.position.copy(targetPos);
      card.rotation.copy(targetRot);
      (slot?.parent ?? this.assetsGroup).add(card);

      this.tlRevealAssets
        .fromTo(
          card.position,
          { x: 0, y: -5, z: 0 },
          { x: targetPos.x, y: targetPos.y, z: targetPos.z },
          indexAsset * 0.12,
        )
        .fromTo(
          card.scale,
          { x: 0.001, y: 0.001, z: 0.001 },
          { x: 1, y: 1, z: 1, duration: 1.5 },
          '<',
        )
        .fromTo(
          card.rotation,
          { x: targetRot.x, y: targetRot.y - Math.PI, z: targetRot.z },
          { x: targetRot.x, y: targetRot.y, z: targetRot.z },
          '<',
        );
      indexAsset += 1;
    });

    this.revealScene = new PhoneNoiseWipe(this.group, this.app.camera.instance);
    this.createInteraction();
    this.scrollGroup();
    this.isReady = true;
  }

  private createInteraction(): void {
    const scaleState = { scale: 3.57 };
    this.tlAnimatePhone = gsap
      .timeline({ paused: true, defaults: { duration: 3, ease: 'expo.inOut' } })
      .fromTo(
        scaleState,
        { scale: 3.57 },
        {
          duration: 1.5,
          scale: 0.47,
          ease: 'power2.inOut',
          onUpdate: () => this.handsPhoneGroup.scale.setScalar(scaleState.scale),
        },
        0,
      )
      .fromTo(
        this.handsPhoneGroup.position,
        { x: 0.05, y: 0, z: 0 },
        { duration: 1.5, x: 0.05, y: 0, z: -3, ease: 'power2.inOut' },
        0,
      )
      .fromTo(
        this.handsPhoneGroup.rotation,
        { x: 1.56, y: 0, z: 0 },
        { duration: 1.5, x: 1.56, y: 0, z: `+=${Math.PI}`, ease: 'power2.inOut' },
        '<',
      )
      .to(this.handsPhoneGroup.position, { x: 0, y: -0.4, z: 0 })
      .to(this.handsPhoneGroup.rotation, { x: 0.43, y: 0.9, z: `+=${Math.PI}` }, '<')
      .add(this.tlRevealAssets, '<50%');
  }

  private scrollGroup(): void {
    const distance = 2;
    const trigger = document.querySelector('.scene-phone');
    this.sectionBefore = (trigger?.previousElementSibling as HTMLElement) ?? null;
    const sectionLeave = (trigger?.nextElementSibling as HTMLElement) ?? null;

    if (trigger && this.sectionBefore && sectionLeave) {
      const tlBefore = gsap
        .timeline({ paused: true, defaults: { duration: 1, ease: 'linear' } })
        .to(this.sectionBefore, { opacity: 0 });

      ScrollTrigger.create({
        trigger,
        start: 'top 200%',
        end: 'top 100%',
        scrub: true,
        onEnter: () => {
          this.group.visible = true;
        },
        onLeaveBack: () => {
          this.group.visible = false;
        },
        onUpdate: (self) => tlBefore.progress(self.progress),
      });

      ScrollTrigger.create({
        trigger: this.sectionBefore,
        start: 'bottom 150%',
        toggleClass: 'is-phone-active',
        endTrigger: sectionLeave,
        end: 'bottom 200%',
        scrub: true,
        onUpdate: (self) => this.tlAnimatePhone.progress(self.progress),
      });

      const tlScrollOut = gsap
        .timeline({ paused: true, defaults: { duration: 1, ease: 'linear' } })
        .to([this.handsPhoneGroup.position, this.assetsGroup.position], { y: distance })
        .to([this.handsPhoneGroup.rotation, this.assetsGroup.rotation], { x: Math.PI * 0.75 }, 0)
        .to([this.handsPhoneGroup.scale, this.assetsGroup.scale], { x: 1.5, y: 1.5, z: 1.5 }, 0)
        .fromTo(this.revealScene.material.uniforms.uProgress, { value: 0.14 }, { value: 1 }, 0)
        .from(sectionLeave, { opacity: 0, duration: 1 }, 0.65);

      ScrollTrigger.create({
        trigger: sectionLeave,
        start: 'top 100%',
        end: 'top 0%',
        onLeave: () => {
          this.group.visible = false;
        },
        onEnterBack: () => {
          this.group.visible = true;
        },
        onUpdate: (self) => tlScrollOut.progress(self.progress),
      });
    }
  }

  update(deltaMs: number): void {
    if (!this.isReady) return;
    if (this.bendPlanes) {
      this.bendPlanes.rotation.y -= deltaMs * 0.001;
    }
    this.particles.update(this.app.time.elapsed);
    if (!this.sectionBefore?.classList.contains('is-phone-active')) return;
    gsap.to(this.groupWrap.rotation, {
      duration: 3,
      ease: 'expo.out',
      y: gsap.utils.mapRange(0, this.app.sizes.width, -0.1, 0.1, this.app.sizes.mouse.x),
      x: gsap.utils.mapRange(0, this.app.sizes.height, -0.1, 0.1, this.app.sizes.mouse.y),
    });
  }

  destroy(): void {
    this.revealScene.destroy();
  }
}
