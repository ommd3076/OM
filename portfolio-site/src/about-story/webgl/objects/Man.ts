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
    ctx.globalAlpha = 0.12;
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

  // Torso and long jacket (LatheGeometry, 24 segments)
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.44),
    new THREE.Vector2(0.22, 0.44),
    new THREE.Vector2(0.19, 0.66),
    new THREE.Vector2(0.21, 0.78),
    new THREE.Vector2(0.24, 0.86),
    new THREE.Vector2(0.12, 0.9),
    new THREE.Vector2(0.0, 0.9),
  ];
  const torsoGeo = new THREE.LatheGeometry(profile, 24);
  torsoGeo.computeVertexNormals();
  const torso = new THREE.Mesh(torsoGeo, jacketMat);
  torso.name = 'ManTorso';
  torso.scale.set(1.0, 1.0, 0.62);
  group.add(torso);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 16), skinMat);
  neck.name = 'ManNeck';
  neck.position.set(0, 0.915, 0);
  group.add(neck);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.065, 48, 32), skinMat);
  head.name = 'ManHead';
  head.position.set(0, 0.93, 0);
  group.add(head);

  // Hair cap
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.07, 32, 24), hairMat);
  hair.name = 'ManHair';
  hair.scale.set(1, 0.75, 1);
  hair.position.set(0, 0.95, -0.015);
  group.add(hair);

  // Arms + Hands
  const armGeo = new THREE.CapsuleGeometry(0.035, 0.36, 8, 16);
  const handGeo = new THREE.SphereGeometry(0.035, 16, 12);
  const armAngle = THREE.MathUtils.degToRad(6);

  [-1, 1].forEach((side) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.25, 0.84, 0);
    armPivot.rotation.z = side * armAngle;

    const armMesh = new THREE.Mesh(armGeo, jacketMat);
    armMesh.name = side < 0 ? 'ManArmL' : 'ManArmR';
    armMesh.position.set(0, -0.215, 0);
    armPivot.add(armMesh);

    const handMesh = new THREE.Mesh(handGeo, skinMat);
    handMesh.name = side < 0 ? 'ManHandL' : 'ManHandR';
    handMesh.position.set(0, -0.43, 0);
    armPivot.add(handMesh);

    group.add(armPivot);
  });

  // Legs (y 0..0.45)
  const legGeo = new THREE.CapsuleGeometry(0.045, 0.36, 8, 16);
  const shoeGeo = new THREE.BoxGeometry(0.1, 0.05, 0.16);
  [-1, 1].forEach((side) => {
    const legMesh = new THREE.Mesh(legGeo, legMat);
    legMesh.name = side < 0 ? 'ManLegL' : 'ManLegR';
    legMesh.position.set(side * 0.09, 0.225, 0);
    group.add(legMesh);

    const shoeMesh = new THREE.Mesh(shoeGeo, legMat);
    shoeMesh.name = side < 0 ? 'ManShoeL' : 'ManShoeR';
    shoeMesh.position.set(side * 0.09, 0.025, 0.02);
    group.add(shoeMesh);
  });

  cachedManTemplate = group;
  return group.clone();
}

export function replaceWomanWithMan(
  model: THREE.Object3D,
  useAxisWoman: boolean,
): { womanHeight: number } {
  const womanParts: THREE.Object3D[] = [];
  let axisWoman: THREE.Object3D | null = null;
  let dressObj: THREE.Object3D | null = null;

  model.traverse((child) => {
    if (child.name === 'Dress' || child.name === 'Hair' || child.name === 'Legs') {
      womanParts.push(child);
      if (child.name === 'Dress') dressObj = child;
    }
    if (child.name === 'AxisWoman') {
      axisWoman = child;
    }
  });

  model.updateWorldMatrix(true, true);
  const wBox = new THREE.Box3();
  womanParts.forEach((part) => wBox.expandByObject(part));

  const womanHeight = Math.max(0.1, wBox.max.y - wBox.min.y);
  const wCx = (wBox.min.x + wBox.max.x) / 2;
  const wCz = (wBox.min.z + wBox.max.z) / 2;
  const wMinY = wBox.min.y;

  // Hide woman parts without deleting them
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

  if (useAxisWoman && axisWoman) {
    const worldPos = new THREE.Vector3();
    (axisWoman as THREE.Object3D).getWorldPosition(worldPos);
    const localPos = parent.worldToLocal(worldPos);
    man.position.set(
      localPos.x - manCx * scale,
      localPos.y - manMinY * scale,
      localPos.z - manCz * scale,
    );
  } else {
    const localBase = parent.worldToLocal(new THREE.Vector3(wCx, wMinY, wCz));
    man.position.set(
      localBase.x - manCx * scale,
      localBase.y - manMinY * scale,
      localBase.z - manCz * scale,
    );
  }

  parent.add(man);
  return { womanHeight };
}
