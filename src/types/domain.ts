export type MenuCourseId = 'antipasti' | 'primi' | 'secondi' | 'dolci' | 'vini';

export type DietaryTag = 'vegetarian' | 'gluten-free' | 'house-made-pasta';

export type MenuFilterTag = DietaryTag | '3d-featured';

export type PrintEraId = 'belle-epoque' | 'art-deco' | 'mid-century';

export type Dish3DId =
  | 'tagliatelle-al-tartufo'
  | 'pizza-margherita'
  | 'tiramisu-della-casa'
  | 'espresso-cannolo';

export type LightingPresetId = 'daylight' | 'candlelight';

export type SeatingAreaId = 'main-dining' | 'cantina' | 'terrace' | 'chefs-counter';

export type StageRenderStatus =
  | 'initializing'
  | 'active'
  | 'context-lost'
  | 'webgl-unavailable';

export interface BrandInfo {
  name: string;
  subtitle: string;
  establishedYear: number;
  tagline: string;
  storyLead: string;
  heritageNote: string;
  address: string;
  neighborhood: string;
  phone: string;
  email: string;
  lunchHours: string;
  dinnerHours: string;
  closedDay: string;
  cellarNote: string;
  dressNote: string;
}

export interface MenuCourseFolio {
  id: MenuCourseId;
  italianTitle: string;
  englishSubtitle: string;
  romanNumeral: string;
  courseNote: string;
  vignetteMotif: 'olive' | 'wheat' | 'rosemary' | 'espresso' | 'amphora';
}

export interface MenuItem {
  id: string;
  name: string;
  regionalTag: string;
  course: MenuCourseId;
  description: string;
  priceCents: number; // Integer cents ONLY (e.g., 2800 => $28)
  dietary: readonly DietaryTag[];
  dish3dId?: Dish3DId;
  pairingNote?: string;
}

export interface PrintEraEdition {
  id: PrintEraId;
  eraYears: string;
  label: string;
  shortLabel: string;
  curatorialTitle: string;
  curatorialNote: string;
  historicalReference: string;
  priceLayout: 'dotted-leader' | 'columnar-rule';
}

export interface DishHotspotSpec {
  id: string;
  label: string;
  italianTerm: string;
  provenance: string;
  preparationNote: string;
  position: readonly [number, number, number]; // Local dish-group coordinates
}

export interface Dish3DMetadata {
  id: Dish3DId;
  menuItemId: string;
  title: string;
  italianSubtitle: string;
  courseLabel: string;
  platingSummary: string;
  tablewareNote: string;
  cameraPosition: readonly [number, number, number];
  cameraTarget: readonly [number, number, number];
  hotspots: readonly DishHotspotSpec[]; // Exactly 3 curated hotspots per dish
}

export interface MenuFilterState {
  course: MenuCourseId | 'all';
  tags: readonly MenuFilterTag[];
  query: string;
}

export interface TastingFolioEntry {
  itemId: string;
  quantity: number; // Clamped integer 1..20
}

export interface TastingFolioLineItem {
  item: MenuItem;
  quantity: number;
  lineTotalCents: number;
}

export interface TastingFolioSummary {
  lineItems: TastingFolioLineItem[];
  totalItemCount: number;
  subtotalCents: number;
  formattedSubtotal: string;
}

export interface ReservationDraft {
  date: string;        // YYYY-MM-DD
  timeSlot: string;    // HH:MM from RESERVATION_TIME_SLOTS
  partySize: number;   // 1..10
  seatingArea: SeatingAreaId;
  guestName: string;
  guestEmail: string;
  dietaryNotes: string;
}

export type ReservationFieldErrors = Partial<Record<keyof ReservationDraft, string>>;

export interface ReservationValidationResult {
  valid: boolean;
  errors: ReservationFieldErrors;
}

export interface ConfirmedReservation extends ReservationDraft {
  referenceCode: string; // Deterministic BV-1958-XXXX
  confirmedAt: string;   // ISO timestamp
}

export interface StageDiagnostics {
  status: StageRenderStatus;
  activeDishId: Dish3DId;
  lightingPreset: LightingPresetId;
  turntableEnabled: boolean;
  reducedMotion: boolean;
  azimuthDeg: number;
  polarDeg: number;
  distance: number;
  dpr: number;
  geometries: number;
  textures: number;
  triangles: number;
  errorMessage: string | null;
}
