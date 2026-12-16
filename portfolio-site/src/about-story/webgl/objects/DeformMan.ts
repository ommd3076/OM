import * as THREE from 'three';

let cachedWeaveTex: THREE.CanvasTexture | null = null;

function getJacketWeaveTexture(): THREE.CanvasTexture {
  if (cachedWeaveTex) return cachedWeaveTex;

  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#14208a';
    ctx.fillRect(0, 0, 64, 64);

    ctx.fillStyle = '#fef1d0';
    ctx.globalAlpha = 0.08;
    for (let y = 0; y < 64; y += 8) {
      for (let x = 0; x < 64; x += 8) {
        ctx.fillRect(x, y, 4, 4);
      }
    }
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cachedWeaveTex = tex;
  return tex;
}

function collectMeshes(root: THREE.Object3D): THREE.Mesh[] {
  const out: THREE.Mesh[] = [];
  root.traverse((c) => {
    if (c instanceof THREE.Mesh) out.push(c);
  });
  return out;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Deforms the original woman's Dress, Legs, and Hair meshes in place
 * into a man in a coat, preserving original scene graph transforms,
 * UVs, smooth shading, and RevealModelWrapper / silhouette cloning.
 */
export function deformWomanToMan(model: THREE.Object3D): { womanHeight: number } {
  const dressMeshes: THREE.Mesh[] = [];
  const legMeshes: THREE.Mesh[] = [];
  const hairMeshes: THREE.Mesh[] = [];

  model.traverse((child) => {
    if (child.name === 'Dress') dressMeshes.push(...collectMeshes(child));
    if (child.name === 'Legs') legMeshes.push(...collectMeshes(child));
    if (child.name === 'Hair') hairMeshes.push(...collectMeshes(child));
  });

  model.updateWorldMatrix(true, true);
  const wBox = new THREE.Box3();
  [...dressMeshes, ...legMeshes, ...hairMeshes].forEach((m) => wBox.expandByObject(m));
  const womanHeight = Math.max(0.1, wBox.max.y - wBox.min.y);
  const worldFeetY = wBox.min.y;
  const worldHemY = wBox.min.y + womanHeight * 0.45;
  const worldCx = (wBox.min.x + wBox.max.x) / 2;
  const worldCz = (wBox.min.z + wBox.max.z) / 2;

  const worldYToLocal = (mesh: THREE.Mesh, wy: number): number =>
    mesh.worldToLocal(new THREE.Vector3(worldCx, wy, worldCz)).y;

  // 1. Dress -> Coat
  dressMeshes.forEach((mesh) => {
    const geo = mesh.geometry.clone();
    geo.computeBoundingBox();
    const b = geo.boundingBox!;
    const dMinY = b.min.y;
    const dMaxY = b.max.y;
    const dH = Math.max(0.001, dMaxY - dMinY);
    const dCx = (b.min.x + b.max.x) / 2;
    const dCz = (b.min.z + b.max.z) / 2;
    const localFeetY = worldYToLocal(mesh, worldFeetY);
    const hemY = Math.max(worldYToLocal(mesh, worldHemY), dMinY + dH * 0.45);

    const pos = geo.getAttribute('position');

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);
      const t = (y - dMinY) / dH;

      // Top 30%: broader shoulders (x * 1.28, z * 1.1)
      if (t > 0.65) {
        const s = smoothstep(0.65, 0.9, t);
        x = dCx + (x - dCx) * (1 + 0.28 * s);
        z = dCz + (z - dCz) * (1 + 0.1 * s);
      }

      // Bottom 40%: straighter coat (x * 0.86)
      if (t < 0.45) {
        const s = 1 - smoothstep(0.25, 0.45, t);
        x = dCx + (x - dCx) * (1 - 0.14 * s);
      }

      // Shorten coat to ~45% hem without deleting vertices
      if (y < hemY) {
        y = hemY + (y - hemY) * 0.08;
      }

      // +6% overall height keeping feet at worldFeetY
      y = localFeetY + (y - localFeetY) * 1.06;
      pos.setXYZ(i, x, y, z);
    }

    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    mesh.geometry = geo;

    mesh.material = new THREE.MeshStandardMaterial({
      color: '#14208a',
      emissive: '#0a1252',
      emissiveIntensity: 0.25,
      roughness: 0.8,
      metalness: 0,
      side: THREE.DoubleSide,
      map: getJacketWeaveTexture(),
    });
  });

  // 2. Legs -> Straighter, near-black, extended to meet new coat hem
  legMeshes.forEach((mesh) => {
    const geo = mesh.geometry.clone();
    geo.computeBoundingBox();
    const b = geo.boundingBox!;
    const lMinY = b.min.y;
    const lMaxY = b.max.y;
    const lH = Math.max(0.001, lMaxY - lMinY);
    const lCx = (b.min.x + b.max.x) / 2;
    const localFeetY = worldYToLocal(mesh, worldFeetY);
    const desiredTopY = worldYToLocal(mesh, worldHemY + womanHeight * 0.04);

    const pos = geo.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      const z = pos.getZ(i);

      x = lCx + (x - lCx) * 1.12;

      if (lMaxY < desiredTopY && y > lMinY + lH * 0.5) {
        const u = (y - (lMinY + lH * 0.5)) / (lH * 0.5);
        y = y + (desiredTopY - lMaxY) * u;
      }

      y = localFeetY + (y - localFeetY) * 1.06;
      pos.setXYZ(i, x, y, z);
    }

    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    mesh.geometry = geo;

    mesh.material = new THREE.MeshStandardMaterial({
      color: '#0b0b1a',
      roughness: 0.85,
      metalness: 0,
      side: THREE.DoubleSide,
    });
  });

  // 3. Hair -> Short close crop within 1.08 * head radius, nothing below ear line
  hairMeshes.forEach((mesh) => {
    const geo = mesh.geometry.clone();
    geo.computeBoundingBox();
    const b = geo.boundingBox!;
    const hCx = (b.min.x + b.max.x) / 2;
    const hCz = (b.min.z + b.max.z) / 2;
    const rHead = Math.max(0.02, (b.max.x - b.min.x) * 0.45);
    const headCenter = new THREE.Vector3(hCx, b.max.y - rHead * 0.95, hCz);
    const maxR = rHead * 1.08;
    const earY = b.max.y - rHead * 1.25;
    const localFeetY = worldYToLocal(mesh, worldFeetY);

    const pos = geo.getAttribute('position');
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.set(pos.getX(i), pos.getY(i), pos.getZ(i));
      if (v.y < earY) {
        v.y = earY + (v.y - earY) * 0.08;
      }
      const delta = v.clone().sub(headCenter);
      const dist = delta.length();
      if (dist > maxR && dist > 0.0001) {
        delta.multiplyScalar(maxR / dist);
        v.copy(headCenter).add(delta);
      }
      v.y = localFeetY + (v.y - localFeetY) * 1.06;
      pos.setXYZ(i, v.x, v.y, v.z);
    }

    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    mesh.geometry = geo;

    mesh.material = new THREE.MeshStandardMaterial({
      color: '#111111',
      roughness: 0.6,
      metalness: 0,
      side: THREE.DoubleSide,
    });
  });

  return { womanHeight };
}
