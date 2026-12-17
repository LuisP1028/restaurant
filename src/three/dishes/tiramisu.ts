import * as THREE from 'three';
import { disposeObject3D } from '../disposal';
import {
  createCocoaDustTextures,
  createSeededRandom,
  createTiramisuStrataTextures,
} from '../textures';
import { collectDishStats, type BuiltDishHandle } from './types';

function createFlutedCoupeGeometry(): THREE.BufferGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.08),
    new THREE.Vector2(0.56, 0.08),
    new THREE.Vector2(0.62, 0.12),
    new THREE.Vector2(0.54, 0.2),
    new THREE.Vector2(0.82, 0.25),
    new THREE.Vector2(1.06, 0.34),
    new THREE.Vector2(1.12, 0.44),
    new THREE.Vector2(1.07, 0.46),
    new THREE.Vector2(0.98, 0.36),
    new THREE.Vector2(0.74, 0.29),
    new THREE.Vector2(0.0, 0.28),
  ];

  const geo = new THREE.LatheGeometry(profile, 72);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.72 && y > 0.24) {
      const angle = Math.atan2(z, x);
      const flute = 1 + 0.032 * Math.sin(angle * 24);
      pos.setX(i, x * flute);
      pos.setZ(i, z * flute);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

function createRoastedBeanGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.068, 16, 12);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i += 1) {
    let x = pos.getX(i) * 1.38;
    let y = pos.getY(i) * 0.62;
    let z = pos.getZ(i) * 0.92;
    // Signature central roasted bean cleft along top crease
    if (y > 0 && Math.abs(z) < 0.025) {
      y -= (0.025 - Math.abs(z)) * 0.7;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createBrassSpoonGroup(brassMat: THREE.Material): THREE.Group {
  const spoon = new THREE.Group();
  spoon.name = 'hand-cast-brass-spoon';

  // Curved handle
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.03, 0.0),
    new THREE.Vector3(-0.1, 0.05, 0.0),
    new THREE.Vector3(0.18, 0.08, 0.0),
    new THREE.Vector3(0.42, 0.12, 0.0),
  ]);
  const handleGeo = new THREE.TubeGeometry(handleCurve, 20, 0.022, 8, false);
  handleGeo.scale(1, 0.55, 1.25);
  const handle = new THREE.Mesh(handleGeo, brassMat);
  handle.castShadow = true;
  spoon.add(handle);

  // Decorative teardrop finial at handle end
  const finialGeo = new THREE.SphereGeometry(0.038, 12, 10);
  finialGeo.scale(1.5, 0.35, 1.1);
  const finial = new THREE.Mesh(finialGeo, brassMat);
  finial.position.set(0.44, 0.068, 0);
  finial.castShadow = true;
  spoon.add(finial);

  // Elongated concave oval spoon bowl
  const bowlGeo = new THREE.SphereGeometry(
    0.15,
    18,
    12,
    0,
    Math.PI * 2,
    Math.PI * 0.56,
    Math.PI * 0.44,
  );
  bowlGeo.scale(1.42, 0.48, 0.92);
  const bowl = new THREE.Mesh(bowlGeo, brassMat);
  bowl.position.set(-0.46, 0.075, 0);
  bowl.castShadow = true;
  spoon.add(bowl);

  return spoon;
}

export function buildTiramisuDish(): BuiltDishHandle {
  const root = new THREE.Group();
  root.name = 'dish-tiramisu-della-casa';
  const rand = createSeededRandom(1958203);

  // Porcelain material with fine clearcoat glaze
  const porcelainMat = new THREE.MeshPhysicalMaterial({
    color: '#F4EDE0',
    roughness: 0.2,
    metalness: 0.02,
    clearcoat: 0.58,
    clearcoatRoughness: 0.16,
  });

  // 1. Scalloped underplate resting at y = 0
  const saucerProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.015),
    new THREE.Vector2(0.76, 0.015),
    new THREE.Vector2(0.84, 0.0),
    new THREE.Vector2(1.16, 0.06),
    new THREE.Vector2(1.36, 0.14),
    new THREE.Vector2(1.33, 0.165),
    new THREE.Vector2(1.08, 0.09),
    new THREE.Vector2(0.68, 0.06),
    new THREE.Vector2(0.0, 0.055),
  ];
  const saucerGeo = new THREE.LatheGeometry(saucerProfile, 60);
  const saucerMesh = new THREE.Mesh(saucerGeo, porcelainMat);
  saucerMesh.castShadow = true;
  saucerMesh.receiveShadow = true;
  saucerMesh.name = 'porcelain-underplate';
  root.add(saucerMesh);

  // Subtle gilt trim ring on underplate
  const giltMat = new THREE.MeshStandardMaterial({
    color: '#C59B4E',
    metalness: 0.86,
    roughness: 0.26,
  });
  const rimRingGeo = new THREE.TorusGeometry(1.29, 0.012, 8, 60);
  rimRingGeo.rotateX(Math.PI / 2);
  const rimRing = new THREE.Mesh(rimRingGeo, giltMat);
  rimRing.position.y = 0.148;
  rimRing.name = 'gilt-saucer-trim';
  root.add(rimRing);

  // 2. Fluted pedestal porcelain coupe
  const coupeGeo = createFlutedCoupeGeometry();
  const coupeMesh = new THREE.Mesh(coupeGeo, porcelainMat);
  coupeMesh.castShadow = true;
  coupeMesh.receiveShadow = true;
  coupeMesh.name = 'fluted-porcelain-coupe';
  root.add(coupeMesh);

  // 3. Stratified architectural Tiramisù cut (BoxGeometry with layered sides + velvety cocoa crown)
  const strataTextures = createTiramisuStrataTextures(195808);
  const cocoaTextures = createCocoaDustTextures(195807);

  const sideMat = new THREE.MeshStandardMaterial({
    map: strataTextures.map,
    bumpMap: strataTextures.bumpMap,
    bumpScale: 0.018,
    roughness: 0.52,
    metalness: 0.01,
  });

  const cocoaMat = new THREE.MeshStandardMaterial({
    map: cocoaTextures.map,
    bumpMap: cocoaTextures.bumpMap,
    bumpScale: 0.032,
    roughness: 0.94,
    metalness: 0.0,
  });

  const bottomMat = new THREE.MeshStandardMaterial({
    color: '#4A2A1B',
    roughness: 0.8,
  });

  const cakeGeo = new THREE.BoxGeometry(1.06, 0.58, 1.06, 6, 4, 6);
  // Subtle organic softness on corners & crown
  const cakePos = cakeGeo.getAttribute('position');
  for (let i = 0; i < cakePos.count; i += 1) {
    const x = cakePos.getX(i);
    const y = cakePos.getY(i);
    const z = cakePos.getZ(i);
    const dist = Math.hypot(x, z);
    if (y > 0.25) {
      const mound = Math.max(0, 0.045 * (1 - dist / 0.8));
      cakePos.setY(i, y + mound);
    }
  }
  cakeGeo.computeVertexNormals();

  const cakeMesh = new THREE.Mesh(cakeGeo, [
    sideMat,
    sideMat,
    cocoaMat,
    bottomMat,
    sideMat,
    sideMat,
  ]);
  cakeMesh.position.y = 0.57;
  cakeMesh.rotation.y = 0.22;
  cakeMesh.castShadow = true;
  cakeMesh.receiveShadow = true;
  cakeMesh.name = 'tiramisu-strata-block';
  root.add(cakeMesh);

  // 4. Gently pillowed cocoa-dusted mascarpone crown (velvety Dutch-process cocoa finish)
  const pillowGeo = new THREE.SphereGeometry(0.19, 16, 12);
  pillowGeo.scale(1.15, 0.26, 1.15);
  const pillowOffsets: ReadonlyArray<[number, number]> = [
    [-0.28, -0.28],
    [0.0, -0.29],
    [0.28, -0.28],
    [0.29, 0.0],
    [0.28, 0.28],
    [0.0, 0.29],
    [-0.28, 0.28],
    [-0.29, 0.0],
    [0.0, 0.0],
  ];
  const crownGroup = new THREE.Group();
  crownGroup.rotation.y = 0.22;
  crownGroup.name = 'cocoa-dusted-crown';
  pillowOffsets.forEach(([rx, rz]) => {
    const pillow = new THREE.Mesh(pillowGeo, cocoaMat);
    pillow.position.set(rx, 0.855, rz);
    pillow.castShadow = true;
    pillow.receiveShadow = true;
    crownGroup.add(pillow);
  });
  root.add(crownGroup);

  // Subtle cocoa powder dusting specks around the porcelain coupe rim
  const dustSpeckGeo = new THREE.CircleGeometry(0.016, 6);
  dustSpeckGeo.rotateX(-Math.PI / 2);
  const dustCount = 48;
  const cocoaDust = new THREE.InstancedMesh(dustSpeckGeo, cocoaMat, dustCount);
  cocoaDust.name = 'coupe-cocoa-dusting';
  const dustDummy = new THREE.Object3D();
  for (let i = 0; i < dustCount; i += 1) {
    const angle = rand() * Math.PI * 2;
    const rad = 0.62 + rand() * 0.28;
    dustDummy.position.set(Math.cos(angle) * rad, 0.305 + (rad - 0.62) * 0.24, Math.sin(angle) * rad);
    dustDummy.scale.setScalar(0.45 + rand() * 1.15);
    dustDummy.updateMatrix();
    cocoaDust.setMatrixAt(i, dustDummy.matrix);
  }
  cocoaDust.instanceMatrix.needsUpdate = true;
  root.add(cocoaDust);

  // 5. Three sculpted split-groove roasted espresso beans at center crown
  const beanGeo = createRoastedBeanGeometry();
  const beanMat = new THREE.MeshPhysicalMaterial({
    color: '#26140D',
    roughness: 0.26,
    metalness: 0.04,
    clearcoat: 0.32,
  });

  const beanPositions: ReadonlyArray<[number, number, number, number]> = [
    [-0.085, 0.915, 0.02, 0.4],
    [0.085, 0.915, -0.05, 1.8],
    [0.015, 0.915, 0.095, -0.9],
  ];
  beanPositions.forEach(([bx, by, bz, ry], idx) => {
    const bean = new THREE.Mesh(beanGeo, beanMat);
    bean.position.set(bx, by, bz);
    bean.rotation.set(0.06 * (rand() - 0.5), ry, 0.06 * (rand() - 0.5));
    bean.castShadow = true;
    bean.name = `roasted-espresso-bean-${idx + 1}`;
    root.add(bean);
  });

  // 6. Hand-cast burnished brass tasting spoon resting diagonally along saucer rim
  const spoon = createBrassSpoonGroup(giltMat);
  spoon.position.set(0.86, 0.14, 0.62);
  spoon.rotation.set(0.06, -0.78, 0.08);
  root.add(spoon);

  const stats = collectDishStats(root);

  return {
    dishId: 'tiramisu-della-casa',
    root,
    update: () => {
      // Static patisserie plating
    },
    dispose: () => disposeObject3D(root),
    stats,
  };
}
