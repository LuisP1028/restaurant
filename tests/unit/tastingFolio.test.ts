import { createElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MENU_ITEM_BY_ID, MENU_ITEMS } from '../../src/data/menuCatalog';
import { formatUsdCents } from '../../src/domain/currency';
import {
  addFolioItem,
  computeFolioSummary,
  MAX_ITEM_QUANTITY,
  setFolioItemQuantity,
} from '../../src/domain/tastingFolio';
import {
  parseTastingFolioEnvelope,
  STORAGE_KEYS,
} from '../../src/storage/schemas';
import { readValidatedStorage } from '../../src/storage/storageClient';
import { useTastingFolio } from '../../src/hooks/useTastingFolio';
import { TastingFolioDrawer } from '../../src/components/folio/TastingFolioDrawer';

const VALID_IDS = new Set(MENU_ITEMS.map((item) => item.id));

function FolioDrawerHarness() {
  const folio = useTastingFolio();
  return createElement(
    'div',
    null,
    createElement(
      'button',
      {
        type: 'button',
        onClick: () => folio.addItem('tagliatelle-al-tartufo'),
      },
      'Add Tagliatelle',
    ),
    createElement(
      'button',
      {
        type: 'button',
        onClick: () => folio.addItem('tiramisu-della-casa'),
      },
      'Add Tiramisu',
    ),
    createElement(TastingFolioDrawer, {
      isOpen: true,
      summary: folio.summary,
      storageAvailable: folio.storageAvailable,
      storageNotice: folio.storageNotice,
      undoSnapshot: folio.undoSnapshot,
      onClose: vi.fn(),
      onSetQuantity: folio.setQuantity,
      onRemoveItem: folio.removeItem,
      onConfirmClearAll: folio.clearAllConfirmed,
      onUndoClear: folio.undoClear,
      onDismissUndo: folio.dismissUndo,
      onProceedToReserve: vi.fn(),
    }),
  );
}

describe('Evening Tasting Folio pricing, storage validation & Chianti Clear/Undo guard', () => {
  it('computes exact integer-cent totals and clamps quantities cleanly', () => {
    expect(formatUsdCents(0)).toBe('$0');
    expect(formatUsdCents(3400)).toBe('$34');
    expect(formatUsdCents(1650)).toBe('$16.50');

    let entries = addFolioItem([], 'tagliatelle-al-tartufo'); // 3400
    entries = addFolioItem(entries, 'suppli-al-telefono'); // 1650
    entries = setFolioItemQuantity(entries, 'tagliatelle-al-tartufo', 2); // 6800
    const summary = computeFolioSummary(entries, MENU_ITEM_BY_ID);

    expect(summary.totalItemCount).toBe(3);
    expect(summary.subtotalCents).toBe(8450);
    expect(summary.formattedSubtotal).toBe('$84.50');

    const clamped = setFolioItemQuantity(entries, 'suppli-al-telefono', 999);
    expect(clamped.find((e) => e.itemId === 'suppli-al-telefono')?.quantity).toBe(
      MAX_ITEM_QUANTITY,
    );

    const removed = setFolioItemQuantity(clamped, 'suppli-al-telefono', 0);
    expect(removed.find((e) => e.itemId === 'suppli-al-telefono')).toBeUndefined();
  });

  it('sanitizes unknown IDs, duplicate entries, negative quantities, and corrupt JSON safely', () => {
    const parsed = parseTastingFolioEnvelope(
      {
        version: 1,
        updatedAt: '2026-12-17T00:00:00.000Z',
        data: [
          { itemId: 'tagliatelle-al-tartufo', quantity: 2 },
          { itemId: 'tagliatelle-al-tartufo', quantity: 3 },
          { itemId: 'unknown-ghost-dish', quantity: 4 },
          { itemId: 'pizza-margherita', quantity: -2 },
          { itemId: 'tiramisu-della-casa', quantity: 45 },
        ],
      },
      VALID_IDS,
    );

    expect(parsed).toEqual([
      { itemId: 'tagliatelle-al-tartufo', quantity: 5 },
      { itemId: 'tiramisu-della-casa', quantity: MAX_ITEM_QUANTITY },
    ]);

    window.localStorage.setItem(STORAGE_KEYS.tastingFolio, '{broken json');
    const badJson = readValidatedStorage(
      STORAGE_KEYS.tastingFolio,
      (raw) => parseTastingFolioEnvelope(raw, VALID_IDS),
      [],
    );
    expect(badJson.value).toEqual([]);
    expect(badJson.corruptedDetected).toBe(true);
    expect(window.localStorage.getItem(STORAGE_KEYS.tastingFolio)).toBeNull();

    window.localStorage.setItem(
      STORAGE_KEYS.tastingFolio,
      JSON.stringify({ version: 2, updatedAt: '2026-12-17', data: [] }),
    );
    const badVersion = readValidatedStorage(
      STORAGE_KEYS.tastingFolio,
      (raw) => parseTastingFolioEnvelope(raw, VALID_IDS),
      [],
    );
    expect(badVersion.value).toEqual([]);
    expect(badVersion.corruptedDetected).toBe(true);
  });

  it('persists folio selections across remount, guards Clear All with confirmation, and supports Undo Clear', async () => {
    const user = userEvent.setup();
    const first = render(createElement(FolioDrawerHarness));

    await user.click(screen.getByRole('button', { name: 'Add Tagliatelle' }));
    await user.click(screen.getByRole('button', { name: 'Add Tiramisu' }));

    expect(screen.getByTestId('folio-subtotal')).toHaveTextContent('$49');

    // Simulate reload via unmount + fresh mount
    first.unmount();
    render(createElement(FolioDrawerHarness));
    expect(screen.getByTestId('folio-subtotal')).toHaveTextContent('$49');

    // Guarded Clear All: clicking Clear All must NOT clear immediately
    await user.click(screen.getByRole('button', { name: 'Clear All' }));
    expect(
      screen.getByRole('alertdialog', { name: /Confirm clearing tasting folio/i }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('folio-subtotal')).toHaveTextContent('$49');

    // Keep Selections aborts clear
    await user.click(screen.getByRole('button', { name: 'Keep Selections' }));
    expect(screen.getByTestId('folio-subtotal')).toHaveTextContent('$49');

    // Confirm Clear empties folio and exposes Undo Clear
    await user.click(screen.getByRole('button', { name: 'Clear All' }));
    await user.click(screen.getByRole('button', { name: 'Confirm Clear' }));
    expect(screen.getByTestId('folio-subtotal')).toHaveTextContent('$0');
    expect(screen.getByRole('button', { name: 'Undo Clear' })).toBeInTheDocument();

    // Undo Clear restores exact prior selections
    await user.click(screen.getByRole('button', { name: 'Undo Clear' }));
    expect(screen.getByTestId('folio-subtotal')).toHaveTextContent('$49');
  });
});
