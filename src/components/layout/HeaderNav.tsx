import { BRAND_INFO } from '../../data/brand';

export interface HeaderNavProps {
  folioItemCount: number;
  onOpenFolio: () => void;
}

/**
 * Sticky editorial roasted-espresso top navigation bar (<= 72px height).
 * Provides instant access to La Tavola 3D, La Carta, Prenota, and the live Evening Tasting Folio.
 */
export function HeaderNav({ folioItemCount, onOpenFolio }: HeaderNavProps) {
  return (
    <header className="site-header" role="banner">
      <div className="site-header-inner">
        <a href="#top" className="brand-mark" aria-label={`${BRAND_INFO.name} — Home`}>
          <span className="brand-mark-title">{BRAND_INFO.name}</span>
          <span className="brand-mark-est">Est. {BRAND_INFO.establishedYear}</span>
        </a>

        <nav className="site-nav-links" aria-label="Primary navigation">
          <a href="#la-tavola-3d" className="site-nav-link">
            La Tavola 3D
          </a>
          <a href="#la-carta" className="site-nav-link">
            La Carta
          </a>
          <a href="#prenota" className="site-nav-link">
            Prenota
          </a>
        </nav>

        <div className="site-nav-actions">
          <button
            type="button"
            className="nav-folio-btn"
            onClick={onOpenFolio}
            aria-label={`Open Evening Tasting Folio, ${folioItemCount} ${folioItemCount === 1 ? 'dish' : 'dishes'} selected`}
            data-testid="open-folio-btn"
          >
            <span>
              <span className="nav-folio-prefix">Tasting </span>Folio
            </span>
            <span className="nav-folio-count" data-testid="nav-folio-count">
              {folioItemCount}
            </span>
          </button>

          <a href="#prenota" className="nav-reserve-link">
            Reserve
          </a>
        </div>
      </div>
    </header>
  );
}
