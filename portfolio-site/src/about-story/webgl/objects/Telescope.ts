import * as THREE from 'three';

export function buildTelescope(fullLampHeight: number): THREE.Group {
  const H = fullLampHeight > 0.1 ? fullLampHeight : 1.0;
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

  // Tripod sized to ~65% of full lamp height
  const legLen = H * 0.68;
  const splay = THREE.MathUtils.degToRad(22);
  const topY = legLen * Math.cos(splay);
  const legGeo = new THREE.CylinderGeometry(H * 0.018, H * 0.024, legLen, 12);

  for (let i = 0; i < 3; i++) {
    const theta = (i * Math.PI * 2) / 3;
    const pivot = new THREE.Group();
    pivot.position.set(0, topY, 0);
    pivot.rotation.order = 'YXZ';
    pivot.rotation.y = theta;
    pivot.rotation.x = splay;

    const leg = new THREE.Mesh(legGeo, woodMat);
    leg.name = `TelescopeLeg${i + 1}`;
    leg.position.set(0, -legLen / 2, H * 0.02);
    pivot.add(leg);
    group.add(pivot);
  }

  // Mount box at top of tripod
  const mountSize = H * 0.09;
  const mount = new THREE.Mesh(new THREE.BoxGeometry(mountSize, mountSize * 0.75, mountSize), mountMat);
  mount.name = 'TelescopeMount';
  mount.position.set(0, topY + mountSize * 0.35, 0);
  group.add(mount);

  // Optical tube: diameter ~12% of length (radius = 6% of tubeLen)
  const opticalGroup = new THREE.Group();
  opticalGroup.name = 'TelescopeOptics';
  opticalGroup.position.set(0, topY + mountSize * 0.9, 0);
  opticalGroup.rotation.x = THREE.MathUtils.degToRad(-35);

  const tubeLen = H * 0.95;
  const tubeRadius = tubeLen * 0.06;
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(tubeRadius, tubeRadius, tubeLen, 24), tubeMat);
  tube.name = 'TelescopeTube';
  tube.rotation.x = Math.PI / 2;
  opticalGroup.add(tube);

  // Dew cap in front of objective end (+z)
  const dewLen = tubeLen * 0.14;
  const dewCap = new THREE.Mesh(
    new THREE.CylinderGeometry(tubeRadius * 1.18, tubeRadius * 1.18, dewLen, 24, 1, true),
    accentMat,
  );
  dewCap.name = 'TelescopeDewCap';
  dewCap.rotation.x = Math.PI / 2;
  dewCap.position.set(0, 0, tubeLen / 2 + dewLen / 2 - 0.01);
  opticalGroup.add(dewCap);

  // Brass focuser on tube side
  const focuser = new THREE.Mesh(
    new THREE.CylinderGeometry(tubeRadius * 0.35, tubeRadius * 0.35, tubeRadius * 1.4, 16),
    brassMat,
  );
  focuser.name = 'TelescopeFocuser';
  focuser.rotation.z = Math.PI / 2;
  focuser.position.set(tubeRadius * 1.2, 0, -tubeLen / 2 + tubeLen * 0.12);
  opticalGroup.add(focuser);

  // Finder scope
  const finderLen = tubeLen * 0.35;
  const finder = new THREE.Mesh(
    new THREE.CylinderGeometry(tubeRadius * 0.28, tubeRadius * 0.28, finderLen, 12),
    tubeMat,
  );
  finder.name = 'TelescopeFinder';
  finder.rotation.x = Math.PI / 2;
  finder.position.set(tubeRadius * 1.2, tubeRadius * 1.2, -tubeLen * 0.08);
  opticalGroup.add(finder);

  // Eyepiece at rear end (-z)
  const eyepiece = new THREE.Mesh(
    new THREE.CylinderGeometry(tubeRadius * 0.4, tubeRadius * 0.4, tubeLen * 0.09, 12),
    accentMat,
  );
  eyepiece.name = 'TelescopeEyepiece';
  eyepiece.rotation.x = Math.PI / 2;
  eyepiece.position.set(0, 0, -tubeLen / 2 - tubeLen * 0.04);
  opticalGroup.add(eyepiece);

  group.add(opticalGroup);
  return group;
}
