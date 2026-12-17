import { PRINT_EDITIONS } from '../../data/printEditions';
import type { PrintEraId } from '../../types/domain';

export interface PrintStyleSwitcherProps {
  activeEra: PrintEraId;
  onSelectEra: (era: PrintEraId) => void;
}

export function PrintStyleSwitcher({
  activeEra,
  onSelectEra,
}: PrintStyleSwitcherProps) {
  const activeEdition =
    PRINT_EDITIONS.find((ed) => ed.id === activeEra) ?? PRINT_EDITIONS[2];

  return (
    <div className="print-switcher" aria-label="Historical Print Style Switcher">
      <div className="print-switcher-bar" role="group" aria-label="Menu print edition">
        {PRINT_EDITIONS.map((edition) => {
          const isActive = edition.id === activeEra;
          return (
            <button
              key={edition.id}
              type="button"
              className={`print-era-btn${isActive ? ' is-active' : ''}`}
              aria-pressed={isActive}
              data-era-option={edition.id}
              onClick={() => onSelectEra(edition.id)}
            >
              <span className="print-era-years">{edition.eraYears}</span>
              <span className="print-era-label">{edition.label}</span>
            </button>
          );
        })}
      </div>

      <p className="print-curatorial-note" aria-live="polite">
        <strong>{activeEdition.curatorialTitle}:</strong>{' '}
        {activeEdition.curatorialNote}{' '}
        <span className="print-curatorial-ref">
          ({activeEdition.historicalReference})
        </span>
      </p>
    </div>
  );
}
