import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RevealModelWrapper, type RevealShaderManager } from '../RevealMaterial';
import { buildTelescope } from '../objects/Telescope';
import { createSceneSquarePixelTexture } from '../../utils/pixelPattern';
import type { Experience } from '../Experience';

gsap.registerPlugin(ScrollTrigger);

class LampVaporTrail {
  group: THREE.Group;
  material: THREE.ShaderMaterial;

  constructor() {
    this.group = new THREE.Group();
    const geometry = new THREE.PlaneGeometry(10, 2.5, 20, 20);
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uTrailLength: { value: 15 },
        uTrailWidth: { value: 10 },
        uFlowSpeed: { value: 0.8 },
        uWaveAmplitude: { value: 0.3 },
        uWaveFrequency: { value: 10 },
        uFillColor: { value: new THREE.Color(0xffd400) },
        uOutlineColor: { value: new THREE.Color(0xffffff) },
        uOutlineWidth: { value: 0.1 },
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
        uniform float uWaveAmplitude;
        uniform float uWaveFrequency;
        uniform vec3 uFillColor;
        uniform vec3 uOutlineColor;
        uniform float uOutlineWidth;
        varying vec2 vUv;

        float getVaporTrailShape(vec2 pos, float time) {
          float mainCurve = sin(pos.y * uWaveFrequency + time * uFlowSpeed) * uWaveAmplitude;
          float mainDistance = abs(pos.x - mainCurve);
          float widthTaper = max(1.0 - smoothstep(-uTrailLength * 0.3, uTrailLength * 0.4, pos.y), 0.2);
          float trailWidth = uTrailWidth * widthTaper;
          float mainTrail = step(mainDistance, trailWidth * 0.5);
          float lengthCutoff = step(abs(pos.y), uTrailLength * 0.45);
          return mainTrail * lengthCutoff;
        }

        float getOutlineShape(vec2 pos, float time) {
          float mainCurve = sin(pos.y * uWaveFrequency + time * uFlowSpeed) * uWaveAmplitude;
          float mainDistance = abs(pos.x - mainCurve);
          float widthTaper = max(1.0 - smoothstep(-uTrailLength * 0.3, uTrailLength * 0.4, pos.y), 0.2);
          float outlineWidth = uTrailWidth * widthTaper + uOutlineWidth;
          float mainOutline = step(mainDistance, outlineWidth * 0.5);
          float lengthCutoff = step(abs(pos.y), uTrailLength * 0.45);
          return mainOutline * lengthCutoff;
        }

        void main() {
          vec2 pos = (vUv - 0.5) * vec2(uTrailWidth * 4.0, uTrailLength);
          float trailShape = getVaporTrailShape(pos, uTime);
          float outlineShape = getOutlineShape(pos, uTime);
          float outline = outlineShape * (1.0 - trailShape);
          vec3 finalColor = mix(uFillColor, uOutlineColor, outline);
          float finalAlpha = max(trailShape, outline);
          gl_FragColor = vec4(finalColor, finalAlpha);
          if (finalAlpha < 0.5) discard;
        }
      `,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.NormalBlending,
      side: THREE.DoubleSide,
    });

    const mesh = new THREE.Mesh(geometry, this.material);
    this.group.add(mesh);
    this.group.position.set(0, 0, -0.68);
    this.group.rotation.set(0.55, 0, 0);
  }

  update(elapsedMs: number): void {
    this.material.uniforms.uTime.value = elapsedMs * 0.01;
  }
}

export class LampScene {
  private app: Experience;
  group: THREE.Group;
  groupWrap: THREE.Group;
  private vaporTrail: LampVaporTrail;
  private moonlightShaft: THREE.Mesh;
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

    const lampModel = this.app.resources.items.LampScene.scene;

    let baseNode: THREE.Object3D | null = null;
    let shadeNode: THREE.Object3D | null = null;
    let wallNode: THREE.Object3D | null = null;
    const tableBox = new THREE.Box3();
    const fullLampBox = new THREE.Box3();
    let hasTable = false;
    let hasFullLamp = false;
    let hasExistingLight = false;
    const hideTargets: THREE.Object3D[] = [];

    lampModel.traverse((child) => {
      if ((child as THREE.Light).isLight) {
        hasExistingLight = true;
      }
      if (child.name === 'Base') baseNode = child;
      if (child.name === 'Lampshade') shadeNode = child;
      if (child.name === 'Wall') wallNode = child;
      if (child instanceof THREE.Mesh) {
        const isWall =
          child.name.toLowerCase().includes('wall') ||
          Boolean(child.parent?.name.toLowerCase().includes('wall'));
        const isFloor = child.name.toLowerCase().includes('floor');
        if (isWall || isFloor) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((mat) => {
            const std = mat as THREE.MeshStandardMaterial;
            if (std?.map) {
              std.map = createSceneSquarePixelTexture('#010d6e', '#1a5cff', 81, std.map.flipY, 2, 4);
              std.needsUpdate = true;
            }
          });
        }
      }
      if (child.name.startsWith('TableBase')) {
        tableBox.expandByObject(child);
        hasTable = true;
      }
      if (
        child.name === 'Base' ||
        child.name === 'Lampshade' ||
        child.name === 'TopDecor' ||
        child.name === 'LAMP axes' ||
        child.name.startsWith('BallDecor') ||
        child.name.toLowerCase().includes('glow')
      ) {
        hideTargets.push(child);
      }
    });

    lampModel.updateWorldMatrix(true, true);
    if (baseNode) {
      fullLampBox.expandByObject(baseNode);
      hasFullLamp = true;
    }
    if (shadeNode) {
      fullLampBox.expandByObject(shadeNode);
      hasFullLamp = true;
    }
    const fullLampHeight = hasFullLamp ? Math.max(0.4, fullLampBox.max.y - fullLampBox.min.y) : 1.0;

    const baseWorldPos = new THREE.Vector3();
    if (baseNode) {
      (baseNode as THREE.Object3D).getWorldPosition(baseWorldPos);
    } else if (hasTable) {
      baseWorldPos.set(
        (tableBox.min.x + tableBox.max.x) / 2,
        tableBox.max.y,
        (tableBox.min.z + tableBox.max.z) / 2,
      );
    }
    if (hasTable) {
      baseWorldPos.y = tableBox.max.y;
    }

    hideTargets.forEach((node) => {
      node.visible = false;
      node.traverse((desc) => {
        desc.visible = false;
      });
    });

    const telescope = buildTelescope(fullLampHeight);
    const localBase = lampModel.worldToLocal(baseWorldPos.clone());
    telescope.updateMatrixWorld(true);
    const teleBox = new THREE.Box3().setFromObject(telescope);
    telescope.position.set(localBase.x, localBase.y - teleBox.min.y, localBase.z);
    if (wallNode) {
      const wallWorld = new THREE.Vector3();
      (wallNode as THREE.Object3D).getWorldPosition(wallWorld);
      const wallLocal = lampModel.worldToLocal(wallWorld);
      const dx = wallLocal.x - localBase.x;
      const dz = wallLocal.z - localBase.z;
      telescope.rotation.y = Math.atan2(dx, dz);
    }
    lampModel.add(telescope);

    if (!hasExistingLight) {
      const moonlight = new THREE.DirectionalLight('#cfe0ff', 0.8);
      moonlight.name = 'Moonlight';
      moonlight.position.set(-2, 4, 1);
      this.group.add(moonlight);
    }

    const cloned = lampModel.clone();
    cloned.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = new THREE.MeshBasicMaterial({
          color: new THREE.Color('#f8e8b8'),
          side: THREE.DoubleSide,
        });
      }
    });

    this.revealerClone = new RevealModelWrapper(this.group, cloned, {
      noiseAmp: 0.598,
      noiseFreq: 2.5,
    });
    this.materialClone = this.revealerClone.material;
    this.revealerClone.model.position.set(0, -0.01, -0.1);

    this.revealer = new RevealModelWrapper(this.group, lampModel, {
      noiseAmp: 0.598,
      noiseFreq: 2.5,
    });
    this.material = this.revealer.material;
    this.revealer.group.renderOrder = 2;

    this.vaporTrail = new LampVaporTrail();
    this.vaporTrail.group.visible = false;
    this.group.add(this.vaporTrail.group);

    this.moonlightShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.9, 3.2, 32, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#fef1d0',
        transparent: true,
        opacity: 0.08,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    this.moonlightShaft.name = 'MoonlightShaft';
    this.moonlightShaft.position.set(-0.7, 1.1, -0.2);
    this.moonlightShaft.rotation.z = -0.35;
    this.group.add(this.moonlightShaft);

    this.createAnimations();
    this.scrollGroup();
    this.isReady = true;
  }

  private createAnimations(): void {
    this.tlRevealScene = gsap
      .timeline({ paused: true })
      .from(this.revealerClone.model.position, { z: -2, duration: 4, ease: 'power4.out' }, 0)
      .from(this.revealerClone.model.rotation, { y: -Math.PI * 0.5, duration: 3, ease: 'power4.out' }, '<')
      .fromTo(
        this.materialClone,
        { progress: -0.58 },
        {
          duration: 6,
          ease: 'power3.out',
          progress: 0.7,
          onUpdate: () => this.revealOnProgress(this.revealerClone, this.materialClone),
        },
        0,
      )
      .fromTo(
        this.material,
        { progress: -0.58 },
        {
          duration: 6,
          ease: 'power3.out',
          progress: 0.7,
          onUpdate: () => this.revealOnProgress(this.revealer, this.material),
        },
        '<1%',
      )
      .from(this.revealer.model.position, { z: -2, duration: 4, ease: 'power4.out' }, 0.2)
      .from(this.revealer.model.rotation, { y: -Math.PI * 0.5, duration: 3, ease: 'power4.out' }, 0.25)
      .to(this.group.scale, { x: 1.2, y: 1.2, z: 1.2, duration: 6, ease: 'power4.out' }, '<15%')
      .to(this.group.rotation, { x: -Math.PI * 0.02, duration: 6, ease: 'power4.out' }, '<')
      .from(this.moonlightShaft.scale, { x: 0, duration: 3, ease: 'power4.out' }, '<10%');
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
    this.sectionTrigger = document.querySelector('.scene-lamp');
    const tlScroll = gsap
      .timeline({ paused: true, defaults: { duration: 1, ease: 'linear' } })
      .fromTo(this.group.position, { y: -distance }, { y: 0 })
      .from(this.group.rotation, { y: -Math.PI * 0.1 }, '<');

    if (this.sectionTrigger) {
      ScrollTrigger.create({
        trigger: this.sectionTrigger,
        start: 'top 100%',
        toggleClass: 'is-lamp-active',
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
        onUpdate: (self) => {
          tlScroll.progress(self.progress);
        },
      });
    }
    this.group.visible = false;
  }

  update(elapsedMs: number): void {
    if (!this.isReady || !this.sectionTrigger?.classList.contains('is-lamp-active')) return;
    this.vaporTrail.update(elapsedMs);
    gsap.to(this.groupWrap.rotation, {
      duration: 3,
      ease: 'expo.out',
      y: -gsap.utils.mapRange(0, this.app.sizes.width, -0.1, 0.1, this.app.sizes.mouse.x),
      x: gsap.utils.mapRange(0, this.app.sizes.height, -0.1, 0.05, this.app.sizes.mouse.y),
    });
  }
}
