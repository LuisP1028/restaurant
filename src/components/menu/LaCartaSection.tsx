import { useMemo } from 'react';
import { MENU_COURSES, MENU_ITEMS } from '../../data/menuCatalog';
import { PRINT_EDITION_BY_ID } from '../../data/printEditions';
import { filterMenuItems, groupItemsByCourse } from '../../domain/menuFilter';
import type {
  Dish3DId,
  MenuCourseId,
  MenuFilterState,
  MenuFilterTag,
  PrintEraId,
} from '../../types/domain';
import {
  CourseVignette,
  EmptyMenuOrnament,
  EraDivider,
  FolioCorners,
} from '../ornaments/PrintOrnaments';
import { MenuFilterBar } from './MenuFilterBar';
import { MenuItemRow } from './MenuItemRow';
import { PrintStyleSwitcher } from './PrintStyleSwitcher';

export interface LaCartaSectionProps {
  printEra: PrintEraId;
  onSelectPrintEra: (era: PrintEraId) => void;
  filter: MenuFilterState;
  onSelectCourse: (course: MenuCourseId | 'all') => void;
  onToggleTag: (tag: MenuFilterTag) => void;
  onQueryChange: (query: string) => void;
  onClearFilters: () => void;
  getItemQuantity: (itemId: string) => number;
  highlightedItemId: string | null;
  onAddToFolio: (itemId: string) => void;
  onInspectIn3D: (dishId: Dish3DId) => void;
}

export function LaCartaSection({
  printEra,
  onSelectPrintEra,
  filter,
  onSelectCourse,
  onToggleTag,
  onQueryChange,
  onClearFilters,
  getItemQuantity,
  highlightedItemId,
  onAddToFolio,
  onInspectIn3D,
}: LaCartaSectionProps) {
  const edition = PRINT_EDITION_BY_ID[printEra];

  const filteredItems = useMemo(
    () => filterMenuItems(MENU_ITEMS, filter),
    [filter],
  );

  const groupedCourses = useMemo(
    () => groupItemsByCourse(filteredItems, MENU_COURSES),
    [filteredItems],
  );

  return (
    <section
      id="la-carta"
      className="section-band la-carta-section"
      data-print-era={printEra}
      aria-labelledby="la-carta-heading"
    >
      <div className="section-inner">
        <header className="section-header">
          <p className="section-eyebrow">
            Menu Design in America · Graphic Lineage 1850–1985
          </p>
          <h2 id="la-carta-heading" className="section-title">
            La Carta della Sera
          </h2>
          <p className="section-lead">
            Explore five curated Italian folios and switch across three historic
            American culinary print editions—each transforming border geometry,
            typography, ornaments, and price alignment.
          </p>
        </header>

        <PrintStyleSwitcher
          activeEra={printEra}
          onSelectEra={onSelectPrintEra}
        />

        <MenuFilterBar
          filter={filter}
          totalCount={MENU_ITEMS.length}
          filteredCount={filteredItems.length}
          onSelectCourse={onSelectCourse}
          onToggleTag={onToggleTag}
          onQueryChange={onQueryChange}
          onClearFilters={onClearFilters}
        />

        <div className="menu-folio-sheet" data-price-layout={edition.priceLayout}>
          <FolioCorners era={printEra} />

          <div className="menu-folio-header">
            <p className="menu-folio-colophon">
              TRATTORIA BELLAVISTA · EST. 1958 · {edition.eraYears} EDITION
            </p>
            <h3 className="menu-folio-masthead">{edition.curatorialTitle}</h3>
            <EraDivider era={printEra} />
          </div>

          {groupedCourses.length === 0 ? (
            <div className="menu-empty-state" role="status">
              <EmptyMenuOrnament />
              <h3>No dishes match your current filters</h3>
              <p>
                No dishes in La Carta match your active course, dietary tags, or
                search query{filter.query.trim() ? ` (“${filter.query.trim()}”)` : ''}.
              </p>
              <button
                type="button"
                className="btn-primary"
                onClick={onClearFilters}
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="menu-folios-body">
              {groupedCourses.map(({ course, items }) => (
                <div
                  key={course.id}
                  className="menu-course-group"
                  data-course-id={course.id}
                >
                  <div className="menu-course-head">
                    <div className="menu-course-head-text">
                      <p className="menu-course-kicker">
                        Folio {course.romanNumeral} · Est. 1958
                      </p>
                      <h3 className="menu-course-title">{course.italianTitle}</h3>
                      <p className="menu-course-sub">{course.englishSubtitle}</p>
                      <p className="menu-course-note">{course.courseNote}</p>
                    </div>
                    <CourseVignette motif={course.vignetteMotif} />
                  </div>

                  <EraDivider era={printEra} />

                  <div className="menu-course-grid">
                    {items.map((item) => (
                      <MenuItemRow
                        key={item.id}
                        item={item}
                        quantityInFolio={getItemQuantity(item.id)}
                        highlighted={highlightedItemId === item.id}
                        onAddToFolio={onAddToFolio}
                        onInspectIn3D={onInspectIn3D}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          <footer className="menu-folio-footer">
            <EraDivider era={printEra} />
            <p className="menu-folio-colophon">
              {edition.label} — {edition.historicalReference}
            </p>
          </footer>
        </div>
      </div>
    </section>
  );
}
