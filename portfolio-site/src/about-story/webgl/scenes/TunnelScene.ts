import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getTunnelHeadlineForProgress } from '../../utils/sleepExperienceLogic';
import { buildKeycap } from '../objects/Keycap';
import type { Experience } from '../Experience';

gsap.registerPlugin(ScrollTrigger);

const PILL_OFFSETS = [
  { x: 4, y: 4 },
  { x: -4, y: -4 },
  { x: 4, y: 4 },
  { x: -4, y: -4 },
  { x: 4, y: 4 },
  { x: -4, y: -4 },
  { x: 4, y: 4 },
  { x: -4, y: -4 },
  { x: -4, y: 4 },
  { x: 4, y: -4 },
  { x: -4, y: 4 },
  { x: 4, y: 4 },
  { x: 4, y: -4 },
  { x: 4, y: -4 },
  { x: -4, y: -4 },
  { x: 4, y: 4 },
  { x: 4, y: 4 },
  { x: 4, y: 4 },
  { x: 4, y: 4 },
];

export class TunnelScene {
  private app: Experience;
  group: THREE.Group;
  private groupTunnel!: THREE.Group;
  private pills: THREE.Object3D[] = [];
  private loopDistance = 50;
  private tlPills!: gsap.core.Timeline;
  private tlTunnel!: gsap.core.Timeline;

  constructor(app: Experience) {
    this.app = app;
    this.group = new THREE.Group();
    this.app.scene.add(this.group);

    const rope = this.app.resources.items.Rope.scene;
    const pillModels = [
      this.app.resources.items.Pill1.scene,
      this.app.resources.items.Pill2.scene,
      this.app.resources.items.Pill3.scene,
    ];

    const staggerFactor = 5.25;
    const qty = 19;
    const color1 = new THREE.Color(0xfef0d0);
    const color2 = new THREE.Color(0x001d82);

    this.groupTunnel = new THREE.Group();
    this.group.add(this.groupTunnel);
    this.app.scene.fog = new THREE.Fog(color1, 30, 100);

    rope.children.forEach((child) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
        if (child.name.includes('Light')) {
          child.material.color = color1;
          child.material.roughness = 1;
        } else {
          child.material.color = color2;
          child.material.roughness = 1;
        }
      }
    });

    for (let i = 0; i < qty + 8; i++) {
      const clone = rope.clone();
      clone.position.z = -i * staggerFactor;
      this.groupTunnel.add(clone);
    }

    const box = new THREE.Box3().setFromObject(this.groupTunnel);
    const size = new THREE.Vector3();
    box.getSize(size);
    this.loopDistance = Math.max(0.0001, Math.abs(size.z));

    const sampleSize = new THREE.Vector3();
    new THREE.Box3().setFromObject(pillModels[0]).getSize(sampleSize);
    const pillMaxDim = Math.max(0.05, sampleSize.x, sampleSize.y, sampleSize.z);
    const sampleKeycap = buildKeycap(0, 0);
    const keycapSize = new THREE.Vector3();
    new THREE.Box3().setFromObject(sampleKeycap).getSize(keycapSize);
    const keycapMaxDim = Math.max(0.05, keycapSize.x, keycapSize.y, keycapSize.z);
    const keycapScale = 2 * (pillMaxDim / keycapMaxDim);

    for (let i = 0; i < qty; i++) {
      const keycap = buildKeycap(i % pillModels.length, i);
      keycap.scale.setScalar(keycapScale);
      this.pills.push(keycap);
      this.group.add(keycap);
    }

    this.animateTunnel();
    this.scrollGroup();
  }

  private animateTunnel(): void {
    const duration = 6;
    const stagger = 1.5;

    this.tlPills = gsap.timeline({
      defaults: { duration, ease: 'linear' },
      repeat: -1,
      paused: true,
    });

    this.pills.forEach((pill, i) => {
      const targetRot = {
        x: gsap.utils.random(-Math.PI, Math.PI),
        y: gsap.utils.random(-Math.PI, Math.PI),
        z: gsap.utils.random(-Math.PI * 2, Math.PI * 2),
      };
      const offset = PILL_OFFSETS[i % PILL_OFFSETS.length];
      this.tlPills
        .fromTo(pill.position, { x: 0 }, { x: offset.x }, i * stagger)
        .fromTo(pill.position, { y: 0 }, { y: offset.y }, '<')
        .fromTo(pill.position, { z: -100 }, { z: 8 }, '<')
        .fromTo(pill.rotation, { x: 0, y: 0, z: 0 }, { x: targetRot.x, y: targetRot.y, z: targetRot.z }, '<');
    });

    this.tlTunnel = gsap.timeline({
      paused: true,
      repeat: -1,
      defaults: { ease: 'none' },
    });
    this.tlTunnel.to(this.groupTunnel.position, {
      z: this.loopDistance * 0.333,
      duration,
      onRepeat: () => {
        this.groupTunnel.position.z = 0;
      },
    });
  }

  private scrollGroup(): void {
    const trigger = document.querySelector('.scene-tunnel');
    const leaveSection = trigger?.nextElementSibling as HTMLElement | null;
    const titleTunnel = document.querySelector('.title_serif__tunnel');

    if (trigger && leaveSection) {
      ScrollTrigger.create({
        trigger,
        start: 'top 100%',
        endTrigger: leaveSection,
        end: 'bottom 200%',
        scrub: true,
        onEnter: () => {
          this.group.visible = true;
          this.tlPills.play();
          this.tlTunnel.play();
        },
        onLeaveBack: () => {
          this.group.visible = false;
          this.tlPills.pause();
          this.tlTunnel.pause();
        },
        onUpdate: (self) => {
          const velocityFactor = Number(self.getVelocity().toFixed(2)) * 0.01;
          this.tlPills.timeScale(Math.max(0.2, 1 + velocityFactor));
          this.tlTunnel.timeScale(Math.max(0.2, 1 + velocityFactor * 0.2));
          if (titleTunnel) {
            titleTunnel.textContent = getTunnelHeadlineForProgress(self.progress);
          }
        },
      });

      const scaleState = { scale: 1 };
      const tlScaleOut = gsap
        .timeline({ paused: true, defaults: { duration: 1, ease: 'linear' } })
        .to(scaleState, {
          scale: 15,
          onUpdate: () => this.group.scale.setScalar(scaleState.scale),
        })
        .to('.scene-tunnel .title_serif', { duration: 0.1, opacity: 0 }, 0);

      ScrollTrigger.create({
        trigger: leaveSection,
        start: 'top 200%',
        end: 'top 100%',
        onLeave: () => {
          this.group.visible = false;
          this.tlPills.pause();
          this.tlTunnel.pause();
        },
        onEnterBack: () => {
          this.group.visible = true;
          this.tlPills.play();
          this.tlTunnel.play();
        },
        onUpdate: (self) => {
          tlScaleOut.progress(self.progress);
        },
      });

      gsap
        .timeline({
          scrollTrigger: {
            trigger,
            start: 'top 0%',
            end: 'top -25%',
            scrub: true,
          },
        })
        .from('.scene-tunnel .title_serif', { duration: 0.1, opacity: 0 }, 0);

      gsap
        .timeline({
          scrollTrigger: {
            trigger: leaveSection,
            start: 'top 125%',
            end: 'top 100%',
            scrub: true,
          },
        })
        .to('.scene-tunnel .title_serif', { duration: 0.1, opacity: 0 }, 0);
    }

    this.group.visible = false;
  }
}
