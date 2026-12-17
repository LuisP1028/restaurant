import type { PrintEraEdition, PrintEraId } from '../types/domain';

export const PRINT_EDITIONS: readonly PrintEraEdition[] = [
  {
    id: 'belle-epoque',
    eraYears: '1880s',
    label: '1880s Belle Époque Engraved',
    shortLabel: '1880s Engraved',
    curatorialTitle: 'Gilded Age Copperplate Bill of Fare',
    curatorialNote:
      'Honors 1880s Gilded Age copperplate bills of fare—symmetrical Didot titling, double hairline brass rules, engraved acanthus corners, and classic dot-leader pricing.',
    historicalReference:
      'Inspired by Delmonico’s & grand American railway hotel banquet folios (1875–1895).',
    priceLayout: 'dotted-leader',
  },
  {
    id: 'art-deco',
    eraYears: '1930s',
    label: '1930s Art Deco Supper Club',
    shortLabel: '1930s Art Deco',
    curatorialTitle: 'Cosmopolitan Supper-Club Broadsheet',
    curatorialNote:
      'Inspired by 1930s Manhattan supper-club and ocean-liner menus—stepped ziggurat frames, gilded espresso cartouches, geometric sunburst dividers, and columnar price rails.',
    historicalReference:
      'Inspired by Jazz-Age dining saloons & streamline moderne typographic menus (1928–1939).',
    priceLayout: 'columnar-rule',
  },
  {
    id: 'mid-century',
    eraYears: '1958',
    label: '1958 Mid-Century Trattoria Woodblock',
    shortLabel: '1958 Woodblock',
    curatorialTitle: 'Est. 1958 Two-Plate Letterpress Folio',
    curatorialNote:
      'Celebrates 1958 postwar Italian-American trattoria woodblock craft—heavy inked frames, two-plate terracotta spot stamps, hand-cut culinary vignettes, and tactile letterpress serif.',
    historicalReference:
      'Inspired by postwar American neighborhood trattoria letterpress & linocut menus (1950–1968).',
    priceLayout: 'dotted-leader',
  },
] as const;

export const PRINT_EDITION_BY_ID: Record<PrintEraId, PrintEraEdition> = {
  'belle-epoque': PRINT_EDITIONS[0],
  'art-deco': PRINT_EDITIONS[1],
  'mid-century': PRINT_EDITIONS[2],
};
