import * as THREE from 'three';
import { disposeObject3D } from '../disposal';
import {
  createCannoloShellTextures,
  createEspressoCremaTextures,
  createSeededRandom,
  createSteamWispTexture,
} from '../textures';
import { collectDishStats, type BuiltDishHandle } from './types';

interface SteamWispState {
  sprite: THREE.Sprite;
  baseX: number;
  baseZ: number;
  phase: number;
  speed: number;
  baseScale: number;
}

function createCannoloShellGeometry(): THREE.BufferGeometry {
  // Open fried pastry cylinder with organic blistered displacement
  const geo = new THREE.CylinderGeometry(0.24, 0.255, 1.18, 28, 12, true);
  geo.rotateZ(Math.PI / 2);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, y);
    // Diagonal Venetian/Sicilian pastry ends + subtle bubbly blister bumps
    const diagonalShift = Math.sin(angle) * 0.065;
    const blister =
      1 +
      0.038 * Math.sin(x * 14 + angle * 3) +
      0.025 * Math.cos(x * 22 - angle * 5);
    pos.setXYZ(i, x + diagonalShift, y * blister, z * blister);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildEspressoCannoloDish(): BuiltDishHandle {
  const root = new THREE.Group();
  root.name = 'dish-espresso-cannolo';
  const rand = createSeededRandom(1958204);

  const porcelainMat = new THREE.MeshPhysicalMaterial({
    color: '#F4EDE0',
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 0.62,
    clearcoatRoughness: 0.14,
  });

  const terracottaRimMat = new THREE.MeshStandardMaterial({
    color: '#A84A28',
    roughness: 0.42,
    metalness: 0.04,
  });

  // 1. Demitasse Cup & Saucer assembly (offset left at x = -0.45)
  const espressoGroup = new THREE.Group();
  espressoGroup.position.set(-0.45, 0, -0.02);
  espressoGroup.name = 'espresso-demitasse-group';

  const saucerProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.015),
    new THREE.Vector2(0.48, 0.015),
    new THREE.Vector2(0.54, 0.0),
    new THREE.Vector2(0.84, 0.06),
    new THREE.Vector2(0.98, 0.13),
    new THREE.Vector2(0.95, 0.15),
    new THREE.Vector2(0.76, 0.08),
    new THREE.Vector2(0.42, 0.05),
    new THREE.Vector2(0.0, 0.048),
  ];
  const saucerGeo = new THREE.LatheGeometry(saucerProfile, 52);
  const saucer = new THREE.Mesh(saucerGeo, porcelainMat);
  saucer.castShadow = true;
  saucer.receiveShadow = true;
  saucer.name = 'demitasse-saucer';
  espressoGroup.add(saucer);

  // Double terracotta kiln-band rings near outer saucer lip
  const bandOuterGeo = new THREE.TorusGeometry(0.9, 0.01, 8, 52);
  bandOuterGeo.rotateX(Math.PI / 2);
  const bandOuter = new THREE.Mesh(bandOuterGeo, terracottaRimMat);
  bandOuter.position.y = 0.125;
  espressoGroup.add(bandOuter);

  const bandInnerGeo = new THREE.TorusGeometry(0.82, 0.007, 8, 52);
  bandInnerGeo.rotateX(Math.PI / 2);
  const bandInner = new THREE.Mesh(bandInnerGeo, terracottaRimMat);
  bandInner.position.y = 0.102;
  espressoGroup.add(bandInner);

  // Thick-walled porcelain demitasse cup
  const cupProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.06),
    new THREE.Vector2(0.32, 0.06),
    new THREE.Vector2(0.36, 0.1),
    new THREE.Vector2(0.44, 0.34),
    new THREE.Vector2(0.51, 0.62),
    new THREE.Vector2(0.53, 0.76),
    new THREE.Vector2(0.48, 0.78),
    new THREE.Vector2(0.45, 0.74),
    new THREE.Vector2(0.42, 0.56),
    new THREE.Vector2(0.35, 0.28),
    new THREE.Vector2(0.26, 0.14),
    new THREE.Vector2(0.0, 0.13),
  ];
  const cupGeo = new THREE.LatheGeometry(cupProfile, 48);
  const cup = new THREE.Mesh(cupGeo, porcelainMat);
  cup.castShadow = true;
  cup.receiveShadow = true;
  cup.name = 'porcelain-demitasse-cup';
  espressoGroup.add(cup);

  // Arched porcelain ear handle
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.48, 0.64, 0),
    new THREE.Vector3(-0.7, 0.62, 0),
    new THREE.Vector3(-0.72, 0.42, 0),
    new THREE.Vector3(-0.56, 0.28, 0),
    new THREE.Vector3(-0.4, 0.25, 0),
  ]);
  const handleGeo = new THREE.TubeGeometry(handleCurve, 22, 0.044, 10, false);
  const handle = new THREE.Mesh(handleGeo, porcelainMat);
  handle.castShadow = true;
  handle.name = 'demitasse-ear-handle';
  espressoGroup.add(handle);

  // 2. Tiger-stripe hazelnut espresso crema surface
  const cremaTex = createEspressoCremaTextures(195809);
  const cremaMat = new THREE.MeshPhysicalMaterial({
    map: cremaTex,
    roughness: 0.22,
    metalness: 0.02,
    clearcoat: 0.45,
    clearcoatRoughness: 0.2,
  });
  const cremaGeo = new THREE.CircleGeometry(0.44, 36);
  cremaGeo.rotateX(-Math.PI / 2);
  const cremaMesh = new THREE.Mesh(cremaGeo, cremaMat);
  cremaMesh.position.y = 0.68;
  cremaMesh.name = 'tiger-stripe-crema';
  espressoGroup.add(cremaMesh);

  // 3. Five soft rising translucent steam wisps above the espresso cup
  const steamTex = createSteamWispTexture();
  const steamWisps: SteamWispState[] = [];
  for (let i = 0; i < 5; i += 1) {
    const spriteMat = new THREE.SpriteMaterial({
      map: steamTex,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      color: '#FAF3E6',
    });
    const sprite = new THREE.Sprite(spriteMat);
    const angle = (i / 5) * Math.PI * 2;
    const baseX = Math.cos(angle) * 0.1;
    const baseZ = Math.sin(angle) * 0.1;
    const baseScale = 0.26 + (i % 3) * 0.06;
    sprite.position.set(baseX, 0.88 + i * 0.12, baseZ);
    sprite.scale.set(baseScale, baseScale * 1.45, 1);
    sprite.name = `espresso-steam-wisp-${i + 1}`;
    espressoGroup.add(sprite);

    steamWisps.push({
      sprite,
      baseX,
      baseZ,
      phase: i * 1.25,
      speed: 0.28 + i * 0.03,
      baseScale,
    });
  }

  root.add(espressoGroup);

  // 4. Cannolo Siciliano assembly resting diagonally beside the demitasse
  const cannoloGroup = new THREE.Group();
  cannoloGroup.position.set(0.62, 0.25, 0.36);
  cannoloGroup.rotation.y = -0.48; // ~28 deg diagonal presentation
  cannoloGroup.name = 'cannolo-siciliano-group';

  // Small oval porcelain pastry rest underneath cannolo
  const restGeo = new THREE.CylinderGeometry(0.66, 0.56, 0.04, 36);
  restGeo.scale(1.18, 1.0, 0.62);
  const restMesh = new THREE.Mesh(restGeo, porcelainMat);
  restMesh.position.set(0, -0.23, 0);
  restMesh.castShadow = true;
  restMesh.receiveShadow = true;
  restMesh.name = 'cannolo-pastry-plate';
  cannoloGroup.add(restMesh);

  // Blistered Marsala fried pastry shell
  const shellTextures = createCannoloShellTextures(195810);
  const shellMat = new THREE.MeshStandardMaterial({
    map: shellTextures.map,
    bumpMap: shellTextures.bumpMap,
    bumpScale: 0.04,
    roughness: 0.62,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const shellGeo = createCannoloShellGeometry();
  const shellMesh = new THREE.Mesh(shellGeo, shellMat);
  shellMesh.castShadow = true;
  shellMesh.receiveShadow = true;
  shellMesh.name = 'marsala-pastry-shell';
  cannoloGroup.add(shellMesh);

  // Folded overlapping seam lip along top of cannolo shell
  const seamGeo = new THREE.BoxGeometry(0.92, 0.026, 0.16);
  const seamMesh = new THREE.Mesh(seamGeo, shellMat);
  seamMesh.position.set(0, 0.235, 0.05);
  seamMesh.rotation.x = 0.24;
  seamMesh.castShadow = true;
  seamMesh.name = 'cannolo-seam-flap';
  cannoloGroup.add(seamMesh);

  // Thin dark-chocolate inner collar lining both ends
  const chocMat = new THREE.MeshStandardMaterial({
    color: '#2C1810',
    roughness: 0.35,
  });
  const innerTubeGeo = new THREE.CylinderGeometry(0.228, 0.238, 1.12, 24, 1, true);
  innerTubeGeo.rotateZ(Math.PI / 2);
  const innerTube = new THREE.Mesh(innerTubeGeo, chocMat);
  cannoloGroup.add(innerTube);

  // Piped sheep's-milk ricotta domed mounds protruding from both ends
  const ricottaMat = new THREE.MeshStandardMaterial({
    color: '#FBF6EC',
    roughness: 0.48,
    metalness: 0.0,
  });
  const ricottaGeo = new THREE.SphereGeometry(0.235, 20, 14);
  ricottaGeo.scale(1.22, 0.96, 0.96);

  const ricottaLeft = new THREE.Mesh(ricottaGeo, ricottaMat);
  ricottaLeft.position.set(-0.56, 0.0, 0.0);
  ricottaLeft.castShadow = true;
  ricottaLeft.name = 'ricotta-end-left';
  cannoloGroup.add(ricottaLeft);

  const ricottaRight = new THREE.Mesh(ricottaGeo, ricottaMat);
  ricottaRight.position.set(0.56, 0.0, 0.0);
  ricottaRight.castShadow = true;
  ricottaRight.name = 'ricotta-end-right';
  cannoloGroup.add(ricottaRight);

  // 5. Instanced Bronte pistachio crumbs (48) & candied Sicilian orange peel bits (24)
  const pistachioGeo = new THREE.BoxGeometry(0.036, 0.028, 0.034);
  const pistachioMat = new THREE.MeshStandardMaterial({
    color: '#6B8C42',
    roughness: 0.62,
  });
  const pistachioCount = 48;
  const pistachios = new THREE.InstancedMesh(pistachioGeo, pistachioMat, pistachioCount);
  pistachios.name = 'bronte-pistachio-crumbs';

  const orangeGeo = new THREE.BoxGeometry(0.042, 0.024, 0.028);
  const orangeMat = new THREE.MeshPhysicalMaterial({
    color: '#D97224',
    roughness: 0.25,
    clearcoat: 0.5,
  });
  const orangeCount = 24;
  const orangePeels = new THREE.InstancedMesh(orangeGeo, orangeMat, orangeCount);
  orangePeels.name = 'candied-orange-flecks';

  const dummy = new THREE.Object3D();
  for (let i = 0; i < pistachioCount; i += 1) {
    const side = i % 2 === 0 ? 1 : -1;
    const theta = rand() * Math.PI * 2;
    const phi = rand() * Math.PI * 0.48;
    const rx = side * (0.58 + Math.cos(phi) * 0.26);
    const ry = Math.sin(phi) * Math.sin(theta) * 0.21;
    const rz = Math.sin(phi) * Math.cos(theta) * 0.21;
    dummy.position.set(rx, ry, rz);
    dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    dummy.scale.setScalar(0.75 + rand() * 0.65);
    dummy.updateMatrix();
    pistachios.setMatrixAt(i, dummy.matrix);
  }
  pistachios.instanceMatrix.needsUpdate = true;
  cannoloGroup.add(pistachios);

  for (let i = 0; i < orangeCount; i += 1) {
    const side = i % 2 === 0 ? 1 : -1;
    const theta = rand() * Math.PI * 2;
    const phi = rand() * Math.PI * 0.46;
    const rx = side * (0.59 + Math.cos(phi) * 0.25);
    const ry = Math.sin(phi) * Math.sin(theta) * 0.2;
    const rz = Math.sin(phi) * Math.cos(theta) * 0.2;
    dummy.position.set(rx, ry, rz);
    dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    dummy.scale.setScalar(0.75 + rand() * 0.6);
    dummy.updateMatrix();
    orangePeels.setMatrixAt(i, dummy.matrix);
  }
  orangePeels.instanceMatrix.needsUpdate = true;
  cannoloGroup.add(orangePeels);

  root.add(cannoloGroup);

  const stats = collectDishStats(root);

  return {
    dishId: 'espresso-cannolo',
    root,
    update: (elapsedSec, _deltaSec, reducedMotion) => {
      if (reducedMotion) {
        steamWisps.forEach((wisp, idx) => {
          wisp.sprite.position.set(wisp.baseX, 0.92 + idx * 0.08, wisp.baseZ);
          wisp.sprite.material.opacity = 0.14;
        });
        return;
      }

      for (const wisp of steamWisps) {
        const cycle = (elapsedSec * wisp.speed + wisp.phase * 0.19) % 1;
        const height = 0.78 + cycle * 0.62;
        const swayX = Math.sin(elapsedSec * 1.4 + wisp.phase) * 0.065 * cycle;
        const swayZ = Math.cos(elapsedSec * 1.1 + wisp.phase) * 0.055 * cycle;
        wisp.sprite.position.set(wisp.baseX + swayX, height, wisp.baseZ + swayZ);

        const fadeIn = Math.min(1, cycle * 4);
        const fadeOut = Math.max(0, 1 - cycle);
        wisp.sprite.material.opacity = 0.26 * fadeIn * fadeOut;
        const grow = 1 + cycle * 0.45;
        wisp.sprite.scale.set(
          wisp.baseScale * grow,
          wisp.baseScale * 1.45 * grow,
          1,
        );
      }
    },
    dispose: () => disposeObject3D(root),
    stats,
  };
}
