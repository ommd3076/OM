import * as THREE from 'three';

const REVEAL_VERT_HEADER = `varying vec3 vWorldPos;\n`;
const REVEAL_VERT_BODY = `\n    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;\n`;

const REVEAL_FRAG_HEADER = `varying vec3 vWorldPos;

uniform float uTime;
uniform float uProgress;
uniform float uNoiseAmp;
uniform float uNoiseFreq;
uniform float uEdgeTimeScale;
uniform vec3 uRevealCenter;
uniform float uRevealRadius;

float random (in vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
}

float noise (in vec2 st) {
    vec2 i = floor(st);
    vec2 f = fract(st);

    float a = random(i);
    float b = random(i + vec2(1.0, 0.0));
    float c = random(i + vec2(0.0, 1.0));
    float d = random(i + vec2(1.0, 1.0));

    vec2 u = f*f*(3.0-2.0*f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}
`;

const REVEAL_FRAG_BODY = `
    vec3 p = vWorldPos;
    float dist = length(p - uRevealCenter) / uRevealRadius;
    float n = noise(p.xz * uNoiseFreq + vec2(uTime * uEdgeTimeScale, -uTime * 0.5 * uEdgeTimeScale));
    float edge = dist - n * uNoiseAmp;
    if (edge > uProgress) discard;
`;

export interface RevealOptions {
  progress?: number;
  noiseAmp?: number;
  noiseFreq?: number;
  warpAmp?: number;
  warpFreq?: number;
  revealCenter?: THREE.Vector3;
  revealRadius?: number;
}

export class RevealShaderManager {
  patchedMaterials: THREE.Material[] = [];
  progress: number;
  noiseAmp: number;
  noiseFreq: number;
  warpAmp: number;
  warpFreq: number;
  revealCenter: THREE.Vector3;
  revealRadius: number;

  constructor(opts: RevealOptions = {}) {
    this.progress = opts.progress ?? 0.6;
    this.noiseAmp = opts.noiseAmp ?? 0.598;
    this.noiseFreq = opts.noiseFreq ?? 1.74;
    this.warpAmp = opts.warpAmp ?? 0.25;
    this.warpFreq = opts.warpFreq ?? 0.6;
    this.revealCenter = opts.revealCenter ? opts.revealCenter.clone() : new THREE.Vector3();
    this.revealRadius = opts.revealRadius ?? 1;
  }

  patch(material: THREE.Material): void {
    if (!material || material.userData?._revealPatched) return;
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = { value: 0 };
      shader.uniforms.uProgress = { value: this.progress };
      shader.uniforms.uNoiseAmp = { value: this.noiseAmp };
      shader.uniforms.uNoiseFreq = { value: this.noiseFreq };
      shader.uniforms.uRevealCenter = { value: this.revealCenter.clone() };
      shader.uniforms.uRevealRadius = { value: this.revealRadius };
      shader.uniforms.uEdgeTimeScale = { value: 0 };
      shader.uniforms.uWarpAmp = { value: this.warpAmp };
      shader.uniforms.uWarpFreq = { value: this.warpFreq };

      material.userData.revealUniforms = shader.uniforms;

      shader.vertexShader =
        REVEAL_VERT_HEADER +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `#include <project_vertex>${REVEAL_VERT_BODY}`,
        );
      shader.fragmentShader =
        REVEAL_FRAG_HEADER +
        shader.fragmentShader.replace('void main() {', `void main() {${REVEAL_FRAG_BODY}`);
    };
    material.userData._revealPatched = true;
    material.needsUpdate = true;
    this.patchedMaterials.push(material);
  }
}

export class RevealModelWrapper {
  group: THREE.Group;
  model: THREE.Object3D;
  material: RevealShaderManager;
  revealCenter = new THREE.Vector3();
  revealRadius = 1;

  constructor(
    parentGroup: THREE.Group,
    model: THREE.Object3D,
    opts: { progress?: number; noiseAmp?: number; noiseFreq?: number } = {},
  ) {
    this.group = new THREE.Group();
    parentGroup.add(this.group);
    this.model = model;

    this.material = new RevealShaderManager({
      progress: opts.progress ?? 7,
      noiseAmp: opts.noiseAmp ?? 0.598,
      noiseFreq: opts.noiseFreq ?? 2.5,
      revealCenter: this.revealCenter,
      revealRadius: this.revealRadius,
    });

    this.model.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => this.material.patch(m));
      }
    });
    this.group.add(this.model);

    const box = new THREE.Box3().setFromObject(this.group);
    box.getCenter(this.revealCenter);
    const size = new THREE.Vector3();
    box.getSize(size);
    this.revealRadius = Math.max(0.001, size.length() * 0.5);
  }
}
