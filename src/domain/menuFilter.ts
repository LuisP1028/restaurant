import type {
  MenuCourseFolio,
  MenuFilterState,
  MenuItem,
} from '../types/domain';

export const DEFAULT_MENU_FILTER: MenuFilterState = {
  course: 'all',
  tags: [],
  query: '',
};

export function normalizeQuery(q: string): string {
  return q.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function matchesMenuFilter(
  item: MenuItem,
  filter: MenuFilterState,
): boolean {
  if (filter.course !== 'all' && item.course !== filter.course) {
    return false;
  }

  for (const tag of filter.tags) {
    if (tag === '3d-featured') {
      if (!item.dish3dId) {
        return false;
      }
    } else if (!item.dietary.includes(tag)) {
      return false;
    }
  }

  const normalized = normalizeQuery(filter.query);
  if (normalized.length > 0) {
    const haystack = [
      item.name,
      item.description,
      item.regionalTag,
      item.pairingNote ?? '',
    ]
      .join(' ')
      .toLowerCase();

    if (!haystack.includes(normalized)) {
      return false;
    }
  }

  return true;
}

export function filterMenuItems(
  items: readonly MenuItem[],
  filter: MenuFilterState,
): MenuItem[] {
  return items.filter((item) => matchesMenuFilter(item, filter));
}

export function groupItemsByCourse(
  items: readonly MenuItem[],
  courses: readonly MenuCourseFolio[],
): Array<{ course: MenuCourseFolio; items: MenuItem[] }> {
  const byCourse = new Map<string, MenuItem[]>();
  for (const item of items) {
    const bucket = byCourse.get(item.course);
    if (bucket) {
      bucket.push(item);
    } else {
      byCourse.set(item.course, [item]);
    }
  }

  const grouped: Array<{ course: MenuCourseFolio; items: MenuItem[] }> = [];
  for (const course of courses) {
    const courseItems = byCourse.get(course.id);
    if (courseItems && courseItems.length > 0) {
      grouped.push({ course, items: courseItems });
    }
  }

  return grouped;
}

export function hasActiveFilters(filter: MenuFilterState): boolean {
  return (
    filter.course !== 'all' ||
    filter.tags.length > 0 ||
    normalizeQuery(filter.query).length > 0
  );
}
