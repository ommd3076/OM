import * as THREE from 'three';
import { detectSoftwareWebGL } from './Renderer';

let cachedSoftwareGl: boolean | null = null;
function isSoftwareRenderer(): boolean {
  if (cachedSoftwareGl === null) {
    cachedSoftwareGl = detectSoftwareWebGL();
  }
  return cachedSoftwareGl;
}

export interface ParticleOptions {
  particleCount?: number;
  areaX?: number;
  areaZ?: number;
  uSize?: number;
}

export class Particles {
  group: THREE.Group;
  particles: THREE.Mesh;
  material: THREE.ShaderMaterial;
  instancedGeometry: THREE.InstancedBufferGeometry;
  private isReady = false;

  constructor(parentGroup: THREE.Group, options: ParticleOptions = {}) {
    this.group = new THREE.Group();
    parentGroup.add(this.group);

    const createDotCanvas = (): HTMLCanvasElement => {
      const c = document.createElement('canvas');
      c.width = 92;
      c.height = 92;
      const ctx = c.getContext('2d');
      if (ctx) {
        const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, 'rgba(252, 219, 0, 1)');
        grad.addColorStop(0.65, 'rgba(252, 219, 0, 1)');
        grad.addColorStop(0.68, 'rgba(0, 0, 0, 1)');
        grad.addColorStop(0.8, 'rgba(0, 0, 0, 1)');
        grad.addColorStop(1, 'rgba(252, 219, 0, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
      }
      return c;
    };

    const rawCount = options.particleCount ?? 12000;
    const count = isSoftwareRenderer() ? Math.min(rawCount, 350) : rawCount;
    const baseGeo = new THREE.PlaneGeometry(1, 1);
    this.instancedGeometry = new THREE.InstancedBufferGeometry();
    this.instancedGeometry.instanceCount = count;
    this.instancedGeometry.setAttribute('position', baseGeo.attributes.position);
    this.instancedGeometry.setAttribute('uv', baseGeo.attributes.uv);
    if (baseGeo.index) {
      this.instancedGeometry.setIndex(baseGeo.index);
    }

    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    const swayAmps = new Float32Array(count);
    const tileIndices = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = Math.random() * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
      scales[i] = Math.random() * 0.04 + 0.015;
      speeds[i] = Math.random() * 0.8 + 0.3;
      phases[i] = Math.random() * Math.PI * 2;
      swayAmps[i] = Math.random() * 0.8 + 0.3;
      tileIndices[i] = 0;
    }

    this.instancedGeometry.setAttribute('aPosition', new THREE.InstancedBufferAttribute(positions, 3));
    this.instancedGeometry.setAttribute('aScale', new THREE.InstancedBufferAttribute(scales, 1));
    this.instancedGeometry.setAttribute('aSpeed', new THREE.InstancedBufferAttribute(speeds, 1));
    this.instancedGeometry.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    this.instancedGeometry.setAttribute('aSwayAmplitude', new THREE.InstancedBufferAttribute(swayAmps, 1));
    this.instancedGeometry.setAttribute('aTileIndex', new THREE.InstancedBufferAttribute(tileIndices, 1));

    const dotTex = new THREE.CanvasTexture(createDotCanvas());
    dotTex.colorSpace = THREE.SRGBColorSpace;

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uTexture: { value: dotTex },
        uFallHeight: { value: 25 },
        uWindStrength: { value: 0.4 },
        uAreaX: { value: options.areaX ?? 10 },
        uAreaZ: { value: options.areaZ ?? 1 },
        uSizeMul: { value: options.uSize ?? 1 },
        uOpacity: { value: 1 },
        uAtlasCols: { value: 1 },
        uAtlasRows: { value: 1 },
        uUseAtlas: { value: 0 },
      },
      vertexShader: `
        attribute vec3 aPosition;
        attribute float aScale;
        attribute float aSpeed;
        attribute float aPhase;
        attribute float aSwayAmplitude;
        attribute float aTileIndex;

        uniform float uTime;
        uniform float uFallHeight;
        uniform float uWindStrength;
        uniform float uAreaX;
        uniform float uAreaZ;
        uniform float uSizeMul;
        uniform float uAtlasCols;
        uniform float uAtlasRows;

        varying vec2 vUv;
        varying vec2 vTileUv;
        varying float vAlpha;

        void main() {
          vUv = uv;
          float cols = max(1.0, uAtlasCols);
          float rows = max(1.0, uAtlasRows);
          vec2 tileSize = vec2(1.0 / cols, 1.0 / rows);
          float idx = max(0.0, aTileIndex);
          vec2 tileOffset = vec2(mod(idx, cols), floor(idx / cols)) * tileSize;
          vTileUv = vUv * tileSize + tileOffset;

          float fallTime = uTime * aSpeed;
          float cycleHeight = 8.0;
          float fallDistance = mod(fallTime, cycleHeight);
          float yPos = aPosition.y - fallDistance;
          if (yPos < -6.0) {
            yPos += cycleHeight;
          }

          float windTime = uTime + aPhase * 0.1;
          float swayX = sin(windTime * 2.0 + aPhase) * aSwayAmplitude * uWindStrength;
          float swayZ = cos(windTime * 1.5 + aPhase * 0.7) * aSwayAmplitude * 0.5 * uWindStrength;

          vec3 finalPosition = vec3(
            aPosition.x * uAreaX + swayX,
            yPos,
            aPosition.z * uAreaZ + swayZ
          );
          vec3 scaledPosition = position * (aScale * uSizeMul);
          finalPosition += scaledPosition;

          float heightAlpha = 1.0;
          heightAlpha *= smoothstep(aPosition.y + 2.0, aPosition.y - 1.0, yPos);
          heightAlpha *= smoothstep(-5.0, -2.0, yPos);
          vAlpha = heightAlpha;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(finalPosition, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uTexture;
        uniform float uOpacity;
        uniform float uUseAtlas;
        varying vec2 vUv;
        varying vec2 vTileUv;
        varying float vAlpha;

        void main() {
          vec2 uvToSample = mix(vUv, vTileUv, step(0.5, uUseAtlas));
          vec4 textureColor = texture2D(uTexture, uvToSample);
          float finalAlpha = textureColor.a * vAlpha * uOpacity;
          gl_FragColor = vec4(textureColor.rgb, finalAlpha);
          if (finalAlpha < 0.01) discard;
        }
      `,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: true,
      depthTest: true,
    });

    this.particles = new THREE.Mesh(this.instancedGeometry, this.material);
    this.particles.frustumCulled = false;
    this.group.add(this.particles);
    this.isReady = true;
  }

  update(elapsedMs: number): void {
    if (!this.isReady) return;
    this.material.uniforms.uTime.value = elapsedMs * 0.0002;
  }

  useCanvasAtlas(canvas: HTMLCanvasElement, cols = 1, rows = 1): void {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;

    const total = Math.max(1, cols * rows);
    this.material.uniforms.uTexture.value = tex;
    this.material.uniforms.uAtlasCols.value = cols;
    this.material.uniforms.uAtlasRows.value = rows;
    this.material.uniforms.uUseAtlas.value = 1;

    const attr = this.instancedGeometry.getAttribute('aTileIndex') as THREE.InstancedBufferAttribute;
    for (let i = 0; i < attr.count; i++) {
      attr.setX(i, Math.floor(Math.random() * total));
    }
    attr.needsUpdate = true;
  }

  async useTextures(urls: string[] = []): Promise<void> {
    if (!urls.length) {
      this.material.uniforms.uUseAtlas.value = 0;
      this.material.uniforms.uAtlasCols.value = 1;
      this.material.uniforms.uAtlasRows.value = 1;
      return;
    }
    try {
      const images = await Promise.all(urls.map((src) => this.loadImage(src)));
      const n = images.length;
      const cols = Math.ceil(Math.sqrt(n));
      const rows = Math.ceil(n / cols);
      const cellW = Math.max(...images.map((im) => im.width)) || 64;
      const cellH = Math.max(...images.map((im) => im.height)) || 64;
      const canvas = document.createElement('canvas');
      canvas.width = cols * cellW;
      canvas.height = rows * cellH;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        images.forEach((im, idx) => {
          const cx = (idx % cols) * cellW;
          const cy = Math.floor(idx / cols) * cellH;
          ctx.drawImage(im, 0, 0, im.width, im.height, cx, cy, cellW, cellH);
        });
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.needsUpdate = true;

      this.material.uniforms.uTexture.value = tex;
      this.material.uniforms.uAtlasCols.value = cols;
      this.material.uniforms.uAtlasRows.value = rows;
      this.material.uniforms.uUseAtlas.value = 1;

      const attr = this.instancedGeometry.getAttribute('aTileIndex') as THREE.InstancedBufferAttribute;
      for (let i = 0; i < attr.count; i++) {
        attr.setX(i, Math.floor(Math.random() * n));
      }
      attr.needsUpdate = true;
    } catch {
      // Fallback to default procedural dot texture
    }
  }

  private loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }
}
