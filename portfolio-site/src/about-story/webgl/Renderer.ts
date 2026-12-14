import * as THREE from 'three';
import { isSoftwareWebGLRenderer } from '../utils/sleepExperienceLogic';
import type { Sizes } from './Sizes';
import type { Camera } from './Camera';

export function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return isSoftwareWebGLRenderer(gpu);
  } catch {
    return true;
  }
}

export class Renderer {
  instance: THREE.WebGLRenderer;
  readonly isSoftwareGl: boolean;
  private sizes: Sizes;
  private scene: THREE.Scene;
  private camera: Camera;
  private pendingTimer = 0;
  private didRender = false;

  constructor(
    sizes: Sizes,
    scene: THREE.Scene,
    camera: Camera,
    canvas: HTMLCanvasElement,
    isSoftwareGl: boolean,
  ) {
    this.sizes = sizes;
    this.scene = scene;
    this.camera = camera;
    this.isSoftwareGl = isSoftwareGl;

    this.instance = new THREE.WebGLRenderer({
      canvas,
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: isSoftwareGl ? 'low-power' : 'high-performance',
    });
    this.instance.setClearColor(0x0000ff, 0);
    this.instance.setSize(sizes.width, sizes.height);
    this.instance.setPixelRatio(sizes.pixelRatio);
    this.instance.outputColorSpace = THREE.SRGBColorSpace;
  }

  resize(): void {
    this.instance.setSize(this.sizes.width, this.sizes.height);
    this.instance.setPixelRatio(this.sizes.pixelRatio);
  }

  update(): void {
    this.didRender = true;
    this.instance.render(this.scene, this.camera.instance);
  }

  afterDraw(cb: () => void): void {
    if (!this.didRender) {
      this.pendingTimer = window.setTimeout(cb, 250);
      return;
    }
    this.didRender = false;
    const gl = this.instance.getContext() as WebGL2RenderingContext | null;
    if (!gl || gl.isContextLost() || typeof gl.fenceSync !== 'function') {
      this.pendingTimer = window.setTimeout(cb, 300);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (gl.isContextLost()) {
        this.pendingTimer = window.setTimeout(cb, 300);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.pendingTimer = window.setTimeout(poll, 16);
      } else {
        if (sync) gl.deleteSync(sync);
        this.pendingTimer = window.setTimeout(cb, 300);
      }
    };
    this.pendingTimer = window.setTimeout(poll, 16);
  }

  destroy(): void {
    if (this.pendingTimer) {
      window.clearTimeout(this.pendingTimer);
      this.pendingTimer = 0;
    }
    this.instance.dispose();
  }
}
