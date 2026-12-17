import type {
  ConfirmedReservation,
  ReservationDraft,
  ReservationFieldErrors,
  ReservationValidationResult,
  SeatingAreaId,
} from '../types/domain';

export interface ReservationTimeSlotOption {
  value: string;
  label: string;
  service: 'Lunch' | 'Dinner';
}

export interface SeatingAreaOption {
  id: SeatingAreaId;
  label: string;
  detail: string;
}

export const RESERVATION_TIME_SLOTS: readonly ReservationTimeSlotOption[] = [
  { value: '12:00', label: '12:00 PM', service: 'Lunch' },
  { value: '12:30', label: '12:30 PM', service: 'Lunch' },
  { value: '13:00', label: '1:00 PM', service: 'Lunch' },
  { value: '13:30', label: '1:30 PM', service: 'Lunch' },
  { value: '17:30', label: '5:30 PM', service: 'Dinner' },
  { value: '18:00', label: '6:00 PM', service: 'Dinner' },
  { value: '18:30', label: '6:30 PM', service: 'Dinner' },
  { value: '19:00', label: '7:00 PM', service: 'Dinner' },
  { value: '19:30', label: '7:30 PM', service: 'Dinner' },
  { value: '20:00', label: '8:00 PM', service: 'Dinner' },
  { value: '20:30', label: '8:30 PM', service: 'Dinner' },
  { value: '21:00', label: '9:00 PM', service: 'Dinner' },
] as const;

export const SEATING_AREAS: readonly SeatingAreaOption[] = [
  {
    id: 'main-dining',
    label: 'Main Dining Room',
    detail: 'White linen tables beneath arched fresco mirrors & warm brass sconces.',
  },
  {
    id: 'cantina',
    label: 'Candlelit Cantina',
    detail: 'Intimate vaulted brick cellar tables framed by Barolo & Brunello racks.',
  },
  {
    id: 'terrace',
    label: 'Courtyard Terrace',
    detail: 'Heated terracotta garden tables sheltered by potted olive & lemon trees.',
  },
  {
    id: 'chefs-counter',
    label: 'Chef’s Pasta Counter',
    detail: 'Front-row marble stools overlooking the beechwood pasta bench & brick oven.',
  },
] as const;

export const VALID_TIME_SLOT_SET: ReadonlySet<string> = new Set(
  RESERVATION_TIME_SLOTS.map((slot) => slot.value),
);

export const VALID_SEATING_AREA_SET: ReadonlySet<SeatingAreaId> = new Set(
  SEATING_AREAS.map((area) => area.id),
);

export const MAX_PARTY_SIZE = 10;
export const MIN_PARTY_SIZE = 1;
export const MAX_BOOKING_HORIZON_DAYS = 90;
export const MAX_DIETARY_NOTES_LENGTH = 240;

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 unambiguous chars

/**
 * Single source of truth for local YYYY-MM-DD formatting.
 * Uses local calendar components to prevent UTC midnight off-by-one shifts.
 */
export function formatLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseLocalIsoDate(value: string): Date | null {
  const match = ISO_DATE_PATTERN.exec(value.trim());
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const candidate = new Date(year, month - 1, day);

  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month - 1 ||
    candidate.getDate() !== day
  ) {
    return null;
  }

  return candidate;
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addLocalDays(date: Date, days: number): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + days,
  );
}

export function createInitialReservationDraft(
  now: Date = new Date(),
): ReservationDraft {
  return {
    date: formatLocalIsoDate(addLocalDays(now, 1)),
    timeSlot: '19:30',
    partySize: 2,
    seatingArea: 'main-dining',
    guestName: '',
    guestEmail: '',
    dietaryNotes: '',
  };
}

export function validateReservationDraft(
  draft: ReservationDraft,
  now: Date = new Date(),
): ReservationValidationResult {
  const errors: ReservationFieldErrors = {};
  const today = startOfLocalDay(now);
  const maxDate = addLocalDays(today, MAX_BOOKING_HORIZON_DAYS);

  const parsedDate = parseLocalIsoDate(draft.date);
  if (!draft.date.trim()) {
    errors.date =
      'Please choose a dining date (YYYY-MM-DD) between today and 90 days ahead.';
  } else if (!parsedDate) {
    errors.date =
      'The selected date is not a valid calendar date. Choose a date using the picker.';
  } else if (parsedDate.getTime() < today.getTime()) {
    errors.date = `This date is in the past. Please choose ${formatLocalIsoDate(today)} or a future date.`;
  } else if (parsedDate.getTime() > maxDate.getTime()) {
    errors.date = `Reservations open up to ${MAX_BOOKING_HORIZON_DAYS} days ahead. Choose a date on or before ${formatLocalIsoDate(maxDate)}.`;
  }

  if (!VALID_TIME_SLOT_SET.has(draft.timeSlot)) {
    errors.timeSlot =
      'Please choose one of our Lunch (12:00–13:30) or Dinner (17:30–21:00) seating times.';
  }

  if (
    !Number.isInteger(draft.partySize) ||
    draft.partySize < MIN_PARTY_SIZE ||
    draft.partySize > MAX_PARTY_SIZE
  ) {
    errors.partySize = `Party size must be between ${MIN_PARTY_SIZE} and ${MAX_PARTY_SIZE} guests. For larger banquets, call (415) 555-1958.`;
  }

  if (!VALID_SEATING_AREA_SET.has(draft.seatingArea)) {
    errors.seatingArea =
      'Please select a valid dining room zone (Main Dining, Cantina, Terrace, or Chef’s Counter).';
  }

  const trimmedName = draft.guestName.trim();
  if (trimmedName.length < 2) {
    errors.guestName =
      'Please enter your full name (at least 2 characters) so our host stand can greet your party.';
  } else if (trimmedName.length > 80) {
    errors.guestName =
      'Guest name must be 80 characters or fewer. Please shorten the name on the booking.';
  }

  const trimmedEmail = draft.guestEmail.trim();
  if (!trimmedEmail) {
    errors.guestEmail =
      'Please enter your email address (e.g. guest@example.com) to receive your booking reference.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.guestEmail =
      'Please enter a valid email address such as guest@example.com so we can hold your reservation.';
  }

  if (draft.dietaryNotes.length > MAX_DIETARY_NOTES_LENGTH) {
    errors.dietaryNotes = `Dietary notes must be ${MAX_DIETARY_NOTES_LENGTH} characters or fewer (currently ${draft.dietaryNotes.length}).`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Deterministic FNV-1a 32-bit hash mapped onto 4 unambiguous Base32 chars.
 */
export function generateReservationCode(draft: ReservationDraft): string {
  const key = [
    draft.date.trim(),
    draft.timeSlot.trim(),
    String(draft.partySize),
    draft.seatingArea,
    draft.guestEmail.trim().toLowerCase(),
  ].join('|');

  let hash = 0x811c9dc5;
  for (let i = 0; i < key.length; i += 1) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }

  let suffix = '';
  let value = hash;
  for (let i = 0; i < 4; i += 1) {
    const idx = value & 31;
    suffix += CODE_ALPHABET[idx];
    value = value >>> 5;
  }

  return `BV-1958-${suffix}`;
}

export function confirmReservation(
  draft: ReservationDraft,
  now: Date = new Date(),
):
  | { ok: true; reservation: ConfirmedReservation }
  | { ok: false; errors: ReservationFieldErrors } {
  const validation = validateReservationDraft(draft, now);
  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }

  const normalizedDraft: ReservationDraft = {
    date: draft.date.trim(),
    timeSlot: draft.timeSlot.trim(),
    partySize: draft.partySize,
    seatingArea: draft.seatingArea,
    guestName: draft.guestName.trim(),
    guestEmail: draft.guestEmail.trim(),
    dietaryNotes: draft.dietaryNotes.trim(),
  };

  return {
    ok: true,
    reservation: {
      ...normalizedDraft,
      referenceCode: generateReservationCode(normalizedDraft),
      confirmedAt: now.toISOString(),
    },
  };
}

export function getSeatingAreaLabel(id: SeatingAreaId): string {
  return SEATING_AREAS.find((area) => area.id === id)?.label ?? id;
}

export function getTimeSlotLabel(slot: string): string {
  return RESERVATION_TIME_SLOTS.find((item) => item.value === slot)?.label ?? slot;
}
