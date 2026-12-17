import { createElement, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MENU_COURSES, MENU_ITEMS } from '../../src/data/menuCatalog';
import { PRINT_EDITION_BY_ID, PRINT_EDITIONS } from '../../src/data/printEditions';
import {
  DEFAULT_MENU_FILTER,
  filterMenuItems,
  groupItemsByCourse,
  hasActiveFilters,
} from '../../src/domain/menuFilter';
import { MenuFilterBar } from '../../src/components/menu/MenuFilterBar';
import { MenuItemRow } from '../../src/components/menu/MenuItemRow';
import { PrintStyleSwitcher } from '../../src/components/menu/PrintStyleSwitcher';
import type { MenuFilterState, PrintEraId } from '../../src/types/domain';

function InteractiveMenuHarness() {
  const [printEra, setPrintEra] = useState<PrintEraId>('mid-century');
  const [filter, setFilter] = useState<MenuFilterState>(DEFAULT_MENU_FILTER);
  const filtered = filterMenuItems(MENU_ITEMS, filter);

  return createElement(
    'section',
    { id: 'la-carta', 'data-print-era': printEra },
    createElement(PrintStyleSwitcher, {
      activeEra: printEra,
      onSelectEra: setPrintEra,
    }),
    createElement(MenuFilterBar, {
      filter,
      totalCount: MENU_ITEMS.length,
      filteredCount: filtered.length,
      onSelectCourse: (course) => setFilter((prev) => ({ ...prev, course })),
      onToggleTag: (tag) =>
        setFilter((prev) => ({
          ...prev,
          tags: prev.tags.includes(tag)
            ? prev.tags.filter((t) => t !== tag)
            : [...prev.tags, tag],
        })),
      onQueryChange: (query) => setFilter((prev) => ({ ...prev, query })),
      onClearFilters: () => setFilter(DEFAULT_MENU_FILTER),
    }),
    filtered.length === 0
      ? createElement(
          'div',
          { role: 'status' },
          createElement('p', null, 'No dishes match your current filters'),
          createElement(
            'button',
            {
              type: 'button',
              onClick: () => setFilter(DEFAULT_MENU_FILTER),
            },
            'Clear All Filters',
          ),
        )
      : filtered.map((item) =>
          createElement(MenuItemRow, {
            key: item.id,
            item,
            quantityInFolio: 0,
            highlighted: false,
            onAddToFolio: vi.fn(),
            onInspectIn3D: vi.fn(),
          }),
        ),
  );
}

describe('La Carta catalog, filtering & Historical Print Style Switcher', () => {
  it('ships all 5 authentic Italian folios and 24 curated dishes with 4 linked 3D dishes', () => {
    expect(MENU_COURSES).toHaveLength(5);
    expect(MENU_ITEMS).toHaveLength(24);
    expect(PRINT_EDITIONS).toHaveLength(3);

    const featured3d = filterMenuItems(MENU_ITEMS, {
      course: 'all',
      tags: ['3d-featured'],
      query: '',
    });
    expect(featured3d.map((i) => i.dish3dId)).toEqual([
      'tagliatelle-al-tartufo',
      'pizza-margherita',
      'tiramisu-della-casa',
      'espresso-cannolo',
    ]);

    const grouped = groupItemsByCourse(MENU_ITEMS, MENU_COURSES);
    expect(grouped).toHaveLength(5);
    expect(grouped.reduce((sum, g) => sum + g.items.length, 0)).toBe(24);
  });

  it('filters accurately by course, combined dietary tags, and case-insensitive search', () => {
    const pastaVeg = filterMenuItems(MENU_ITEMS, {
      course: 'primi',
      tags: ['vegetarian', 'house-made-pasta'],
      query: '',
    });
    expect(pastaVeg.length).toBeGreaterThanOrEqual(2);
    expect(
      pastaVeg.every(
        (item) =>
          item.course === 'primi' &&
          item.dietary.includes('vegetarian') &&
          item.dietary.includes('house-made-pasta'),
      ),
    ).toBe(true);

    const byRegion = filterMenuItems(MENU_ITEMS, {
      course: 'all',
      tags: [],
      query: '  SICILIA  ',
    });
    expect(byRegion.length).toBeGreaterThanOrEqual(3);
    expect(hasActiveFilters({ course: 'all', tags: [], query: 'sicilia' })).toBe(
      true,
    );
    expect(hasActiveFilters(DEFAULT_MENU_FILTER)).toBe(false);
  });

  it('renders empty state for unmatched searches and recovers full catalog via Clear Filters', async () => {
    const user = userEvent.setup();
    render(createElement(InteractiveMenuHarness));

    expect(screen.getByText(/Tagliatelle al Tartufo Nero/i)).toBeInTheDocument();

    const searchInput = screen.getByRole('searchbox');
    await user.type(searchInput, 'zzzz-not-on-menu');

    expect(
      screen.getByText(/No dishes match your current filters/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Tagliatelle al Tartufo Nero/i),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Clear All Filters/i }));

    expect(screen.getByText(/Tagliatelle al Tartufo Nero/i)).toBeInTheDocument();
    expect(screen.getByText(/dishes in La Carta/i)).toHaveTextContent(
      'Showing 24 of 24 dishes in La Carta',
    );
  });

  it('switches across all 3 Historical Print Style Switcher editions and updates data-print-era + curatorial note', async () => {
    const user = userEvent.setup();
    const { container } = render(createElement(InteractiveMenuHarness));
    const section = container.querySelector('#la-carta');

    expect(section).toHaveAttribute('data-print-era', 'mid-century');
    expect(
      screen.getByText(
        new RegExp(PRINT_EDITION_BY_ID['mid-century'].curatorialTitle, 'i'),
      ),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /1880s Belle Époque Engraved/i }),
    );
    expect(section).toHaveAttribute('data-print-era', 'belle-epoque');
    expect(
      screen.getByText(
        new RegExp(PRINT_EDITION_BY_ID['belle-epoque'].curatorialTitle, 'i'),
      ),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /1930s Art Deco Supper Club/i }),
    );
    expect(section).toHaveAttribute('data-print-era', 'art-deco');
    expect(
      screen.getByText(
        new RegExp(PRINT_EDITION_BY_ID['art-deco'].curatorialTitle, 'i'),
      ),
    ).toBeInTheDocument();
  });
});
