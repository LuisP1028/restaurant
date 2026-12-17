import { BRAND_INFO } from '../../data/brand';
import type { Dish3DId } from '../../types/domain';
import { ColophonSeal } from '../ornaments/PrintOrnaments';

export interface HeroSectionProps {
  onExploreStage: () => void;
  onInspectFeaturedDish: (dishId: Dish3DId) => void;
  onJumpToReserve: () => void;
}

/**
 * Compact editorial broadsheet masthead & Est. 1958 Colophon Plinth.
 * Proportioned so the 3D culinary showcase invites immediate scroll above the fold on 1440×900.
 */
export function HeroSection({
  onExploreStage,
  onInspectFeaturedDish,
  onJumpToReserve,
}: HeroSectionProps) {
  return (
    <section
      id="top"
      className="hero-section"
      aria-labelledby="hero-masthead-title"
    >
      <div className="hero-grid">
        <div className="hero-masthead">
          <div className="hero-kicker">{BRAND_INFO.neighborhood}</div>
          <h1 id="hero-masthead-title" className="hero-title">
            {BRAND_INFO.name}
          </h1>
          <p className="hero-subtitle">
            {BRAND_INFO.subtitle} — {BRAND_INFO.tagline}
          </p>
          <p className="hero-story">{BRAND_INFO.storyLead}</p>

          <div className="hero-cta-row">
            <button
              type="button"
              className="btn-primary"
              onClick={onExploreStage}
            >
              Explore La Tavola in 3D
            </button>
            <button
              type="button"
              className="btn-terracotta"
              onClick={onJumpToReserve}
            >
              Reserve a Table
            </button>
            <a href="#la-carta" className="btn-ghost">
              Read La Carta
            </a>
          </div>
        </div>

        <aside
          className="hero-colophon-card"
          aria-label="Service hours and tonight's cellar note"
        >
          <div className="hero-colophon-top">
            <div>
              <div className="hero-colophon-label">Cucina &amp; Cantina Colophon</div>
              <div className="hero-colophon-heading">Daily Table Service</div>
            </div>
            <ColophonSeal />
          </div>

          <dl className="hero-hours-list">
            <div className="hero-hours-item">
              <dt>Pranzo · Lunch</dt>
              <dd>{BRAND_INFO.lunchHours}</dd>
            </div>
            <div className="hero-hours-item">
              <dt>Cena · Dinner</dt>
              <dd>{BRAND_INFO.dinnerHours}</dd>
            </div>
            <div className="hero-hours-item">
              <dt>Address</dt>
              <dd>{BRAND_INFO.address}</dd>
            </div>
            <div className="hero-hours-item">
              <dt>Riposo</dt>
              <dd>{BRAND_INFO.closedDay}</dd>
            </div>
          </dl>

          <p className="hero-cellar-note">{BRAND_INFO.cellarNote}</p>

          <div className="hero-featured-jump">
            <div className="hero-featured-meta">
              <span className="hero-featured-kicker">Featured on the 3D Table</span>
              <span className="hero-featured-name">Tagliatelle al Tartufo Nero</span>
            </div>
            <button
              type="button"
              className="btn-inspect-3d"
              onClick={() => onInspectFeaturedDish('tagliatelle-al-tartufo')}
            >
              Inspect in 3D
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
