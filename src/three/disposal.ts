import * as THREE from 'three';

export interface DisposalReport {
  geometriesDisposed: number;
  materialsDisposed: number;
  texturesDisposed: number;
}

const TEXTURE_SLOTS = [
  'map',
  'bumpMap',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'emissiveMap',
  'aoMap',
  'alphaMap',
  'clearcoatMap',
  'clearcoatRoughnessMap',
  'clearcoatNormalMap',
  'sheenColorMap',
  'sheenRoughnessMap',
  'specularColorMap',
  'specularIntensityMap',
  'transmissionMap',
  'thicknessMap',
  'envMap',
  'lightMap',
] as const;

function collectMaterialTextures(
  material: THREE.Material,
  textures: Set<THREE.Texture>,
): void {
  const record = material as unknown as Record<string, unknown>;
  for (const slot of TEXTURE_SLOTS) {
    const candidate = record[slot];
    if (candidate instanceof THREE.Texture) {
      textures.add(candidate);
    }
  }
}

/**
 * Single source of truth for deterministic recursive Three.js resource cleanup.
 * Deduplicates shared references before invoking .dispose() and detaches all children.
 */
export function disposeObject3D(root: THREE.Object3D): DisposalReport {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((node) => {
    const candidate = node as THREE.Object3D & {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };

    if (candidate.geometry instanceof THREE.BufferGeometry) {
      geometries.add(candidate.geometry);
    }

    if (candidate.material) {
      const matList = Array.isArray(candidate.material)
        ? candidate.material
        : [candidate.material];
      for (const mat of matList) {
        if (mat instanceof THREE.Material) {
          materials.add(mat);
          collectMaterialTextures(mat, textures);
        }
      }
    }
  });

  for (const texture of textures) {
    texture.dispose();
  }
  for (const material of materials) {
    material.dispose();
  }
  for (const geometry of geometries) {
    geometry.dispose();
  }

  root.clear();

  return {
    geometriesDisposed: geometries.size,
    materialsDisposed: materials.size,
    texturesDisposed: textures.size,
  };
}
