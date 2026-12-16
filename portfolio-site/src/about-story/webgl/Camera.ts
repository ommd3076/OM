import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Sizes } from './Sizes';

const BASE_VFOV_DEG = 35;
const BASE_Z = 6;
const DESKTOP_ASPECT = 16 / 9;
const MAX_PORTRAIT_VFOV_DEG = 75;
const TAN_HALF_HFOV_DESKTOP =
  Math.tan(THREE.MathUtils.degToRad(BASE_VFOV_DEG * 0.5)) * DESKTOP_ASPECT;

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
    this.instance = new THREE.PerspectiveCamera(
      BASE_VFOV_DEG,
      sizes.width / sizes.height,
      0.1,
      100,
    );
    this.applyProjection();
    scene.add(this.instance);

    this.controls = new OrbitControls(this.instance, canvas);
    this.controls.enableDamping = !isSoftwareGl;
    this.controls.enabled = false;
  }

  private applyProjection(): void {
    const aspect = Math.max(0.1, this.sizes.width / Math.max(1, this.sizes.height));
    this.instance.aspect = aspect;

    if (aspect < 1) {
      const targetVfovDeg = THREE.MathUtils.radToDeg(
        2 * Math.atan(TAN_HALF_HFOV_DESKTOP / aspect),
      );
      const clampedVfovDeg = Math.min(
        MAX_PORTRAIT_VFOV_DEG,
        Math.max(BASE_VFOV_DEG, targetVfovDeg),
      );
      const actualHalfH =
        Math.tan(THREE.MathUtils.degToRad(clampedVfovDeg * 0.5)) * aspect;
      this.instance.fov = clampedVfovDeg;
      this.instance.position.z = Math.min(
        7.0,
        BASE_Z * (TAN_HALF_HFOV_DESKTOP / actualHalfH),
      );
    } else {
      this.instance.fov = BASE_VFOV_DEG;
      this.instance.position.z = BASE_Z;
    }

    this.instance.updateProjectionMatrix();
  }

  resize(): void {
    this.applyProjection();
  }

  update(): void {
    this.controls.update();
  }

  destroy(): void {
    this.controls.dispose();
  }
}
