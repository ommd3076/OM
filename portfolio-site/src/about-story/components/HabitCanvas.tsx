import React, { useEffect, useRef } from 'react';

interface HabitCanvasProps {
  index: number;
  className?: string;
}

const PERIOD_MS = 8000;
const BG_COLOR = '#0042af';
const STROKE_COLOR = '#fef1d0';

function drawMotif(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  motifIndex: number,
  phase: number,
): void {
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) * 0.34;
  const twoPi = Math.PI * 2;

  ctx.fillStyle = BG_COLOR;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = STROKE_COLOR;
  ctx.fillStyle = STROKE_COLOR;
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const m = ((motifIndex % 10) + 10) % 10;

  switch (m) {
    case 0: {
      // Orbit ellipses with a moving dot
      for (let k = 0; k < 3; k++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((k * Math.PI) / 3);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.05, r * 0.42, 0, 0, twoPi);
        ctx.stroke();
        ctx.restore();
      }
      const a = phase * twoPi;
      const dx = cx + Math.cos(a) * r * 1.05;
      const dy = cy + Math.sin(a) * r * 0.42;
      ctx.beginPath();
      ctx.arc(dx, dy, 4, 0, twoPi);
      ctx.fill();
      break;
    }

    case 1: {
      // 12x12 cell automaton stepping
      const grid = 12;
      const cell = (r * 1.9) / grid;
      const x0 = cx - (grid * cell) / 2;
      const y0 = cy - (grid * cell) / 2;
      const step = Math.floor(phase * 8);
      for (let row = 0; row < grid; row++) {
        for (let col = 0; col < grid; col++) {
          const hash = ((row * 31 + col * 17 + step * 13) ^ (row + step)) & 7;
          const x = x0 + col * cell;
          const y = y0 + row * cell;
          if (hash < 3) {
            ctx.strokeRect(x + 1.5, y + 1.5, cell - 3, cell - 3);
          } else if (hash === 3) {
            ctx.fillRect(x + cell * 0.3, y + cell * 0.3, cell * 0.4, cell * 0.4);
          }
        }
      }
      break;
    }

    case 2: {
      // Node graph with edges drawing in
      const nodes: Array<[number, number]> = [];
      const nCount = 6;
      for (let i = 0; i < nCount; i++) {
        const a = (i / nCount) * twoPi - Math.PI / 2;
        nodes.push([cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9]);
      }
      nodes.push([cx, cy]);
      const edges: Array<[number, number]> = [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
        [6, 0], [6, 2], [6, 4],
      ];
      const progress = phase * edges.length;
      edges.forEach(([a, b], idx) => {
        const t = Math.max(0, Math.min(1, progress - idx));
        if (t <= 0) return;
        const [x1, y1] = nodes[a];
        const [x2, y2] = nodes[b];
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
        ctx.stroke();
      });
      nodes.forEach(([nx, ny]) => {
        ctx.beginPath();
        ctx.arc(nx, ny, 3.5, 0, twoPi);
        ctx.fill();
      });
      break;
    }

    case 3: {
      // Padlock outline with a shackle drawing
      const bw = r * 1.1;
      const bh = r * 0.85;
      const bx = cx - bw / 2;
      const by = cy - bh * 0.15;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.beginPath();
      ctx.arc(cx, by + bh * 0.45, 4, 0, twoPi);
      ctx.stroke();
      const sr = bw * 0.32;
      const lift = Math.sin(phase * Math.PI) * (bh * 0.22);
      ctx.beginPath();
      ctx.arc(cx, by - lift, sr, Math.PI, 0, false);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - sr, by - lift);
      ctx.lineTo(cx - sr, by);
      ctx.moveTo(cx + sr, by - lift);
      ctx.lineTo(cx + sr, by);
      ctx.stroke();
      break;
    }

    case 4: {
      // Waveform
      const span = r * 2.1;
      const startX = cx - span / 2;
      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        const steps = 64;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = startX + u * span;
          const env = Math.sin(u * Math.PI);
          const y =
            cy +
            Math.sin(u * twoPi * 2.5 + phase * twoPi + layer * 0.8) *
              (r * 0.45 * env) *
              (1 - layer * 0.22);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      break;
    }

    case 5: {
      // Nested squares rotating
      const count = 6;
      for (let i = 0; i < count; i++) {
        const size = r * 1.8 * ((i + 1) / count);
        const angle = phase * twoPi * 0.5 + i * 0.22;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.strokeRect(-size / 2, -size / 2, size, size);
        ctx.restore();
      }
      break;
    }

    case 6: {
      // Sine field
      const rows = 5;
      const span = r * 2;
      const x0 = cx - span / 2;
      for (let row = 0; row < rows; row++) {
        const yBase = cy + (row - (rows - 1) / 2) * (r * 0.34);
        ctx.beginPath();
        for (let i = 0; i <= 48; i++) {
          const u = i / 48;
          const x = x0 + u * span;
          const y = yBase + Math.sin(u * twoPi * 2 + phase * twoPi + row * 0.6) * (r * 0.12);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      break;
    }

    case 7: {
      // Spiral
      const turns = 4;
      const steps = 160;
      const maxSteps = Math.max(12, Math.floor(steps * (0.25 + 0.75 * Math.sin(phase * Math.PI))));
      ctx.beginPath();
      for (let i = 0; i <= maxSteps; i++) {
        const t = i / steps;
        const a = t * turns * twoPi + phase * twoPi;
        const rad = t * r;
        const x = cx + Math.cos(a) * rad;
        const y = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      break;
    }

    case 8: {
      // Pendulum
      const pivotX = cx;
      const pivotY = cy - r * 0.85;
      const len = r * 1.45;
      const swing = Math.sin(phase * twoPi) * 0.65;
      const bobX = pivotX + Math.sin(swing) * len;
      const bobY = pivotY + Math.cos(swing) * len;
      ctx.beginPath();
      ctx.arc(pivotX, pivotY, r * 1.45, Math.PI / 2 - 0.7, Math.PI / 2 + 0.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(bobX, bobY);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bobX, bobY, 6, 0, twoPi);
      ctx.fill();
      break;
    }

    case 9:
    default: {
      // Grid of dots pulsing
      const cols = 6;
      const spacing = (r * 1.7) / (cols - 1);
      const x0 = cx - ((cols - 1) * spacing) / 2;
      const y0 = cy - ((cols - 1) * spacing) / 2;
      for (let row = 0; row < cols; row++) {
        for (let col = 0; col < cols; col++) {
          const dist = Math.hypot(row - 2.5, col - 2.5);
          const pulse = 0.5 + 0.5 * Math.sin(phase * twoPi - dist * 0.9);
          const rad = 1.5 + pulse * 3.5;
          ctx.beginPath();
          ctx.arc(x0 + col * spacing, y0 + row * spacing, rad, 0, twoPi);
          ctx.stroke();
        }
      }
      break;
    }
  }
}

export const HabitCanvas: React.FC<HabitCanvasProps> = ({ index, className }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let isVisible = false;
    let width = 320;
    let height = 240;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        width = rect.width;
        height = rect.height;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    const renderFrame = (now: number) => {
      const phase = ((now % PERIOD_MS) / PERIOD_MS);
      drawMotif(ctx, width, height, index, phase);
      if (isVisible && !reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    syncSize();

    if (reducedMotion) {
      drawMotif(ctx, width, height, index, 0.25);
      const onResize = () => {
        syncSize();
        drawMotif(ctx, width, height, index, 0.25);
      };
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (isVisible) {
          syncSize();
          window.cancelAnimationFrame(rafId);
          rafId = window.requestAnimationFrame(renderFrame);
        } else {
          window.cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.01 },
    );

    observer.observe(canvas);
    window.addEventListener('resize', syncSize);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', syncSize);
      window.cancelAnimationFrame(rafId);
    };
  }, [index]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
};
