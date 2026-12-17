import * as THREE from 'three';
import type { Dish3DId } from '../../types/domain';
import type { DisposalReport } from '../disposal';

export interface DishResourceStats {
  meshCount: number;
  geometryCount: number;
  materialCount: number;
  textureCount: number;
  triangleCount: number;
}

export interface BuiltDishHandle {
  dishId: Dish3DId;
  root: THREE.Group;
  update: (elapsedSec: number, deltaSec: number, reducedMotion: boolean) => void;
  dispose: () => DisposalReport;
  stats: DishResourceStats;
}

export type DishBuilderFn = () => BuiltDishHandle;

export function collectDishStats(root: THREE.Object3D): DishResourceStats {
  let meshCount = 0;
  let triangleCount = 0;
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((node) => {
    if (node instanceof THREE.Mesh || node instanceof THREE.Sprite) {
      meshCount += 1;
    }

    if (node instanceof THREE.Mesh) {
      const geo = node.geometry;
      geometries.add(geo);

      const instances = node instanceof THREE.InstancedMesh ? node.count : 1;
      if (geo.index) {
        triangleCount += (geo.index.count / 3) * instances;
      } else {
        const pos = geo.getAttribute('position');
        if (pos) {
          triangleCount += (pos.count / 3) * instances;
        }
      }

      const mats = Array.isArray(node.material) ? node.material : [node.material];
      for (const mat of mats) {
        materials.add(mat);
        const record = mat as unknown as Record<string, unknown>;
        for (const key of ['map', 'bumpMap', 'roughnessMap', 'normalMap', 'alphaMap']) {
          const tex = record[key];
          if (tex instanceof THREE.Texture) {
            textures.add(tex);
          }
        }
      }
    } else if (node instanceof THREE.Sprite) {
      materials.add(node.material);
      if (node.material.map) {
        textures.add(node.material.map);
      }
    }
  });

  return {
    meshCount,
    geometryCount: geometries.size,
    materialCount: materials.size,
    textureCount: textures.size,
    triangleCount: Math.round(triangleCount),
  };
}
