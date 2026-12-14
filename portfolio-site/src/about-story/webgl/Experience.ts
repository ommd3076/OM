import * as THREE from 'three';
import { Sizes } from './Sizes';
import { Time } from './Time';
import { Resources } from './Resources';
import { Camera } from './Camera';
import { Renderer, detectSoftwareWebGL } from './Renderer';
import { World } from './World';
import type { CustomCursor } from '../motion/CustomCursor';

export class Experience {
  canvas: HTMLCanvasElement;
  cursor: CustomCursor | null;
  sizes: Sizes;
  time: Time;
  scene: THREE.Scene;
  resources: Resources;
  camera: Camera;
  renderer: Renderer;
  world: World;
  readonly isSoftwareGl: boolean;
  private lastHadVisibleScene = true;

  constructor(canvas: HTMLCanvasElement, cursor: CustomCursor | null) {
    this.canvas = canvas;
    this.cursor = cursor;
    this.isSoftwareGl = detectSoftwareWebGL();
    this.sizes = new Sizes(this.isSoftwareGl);
    this.time = new Time();
    this.scene = new THREE.Scene();
    this.resources = new Resources();
    this.camera = new Camera(this.sizes, this.scene, this.canvas, this.isSoftwareGl);
    this.renderer = new Renderer(
      this.sizes,
      this.scene,
      this.camera,
      this.canvas,
      this.isSoftwareGl,
    );
    this.world = new World(this);

    this.sizes.on('resize', () => this.resize());
    this.time.on('tick', () => this.update());

    this.time.startLoop(
      this.isSoftwareGl ? (cb) => this.renderer.afterDraw(cb) : null,
    );
  }

  private resize(): void {
    this.camera.resize();
    this.renderer.resize();
  }

  private update(): void {
    if (window.innerWidth > 1024 && this.cursor) {
      this.cursor.update(this.sizes.mouse);
    }
    const preloaderOpaque =
      this.isSoftwareGl &&
      document.body.classList.contains('is-loading') &&
      document.body.dataset.experienceState !== 'entering' &&
      document.body.dataset.experienceState !== 'entered';
    if (preloaderOpaque) {
      return;
    }
    if (this.isSoftwareGl) {
      const hasVisible = this.world.hasVisibleScene();
      if (!hasVisible && !this.lastHadVisibleScene) {
        return;
      }
      this.lastHadVisibleScene = hasVisible;
    }
    this.world.update(this.time.elapsed, this.time.delta);
    this.camera.update();
    this.renderer.update();
  }

  destroy(): void {
    this.time.destroy();
    this.sizes.destroy();
    this.world.destroy();
    this.resources.destroy();
    this.camera.destroy();
    this.renderer.destroy();
  }
}
