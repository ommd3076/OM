import { useEffect, useState, type RefObject } from "react";

/** One full-canvas fragment shader. Coordinates in the shader are CSS px, y down. */
export interface Quad {
  gl: WebGLRenderingContext;
  set: (name: string, ...v: number[]) => void;
  draw: () => void;
  dispose: () => void;
}

const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

export function createQuad(canvas: HTMLCanvasElement, frag: string): Quad | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const prog = gl.createProgram();
  const shaders = ([[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]] as const).map(([type, src]) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      console.error(gl.getShaderInfoLog(s));
    }
    gl.attachShader(prog, s);
    return s;
  });
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const cache = new Map<string, WebGLUniformLocation | null>();

  return {
    gl,
    set(name, ...v) {
      if (!cache.has(name)) cache.set(name, gl.getUniformLocation(prog, name));
      const u = cache.get(name) ?? null;
      if (v.length === 1) gl.uniform1f(u, v[0]);
      else if (v.length === 2) gl.uniform2f(u, v[0], v[1]);
      else gl.uniform3f(u, v[0], v[1], v[2]);
    },
    draw() {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      shaders.forEach((s) => gl.deleteShader(s));
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
    },
  };
}

/** Match the canvas backing store to its CSS size. Returns [width, height, dpr]. */
export function fit(canvas: HTMLCanvasElement): [number, number, number] {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const W = Math.round(w * dpr);
  const H = Math.round(h * dpr);
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  return [w, h, dpr];
}

export const rgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Browsers drop WebGL canvases when memory runs low. Use the result as the canvas key and as an effect
 *  dependency: a dropped canvas is hidden at once and replaced with a fresh one a moment later. */
export function useRevive(ref: RefObject<HTMLCanvasElement | null>): number {
  const [life, setLife] = useState(0);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    let timer = 0;
    const lost = (e: Event) => {
      e.preventDefault();
      cv.style.visibility = "hidden";
      timer = window.setTimeout(() => setLife((n) => n + 1), Math.min(8000, 500 * 2 ** life));
    };
    cv.addEventListener("webglcontextlost", lost);
    return () => { window.clearTimeout(timer); cv.removeEventListener("webglcontextlost", lost); };
  }, [life, ref]);
  return life;
}
