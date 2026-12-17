import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DISHES_3D, DISH_ORDER } from '../../data/dishes3d';
import { MENU_ITEM_BY_ID } from '../../data/menuCatalog';
import { formatUsdCents } from '../../domain/currency';
import { TavolaStageManager } from '../../three/stageManager';
import type {
  Dish3DId,
  LightingPresetId,
  StageDiagnostics,
  StageRenderStatus,
} from '../../types/domain';
import { DishFallbackIllustration } from './DishFallbackIllustration';
import { HotspotOverlay, HotspotProvenanceCard } from './HotspotOverlay';

export interface TavolaStageSectionProps {
  activeDishId: Dish3DId;
  onSelectDish: (dishId: Dish3DId) => void;
  lightingPreset: LightingPresetId;
  onChangeLighting: (preset: LightingPresetId) => void;
  turntableEnabled: boolean;
  onToggleTurntable: () => void;
  activeHotspotId: string | null;
  onSelectHotspot: (hotspotId: string | null) => void;
  reducedMotion: boolean;
  onAddDishToFolio: (dishId: Dish3DId) => void;
  onViewDishInMenu: (dishId: Dish3DId) => void;
  stageSectionRef?: React.RefObject<HTMLElement | null>;
  stageHeadingRef?: React.RefObject<HTMLHeadingElement | null>;
  folioQuantityForActiveDish?: number;
}

function readForcedFallbackFlag(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    return new URLSearchParams(window.location.search).get('webgl') === 'fallback';
  } catch {
    return false;
  }
}

/**
 * La Tavola in 3D — Interactive Culinary Showcase.
 * Mounts a single shared WebGLRenderer/canvas via TavolaStageManager, exposes
 * deterministic telemetry attributes on #la-tavola-3d, projects 3D hotspots via
 * direct DOM transforms (zero 60fps React churn), and falls back cleanly to
 * illustrated SVG plates when WebGL is unavailable or context-lost.
 */
export function TavolaStageSection({
  activeDishId,
  onSelectDish,
  lightingPreset,
  onChangeLighting,
  turntableEnabled,
  onToggleTurntable,
  activeHotspotId,
  onSelectHotspot,
  reducedMotion,
  onAddDishToFolio,
  onViewDishInMenu,
  stageSectionRef,
  stageHeadingRef,
  folioQuantityForActiveDish = 0,
}: TavolaStageSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const managerRef = useRef<TavolaStageManager | null>(null);
  const pinRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map());
  const prevDishRef = useRef<Dish3DId>(activeDishId);
  const initialPropsRef = useRef({
    activeDishId,
    lightingPreset,
    turntableEnabled,
    reducedMotion,
  });

  const [status, setStatus] = useState<StageRenderStatus>('initializing');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [diagnostics, setDiagnostics] = useState<StageDiagnostics>(() => ({
    status: 'initializing',
    activeDishId,
    lightingPreset,
    turntableEnabled,
    reducedMotion,
    azimuthDeg: 28,
    polarDeg: 52,
    distance: 4.8,
    dpr: 1,
    geometries: 0,
    textures: 0,
    triangles: 0,
    errorMessage: null,
  }));

  const forcedFallback = readForcedFallbackFlag();

  const registerPinRef = useCallback(
    (hotspotId: string, el: HTMLButtonElement | null) => {
      if (el) {
        pinRefs.current.set(hotspotId, el);
      } else {
        pinRefs.current.delete(hotspotId);
      }
    },
    [],
  );

  // Single shared WebGLRenderer lifecycle (created once on mount, disposed on unmount)
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = viewportRef.current;
    if (!canvas || !container) {
      return;
    }

    const init = initialPropsRef.current;
    const manager = new TavolaStageManager({
      canvas,
      container,
      initialDishId: init.activeDishId,
      initialLighting: init.lightingPreset,
      initialTurntable: init.turntableEnabled,
      reducedMotion: init.reducedMotion,
      forceFallback: forcedFallback,
      onStatusChange: (nextStatus, nextError) => {
        setStatus(nextStatus);
        setErrorMessage(nextError);
        setDiagnostics((prev) => ({
          ...prev,
          status: nextStatus,
          errorMessage: nextError,
        }));
      },
      onDiagnosticsChange: (nextDiag) => {
        setDiagnostics(nextDiag);
      },
      getHotspotElement: (hotspotId) => pinRefs.current.get(hotspotId) ?? null,
    });

    managerRef.current = manager;
    const initialDiag = manager.getDiagnostics();
    setStatus(initialDiag.status);
    setErrorMessage(initialDiag.errorMessage);
    setDiagnostics(initialDiag);

    return () => {
      manager.dispose();
      managerRef.current = null;
    };
  }, [forcedFallback]);

  // Synchronize active dish switch to the existing shared renderer
  useEffect(() => {
    if (prevDishRef.current === activeDishId) {
      return;
    }
    prevDishRef.current = activeDishId;
    managerRef.current?.loadDish(activeDishId);
    const nextDiag = managerRef.current?.getDiagnostics();
    if (nextDiag) {
      setDiagnostics(nextDiag);
    }
  }, [activeDishId]);

  // Synchronize dining ambiance lighting preset
  useEffect(() => {
    managerRef.current?.setLighting(lightingPreset);
  }, [lightingPreset]);

  // Synchronize idle turntable state
  useEffect(() => {
    managerRef.current?.setTurntable(turntableEnabled);
  }, [turntableEnabled]);

  // Synchronize reduced-motion preference
  useEffect(() => {
    managerRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  const handleResetCamera = useCallback(() => {
    managerRef.current?.resetCamera();
  }, []);

  const handleRetry3D = useCallback(() => {
    managerRef.current?.retryContext();
  }, []);

  const handleSectionKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLElement>) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const focusedDishAttr = target?.closest<HTMLElement>('[data-dish-id]')?.dataset.dishId;
        const baseDishId =
          focusedDishAttr && DISH_ORDER.includes(focusedDishAttr as Dish3DId)
            ? (focusedDishAttr as Dish3DId)
            : activeDishId;
        const currentIndex = DISH_ORDER.indexOf(baseDishId);
        const delta = event.key === 'ArrowRight' ? 1 : -1;
        const nextIndex =
          (currentIndex + delta + DISH_ORDER.length) % DISH_ORDER.length;
        const nextDishId = DISH_ORDER[nextIndex];
        if (nextDishId) {
          onSelectHotspot(null);
          onSelectDish(nextDishId);
          if (focusedDishAttr) {
            const nextBtn = event.currentTarget.querySelector<HTMLButtonElement>(
              `button[data-dish-id="${nextDishId}"]`,
            );
            nextBtn?.focus();
          }
        }
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        handleResetCamera();
      } else if (event.key === 'Escape' && activeHotspotId) {
        event.preventDefault();
        onSelectHotspot(null);
      }
    },
    [activeDishId, activeHotspotId, handleResetCamera, onSelectDish, onSelectHotspot],
  );

  const activeDish = DISHES_3D[activeDishId];
  const linkedMenuItem = MENU_ITEM_BY_ID.get(activeDish.menuItemId);
  const activeHotspotIndex = activeDish.hotspots.findIndex(
    (h) => h.id === activeHotspotId,
  );
  const activeHotspot =
    activeHotspotIndex >= 0 ? activeDish.hotspots[activeHotspotIndex] ?? null : null;

  const isFallbackActive =
    status === 'webgl-unavailable' || status === 'context-lost';

  return (
    <section
      id="la-tavola-3d"
      ref={stageSectionRef}
      tabIndex={-1}
      className="section-band section-band--aged"
      aria-labelledby="tavola-heading"
      data-active-dish={activeDishId}
      data-lighting-preset={lightingPreset}
      data-webgl-status={status}
      data-camera-azimuth={Math.round(diagnostics.azimuthDeg)}
      data-geometries={diagnostics.geometries}
      data-textures={diagnostics.textures}
      onKeyDown={handleSectionKeyDown}
    >
      <div className="section-inner">
        <div className="section-header section-header--split">
          <div>
            <div className="section-eyebrow">
              Interactive Culinary Table · Single-Stage WebGL Studio
            </div>
            <h2
              id="tavola-heading"
              ref={stageHeadingRef}
              tabIndex={-1}
              className="section-title"
            >
              La Tavola in 3D
            </h2>
            <p className="section-lead">
              Inspect four signature Bellavista plates from every angle—orbit 360°, shift between
              afternoon daylight and candlelight service, and open the numbered provenance seals.
            </p>
          </div>
        </div>

        <div className="tavola-toolbar">
          <div
            className="dish-selector-rail"
            role="tablist"
            aria-label="Select a 3D Italian dish"
          >
            {DISH_ORDER.map((dishId, idx) => {
              const spec = DISHES_3D[dishId];
              const isSelected = dishId === activeDishId;
              return (
                <button
                  key={dishId}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`dish-tab-btn${isSelected ? ' is-active' : ''}`}
                  data-dish-id={dishId}
                  data-dish-tab={dishId}
                  onClick={() => {
                    onSelectHotspot(null);
                    onSelectDish(dishId);
                  }}
                >
                  <span className="dish-tab-index">
                    Plate 0{idx + 1} · {spec.courseLabel}
                  </span>
                  <span className="dish-tab-name">{spec.title}</span>
                </button>
              );
            })}
          </div>

          <div
            className="ambiance-toggle"
            role="group"
            aria-label="Dining ambiance lighting preset"
          >
            <button
              type="button"
              className={`ambiance-btn${lightingPreset === 'daylight' ? ' is-active' : ''}`}
              aria-pressed={lightingPreset === 'daylight'}
              data-lighting-btn="daylight"
              onClick={() => onChangeLighting('daylight')}
            >
              Pomeriggio
            </button>
            <button
              type="button"
              className={`ambiance-btn${lightingPreset === 'candlelight' ? ' is-active' : ''}`}
              aria-pressed={lightingPreset === 'candlelight'}
              data-lighting-btn="candlelight"
              onClick={() => onChangeLighting('candlelight')}
            >
              Lume di Candela
            </button>
          </div>
        </div>

        <div className="tavola-grid">
          <div className="tavola-stage-column">
            <div className="tavola-viewport-shell">
              <div ref={viewportRef} className="tavola-viewport-frame">
                <canvas
                  ref={canvasRef}
                  className={`tavola-canvas${isFallbackActive ? ' is-hidden' : ''}`}
                  aria-label={`Interactive 3D table view of ${activeDish.title}. Drag to orbit 360 degrees or press R to reset framing.`}
                />

                {isFallbackActive && (
                  <DishFallbackIllustration
                    dish={activeDish}
                    lightingPreset={lightingPreset}
                    status={status}
                    errorMessage={errorMessage}
                    onRetry3D={forcedFallback ? undefined : handleRetry3D}
                  />
                )}

                <HotspotOverlay
                  dishId={activeDishId}
                  hotspots={activeDish.hotspots}
                  activeHotspotId={activeHotspotId}
                  onSelectHotspot={onSelectHotspot}
                  registerPinRef={registerPinRef}
                  isFallbackMode={isFallbackActive}
                />
              </div>

              <HotspotProvenanceCard
                hotspot={activeHotspot}
                hotspotIndex={activeHotspotIndex}
                onClose={() => onSelectHotspot(null)}
              />

              <div className="tavola-stage-controls" role="toolbar" aria-label="3D table controls">
                {!isFallbackActive && (
                  <span className="stage-hint-chip">Drag to Orbit</span>
                )}
                <button
                  type="button"
                  className="stage-ctrl-btn"
                  onClick={handleResetCamera}
                  disabled={isFallbackActive}
                  data-testid="stage-reset-btn"
                >
                  Reset View [R]
                </button>
                <button
                  type="button"
                  className={`stage-ctrl-btn${turntableEnabled ? ' is-active' : ''}`}
                  aria-pressed={turntableEnabled}
                  onClick={onToggleTurntable}
                  disabled={isFallbackActive}
                  data-testid="stage-turntable-btn"
                >
                  Turntable: {turntableEnabled ? 'On' : 'Off'}
                </button>
              </div>
            </div>

            <div className="tavola-kbd-hint">
              <span>
                Keyboard: <kbd>←</kbd> <kbd>→</kbd> switch plates · <kbd>R</kbd> reset framing ·{' '}
                <kbd>Esc</kbd> close note
              </span>
              <span>
                Ambiance:{' '}
                <strong>
                  {lightingPreset === 'daylight'
                    ? 'Pomeriggio (Warm Afternoon)'
                    : 'Lume di Candela (Evening Service)'}
                </strong>
              </span>
            </div>
          </div>

          <aside className="tavola-dossier" aria-label="Active dish tasting dossier">
            <div className="dossier-head">
              <div className="dossier-course">{activeDish.courseLabel}</div>
              <div className="dossier-title-row">
                <h3 className="dossier-title" data-testid="active-dish-title">
                  {activeDish.title}
                </h3>
                {linkedMenuItem && (
                  <span className="dossier-price">
                    {formatUsdCents(linkedMenuItem.priceCents)}
                  </span>
                )}
              </div>
              <p className="dossier-italian">{activeDish.italianSubtitle}</p>
            </div>

            <p className="dossier-summary">{activeDish.platingSummary}</p>

            <div className="dossier-tableware">
              <strong>Tableware &amp; Presentation</strong>
              {activeDish.tablewareNote}
            </div>

            {linkedMenuItem?.pairingNote && (
              <p className="menu-item-pairing">
                <strong>Sommelier Pairing:</strong> {linkedMenuItem.pairingNote}
              </p>
            )}

            <div>
              <div className="dossier-hotspots-label">
                Ingredient &amp; Craft Hotspots (Select to Inspect)
              </div>
              <div className="dossier-hotspot-list">
                {activeDish.hotspots.map((hotspot, index) => {
                  const isActive = hotspot.id === activeHotspotId;
                  const num = String(index + 1).padStart(2, '0');
                  return (
                    <button
                      key={hotspot.id}
                      type="button"
                      className={`dossier-hotspot-btn${isActive ? ' is-active' : ''}`}
                      aria-pressed={isActive}
                      onClick={() => onSelectHotspot(isActive ? null : hotspot.id)}
                    >
                      <span className="dossier-hotspot-num">{num}</span>
                      <span className="dossier-hotspot-name">{hotspot.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="dossier-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => onAddDishToFolio(activeDishId)}
                data-testid="stage-add-folio-btn"
              >
                {folioQuantityForActiveDish > 0
                  ? `Add Another (${folioQuantityForActiveDish})`
                  : 'Add to Tasting Folio'}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onViewDishInMenu(activeDishId)}
                data-testid="stage-view-menu-btn"
              >
                View in La Carta
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
