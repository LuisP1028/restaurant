import { BRAND_INFO } from '../../data/brand';

/**
 * Editorial roasted-espresso colophon footer with service hours, cellar note,
 * address, contact details, and working quick navigation anchors.
 */
export function FooterSection() {
  return (
    <footer className="site-footer" role="contentinfo">
      <div className="site-footer-inner">
        <div>
          <div className="footer-wordmark">{BRAND_INFO.name}</div>
          <div className="footer-tagline">
            {BRAND_INFO.subtitle} · Est. {BRAND_INFO.establishedYear}
          </div>
          <p className="footer-copy">{BRAND_INFO.heritageNote}</p>
        </div>

        <div>
          <h2 className="footer-col-title">Hours &amp; Location</h2>
          <div className="footer-meta-list">
            <div>
              <span>Address</span>
              {BRAND_INFO.address} · {BRAND_INFO.neighborhood}
            </div>
            <div>
              <span>Lunch Service</span>
              {BRAND_INFO.lunchHours}
            </div>
            <div>
              <span>Dinner Service</span>
              {BRAND_INFO.dinnerHours} ({BRAND_INFO.closedDay})
            </div>
            <div>
              <span>Telephone &amp; Concierge</span>
              {BRAND_INFO.phone} · {BRAND_INFO.email}
            </div>
          </div>
        </div>

        <div>
          <h2 className="footer-col-title">Folio Index</h2>
          <nav className="footer-nav-list" aria-label="Footer navigation">
            <a href="#top" className="footer-nav-link">
              Masthead &amp; Hours
            </a>
            <a href="#la-tavola-3d" className="footer-nav-link">
              La Tavola in 3D
            </a>
            <a href="#la-carta" className="footer-nav-link">
              La Carta (Curated Menu)
            </a>
            <a href="#prenota" className="footer-nav-link">
              Prenota un Tavolo
            </a>
          </nav>
        </div>
      </div>

      <div className="site-footer-bottom">
        <span>
          © {BRAND_INFO.establishedYear}–2026 {BRAND_INFO.name}. {BRAND_INFO.dressNote}
        </span>
        <span>
          Menu craft honoring Menu Design in America: A Visual &amp; Culinary History (1850–1985)
        </span>
      </div>
    </footer>
  );
}
