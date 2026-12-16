import * as THREE from 'three';

let cachedWeaveTex: THREE.CanvasTexture | null = null;
let cachedManTemplate: THREE.Group | null = null;

function getJacketWeaveTexture(): THREE.CanvasTexture {
  if (cachedWeaveTex) return cachedWeaveTex;

  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#010d6e';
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

export function buildMan(): THREE.Group {
  if (cachedManTemplate) {
    return cachedManTemplate.clone();
  }

  const group = new THREE.Group();
  group.name = 'Man';

  const jacketMat = new THREE.MeshStandardMaterial({
    color: '#010d6e',
    roughness: 0.8,
    metalness: 0,
    map: getJacketWeaveTexture(),
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: '#8d5a3b',
    roughness: 0.7,
    metalness: 0,
  });
  const legMat = new THREE.MeshStandardMaterial({
    color: '#0b0b1a',
    roughness: 0.85,
    metalness: 0,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: '#111111',
    roughness: 0.6,
    metalness: 0,
  });

  // Coat spans from 48% of total height (0.48) to collar (0.90)
  const coatBottom = 0.48;
  const coatTop = 0.9;
  const coatH = coatTop - coatBottom;
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, coatBottom),
    new THREE.Vector2(0.115, coatBottom + 0.0 * coatH),
    new THREE.Vector2(0.108, coatBottom + 0.15 * coatH),
    new THREE.Vector2(0.098, coatBottom + 0.45 * coatH),
    new THREE.Vector2(0.118, coatBottom + 0.75 * coatH),
    new THREE.Vector2(0.125, coatBottom + 0.92 * coatH),
    new THREE.Vector2(0.09, coatBottom + 0.97 * coatH),
    new THREE.Vector2(0.045, coatTop),
    new THREE.Vector2(0.0, coatTop),
  ];
  const torsoGeo = new THREE.LatheGeometry(profile, 32);
  torsoGeo.computeVertexNormals();
  const torso = new THREE.Mesh(torsoGeo, jacketMat);
  torso.name = 'ManTorso';
  torso.scale.set(1.0, 1.0, 0.7);
  group.add(torso);

  // Short neck
  const neckGeo = new THREE.CylinderGeometry(0.036, 0.042, 0.045, 20);
  neckGeo.computeVertexNormals();
  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.name = 'ManNeck';
  neck.position.set(0, 0.915, 0);
  group.add(neck);

  // Head
  const headGeo = new THREE.SphereGeometry(0.062, 48, 32);
  const head = new THREE.Mesh(headGeo, skinMat);
  head.name = 'ManHead';
  head.position.set(0, 0.955, 0);
  group.add(head);

  // Short hair cap covering top and back without enlarging head
  const hairGeo = new THREE.SphereGeometry(0.063, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const hair = new THREE.Mesh(hairGeo, hairMat);
  hair.name = 'ManHair';
  hair.position.set(0, 0.956, -0.005);
  hair.rotation.x = -0.22;
  group.add(hair);

  // Arms hanging close (2.5 deg out, 4 deg forward), hands inside slightly wider sleeve ends
  const sleeveGeo = new THREE.CylinderGeometry(0.031, 0.038, 0.36, 20);
  sleeveGeo.computeVertexNormals();
  const armSplay = THREE.MathUtils.degToRad(2.5);
  const armForward = THREE.MathUtils.degToRad(4);

  [-1, 1].forEach((side) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.135, 0.87, 0);
    armPivot.rotation.z = side * armSplay;
    armPivot.rotation.x = -armForward;

    const armMesh = new THREE.Mesh(sleeveGeo, jacketMat);
    armMesh.name = side < 0 ? 'ManArmL' : 'ManArmR';
    armMesh.position.set(0, -0.18, 0);
    armPivot.add(armMesh);
    group.add(armPivot);
  });

  // Tapered legs (0.05 -> 0.035) below coat hem with a 0.03 gap between them
  const legGeo = new THREE.CylinderGeometry(0.05, 0.035, 0.48, 20);
  legGeo.computeVertexNormals();
  const shoeGeo = new THREE.BoxGeometry(0.075, 0.04, 0.13);

  [-1, 1].forEach((side) => {
    const legMesh = new THREE.Mesh(legGeo, legMat);
    legMesh.name = side < 0 ? 'ManLegL' : 'ManLegR';
    legMesh.position.set(side * 0.065, 0.24, 0);
    group.add(legMesh);

    const shoeMesh = new THREE.Mesh(shoeGeo, legMat);
    shoeMesh.name = side < 0 ? 'ManShoeL' : 'ManShoeR';
    shoeMesh.position.set(side * 0.065, 0.02, 0.02);
    group.add(shoeMesh);
  });

  cachedManTemplate = group;
  return group.clone();
}

export function replaceWomanWithMan(model: THREE.Object3D): { womanHeight: number } {
  const womanParts: THREE.Object3D[] = [];
  let dressObj: THREE.Object3D | null = null;

  model.traverse((child) => {
    if (child.name === 'Dress' || child.name === 'Hair' || child.name === 'Legs') {
      womanParts.push(child);
      if (child.name === 'Dress') dressObj = child;
    }
  });

  model.updateWorldMatrix(true, true);
  const wBox = new THREE.Box3();
  womanParts.forEach((part) => wBox.expandByObject(part));

  const womanHeight = Math.max(0.1, wBox.max.y - wBox.min.y);
  const wCx = (wBox.min.x + wBox.max.x) / 2;
  const wCz = (wBox.min.z + wBox.max.z) / 2;
  const wMinY = wBox.min.y;

  womanParts.forEach((part) => {
    part.visible = false;
    part.traverse((desc) => {
      desc.visible = false;
    });
  });

  const man = buildMan();
  const manBox = new THREE.Box3().setFromObject(man);
  const manHeight = Math.max(0.01, manBox.max.y - manBox.min.y);
  const manCx = (manBox.min.x + manBox.max.x) / 2;
  const manCz = (manBox.min.z + manBox.max.z) / 2;
  const manMinY = manBox.min.y;

  const scale = womanHeight / manHeight;
  man.scale.setScalar(scale);

  const parent: THREE.Object3D = (dressObj as THREE.Object3D | null)?.parent ?? model;
  parent.updateWorldMatrix(true, false);

  const localBase = parent.worldToLocal(new THREE.Vector3(wCx, wMinY, wCz));
  man.position.set(
    localBase.x - manCx * scale,
    localBase.y - manMinY * scale,
    localBase.z - manCz * scale,
  );

  parent.add(man);
  return { womanHeight };
}
