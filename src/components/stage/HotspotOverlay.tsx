import type { Dish3DId, DishHotspotSpec } from '../../types/domain';

export interface HotspotOverlayProps {
  dishId: Dish3DId;
  hotspots: readonly DishHotspotSpec[];
  activeHotspotId: string | null;
  onSelectHotspot: (hotspotId: string | null) => void;
  registerPinRef: (hotspotId: string, el: HTMLButtonElement | null) => void;
  isFallbackMode: boolean;
}

/**
 * Fallback percentage anchors over the illustrated SVG plates when WebGL is inactive,
 * keeping all 3 tasting hotspots interactive in fallback mode as well as live 3D mode.
 */
const FALLBACK_COORDS: Record<Dish3DId, readonly (readonly [number, number])[]> = {
  'tagliatelle-al-tartufo': [
    [48, 52],
    [44, 44],
    [56, 48],
  ],
  'pizza-margherita': [
    [35, 49],
    [50, 52],
    [47, 44],
  ],
  'tiramisu-della-casa': [
    [50, 35],
    [55, 49],
    [66, 63],
  ],
  'espresso-cannolo': [
    [43, 47],
    [56, 56],
    [63, 52],
  ],
};

/**
 * Renders the 3D-projected semantic hotspot pin buttons inside the stage viewport.
 * In live WebGL mode, TavolaStageManager updates each pin's transform directly via DOM ref
 * (zero 60fps React re-renders).
 */
export function HotspotOverlay({
  dishId,
  hotspots,
  activeHotspotId,
  onSelectHotspot,
  registerPinRef,
  isFallbackMode,
}: HotspotOverlayProps) {
  const fallbackCoords = FALLBACK_COORDS[dishId];

  return (
    <div className="hotspot-layer" aria-label="Dish tasting hotspots">
      {hotspots.map((hotspot, index) => {
        const isActive = activeHotspotId === hotspot.id;
        const badgeNumber = String(index + 1).padStart(2, '0');
        const coords = fallbackCoords[index] ?? [50, 50];

        return (
          <button
            key={hotspot.id}
            ref={(el) => registerPinRef(hotspot.id, el)}
            type="button"
            className={`hotspot-pin-btn${isActive ? ' is-active' : ''}`}
            data-hotspot-id={hotspot.id}
            data-visible="true"
            aria-expanded={isActive}
            aria-label={`Tasting note ${badgeNumber}: ${hotspot.label} (${hotspot.italianTerm})`}
            style={
              isFallbackMode
                ? {
                    left: `${coords[0]}%`,
                    top: `${coords[1]}%`,
                    transform: 'translate(-50%, -50%)',
                  }
                : undefined
            }
            onClick={() => onSelectHotspot(isActive ? null : hotspot.id)}
          >
            <span className="hotspot-pin-seal" aria-hidden="true">
              {badgeNumber}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export interface HotspotProvenanceCardProps {
  hotspot: DishHotspotSpec | null;
  hotspotIndex: number;
  onClose: () => void;
}

/**
 * Accessible provenance & preparation callout card for the selected 3D hotspot.
 * Anchors cleanly inside the stage corner on desktop and docks beneath the canvas on mobile.
 */
export function HotspotProvenanceCard({
  hotspot,
  hotspotIndex,
  onClose,
}: HotspotProvenanceCardProps) {
  if (!hotspot) {
    return null;
  }

  const badgeNumber = String(hotspotIndex + 1).padStart(2, '0');

  return (
    <aside
      className="hotspot-popover"
      role="region"
      aria-live="polite"
      aria-label={`Tasting note for ${hotspot.label}`}
      data-testid="hotspot-detail-card"
    >
      <div className="hotspot-popover-head">
        <div>
          <div className="hotspot-popover-kicker">
            Tasting Note {badgeNumber} · Provenance
          </div>
          <h4 className="hotspot-popover-title">{hotspot.label}</h4>
          <div className="hotspot-popover-italian">{hotspot.italianTerm}</div>
        </div>
        <button
          type="button"
          className="hotspot-popover-close"
          aria-label="Close tasting note"
          onClick={onClose}
        >
          ×
        </button>
      </div>
      <p className="hotspot-popover-body">{hotspot.provenance}</p>
      <p className="hotspot-popover-prep">{hotspot.preparationNote}</p>
    </aside>
  );
}
