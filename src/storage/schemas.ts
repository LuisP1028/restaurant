import type {
  ConfirmedReservation,
  PrintEraId,
  SeatingAreaId,
  TastingFolioEntry,
} from '../types/domain';
import { MAX_ITEM_QUANTITY } from '../domain/tastingFolio';
import {
  MAX_DIETARY_NOTES_LENGTH,
  MAX_PARTY_SIZE,
  MIN_PARTY_SIZE,
  VALID_SEATING_AREA_SET,
  VALID_TIME_SLOT_SET,
} from '../domain/reservation';

export const STORAGE_KEYS = {
  tastingFolio: 'bellavista.tastingFolio.v1',
  reservation: 'bellavista.reservation.v1',
  printEra: 'bellavista.printEra.v1',
} as const;

export interface EnvelopeV1<T> {
  version: 1;
  updatedAt: string;
  data: T;
}

const REFERENCE_CODE_PATTERN = /^BV-1958-[A-Z0-9]{4}$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const VALID_PRINT_ERAS: ReadonlySet<PrintEraId> = new Set([
  'belle-epoque',
  'art-deco',
  'mid-century',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isEnvelopeV1(raw: unknown): raw is EnvelopeV1<unknown> {
  if (!isRecord(raw)) {
    return false;
  }
  return raw.version === 1 && typeof raw.updatedAt === 'string' && 'data' in raw;
}

/**
 * Validates and sanitizes a v1 Tasting Folio storage envelope.
 * Decoupled from static catalog import via validItemIds parameter.
 */
export function parseTastingFolioEnvelope(
  raw: unknown,
  validItemIds: ReadonlySet<string>,
): TastingFolioEntry[] | null {
  if (!isEnvelopeV1(raw) || !Array.isArray(raw.data)) {
    return null;
  }

  const merged = new Map<string, number>();

  for (const item of raw.data) {
    if (!isRecord(item)) {
      continue;
    }

    const itemId = item.itemId;
    const rawQty = item.quantity;

    if (typeof itemId !== 'string' || !validItemIds.has(itemId)) {
      continue;
    }

    if (typeof rawQty !== 'number' || !Number.isFinite(rawQty)) {
      continue;
    }

    const rounded = Math.round(rawQty);
    if (rounded <= 0) {
      continue;
    }

    const existing = merged.get(itemId) ?? 0;
    merged.set(itemId, Math.min(MAX_ITEM_QUANTITY, existing + rounded));
  }

  return Array.from(merged.entries()).map(([itemId, quantity]) => ({
    itemId,
    quantity: Math.min(MAX_ITEM_QUANTITY, Math.max(1, quantity)),
  }));
}

/**
 * Validates a v1 ConfirmedReservation storage envelope.
 * Returns null if any required invariant is violated so storage resets cleanly.
 */
export function parseReservationEnvelope(
  raw: unknown,
): ConfirmedReservation | null {
  if (!isEnvelopeV1(raw) || !isRecord(raw.data)) {
    return null;
  }

  const d = raw.data;

  if (
    typeof d.referenceCode !== 'string' ||
    !REFERENCE_CODE_PATTERN.test(d.referenceCode)
  ) {
    return null;
  }

  if (typeof d.confirmedAt !== 'string' || d.confirmedAt.trim().length === 0) {
    return null;
  }

  if (typeof d.date !== 'string' || !ISO_DATE_PATTERN.test(d.date)) {
    return null;
  }

  if (typeof d.timeSlot !== 'string' || !VALID_TIME_SLOT_SET.has(d.timeSlot)) {
    return null;
  }

  if (
    typeof d.partySize !== 'number' ||
    !Number.isInteger(d.partySize) ||
    d.partySize < MIN_PARTY_SIZE ||
    d.partySize > MAX_PARTY_SIZE
  ) {
    return null;
  }

  if (
    typeof d.seatingArea !== 'string' ||
    !VALID_SEATING_AREA_SET.has(d.seatingArea as SeatingAreaId)
  ) {
    return null;
  }

  if (typeof d.guestName !== 'string') {
    return null;
  }
  const trimmedName = d.guestName.trim();
  if (trimmedName.length < 2 || trimmedName.length > 80) {
    return null;
  }

  if (typeof d.guestEmail !== 'string') {
    return null;
  }
  const trimmedEmail = d.guestEmail.trim();
  if (!EMAIL_PATTERN.test(trimmedEmail)) {
    return null;
  }

  if (
    typeof d.dietaryNotes !== 'string' ||
    d.dietaryNotes.length > MAX_DIETARY_NOTES_LENGTH
  ) {
    return null;
  }

  return {
    referenceCode: d.referenceCode,
    confirmedAt: d.confirmedAt,
    date: d.date,
    timeSlot: d.timeSlot,
    partySize: d.partySize,
    seatingArea: d.seatingArea as SeatingAreaId,
    guestName: trimmedName,
    guestEmail: trimmedEmail,
    dietaryNotes: d.dietaryNotes,
  };
}

/**
 * Validates a v1 PrintEraId storage envelope.
 */
export function parsePrintEraEnvelope(raw: unknown): PrintEraId | null {
  if (!isEnvelopeV1(raw) || typeof raw.data !== 'string') {
    return null;
  }

  if (!VALID_PRINT_ERAS.has(raw.data as PrintEraId)) {
    return null;
  }

  return raw.data as PrintEraId;
}
