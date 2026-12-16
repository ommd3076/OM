import * as THREE from 'three';

export function buildTelescope(lampHeight: number): THREE.Group {
  const LH = lampHeight > 0.05 ? lampHeight : 0.5;
  const group = new THREE.Group();
  group.name = 'Telescope';

  const woodMat = new THREE.MeshStandardMaterial({
    color: '#5a3d25',
    roughness: 0.8,
    metalness: 0,
  });
  const mountMat = new THREE.MeshStandardMaterial({
    color: '#222222',
    roughness: 0.7,
    metalness: 0.1,
  });
  const tubeMat = new THREE.MeshStandardMaterial({
    color: '#fef1d0',
    roughness: 0.45,
    metalness: 0.05,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: '#010d6e',
    roughness: 0.5,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#c9a45c',
    metalness: 0.6,
    roughness: 0.35,
  });

  // Tripod: three tapered legs splayed 22 deg from vertical, 120 deg apart on r=0.12
  const legLen = LH * 1.1;
  const splay = THREE.MathUtils.degToRad(22);
  const topY = legLen * Math.cos(splay);
  const legGeo = new THREE.CylinderGeometry(0.012, 0.018, legLen, 8);

  for (let i = 0; i < 3; i++) {
    const theta = (i * Math.PI * 2) / 3;
    const pivot = new THREE.Group();
    pivot.position.set(0, topY, 0);
    pivot.rotation.order = 'YXZ';
    pivot.rotation.y = theta;
    pivot.rotation.x = splay;

    const leg = new THREE.Mesh(legGeo, woodMat);
    leg.name = `TelescopeLeg${i + 1}`;
    leg.position.set(0, -legLen / 2, 0.12 * 0.25);
    pivot.add(leg);
    group.add(pivot);
  }

  // Mount box at top of tripod
  const mount = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.08), mountMat);
  mount.name = 'TelescopeMount';
  mount.position.set(0, topY + 0.03, 0);
  group.add(mount);

  // Optical tube assembly aimed up ~35 deg
  const opticalGroup = new THREE.Group();
  opticalGroup.name = 'TelescopeOptics';
  opticalGroup.position.set(0, topY + 0.08, 0);
  opticalGroup.rotation.x = THREE.MathUtils.degToRad(-35);

  const tubeLen = LH * 1.6;
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, tubeLen, 24), tubeMat);
  tube.name = 'TelescopeTube';
  tube.rotation.x = Math.PI / 2;
  opticalGroup.add(tube);

  // Dew cap in front of objective end (+z)
  const dewLen = LH * 0.18;
  const dewCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, dewLen, 24, 1, true),
    accentMat,
  );
  dewCap.name = 'TelescopeDewCap';
  dewCap.rotation.x = Math.PI / 2;
  dewCap.position.set(0, 0, tubeLen / 2 + dewLen / 2 - 0.01);
  opticalGroup.add(dewCap);

  // Focuser on tube side
  const focuser = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 16), brassMat);
  focuser.name = 'TelescopeFocuser';
  focuser.rotation.z = Math.PI / 2;
  focuser.position.set(0.045, 0, -tubeLen / 2 + 0.05);
  opticalGroup.add(focuser);

  // Finder scope offset 0.05 to side
  const finderLen = LH * 0.5;
  const finder = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, finderLen, 12), tubeMat);
  finder.name = 'TelescopeFinder';
  finder.rotation.x = Math.PI / 2;
  finder.position.set(0.05, 0.045, -tubeLen * 0.1);
  opticalGroup.add(finder);

  // Eyepiece at rear end (-z)
  const eyepiece = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.06, 12), accentMat);
  eyepiece.name = 'TelescopeEyepiece';
  eyepiece.rotation.x = Math.PI / 2;
  eyepiece.position.set(0, 0, -tubeLen / 2 - 0.03);
  opticalGroup.add(eyepiece);

  group.add(opticalGroup);

  // Ensure tripod feet sit at local y = 0
  group.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(group);
  if (Math.abs(box.min.y) > 0.0001) {
    group.position.y -= box.min.y;
  }

  return group;
}
