import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { DISH_ORDER, DISHES_3D } from '../../src/data/dishes3d';
import { MENU_ITEM_BY_ID } from '../../src/data/menuCatalog';
import { buildDishById } from '../../src/three/dishes/registry';

describe('3D Italian dish procedural builders, hotspot metadata & deterministic disposal', () => {
  it('verifies all 4 dishes have multi-part geometry, grounded bounds, 3 hotspots, and leak-free disposal', () => {
    expect(DISH_ORDER).toHaveLength(4);

    for (const dishId of DISH_ORDER) {
      const metadata = DISHES_3D[dishId];
      expect(metadata).toBeDefined();
      expect(MENU_ITEM_BY_ID.has(metadata.menuItemId)).toBe(true);
      expect(metadata.hotspots).toHaveLength(3);

      const handle = buildDishById(dishId);
      expect(handle.dishId).toBe(dishId);
      expect(handle.stats.meshCount).toBeGreaterThanOrEqual(6);
      expect(handle.stats.geometryCount).toBeGreaterThan(0);
      expect(handle.stats.materialCount).toBeGreaterThan(0);
      expect(handle.stats.textureCount).toBeGreaterThan(0);
      expect(handle.stats.triangleCount).toBeGreaterThan(1000);
      expect(handle.stats.triangleCount).toBeLessThan(30000);

      // Verify bounding box is valid and non-zero
      const bounds = new THREE.Box3().setFromObject(handle.root);
      const size = new THREE.Vector3();
      bounds.getSize(size);
      expect(size.x).toBeGreaterThan(1.0);
      expect(size.y).toBeGreaterThan(0.2);
      expect(size.z).toBeGreaterThan(1.0);

      // Exercise animation updates under both normal and reducedMotion modes
      expect(() => handle.update(1.25, 0.016, false)).not.toThrow();
      expect(() => handle.update(1.25, 0.016, true)).not.toThrow();

      // Spy on every geometry, material, and texture dispose() method
      const geoSpies: Array<ReturnType<typeof vi.spyOn>> = [];
      const matSpies: Array<ReturnType<typeof vi.spyOn>> = [];
      const texSpies: Array<ReturnType<typeof vi.spyOn>> = [];
      const seenGeos = new Set<THREE.BufferGeometry>();
      const seenMats = new Set<THREE.Material>();
      const seenTex = new Set<THREE.Texture>();

      handle.root.traverse((node) => {
        const candidate = node as THREE.Object3D & {
          geometry?: THREE.BufferGeometry;
          material?: THREE.Material | THREE.Material[];
        };
        if (
          candidate.geometry instanceof THREE.BufferGeometry &&
          !seenGeos.has(candidate.geometry)
        ) {
          seenGeos.add(candidate.geometry);
          geoSpies.push(vi.spyOn(candidate.geometry, 'dispose'));
        }
        if (candidate.material) {
          const list = Array.isArray(candidate.material)
            ? candidate.material
            : [candidate.material];
          for (const mat of list) {
            if (!seenMats.has(mat)) {
              seenMats.add(mat);
              matSpies.push(vi.spyOn(mat, 'dispose'));
              const record = mat as unknown as Record<string, unknown>;
              for (const slot of ['map', 'bumpMap', 'roughnessMap', 'normalMap', 'alphaMap']) {
                const tex = record[slot];
                if (tex instanceof THREE.Texture && !seenTex.has(tex)) {
                  seenTex.add(tex);
                  texSpies.push(vi.spyOn(tex, 'dispose'));
                }
              }
            }
          }
        }
      });

      const report = handle.dispose();
      expect(report.geometriesDisposed).toBe(seenGeos.size);
      expect(report.materialsDisposed).toBe(seenMats.size);
      expect(report.texturesDisposed).toBe(seenTex.size);
      expect(report.geometriesDisposed).toBeGreaterThan(0);
      expect(report.materialsDisposed).toBeGreaterThan(0);
      expect(report.texturesDisposed).toBeGreaterThan(0);

      for (const spy of geoSpies) expect(spy).toHaveBeenCalledTimes(1);
      for (const spy of matSpies) expect(spy).toHaveBeenCalledTimes(1);
      for (const spy of texSpies) expect(spy).toHaveBeenCalledTimes(1);

      expect(handle.root.children).toHaveLength(0);
    }
  });
});
