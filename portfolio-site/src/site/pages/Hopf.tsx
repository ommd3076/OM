import { useEffect, useRef } from "react";

// The Hopf fibration, live. Points of an ordinary sphere each become a circle in four-dimensional space;
// any two of those circles are linked exactly once. The picture is that space turning, projected down to ours.
// All of the maths runs in the vertex shader: one draw call, no stored geometry beyond (circle, position on it).
const CIRCLES = 420;
const STEPS = 220;
const VERT = `
attribute vec2 a; uniform float t; uniform vec2 view; uniform vec2 aim; varying float v; varying float hue;
const float TAU = 6.2831853;
void main() {
  float band = floor(a.x * 3.0), u = fract(a.x * 3.0);
  // Three closed curves on the sphere, slowly breathing. Each point of them is one circle.
  float phi = u * TAU + t * 0.05 * (band - 1.0);
  float th = 0.62 + band * 0.62 + 0.34 * sin(phi * (2.0 + band) + t * 0.23 + band) ;
  float s = a.y * TAU;
  vec4 q = vec4(cos(th * .5) * vec2(cos(s + phi), sin(s + phi)), sin(th * .5) * vec2(cos(s), sin(s)));
  // Turn in two planes that only exist with four dimensions.
  float b = t * 0.11, c = 0.55 * sin(t * 0.07);
  q.xw = mat2(cos(b), sin(b), -sin(b), cos(b)) * q.xw;
  q.yz = mat2(cos(c), sin(c), -sin(c), cos(c)) * q.yz;
  vec3 p = q.xyz / (1.0001 - q.w);
  p /= 1.0 + 0.34 * length(p);
  float e = 1.05 + aim.y, y = t * 0.06 + aim.x;
  p.xy = mat2(cos(y), sin(y), -sin(y), cos(y)) * p.xy;
  p.yz = mat2(cos(e), sin(e), -sin(e), cos(e)) * p.yz;
  float depth = 1.0 / (4.2 - p.z);
  gl_Position = vec4(p.xy * depth * 3.5 * view, 0.0, 1.0);
  v = smoothstep(-1.9, 1.9, p.z);
  hue = band;
}`;
const FRAG = `
precision mediump float; varying float v; varying float hue;
void main() {
  vec3 blue = vec3(0.0, 0.384, 1.0), ice = vec3(0.72, 0.84, 1.0);
  vec3 col = hue < 0.5 ? ice : hue < 1.5 ? blue : mix(blue, ice, 0.35);
  float k = (0.05 + 0.5 * v * v) * (hue < 1.5 && hue > 0.5 ? 1.25 : 0.8);
  gl_FragColor = vec4(col * k, k);
}`;

export default function Hopf({ playing }: { playing: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const play = useRef(playing);
  const wake = useRef<() => void>(() => {});
  useEffect(() => { play.current = playing; wake.current(); }, [playing]);

  useEffect(() => {
    const cv = ref.current!;
    const gl = cv.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return;
    const make = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const data = new Float32Array(CIRCLES * STEPS * 4);
    let n = 0;
    for (let i = 0; i < CIRCLES; i++) for (let j = 0; j < STEPS; j++) { data[n++] = i / CIRCLES; data[n++] = j / STEPS; data[n++] = i / CIRCLES; data[n++] = (j + 1) / STEPS; }
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(prog, 0, "a");
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE); // light adds up where circles cross
    const [uT, uView, uAim] = ["t", "view", "aim"].map((k) => gl.getUniformLocation(prog, k));

    let [raf, last, t, seen] = [0, 0, 9, true];
    const [aim, goal] = [[0, 0], [0, 0]];
    const draw = () => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uT, t);
      gl.uniform2f(uAim, aim[0], aim[1]);
      gl.drawArrays(gl.LINES, 0, CIRCLES * STEPS * 2);
    };
    const tick = (now: number) => {
      raf = 0;
      t += Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      for (const i of [0, 1]) aim[i] += (goal[i] - aim[i]) * 0.04;
      draw();
      if (play.current && seen) raf = requestAnimationFrame(tick);
    };
    wake.current = () => { if (play.current && seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const [w, h] = [cv.clientWidth, cv.clientHeight];
      cv.width = w * dpr;
      cv.height = h * dpr;
      gl.viewport(0, 0, cv.width, cv.height);
      const m = Math.max(h, Math.min(w, h * 1.5));
      gl.uniform2f(uView, m / w, m / h);
      draw();
    };
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake.current(); });
    io.observe(cv);
    const onMove = (e: PointerEvent) => { goal[0] = (e.clientX / window.innerWidth - 0.5) * 0.5; goal[1] = (e.clientY / window.innerHeight - 0.5) * 0.4; };
    window.addEventListener("pointermove", onMove, { passive: true });
    wake.current();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      wake.current = () => {};
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, []);
  return <canvas ref={ref} className="hi-art" aria-hidden="true" />;
}
