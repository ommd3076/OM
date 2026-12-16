import * as THREE from 'three';

const cache = new Map<number, string>();

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates a data URL of cream (#fef1d0) square pixels (3-5px, random sizes)
 * on the deep blue (#010d6e) background, replacing dotted texture assets.
 */
export function getSquarePixelPatternUrl(seed = 1): string {
  const cached = cache.get(seed);
  if (cached) return cached;
  if (typeof document === 'undefined') return '';

  const size = 160;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = '#010d6e';
  ctx.fillRect(0, 0, size, size);

  const rand = mulberry32(seed);
  ctx.fillStyle = '#fef1d0';
  const step = 10;
  for (let y = 2; y < size; y += step) {
    for (let x = 2; x < size; x += step) {
      if (rand() < 0.36) {
        const s = 3 + Math.floor(rand() * 3); // 3, 4, or 5 px square
        const ox = Math.floor(rand() * 3);
        const oy = Math.floor(rand() * 3);
        ctx.fillRect(x + ox, y + oy, s, s);
      }
    }
  }

  const url = canvas.toDataURL('image/png');
  cache.set(seed, url);
  return url;
}

export function createSceneSquarePixelTexture(
  baseColor: string,
  pixelColor: string,
  seed: number,
  flipY = true,
  minPx = 3,
  maxPx = 6,
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, size, size);

    const rand = mulberry32(seed);
    ctx.fillStyle = pixelColor;
    const step = 28;
    const range = Math.max(1, maxPx - minPx + 1);
    for (let y = 4; y < size; y += step) {
      for (let x = 4; x < size; x += step) {
        if (rand() < 0.34) {
          const s = minPx + Math.floor(rand() * range);
          const ox = Math.floor(rand() * 14);
          const oy = Math.floor(rand() * 14);
          ctx.fillRect(x + ox, y + oy, s, s);
        }
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = flipY;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}
