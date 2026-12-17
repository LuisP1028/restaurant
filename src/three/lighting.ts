import * as THREE from 'three';
import type { LightingPresetId } from '../types/domain';
import { disposeObject3D } from './disposal';
import { createContactShadowTexture, createWalnutPlinthTextures } from './textures';

interface LightingPresetValues {
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  keyColor: THREE.Color;
  keyIntensity: number;
  keyPos: THREE.Vector3;
  rimColor: THREE.Color;
  rimIntensity: number;
  rimPos: THREE.Vector3;
  candleIntensity: number;
  plinthColor: THREE.Color;
  plinthRoughness: number;
  contactShadowOpacity: number;
  contactShadowScale: number;
  exposure: number;
}

const PRESETS: Record<LightingPresetId, LightingPresetValues> = {
  daylight: {
    hemiSky: new THREE.Color('#FFF8EC'),
    hemiGround: new THREE.Color('#8E7458'),
    hemiIntensity: 1.2,
    keyColor: new THREE.Color('#FFF1D6'),
    keyIntensity: 2.15,
    keyPos: new THREE.Vector3(4.5, 7.0, 4.0),
    rimColor: new THREE.Color('#E8C391'),
    rimIntensity: 0.8,
    rimPos: new THREE.Vector3(-4.5, 3.8, -4.2),
    candleIntensity: 0.0,
    plinthColor: new THREE.Color('#E8DEC9'),
    plinthRoughness: 0.92,
    contactShadowOpacity: 0.34,
    contactShadowScale: 1.0,
    exposure: 1.06,
  },
  candlelight: {
    hemiSky: new THREE.Color('#7C5438'),
    hemiGround: new THREE.Color('#1D120C'),
    hemiIntensity: 0.55,
    keyColor: new THREE.Color('#FFB86B'),
    keyIntensity: 2.35,
    keyPos: new THREE.Vector3(3.8, 5.0, 3.2),
    rimColor: new THREE.Color('#9FB6CE'),
    rimIntensity: 0.62,
    rimPos: new THREE.Vector3(-5.0, 4.2, -3.8),
    candleIntensity: 1.45,
    plinthColor: new THREE.Color('#342117'),
    plinthRoughness: 0.62,
    contactShadowOpacity: 0.58,
    contactShadowScale: 1.06,
    exposure: 1.12,
  },
};

export class TavolaLightingRig {
  public readonly group = new THREE.Group();
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly keyLight: THREE.DirectionalLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly candleLight: THREE.PointLight;
  private readonly plinthMesh: THREE.Mesh;
  private readonly plinthMaterial: THREE.MeshStandardMaterial;
  private readonly contactShadowMesh: THREE.Mesh;
  private readonly contactShadowMaterial: THREE.MeshBasicMaterial;
  private readonly walnutBump: THREE.Texture;

  private currentPreset: LightingPresetId;
  private targetPreset: LightingPresetId;
  private transitionProgress = 1;
  private currentExposure = PRESETS.daylight.exposure;

  constructor(initialPreset: LightingPresetId) {
    this.group.name = 'tavola-lighting-rig';
    this.currentPreset = initialPreset;
    this.targetPreset = initialPreset;

    const initial = PRESETS[initialPreset];

    this.hemiLight = new THREE.HemisphereLight(
      initial.hemiSky.getHex(),
      initial.hemiGround.getHex(),
      initial.hemiIntensity,
    );
    this.group.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(
      initial.keyColor.getHex(),
      initial.keyIntensity,
    );
    this.keyLight.position.copy(initial.keyPos);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 16;
    this.keyLight.shadow.camera.left = -2.6;
    this.keyLight.shadow.camera.right = 2.6;
    this.keyLight.shadow.camera.top = 2.6;
    this.keyLight.shadow.camera.bottom = -2.6;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.group.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(
      initial.rimColor.getHex(),
      initial.rimIntensity,
    );
    this.rimLight.position.copy(initial.rimPos);
    this.group.add(this.rimLight);

    this.candleLight = new THREE.PointLight('#FF9E44', initial.candleIntensity, 11, 1.8);
    this.candleLight.position.set(2.6, 2.2, 2.0);
    this.group.add(this.candleLight);

    // Table plinth mat (y = -0.02, radius = 2.15)
    const walnut = createWalnutPlinthTextures(195811);
    walnut.map.dispose(); // Only bump map needed; color lerps cleanly between linen & walnut
    this.walnutBump = walnut.bumpMap;

    const plinthGeo = new THREE.CylinderGeometry(2.15, 2.2, 0.04, 64);
    this.plinthMaterial = new THREE.MeshStandardMaterial({
      color: initial.plinthColor.clone(),
      roughness: initial.plinthRoughness,
      metalness: 0.04,
      bumpMap: this.walnutBump,
      bumpScale: initialPreset === 'candlelight' ? 0.014 : 0.004,
    });
    this.plinthMesh = new THREE.Mesh(plinthGeo, this.plinthMaterial);
    this.plinthMesh.position.y = -0.04;
    this.plinthMesh.receiveShadow = true;
    this.plinthMesh.name = 'table-plinth-mat';
    this.group.add(this.plinthMesh);

    // Subtle inlaid brass ring framing the plinth
    const ringGeo = new THREE.RingGeometry(2.04, 2.075, 64);
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#B68945',
      metalness: 0.78,
      roughness: 0.34,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = -0.019;
    ringMesh.name = 'table-plinth-brass-inlay';
    this.group.add(ringMesh);

    // Soft radial procedural contact shadow disc (y = -0.015)
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(3.4, 3.4);
    this.contactShadowMaterial = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: initial.contactShadowOpacity,
      depthWrite: false,
    });
    this.contactShadowMesh = new THREE.Mesh(shadowGeo, this.contactShadowMaterial);
    this.contactShadowMesh.rotation.x = -Math.PI / 2;
    this.contactShadowMesh.position.y = -0.015;
    this.contactShadowMesh.scale.setScalar(initial.contactShadowScale);
    this.contactShadowMesh.name = 'contact-shadow-disc';
    this.group.add(this.contactShadowMesh);

    this.currentExposure = initial.exposure;
  }

  public setPreset(preset: LightingPresetId, immediate: boolean): void {
    if (preset === this.targetPreset && this.transitionProgress >= 1) {
      return;
    }

    this.currentPreset = this.targetPreset;
    this.targetPreset = preset;

    if (immediate) {
      this.transitionProgress = 1;
      this.applyBlend(1, 0, true);
    } else {
      this.transitionProgress = 0;
    }
  }

  public update(
    elapsedSec: number,
    deltaSec: number,
    reducedMotion: boolean,
    renderer: THREE.WebGLRenderer | null,
  ): void {
    if (this.transitionProgress < 1) {
      const duration = reducedMotion ? 0.001 : 0.4;
      this.transitionProgress = Math.min(1, this.transitionProgress + deltaSec / duration);
    }

    this.applyBlend(this.transitionProgress, elapsedSec, reducedMotion);

    if (renderer) {
      renderer.toneMappingExposure = this.currentExposure;
    }
  }

  private applyBlend(t: number, elapsedSec: number, reducedMotion: boolean): void {
    const ease = t >= 1 ? 1 : 1 - Math.pow(1 - t, 3);
    const from = PRESETS[this.currentPreset];
    const to = PRESETS[this.targetPreset];

    this.hemiLight.color.lerpColors(from.hemiSky, to.hemiSky, ease);
    this.hemiLight.groundColor.lerpColors(from.hemiGround, to.hemiGround, ease);
    this.hemiLight.intensity = THREE.MathUtils.lerp(
      from.hemiIntensity,
      to.hemiIntensity,
      ease,
    );

    this.keyLight.color.lerpColors(from.keyColor, to.keyColor, ease);
    this.keyLight.position.lerpVectors(from.keyPos, to.keyPos, ease);
    const baseKeyIntensity = THREE.MathUtils.lerp(
      from.keyIntensity,
      to.keyIntensity,
      ease,
    );

    const candleWeight = this.targetPreset === 'candlelight' ? ease : 1 - ease;
    const flicker =
      !reducedMotion && candleWeight > 0.01
        ? (Math.sin(elapsedSec * 3.8) * 0.045 + Math.sin(elapsedSec * 7.1) * 0.025) *
          candleWeight
        : 0;

    this.keyLight.intensity = baseKeyIntensity * (1 + flicker * 0.55);

    this.rimLight.color.lerpColors(from.rimColor, to.rimColor, ease);
    this.rimLight.intensity = THREE.MathUtils.lerp(
      from.rimIntensity,
      to.rimIntensity,
      ease,
    );
    this.rimLight.position.lerpVectors(from.rimPos, to.rimPos, ease);

    const baseCandle = THREE.MathUtils.lerp(
      from.candleIntensity,
      to.candleIntensity,
      ease,
    );
    this.candleLight.intensity = Math.max(0, baseCandle * (1 + flicker));

    this.plinthMaterial.color.lerpColors(from.plinthColor, to.plinthColor, ease);
    this.plinthMaterial.roughness = THREE.MathUtils.lerp(
      from.plinthRoughness,
      to.plinthRoughness,
      ease,
    );
    this.plinthMaterial.bumpScale = THREE.MathUtils.lerp(0.004, 0.014, candleWeight);

    this.contactShadowMaterial.opacity = THREE.MathUtils.lerp(
      from.contactShadowOpacity,
      to.contactShadowOpacity,
      ease,
    );
    this.contactShadowMesh.scale.setScalar(
      THREE.MathUtils.lerp(from.contactShadowScale, to.contactShadowScale, ease),
    );

    this.currentExposure = THREE.MathUtils.lerp(from.exposure, to.exposure, ease);
  }

  public getExposure(): number {
    return this.currentExposure;
  }

  public dispose(): void {
    disposeObject3D(this.group);
  }
}
