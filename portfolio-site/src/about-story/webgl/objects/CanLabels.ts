import * as THREE from 'three';

export const CAN_PROJECT_NAMES: readonly string[] = [
  'Constellation Lab',
  'Costellar',
  'RuleCanvas',
  'Super Harness',
  'Meridian Folio',
  'arQ',
  'Learning CRC Visually',
  'Cerenetics',
];

export function computeLabelAspect(labelMesh: THREE.Mesh | null): number {
  if (!labelMesh) return 1;
  const uv = labelMesh.geometry.getAttribute('uv');
  if (!uv) return 1;

  let uMin = Infinity;
  let uMax = -Infinity;
  let vMin = Infinity;
  let vMax = -Infinity;
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i);
    const v = uv.getY(i);
    if (u < uMin) uMin = u;
    if (u > uMax) uMax = u;
    if (v < vMin) vMin = v;
    if (v > vMax) vMax = v;
  }

  const du = Math.max(0.01, uMax - uMin);
  const dv = Math.max(0.01, vMax - vMin);

  const mat = Array.isArray(labelMesh.material) ? labelMesh.material[0] : labelMesh.material;
  const map = (mat as THREE.MeshStandardMaterial | undefined)?.map;
  const img = map?.image as { width?: number; height?: number } | undefined;
  const texW = img?.width && img.width > 0 ? img.width : 1024;
  const texH = img?.height && img.height > 0 ? img.height : 1024;

  return (du * texW) / (dv * texH);
}

export function createCanLabelTextures(aspectRatio = 1): THREE.CanvasTexture[] {
  const longSide = 1024;
  const width = aspectRatio >= 1 ? longSide : Math.max(256, Math.round(longSide * aspectRatio));
  const height = aspectRatio >= 1 ? Math.max(256, Math.round(longSide / aspectRatio)) : longSide;

  return CAN_PROJECT_NAMES.map((name, idx) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = false;

    const draw = () => {
      if (!ctx) return;
      ctx.fillStyle = '#0042af';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#fef1d0';
      const pad = Math.round(width * 0.06);

      // Index 001..008 top-left
      const indexSize = Math.max(16, Math.round(height * 0.06));
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = `500 ${indexSize}px "Geist Mono", ui-monospace, monospace`;
      ctx.fillText(String(idx + 1).padStart(3, '0'), pad, pad);

      // Project name centred in serif, shrunk until it fits width
      let titleSize = Math.max(24, Math.round(height * 0.12));
      const maxTextW = width - pad * 2;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      while (titleSize > 16) {
        ctx.font = `400 ${titleSize}px "Instrument Serif", Editorial, Georgia, serif`;
        if (ctx.measureText(name).width <= maxTextW) break;
        titleSize -= 2;
      }
      ctx.fillText(name, width / 2, height * 0.5);

      // Bottom small square pixel mark (4px squares, cream)
      const markY = height - pad - 4;
      for (let i = 0; i < 5; i++) {
        ctx.fillRect(width / 2 - 20 + i * 9, markY, 4, 4);
      }

      tex.needsUpdate = true;
    };

    draw();
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(draw);
    }

    return tex;
  });
}
