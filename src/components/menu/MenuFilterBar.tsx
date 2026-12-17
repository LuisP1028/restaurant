import { MENU_COURSES } from '../../data/menuCatalog';
import { hasActiveFilters } from '../../domain/menuFilter';
import type {
  MenuCourseId,
  MenuFilterState,
  MenuFilterTag,
} from '../../types/domain';

export interface MenuFilterBarProps {
  filter: MenuFilterState;
  totalCount: number;
  filteredCount: number;
  onSelectCourse: (course: MenuCourseId | 'all') => void;
  onToggleTag: (tag: MenuFilterTag) => void;
  onQueryChange: (query: string) => void;
  onClearFilters: () => void;
}

const FILTER_TAGS: ReadonlyArray<{ id: MenuFilterTag; label: string }> = [
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'gluten-free', label: 'Gluten-Free' },
  { id: 'house-made-pasta', label: 'House-Made Pasta' },
  { id: '3d-featured', label: '3D Featured' },
];

export function MenuFilterBar({
  filter,
  totalCount,
  filteredCount,
  onSelectCourse,
  onToggleTag,
  onQueryChange,
  onClearFilters,
}: MenuFilterBarProps) {
  const filtersActive = hasActiveFilters(filter);

  return (
    <div className="menu-filter-bar">
      <div
        className="course-tabs"
        role="tablist"
        aria-label="Filter menu by course folio"
      >
        <button
          type="button"
          role="tab"
          aria-selected={filter.course === 'all'}
          className={`course-tab${filter.course === 'all' ? ' is-active' : ''}`}
          onClick={() => onSelectCourse('all')}
        >
          All Folios
        </button>
        {MENU_COURSES.map((course) => {
          const isSelected = filter.course === course.id;
          return (
            <button
              key={course.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`course-tab${isSelected ? ' is-active' : ''}`}
              onClick={() => onSelectCourse(course.id)}
            >
              {course.romanNumeral} · {course.italianTitle}
            </button>
          );
        })}
      </div>

      <div className="filter-controls-row">
        <div className="dietary-pills" role="group" aria-label="Dietary and 3D filters">
          {FILTER_TAGS.map((tag) => {
            const isActive = filter.tags.includes(tag.id);
            const is3d = tag.id === '3d-featured';
            return (
              <button
                key={tag.id}
                type="button"
                aria-pressed={isActive}
                className={`filter-pill${is3d ? ' filter-pill--3d' : ''}${isActive ? ' is-active' : ''}`}
                onClick={() => onToggleTag(tag.id)}
              >
                {tag.label}
              </button>
            );
          })}
        </div>

        <div className="menu-search-wrap">
          <label htmlFor="menu-search-input" className="sr-only">
            Search La Carta dishes, ingredients, or regions
          </label>
          <input
            id="menu-search-input"
            type="search"
            className="menu-search-input"
            value={filter.query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search dishes, ingredients, or regions…"
          />
          {filter.query.length > 0 && (
            <button
              type="button"
              className="menu-search-clear"
              aria-label="Clear search query"
              onClick={() => onQueryChange('')}
            >
              ×
            </button>
          )}
        </div>
      </div>

      <div className="menu-filter-summary" aria-live="polite">
        <span>
          Showing <strong>{filteredCount}</strong> of {totalCount} dishes in La Carta
        </span>
        {filtersActive && (
          <button
            type="button"
            className="btn-ghost"
            onClick={onClearFilters}
          >
            Clear Filters
          </button>
        )}
      </div>
    </div>
  );
}
