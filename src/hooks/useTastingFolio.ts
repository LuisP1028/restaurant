import { useCallback, useMemo, useState } from 'react';
import { MENU_ITEM_BY_ID, MENU_ITEMS } from '../data/menuCatalog';
import {
  addFolioItem,
  computeFolioSummary,
  removeFolioItem,
  setFolioItemQuantity,
} from '../domain/tastingFolio';
import {
  parseTastingFolioEnvelope,
  STORAGE_KEYS,
} from '../storage/schemas';
import {
  readValidatedStorage,
  writeValidatedStorage,
} from '../storage/storageClient';
import type {
  TastingFolioEntry,
  TastingFolioSummary,
} from '../types/domain';

const VALID_ITEM_IDS: ReadonlySet<string> = new Set(
  MENU_ITEMS.map((item) => item.id),
);

export interface UseTastingFolioResult {
  entries: readonly TastingFolioEntry[];
  summary: TastingFolioSummary;
  storageAvailable: boolean;
  storageNotice: string | null;
  undoSnapshot: readonly TastingFolioEntry[] | null;
  addItem: (itemId: string) => void;
  setQuantity: (itemId: string, quantity: number) => void;
  removeItem: (itemId: string) => void;
  clearAllConfirmed: () => void;
  undoClear: () => void;
  dismissUndo: () => void;
  getItemQuantity: (itemId: string) => number;
}

export function useTastingFolio(): UseTastingFolioResult {
  const initialRead = useMemo(
    () =>
      readValidatedStorage<TastingFolioEntry[]>(
        STORAGE_KEYS.tastingFolio,
        (raw) => parseTastingFolioEnvelope(raw, VALID_ITEM_IDS),
        [],
      ),
    [],
  );

  const [entries, setEntries] = useState<TastingFolioEntry[]>(initialRead.value);
  const [undoSnapshot, setUndoSnapshot] = useState<TastingFolioEntry[] | null>(
    null,
  );
  const [storageNotice, setStorageNotice] = useState<string | null>(() =>
    initialRead.corruptedDetected
      ? 'Previous browser tasting selections could not be verified and were reset cleanly.'
      : null,
  );

  const persistEntries = useCallback((next: TastingFolioEntry[]) => {
    const write = writeValidatedStorage(STORAGE_KEYS.tastingFolio, next);
    if (!write.ok) {
      setStorageNotice(
        'Selections are kept for this session, though browser storage could not be updated.',
      );
    } else {
      setStorageNotice(null);
    }
  }, []);

  const addItem = useCallback(
    (itemId: string) => {
      if (!MENU_ITEM_BY_ID.has(itemId)) {
        return;
      }
      setUndoSnapshot(null);
      setEntries((prev) => {
        const next = addFolioItem(prev, itemId);
        persistEntries(next);
        return next;
      });
    },
    [persistEntries],
  );

  const setQuantity = useCallback(
    (itemId: string, quantity: number) => {
      setUndoSnapshot(null);
      setEntries((prev) => {
        const next = setFolioItemQuantity(prev, itemId, quantity);
        persistEntries(next);
        return next;
      });
    },
    [persistEntries],
  );

  const removeItem = useCallback(
    (itemId: string) => {
      setUndoSnapshot(null);
      setEntries((prev) => {
        const next = removeFolioItem(prev, itemId);
        persistEntries(next);
        return next;
      });
    },
    [persistEntries],
  );

  const clearAllConfirmed = useCallback(() => {
    setEntries((prev) => {
      if (prev.length > 0) {
        setUndoSnapshot(prev);
      }
      const next: TastingFolioEntry[] = [];
      persistEntries(next);
      return next;
    });
  }, [persistEntries]);

  const undoClear = useCallback(() => {
    if (!undoSnapshot || undoSnapshot.length === 0) {
      return;
    }
    const restored = [...undoSnapshot];
    setEntries(restored);
    setUndoSnapshot(null);
    persistEntries(restored);
  }, [persistEntries, undoSnapshot]);

  const dismissUndo = useCallback(() => {
    setUndoSnapshot(null);
  }, []);

  const summary = useMemo(
    () => computeFolioSummary(entries, MENU_ITEM_BY_ID),
    [entries],
  );

  const quantityMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of entries) {
      map.set(entry.itemId, entry.quantity);
    }
    return map;
  }, [entries]);

  const getItemQuantity = useCallback(
    (itemId: string) => quantityMap.get(itemId) ?? 0,
    [quantityMap],
  );

  return {
    entries,
    summary,
    storageAvailable: initialRead.storageAvailable,
    storageNotice,
    undoSnapshot,
    addItem,
    setQuantity,
    removeItem,
    clearAllConfirmed,
    undoClear,
    dismissUndo,
    getItemQuantity,
  };
}
