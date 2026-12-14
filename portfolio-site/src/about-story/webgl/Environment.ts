import * as THREE from 'three';
import type { Resources } from './Resources';

export class Environment {
  ambientLight: THREE.AmbientLight;
  private scene: THREE.Scene;
  private resources: Resources;

  constructor(scene: THREE.Scene, resources: Resources, isSoftwareGl = false) {
    this.scene = scene;
    this.resources = resources;

    this.ambientLight = new THREE.AmbientLight('#ffffff', isSoftwareGl ? 1.6 : 1);
    this.scene.add(this.ambientLight);

    if (isSoftwareGl) {
      const hemi = new THREE.HemisphereLight('#fff0d0', '#0042af', 2.2);
      const key = new THREE.DirectionalLight('#ffffff', 2.4);
      key.position.set(4, 8, 6);
      const rim = new THREE.DirectionalLight('#94b8f2', 1.4);
      rim.position.set(-5, -2, -4);
      this.scene.add(hemi, key, rim);
      this.scene.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
          if (child.material.metalness > 0.35) {
            child.material.metalness = 0.35;
          }
          child.material.needsUpdate = true;
        }
      });
      return;
    }

    const envTexture = this.resources.items.environmentMapTexture;
    if (envTexture) {
      this.scene.environment = envTexture;
      this.scene.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
          child.material.envMap = envTexture;
          child.material.envMapIntensity = 15;
          child.material.needsUpdate = true;
        }
      });
    }
  }
}
