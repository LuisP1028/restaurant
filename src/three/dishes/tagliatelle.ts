import * as THREE from 'three';
import { disposeObject3D } from '../disposal';
import {
  createPastaRibbonTextures,
  createSeededRandom,
  createStonewareTextures,
  createTruffleTextures,
} from '../textures';
import { collectDishStats, type BuiltDishHandle } from './types';

function createCuppedBasilLeafGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.11, 0.06, 0.14, 0.22, 0.0, 0.34);
  shape.bezierCurveTo(-0.14, 0.22, -0.11, 0.06, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 10);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Cupped transverse curve + slight downward tip arch
    const z = Math.abs(x) * 0.28 - Math.pow(y - 0.15, 2) * 0.32;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createTruffleShavingGeometry(seed: number, radius: number): THREE.BufferGeometry {
  const rand = createSeededRandom(seed);
  const geo = new THREE.CylinderGeometry(radius, radius * 0.96, 0.016, 18, 1);
  const pos = geo.getAttribute('position');
  const p1 = rand() * Math.PI * 2;
  const p2 = rand() * Math.PI * 2;
  const p3 = rand() * Math.PI * 2;

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const dist = Math.hypot(x, z);
    if (dist > 0.001) {
      const wobble =
        1 +
        0.16 * Math.sin(angle * 3 + p1) +
        0.11 * Math.cos(angle * 5 + p2) +
        0.07 * Math.sin(angle * 7 + p3);
      pos.setX(i, x * wobble);
      pos.setZ(i, z * wobble);
    }
    const ripple = Math.sin(x * 16 + p1) * Math.cos(z * 16 + p2) * 0.012;
    pos.setY(i, y + ripple);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildTagliatelleDish(): BuiltDishHandle {
  const root = new THREE.Group();
  root.name = 'dish-tagliatelle-al-tartufo';
  const rand = createSeededRandom(1958201);

  // 1. Hand-thrown speckled stoneware bowl (resting cleanly at y = 0)
  const stoneware = createStonewareTextures(195801);
  const bowlProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(0.64, 0.02),
    new THREE.Vector2(0.72, 0.0),
    new THREE.Vector2(0.78, 0.08),
    new THREE.Vector2(1.06, 0.24),
    new THREE.Vector2(1.28, 0.44),
    new THREE.Vector2(1.36, 0.56),
    new THREE.Vector2(1.32, 0.6),
    new THREE.Vector2(1.24, 0.56),
    new THREE.Vector2(1.14, 0.42),
    new THREE.Vector2(0.88, 0.24),
    new THREE.Vector2(0.52, 0.14),
    new THREE.Vector2(0.0, 0.12),
  ];
  const bowlGeo = new THREE.LatheGeometry(bowlProfile, 56);
  const bowlMat = new THREE.MeshStandardMaterial({
    map: stoneware.map,
    bumpMap: stoneware.bumpMap,
    bumpScale: 0.015,
    roughness: 0.72,
    metalness: 0.03,
  });
  const bowlMesh = new THREE.Mesh(bowlGeo, bowlMat);
  bowlMesh.castShadow = true;
  bowlMesh.receiveShadow = true;
  bowlMesh.name = 'stoneware-pasta-bowl';
  root.add(bowlMesh);

  // 2. Butter-emulsion sauce cushion inside bowl base
  const pastaTextures = createPastaRibbonTextures(195803);
  const pastaMat = new THREE.MeshPhysicalMaterial({
    map: pastaTextures.map,
    roughnessMap: pastaTextures.roughnessMap,
    roughness: 0.24,
    metalness: 0.02,
    clearcoat: 0.36,
    clearcoatRoughness: 0.22,
  });

  const sauceBaseGeo = new THREE.SphereGeometry(0.84, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52);
  sauceBaseGeo.scale(1.0, 0.42, 1.0);
  const sauceBase = new THREE.Mesh(sauceBaseGeo, pastaMat);
  sauceBase.position.y = 0.2;
  sauceBase.receiveShadow = true;
  sauceBase.name = 'butter-emulsion-base';
  root.add(sauceBase);

  // 3. 18 intertwined helical egg tagliatelle ribbons (flattened TubeGeometry)
  const pastaGroup = new THREE.Group();
  pastaGroup.name = 'tagliatelle-nest';
  for (let i = 0; i < 18; i += 1) {
    const tLayer = i / 17;
    const baseRadius = 0.78 - tLayer * 0.44 + (rand() - 0.5) * 0.09;
    const baseHeight = 0.32 + tLayer * 0.38;
    const startAngle = i * 1.15 + rand() * 0.4;
    const arcSpan = Math.PI * (1.25 + rand() * 0.65);

    const points: THREE.Vector3[] = [];
    const controlCount = 9;
    for (let k = 0; k < controlCount; k += 1) {
      const u = k / (controlCount - 1);
      const angle = startAngle + u * arcSpan;
      const radialWave = Math.sin(u * Math.PI * 2 + i) * 0.09;
      const r = Math.max(0.14, baseRadius + radialWave);
      const arch = Math.sin(u * Math.PI) * (0.14 + (1 - tLayer) * 0.06);
      const y = baseHeight + arch + (rand() - 0.5) * 0.025;
      points.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
    }

    const curve = new THREE.CatmullRomCurve3(points);
    const tubeGeo = new THREE.TubeGeometry(curve, 26, 0.052, 6, false);
    // Flatten cross-section vertically into tagliatelle ribbon proportion
    const pos = tubeGeo.getAttribute('position');
    for (let v = 0; v < pos.count; v += 1) {
      const py = pos.getY(v);
      const center = curve.getPointAt(Math.min(1, Math.floor(v / 7) / 26));
      pos.setY(v, center.y + (py - center.y) * 0.34);
    }
    tubeGeo.computeVertexNormals();

    const ribbon = new THREE.Mesh(tubeGeo, pastaMat);
    ribbon.castShadow = true;
    ribbon.receiveShadow = true;
    pastaGroup.add(ribbon);
  }
  root.add(pastaGroup);

  // 4. 12 sculpted Norcia black truffle shavings across crown
  const truffleTextures = createTruffleTextures(195804);
  const truffleMat = new THREE.MeshStandardMaterial({
    map: truffleTextures.map,
    bumpMap: truffleTextures.bumpMap,
    bumpScale: 0.02,
    roughness: 0.72,
    metalness: 0.03,
  });

  const truffleCoords: ReadonlyArray<[number, number, number, number]> = [
    [-0.35, 0.78, -0.15, 0.2],
    [-0.14, 0.84, 0.08, 0.19],
    [0.18, 0.81, -0.12, 0.18],
    [0.02, 0.85, -0.28, 0.17],
    [-0.46, 0.67, 0.18, 0.17],
    [0.36, 0.68, 0.2, 0.18],
    [-0.08, 0.72, 0.38, 0.17],
    [0.44, 0.62, -0.26, 0.16],
    [-0.28, 0.64, -0.44, 0.16],
    [0.24, 0.74, 0.36, 0.16],
    [-0.54, 0.59, -0.06, 0.15],
    [0.06, 0.79, 0.16, 0.18],
  ];

  const truffleGroup = new THREE.Group();
  truffleGroup.name = 'norcia-truffle-shavings';
  truffleCoords.forEach(([x, y, z, radius], idx) => {
    const shavingGeo = createTruffleShavingGeometry(1958300 + idx, radius);
    const shaving = new THREE.Mesh(shavingGeo, truffleMat);
    shaving.position.set(x, y, z);
    shaving.rotation.set(
      (rand() - 0.5) * 0.55,
      rand() * Math.PI * 2,
      (rand() - 0.5) * 0.55,
    );
    shaving.castShadow = true;
    shaving.receiveShadow = true;
    truffleGroup.add(shaving);
  });
  root.add(truffleGroup);

  // 5. Instanced 36-month Parmigiano-Reggiano flecks (88 instances)
  const fleckGeo = new THREE.DodecahedronGeometry(0.02, 0);
  const fleckMat = new THREE.MeshStandardMaterial({
    color: '#F7EED5',
    roughness: 0.82,
    metalness: 0.0,
  });
  const fleckCount = 88;
  const parmigianoInstanced = new THREE.InstancedMesh(fleckGeo, fleckMat, fleckCount);
  parmigianoInstanced.name = 'parmigiano-flecks';
  const dummy = new THREE.Object3D();
  for (let i = 0; i < fleckCount; i += 1) {
    const angle = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 0.82;
    const domeY = 0.84 - r * r * 0.45 + (rand() - 0.5) * 0.06;
    dummy.position.set(Math.cos(angle) * r, Math.max(0.45, domeY), Math.sin(angle) * r);
    dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    dummy.scale.set(
      0.55 + rand() * 0.9,
      0.3 + rand() * 0.45,
      0.55 + rand() * 0.9,
    );
    dummy.updateMatrix();
    parmigianoInstanced.setMatrixAt(i, dummy.matrix);
  }
  parmigianoInstanced.instanceMatrix.needsUpdate = true;
  root.add(parmigianoInstanced);

  // 6. Three curved fresh sweet basil leaves crowning the dish
  const basilGeo = createCuppedBasilLeafGeometry();
  const basilMat = new THREE.MeshStandardMaterial({
    color: '#3E6B2C',
    roughness: 0.38,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const basilPlacements: ReadonlyArray<{
    pos: [number, number, number];
    rot: [number, number, number];
    scale: number;
  }> = [
    { pos: [0.06, 0.85, 0.02], rot: [-1.05, 0.4, 0.25], scale: 1.0 },
    { pos: [-0.08, 0.84, 0.1], rot: [-1.15, 2.4, -0.18], scale: 0.88 },
    { pos: [0.22, 0.76, 0.24], rot: [-1.25, -1.1, 0.14], scale: 0.82 },
  ];
  basilPlacements.forEach((leaf, idx) => {
    const mesh = new THREE.Mesh(basilGeo, basilMat);
    mesh.position.set(...leaf.pos);
    mesh.rotation.set(...leaf.rot);
    mesh.scale.setScalar(leaf.scale);
    mesh.castShadow = true;
    mesh.name = `basil-leaf-${idx + 1}`;
    root.add(mesh);
  });

  const stats = collectDishStats(root);

  return {
    dishId: 'tagliatelle-al-tartufo',
    root,
    update: () => {
      // Static hero plating; idle yaw is handled by TavolaStageManager turntable
    },
    dispose: () => disposeObject3D(root),
    stats,
  };
}
