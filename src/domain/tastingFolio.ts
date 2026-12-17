import type {
  MenuItem,
  TastingFolioEntry,
  TastingFolioLineItem,
  TastingFolioSummary,
} from '../types/domain';
import { formatUsdCents } from './currency';

export const MAX_ITEM_QUANTITY = 20;

export function addFolioItem(
  entries: readonly TastingFolioEntry[],
  itemId: string,
): TastingFolioEntry[] {
  const existingIndex = entries.findIndex((entry) => entry.itemId === itemId);
  if (existingIndex === -1) {
    return [...entries, { itemId, quantity: 1 }];
  }

  return entries.map((entry, index) =>
    index === existingIndex
      ? {
          ...entry,
          quantity: Math.min(MAX_ITEM_QUANTITY, entry.quantity + 1),
        }
      : entry,
  );
}

export function setFolioItemQuantity(
  entries: readonly TastingFolioEntry[],
  itemId: string,
  quantity: number,
): TastingFolioEntry[] {
  if (!Number.isFinite(quantity)) {
    return [...entries];
  }

  const normalized = Math.round(quantity);
  if (normalized <= 0) {
    return removeFolioItem(entries, itemId);
  }

  const clamped = Math.min(MAX_ITEM_QUANTITY, normalized);
  const existingIndex = entries.findIndex((entry) => entry.itemId === itemId);
  if (existingIndex === -1) {
    return [...entries, { itemId, quantity: clamped }];
  }

  return entries.map((entry, index) =>
    index === existingIndex ? { ...entry, quantity: clamped } : entry,
  );
}

export function removeFolioItem(
  entries: readonly TastingFolioEntry[],
  itemId: string,
): TastingFolioEntry[] {
  return entries.filter((entry) => entry.itemId !== itemId);
}

export function computeFolioSummary(
  entries: readonly TastingFolioEntry[],
  itemMap: ReadonlyMap<string, MenuItem>,
): TastingFolioSummary {
  const lineItems: TastingFolioLineItem[] = [];
  let totalItemCount = 0;
  let subtotalCents = 0;

  for (const entry of entries) {
    const item = itemMap.get(entry.itemId);
    if (!item) {
      continue;
    }

    const quantity = Math.min(
      MAX_ITEM_QUANTITY,
      Math.max(1, Math.round(entry.quantity)),
    );
    const lineTotalCents = item.priceCents * quantity;

    lineItems.push({
      item,
      quantity,
      lineTotalCents,
    });

    totalItemCount += quantity;
    subtotalCents += lineTotalCents;
  }

  return {
    lineItems,
    totalItemCount,
    subtotalCents,
    formattedSubtotal: formatUsdCents(subtotalCents),
  };
}
