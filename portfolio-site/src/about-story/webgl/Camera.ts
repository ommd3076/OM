import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Sizes } from './Sizes';

export class Camera {
  instance: THREE.PerspectiveCamera;
  controls: OrbitControls;
  private sizes: Sizes;

  constructor(
    sizes: Sizes,
    scene: THREE.Scene,
    canvas: HTMLCanvasElement,
    isSoftwareGl: boolean,
  ) {
    this.sizes = sizes;
    this.instance = new THREE.PerspectiveCamera(35, sizes.width / sizes.height, 0.1, 100);
    this.instance.position.z = 6;
    scene.add(this.instance);

    this.controls = new OrbitControls(this.instance, canvas);
    this.controls.enableDamping = !isSoftwareGl;
    this.controls.enabled = false;
  }

  resize(): void {
    this.instance.aspect = this.sizes.width / this.sizes.height;
    this.instance.updateProjectionMatrix();
  }

  update(): void {
    this.controls.update();
  }

  destroy(): void {
    this.controls.dispose();
  }
}
