import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { DISHES_3D } from '../data/dishes3d';
import type {
  Dish3DId,
  LightingPresetId,
  StageDiagnostics,
  StageRenderStatus,
} from '../types/domain';
import { buildDishById } from './dishes/registry';
import type { BuiltDishHandle } from './dishes/types';
import { TavolaLightingRig } from './lighting';

export interface StageManagerOptions {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
  initialDishId: Dish3DId;
  initialLighting: LightingPresetId;
  initialTurntable: boolean;
  reducedMotion: boolean;
  forceFallback?: boolean;
  onStatusChange: (status: StageRenderStatus, errorMessage: string | null) => void;
  onDiagnosticsChange?: (diag: StageDiagnostics) => void;
  getHotspotElement: (hotspotId: string) => HTMLElement | null;
}

const DEFAULT_FOV = 34;
const DEFAULT_MIN_DISTANCE = 3.1;
const DEFAULT_MAX_DISTANCE = 6.8;
const DEFAULT_MIN_POLAR = THREE.MathUtils.degToRad(22);
const DEFAULT_MAX_POLAR = THREE.MathUtils.degToRad(74);
const TURNTABLE_RAD_PER_SEC = 0.14;
const DIAGNOSTICS_EMIT_INTERVAL_MS = 120;

export class TavolaStageManager {
  private readonly options: StageManagerOptions;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly lightingRig: TavolaLightingRig;
  private readonly projectedVec = new THREE.Vector3();
  private readonly spherical = new THREE.Spherical();
  private readonly offsetVec = new THREE.Vector3();

  private renderer: THREE.WebGLRenderer | null = null;
  private controls: OrbitControls | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private activeDish: BuiltDishHandle | null = null;

  private status: StageRenderStatus = 'initializing';
  private errorMessage: string | null = null;
  private activeDishId: Dish3DId;
  private lightingPreset: LightingPresetId;
  private turntableEnabled: boolean;
  private reducedMotion: boolean;
  private userDragging = false;
  private disposed = false;

  private rafId: number | null = null;
  private lastFrameMs = 0;
  private elapsedSec = 0;
  private lastDiagEmitMs = 0;
  private lastEmittedAzimuth = Number.NaN;
  private containerWidth = 640;
  private containerHeight = 440;
  private currentDpr = 1;

  // Smooth camera reset interpolation
  private cameraAnimActive = false;
  private cameraStartPos = new THREE.Vector3();
  private cameraEndPos = new THREE.Vector3();
  private targetStartPos = new THREE.Vector3();
  private targetEndPos = new THREE.Vector3();
  private cameraAnimProgress = 1;

  private readonly handleContextLost = (event: Event): void => {
    event.preventDefault();
    this.stopLoop();
    this.setStatus(
      'context-lost',
      'The WebGL graphics context was interrupted by the browser. Select “Restore 3D Table” to re-initialize the showcase.',
    );
  };

  private readonly handleContextRestored = (): void => {
    if (this.disposed) return;
    this.lightingRig.setPreset(this.lightingPreset, true);
    this.mountDish(this.activeDishId);
    this.setStatus('active', null);
    this.startLoop();
  };

  private readonly handlePointerDown = (): void => {
    this.userDragging = true;
    this.cameraAnimActive = false;
  };

  private readonly handlePointerUp = (): void => {
    this.userDragging = false;
    this.emitDiagnostics(true);
  };

  constructor(options: StageManagerOptions) {
    this.options = options;
    this.activeDishId = options.initialDishId;
    this.lightingPreset = options.initialLighting;
    this.turntableEnabled = options.initialTurntable;
    this.reducedMotion = options.reducedMotion;

    const initialRect = options.container.getBoundingClientRect();
    this.containerWidth = Math.max(300, Math.round(initialRect.width || 640));
    this.containerHeight = Math.max(320, Math.round(initialRect.height || 440));

    this.camera = new THREE.PerspectiveCamera(
      DEFAULT_FOV,
      this.containerWidth / this.containerHeight,
      0.1,
      40,
    );

    this.lightingRig = new TavolaLightingRig(this.lightingPreset);
    this.scene.add(this.lightingRig.group);

    this.applyCameraPreset(this.activeDishId, true);

    if (options.forceFallback) {
      this.setStatus(
        'webgl-unavailable',
        'Interactive 3D hardware acceleration is running in illustrated studio fallback mode (?webgl=fallback).',
      );
      return;
    }

    this.initializeRenderer();
  }

  private initializeRenderer(): void {
    const { canvas, container } = this.options;

    try {
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'default',
      });

      renderer.setClearColor(0x000000, 0);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = this.lightingRig.getExposure();
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      this.currentDpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(this.currentDpr);
      renderer.setSize(this.containerWidth, this.containerHeight, false);

      this.renderer = renderer;

      const controls = new OrbitControls(this.camera, canvas);
      controls.enableDamping = true;
      controls.dampingFactor = 0.07;
      controls.enablePan = false;
      controls.minDistance = DEFAULT_MIN_DISTANCE;
      controls.maxDistance = DEFAULT_MAX_DISTANCE;
      controls.minPolarAngle = DEFAULT_MIN_POLAR;
      controls.maxPolarAngle = DEFAULT_MAX_POLAR;
      controls.target.set(...DISHES_3D[this.activeDishId].cameraTarget);
      controls.update();
      this.controls = controls;

      canvas.addEventListener('webglcontextlost', this.handleContextLost, false);
      canvas.addEventListener('webglcontextrestored', this.handleContextRestored, false);
      canvas.addEventListener('pointerdown', this.handlePointerDown, { passive: true });
      window.addEventListener('pointerup', this.handlePointerUp, { passive: true });

      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver((entries) => {
          const entry = entries[0];
          if (!entry) return;
          this.handleResize(entry.contentRect.width, entry.contentRect.height);
        });
        this.resizeObserver.observe(container);
      }

      this.mountDish(this.activeDishId);
      this.setStatus('active', null);
      this.renderSingleFrame(0);
      this.startLoop();
    } catch (err) {
      const reason =
        err instanceof Error && err.message
          ? err.message
          : 'WebGL context could not be initialized on this device.';
      this.setStatus(
        'webgl-unavailable',
        `Interactive 3D rendering is unavailable (${reason}). Showing curated studio illustrations with full tasting notes.`,
      );
    }
  }

  private handleResize(width: number, height: number): void {
    if (this.disposed || !this.renderer) return;
    const safeW = Math.max(240, Math.round(width));
    const safeH = Math.max(240, Math.round(height));
    if (safeW === this.containerWidth && safeH === this.containerHeight) {
      return;
    }

    this.containerWidth = safeW;
    this.containerHeight = safeH;
    this.currentDpr = Math.min(window.devicePixelRatio || 1, 2);
    this.camera.aspect = safeW / safeH;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(this.currentDpr);
    this.renderer.setSize(safeW, safeH, false);
    this.projectHotspots();
  }

  private mountDish(dishId: Dish3DId): void {
    if (this.activeDish) {
      this.scene.remove(this.activeDish.root);
      this.activeDish.dispose();
      this.activeDish = null;
    }

    const nextDish = buildDishById(dishId);
    this.activeDish = nextDish;
    this.activeDishId = dishId;
    this.scene.add(nextDish.root);
    nextDish.root.updateMatrixWorld(true);
    this.projectHotspots();
    this.emitDiagnostics(true);
  }

  private applyCameraPreset(dishId: Dish3DId, immediate: boolean): void {
    const spec = DISHES_3D[dishId];
    const desiredPos = new THREE.Vector3(...spec.cameraPosition);
    const desiredTarget = new THREE.Vector3(...spec.cameraTarget);

    if (immediate || this.reducedMotion || !this.controls) {
      this.camera.position.copy(desiredPos);
      if (this.controls) {
        this.controls.target.copy(desiredTarget);
        this.controls.update();
      } else {
        this.camera.lookAt(desiredTarget);
      }
      this.cameraAnimActive = false;
      this.cameraAnimProgress = 1;
      return;
    }

    this.cameraStartPos.copy(this.camera.position);
    this.cameraEndPos.copy(desiredPos);
    this.targetStartPos.copy(this.controls.target);
    this.targetEndPos.copy(desiredTarget);
    this.cameraAnimProgress = 0;
    this.cameraAnimActive = true;
  }

  public loadDish(dishId: Dish3DId): void {
    if (this.disposed) return;
    this.activeDishId = dishId;

    if (this.status === 'active' && this.renderer) {
      this.mountDish(dishId);
      this.applyCameraPreset(dishId, this.reducedMotion);
      this.renderSingleFrame(0);
    } else {
      this.emitDiagnostics(true);
    }
  }

  public setLighting(preset: LightingPresetId): void {
    if (this.disposed) return;
    this.lightingPreset = preset;
    this.lightingRig.setPreset(preset, this.reducedMotion);
    this.emitDiagnostics(true);
  }

  public setTurntable(enabled: boolean): void {
    if (this.disposed) return;
    this.turntableEnabled = enabled;
    this.emitDiagnostics(true);
  }

  public setReducedMotion(reduced: boolean): void {
    if (this.disposed) return;
    this.reducedMotion = reduced;
    this.emitDiagnostics(true);
  }

  public resetCamera(): void {
    if (this.disposed) return;
    if (this.activeDish) {
      this.activeDish.root.rotation.y = 0;
    }
    this.applyCameraPreset(this.activeDishId, true);
    if (this.status === 'active') {
      this.renderSingleFrame(0);
    }
    this.emitDiagnostics(true);
  }

  public retryContext(): void {
    if (this.disposed) return;
    if (this.options.forceFallback) {
      this.setStatus(
        'webgl-unavailable',
        'Fallback verification mode (?webgl=fallback) is active. Remove ?webgl=fallback from the URL to load the live WebGL table.',
      );
      return;
    }

    if (this.renderer) {
      const gl = this.renderer.getContext();
      const loseExt = gl?.getExtension('WEBGL_lose_context');
      if (loseExt && gl.isContextLost()) {
        try {
          loseExt.restoreContext();
          return;
        } catch {
          // Fall through to full re-init
        }
      }
      this.teardownRenderer();
    }

    this.setStatus('initializing', null);
    this.initializeRenderer();
  }

  private startLoop(): void {
    if (this.rafId !== null || this.disposed) return;
    this.lastFrameMs = performance.now();

    const tick = (nowMs: number) => {
      if (this.disposed || this.status !== 'active') {
        this.rafId = null;
        return;
      }

      const deltaSec = Math.min(0.1, Math.max(0.001, (nowMs - this.lastFrameMs) / 1000));
      this.lastFrameMs = nowMs;
      this.elapsedSec += deltaSec;

      this.renderSingleFrame(deltaSec);

      if (nowMs - this.lastDiagEmitMs >= DIAGNOSTICS_EMIT_INTERVAL_MS) {
        this.emitDiagnostics(false);
      }

      this.rafId = window.requestAnimationFrame(tick);
    };

    this.rafId = window.requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private renderSingleFrame(deltaSec: number): void {
    if (!this.renderer || !this.controls) return;

    if (this.cameraAnimActive && deltaSec > 0) {
      this.cameraAnimProgress = Math.min(1, this.cameraAnimProgress + deltaSec / 0.42);
      const ease = 1 - Math.pow(1 - this.cameraAnimProgress, 3);
      this.camera.position.lerpVectors(this.cameraStartPos, this.cameraEndPos, ease);
      this.controls.target.lerpVectors(this.targetStartPos, this.targetEndPos, ease);
      if (this.cameraAnimProgress >= 1) {
        this.cameraAnimActive = false;
      }
    }

    if (
      this.activeDish &&
      this.turntableEnabled &&
      !this.reducedMotion &&
      !this.userDragging &&
      deltaSec > 0
    ) {
      this.activeDish.root.rotation.y += TURNTABLE_RAD_PER_SEC * deltaSec;
    }

    if (this.activeDish) {
      this.activeDish.update(this.elapsedSec, deltaSec, this.reducedMotion);
    }

    this.lightingRig.update(this.elapsedSec, deltaSec, this.reducedMotion, this.renderer);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.projectHotspots();
  }

  private projectHotspots(): void {
    if (!this.activeDish) return;
    const spec = DISHES_3D[this.activeDishId];
    this.activeDish.root.updateMatrixWorld(false);

    for (const hotspot of spec.hotspots) {
      const el = this.options.getHotspotElement(hotspot.id);
      if (!el) continue;

      this.projectedVec.set(
        hotspot.position[0],
        hotspot.position[1],
        hotspot.position[2],
      );
      this.projectedVec.applyMatrix4(this.activeDish.root.matrixWorld);
      this.projectedVec.project(this.camera);

      const inFront = this.projectedVec.z >= -1 && this.projectedVec.z <= 1;
      const rawX = (this.projectedVec.x * 0.5 + 0.5) * this.containerWidth;
      const rawY = (-this.projectedVec.y * 0.5 + 0.5) * this.containerHeight;

      const clampedX = Math.max(22, Math.min(this.containerWidth - 22, rawX));
      const clampedY = Math.max(22, Math.min(this.containerHeight - 22, rawY));

      el.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.dataset.visible = inFront ? 'true' : 'false';
    }
  }

  public getDiagnostics(): StageDiagnostics {
    const target = this.controls
      ? this.controls.target
      : new THREE.Vector3(...DISHES_3D[this.activeDishId].cameraTarget);
    this.offsetVec.copy(this.camera.position).sub(target);
    this.spherical.setFromVector3(this.offsetVec);

    const info = this.renderer?.info;
    return {
      status: this.status,
      activeDishId: this.activeDishId,
      lightingPreset: this.lightingPreset,
      turntableEnabled: this.turntableEnabled,
      reducedMotion: this.reducedMotion,
      azimuthDeg: Math.round(THREE.MathUtils.radToDeg(this.spherical.theta)),
      polarDeg: Math.round(THREE.MathUtils.radToDeg(this.spherical.phi)),
      distance: Number(this.spherical.radius.toFixed(2)),
      dpr: this.currentDpr,
      geometries: info?.memory.geometries ?? 0,
      textures: info?.memory.textures ?? 0,
      triangles: info?.render.triangles ?? this.activeDish?.stats.triangleCount ?? 0,
      errorMessage: this.errorMessage,
    };
  }

  private setStatus(status: StageRenderStatus, errorMessage: string | null): void {
    this.status = status;
    this.errorMessage = errorMessage;
    this.options.onStatusChange(status, errorMessage);
    this.emitDiagnostics(true);
  }

  private emitDiagnostics(force: boolean): void {
    if (!this.options.onDiagnosticsChange) return;
    const diag = this.getDiagnostics();
    if (!force && diag.azimuthDeg === this.lastEmittedAzimuth) {
      return;
    }
    this.lastDiagEmitMs = performance.now();
    this.lastEmittedAzimuth = diag.azimuthDeg;
    this.options.onDiagnosticsChange(diag);
  }

  private teardownRenderer(): void {
    this.stopLoop();
    const { canvas } = this.options;
    canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);
    canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointerup', this.handlePointerUp);

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    if (this.controls) {
      this.controls.dispose();
      this.controls = null;
    }

    if (this.activeDish) {
      this.scene.remove(this.activeDish.root);
      this.activeDish.dispose();
      this.activeDish = null;
    }

    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.teardownRenderer();
    this.lightingRig.dispose();
    this.scene.clear();
  }
}
