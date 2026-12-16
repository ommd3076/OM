import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const LEGENDS = ['O', 'M', '⌘', '⏎', 'Esc', '∑', 'ε', 'λ'] as const;

const SIZE_SPECS = [
  new RoundedBoxGeometry(0.18, 0.07, 0.18, 3, 0.02),
  new RoundedBoxGeometry(0.27, 0.07, 0.18, 3, 0.02),
  new RoundedBoxGeometry(0.36, 0.07, 0.18, 3, 0.02),
];

const creamSideMat = new THREE.MeshStandardMaterial({
  color: '#fef1d0',
  emissive: '#fef1d0',
  emissiveIntensity: 0.22,
  roughness: 0.5,
  metalness: 0,
});
const blueSideMat = new THREE.MeshStandardMaterial({
  color: '#010d6e',
  emissive: '#010d6e',
  emissiveIntensity: 0.22,
  roughness: 0.5,
  metalness: 0,
});

const textureCache = new Map<string, THREE.CanvasTexture>();

function getLegendTexture(legend: string, isBlueTop: boolean): THREE.CanvasTexture {
  const key = `${legend}:${isBlueTop ? 'blue' : 'cream'}`;
  const existing = textureCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const bg = isBlueTop ? '#010d6e' : '#fef1d0';
  const fg = isBlueTop ? '#fef1d0' : '#010d6e';

  const draw = () => {
    if (!ctx) return;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = legend.length > 1 ? 92 : 140; // ~55% of 256px face
    ctx.font = `400 ${fontSize}px "Instrument Serif", Editorial, Georgia, serif`;
    ctx.fillText(legend, 128, 132);
    tex.needsUpdate = true;
  };

  draw();
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    void document.fonts.ready.then(draw);
  }

  textureCache.set(key, tex);
  return tex;
}

export function buildKeycap(sizeIndex: number, instanceIndex: number): THREE.Mesh {
  const geo = SIZE_SPECS[sizeIndex % SIZE_SPECS.length];
  const legend = LEGENDS[instanceIndex % LEGENDS.length];
  const isBlueTop = instanceIndex % 2 === 1;

  const topMat = new THREE.MeshStandardMaterial({
    map: getLegendTexture(legend, isBlueTop),
    emissive: isBlueTop ? '#010d6e' : '#fef1d0',
    emissiveIntensity: 0.18,
    roughness: 0.5,
    metalness: 0,
  });
  const sideMat = isBlueTop ? blueSideMat : creamSideMat;
  const bottomMat = isBlueTop ? creamSideMat : blueSideMat;

  // Index 2 is the +Y top face in RoundedBoxGeometry
  const materials = [sideMat, sideMat, topMat, bottomMat, sideMat, sideMat];
  const mesh = new THREE.Mesh(geo, materials);
  mesh.name = `Keycap_${legend}_${instanceIndex}`;
  return mesh;
}
