import * as THREE from 'three';
import { disposeObject3D } from '../disposal';
import {
  createBlisteredCrustTextures,
  createOliveWoodTextures,
  createSanMarzanoSauceTextures,
  createSeededRandom,
} from '../textures';
import { collectDishStats, type BuiltDishHandle } from './types';

function createOliveWoodPeelGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const R = 1.48;
  // Circular paddle body with tapered wooden handle extending along +X
  const startAngle = 0.2;
  const endAngle = Math.PI * 2 - 0.2;
  shape.moveTo(Math.cos(startAngle) * R, Math.sin(startAngle) * R);
  shape.absarc(0, 0, R, startAngle, endAngle, false);
  // Handle underside curve (compact graceful proportions framed inside stage)
  shape.bezierCurveTo(1.6, -0.25, 1.8, -0.18, 2.08, -0.16);
  shape.quadraticCurveTo(2.24, -0.14, 2.24, 0.0);
  shape.quadraticCurveTo(2.24, 0.14, 2.08, 0.16);
  shape.bezierCurveTo(1.8, 0.18, 1.6, 0.25, Math.cos(startAngle) * R, Math.sin(startAngle) * R);

  // Circular hanging bore in the handle
  const hole = new THREE.Path();
  hole.absarc(2.02, 0, 0.062, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 40,
  });

  // Rotate so peel lies horizontally with bottom resting cleanly at y = 0
  geo.rotateX(-Math.PI / 2);
  geo.computeBoundingBox();
  if (geo.boundingBox) {
    geo.translate(-0.22, -geo.boundingBox.min.y, 0);
  }
  geo.computeVertexNormals();
  return geo;
}

function createCurledBasilLeafGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.11, 0.05, 0.14, 0.2, 0, 0.3);
  shape.bezierCurveTo(-0.14, 0.2, -0.11, 0.05, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 8);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const curl = Math.abs(x) * 0.25 + Math.sin(y * 10) * 0.025;
    pos.setZ(i, curl);
  }
  geo.computeVertexNormals();
  return geo;
}

function createMozzarellaPoolGeometry(seed: number, radius: number): THREE.BufferGeometry {
  const rand = createSeededRandom(seed);
  const geo = new THREE.SphereGeometry(radius, 18, 12);
  const pos = geo.getAttribute('position');
  const phase1 = rand() * Math.PI * 2;
  const phase2 = rand() * Math.PI * 2;

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const radialWobble =
      1 + 0.13 * Math.sin(angle * 3 + phase1) + 0.08 * Math.cos(angle * 5 + phase2);
    pos.setX(i, x * radialWobble);
    pos.setZ(i, z * radialWobble);
    pos.setY(i, Math.max(0, y * 0.17));
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildPizzaMargheritaDish(): BuiltDishHandle {
  const root = new THREE.Group();
  root.name = 'dish-pizza-margherita';
  const rand = createSeededRandom(1958202);

  // 1. Seasoned olive-wood serving peel
  const woodTextures = createOliveWoodTextures(195802);
  woodTextures.map.repeat.set(0.28, 0.28);
  woodTextures.bumpMap.repeat.set(0.28, 0.28);
  const woodMat = new THREE.MeshStandardMaterial({
    map: woodTextures.map,
    bumpMap: woodTextures.bumpMap,
    bumpScale: 0.022,
    roughness: 0.64,
    metalness: 0.02,
  });

  const peelGeo = createOliveWoodPeelGeometry();
  const peelMesh = new THREE.Mesh(peelGeo, woodMat);
  peelMesh.castShadow = true;
  peelMesh.receiveShadow = true;
  peelMesh.name = 'olive-wood-peel';
  root.add(peelMesh);

  // Pizza assembly centered over paddle disk (x = -0.22 matches peel disk center)
  const pizzaGroup = new THREE.Group();
  pizzaGroup.position.set(-0.22, 0.11, 0);
  pizzaGroup.name = 'pizza-assembly';

  // 2. Blistered Neapolitan cornicione (puffy vertex-displaced torus)
  const crustTextures = createBlisteredCrustTextures(195805);
  crustTextures.map.repeat.set(4, 1.5);
  crustTextures.bumpMap.repeat.set(4, 1.5);
  const crustMat = new THREE.MeshStandardMaterial({
    map: crustTextures.map,
    bumpMap: crustTextures.bumpMap,
    bumpScale: 0.036,
    roughness: 0.86,
    metalness: 0.01,
  });

  const cornicioneGeo = new THREE.TorusGeometry(1.13, 0.175, 24, 72);
  cornicioneGeo.rotateX(Math.PI / 2);
  const cPos = cornicioneGeo.getAttribute('position');
  for (let i = 0; i < cPos.count; i += 1) {
    const x = cPos.getX(i);
    const y = cPos.getY(i);
    const z = cPos.getZ(i);
    const angle = Math.atan2(z, x);
    // Gentle hand-stretched organic roundness + subtle oven-spring blisters
    const puff =
      1 +
      0.016 * Math.sin(angle * 3 + 0.4) +
      0.012 * Math.cos(angle * 5 - 0.8) +
      0.008 * Math.sin(angle * 8 + 1.2);
    const blisterY =
      y > 0
        ? y * (1.06 + 0.09 * Math.sin(angle * 5 + 0.9) + 0.06 * Math.cos(angle * 9))
        : y * 0.48;
    cPos.setXYZ(i, x * puff, blisterY + 0.1, z * puff);
  }
  cornicioneGeo.computeVertexNormals();
  const cornicioneMesh = new THREE.Mesh(cornicioneGeo, crustMat);
  cornicioneMesh.castShadow = true;
  cornicioneMesh.receiveShadow = true;
  cornicioneMesh.name = 'blistered-cornicione';
  pizzaGroup.add(cornicioneMesh);

  // Inner flat baked dough base
  const doughBaseGeo = new THREE.CylinderGeometry(1.12, 1.15, 0.08, 48);
  const doughBase = new THREE.Mesh(doughBaseGeo, crustMat);
  doughBase.position.y = 0.04;
  doughBase.receiveShadow = true;
  doughBase.name = 'pizza-dough-base';
  pizzaGroup.add(doughBase);

  // 3. Crushed San Marzano DOP tomato sauce layer
  const sauceTextures = createSanMarzanoSauceTextures(195806);
  const sauceMat = new THREE.MeshPhysicalMaterial({
    map: sauceTextures.map,
    bumpMap: sauceTextures.bumpMap,
    bumpScale: 0.016,
    roughness: 0.28,
    metalness: 0.01,
    clearcoat: 0.42,
    clearcoatRoughness: 0.24,
  });
  const sauceGeo = new THREE.CylinderGeometry(1.04, 1.06, 0.03, 44);
  const sauceMesh = new THREE.Mesh(sauceGeo, sauceMat);
  sauceMesh.position.y = 0.095;
  sauceMesh.receiveShadow = true;
  sauceMesh.name = 'san-marzano-sauce';
  pizzaGroup.add(sauceMesh);

  // 4. Nine melted fior di latte mozzarella puddles
  const cheeseMat = new THREE.MeshPhysicalMaterial({
    color: '#FAF4E6',
    roughness: 0.22,
    metalness: 0.0,
    clearcoat: 0.35,
    clearcoatRoughness: 0.2,
  });

  const cheeseSpecs: ReadonlyArray<[number, number, number]> = [
    [0.04, 0.02, 0.27],
    [-0.48, -0.34, 0.25],
    [0.46, -0.38, 0.24],
    [0.52, 0.34, 0.25],
    [-0.5, 0.42, 0.24],
    [-0.08, -0.64, 0.22],
    [0.08, 0.62, 0.23],
    [-0.72, 0.02, 0.2],
    [0.74, -0.02, 0.21],
  ];

  cheeseSpecs.forEach(([cx, cz, radius], idx) => {
    const geo = createMozzarellaPoolGeometry(1958400 + idx, radius);
    const pool = new THREE.Mesh(geo, cheeseMat);
    pool.position.set(cx, 0.112, cz);
    pool.rotation.y = rand() * Math.PI * 2;
    pool.castShadow = true;
    pool.receiveShadow = true;
    pool.name = `fior-di-latte-${idx + 1}`;
    pizzaGroup.add(pool);
  });

  // 5. Six curled dark-emerald Genovese basil leaves
  const basilGeo = createCurledBasilLeafGeometry();
  const basilMat = new THREE.MeshStandardMaterial({
    color: '#3A6628',
    roughness: 0.34,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const basilCoords: ReadonlyArray<[number, number, number]> = [
    [-0.12, -0.22, 0.5],
    [0.34, 0.18, 2.2],
    [-0.42, 0.24, -1.1],
    [0.24, -0.44, 1.4],
    [-0.04, 0.48, -2.5],
    [0.58, -0.14, 0.1],
  ];

  basilCoords.forEach(([bx, bz, rotY], idx) => {
    const leaf = new THREE.Mesh(basilGeo, basilMat);
    leaf.position.set(bx, 0.165, bz);
    leaf.rotation.set(-Math.PI / 2 + 0.18, rotY, (rand() - 0.5) * 0.25);
    leaf.scale.setScalar(0.95 + rand() * 0.2);
    leaf.castShadow = true;
    leaf.name = `margherita-basil-${idx + 1}`;
    pizzaGroup.add(leaf);
  });

  // 6. Instanced extra-virgin olive oil sheen droplets (32)
  const dropGeo = new THREE.SphereGeometry(0.022, 8, 6);
  dropGeo.scale(1.4, 0.28, 1.4);
  const dropMat = new THREE.MeshPhysicalMaterial({
    color: '#C7AF46',
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.72,
  });
  const dropCount = 32;
  const oilDrops = new THREE.InstancedMesh(dropGeo, dropMat, dropCount);
  oilDrops.name = 'olive-oil-droplets';
  const dummy = new THREE.Object3D();
  for (let i = 0; i < dropCount; i += 1) {
    const angle = rand() * Math.PI * 2;
    const rad = Math.sqrt(rand()) * 0.88;
    dummy.position.set(Math.cos(angle) * rad, 0.125, Math.sin(angle) * rad);
    dummy.rotation.y = rand() * Math.PI * 2;
    dummy.scale.setScalar(0.7 + rand() * 0.85);
    dummy.updateMatrix();
    oilDrops.setMatrixAt(i, dummy.matrix);
  }
  oilDrops.instanceMatrix.needsUpdate = true;
  pizzaGroup.add(oilDrops);

  root.add(pizzaGroup);

  const stats = collectDishStats(root);

  return {
    dishId: 'pizza-margherita',
    root,
    update: () => {
      // Static artisan wood-fired plating
    },
    dispose: () => disposeObject3D(root),
    stats,
  };
}
