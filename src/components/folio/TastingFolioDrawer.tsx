import { useEffect, useRef, useState } from 'react';
import { formatUsdCents } from '../../domain/currency';
import { MAX_ITEM_QUANTITY } from '../../domain/tastingFolio';
import type {
  TastingFolioEntry,
  TastingFolioSummary,
} from '../../types/domain';

export interface TastingFolioDrawerProps {
  isOpen: boolean;
  summary: TastingFolioSummary;
  storageAvailable: boolean;
  storageNotice: string | null;
  undoSnapshot: readonly TastingFolioEntry[] | null;
  onClose: () => void;
  onSetQuantity: (itemId: string, quantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  onConfirmClearAll: () => void;
  onUndoClear: () => void;
  onDismissUndo: () => void;
  onProceedToReserve: () => void;
}

export function TastingFolioDrawer({
  isOpen,
  summary,
  storageAvailable,
  storageNotice,
  undoSnapshot,
  onClose,
  onSetQuantity,
  onRemoveItem,
  onConfirmClearAll,
  onUndoClear,
  onDismissUndo,
  onProceedToReserve,
}: TastingFolioDrawerProps) {
  const [confirmingClear, setConfirmingClear] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setConfirmingClear(false);
      return;
    }
    closeButtonRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (summary.lineItems.length === 0) {
      setConfirmingClear(false);
    }
  }, [summary.lineItems.length]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="folio-scrim" onClick={onClose}>
      <aside
        className="folio-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="folio-drawer-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="folio-drawer-header">
          <div>
            <p className="section-eyebrow">Il Tuo Percorso</p>
            <h2 id="folio-drawer-title">Evening Tasting Folio</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="btn-ghost"
            aria-label="Close Evening Tasting Folio"
            onClick={onClose}
          >
            Close ×
          </button>
        </header>

        <div className="folio-drawer-body">
          {storageNotice && (
            <p className="reservation-notice" role="status">
              {storageNotice}
            </p>
          )}

          {undoSnapshot && undoSnapshot.length > 0 && summary.lineItems.length === 0 && (
            <div className="folio-undo-bar" role="status">
              <span>Your Evening Tasting Folio was cleared.</span>
              <div className="chianti-confirm-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={onUndoClear}
                >
                  Undo Clear
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={onDismissUndo}
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {summary.lineItems.length === 0 ? (
            <div className="folio-empty">
              <p>
                Your Evening Tasting Folio is empty. Add courses from{' '}
                <strong>La Carta</strong> or directly from{' '}
                <strong>La Tavola in 3D</strong> to compose your evening order
                preview.
              </p>
            </div>
          ) : (
            <ul className="folio-list">
              {summary.lineItems.map(({ item, quantity, lineTotalCents }) => (
                <li key={item.id} className="folio-line-item">
                  <div className="folio-line-info">
                    <strong>{item.name}</strong>
                    <span className="menu-item-region">
                      {formatUsdCents(item.priceCents)} each ·{' '}
                      <strong>{formatUsdCents(lineTotalCents)}</strong>
                    </span>
                  </div>

                  <div className="folio-qty-controls">
                    <button
                      type="button"
                      className="folio-qty-btn"
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() => onSetQuantity(item.id, quantity - 1)}
                    >
                      −
                    </button>
                    <span
                      className="folio-qty-value"
                      aria-label={`Quantity of ${item.name}`}
                    >
                      {quantity}
                    </span>
                    <button
                      type="button"
                      className="folio-qty-btn"
                      aria-label={`Increase quantity of ${item.name}`}
                      disabled={quantity >= MAX_ITEM_QUANTITY}
                      onClick={() => onSetQuantity(item.id, quantity + 1)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="folio-remove-btn"
                      aria-label={`Remove ${item.name} from folio`}
                      onClick={() => onRemoveItem(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <footer className="folio-drawer-footer">
          <div className="folio-subtotal-row">
            <span>
              Estimated Tasting Total ({summary.totalItemCount}{' '}
              {summary.totalItemCount === 1 ? 'dish' : 'dishes'})
            </span>
            <strong data-testid="folio-subtotal">
              {summary.formattedSubtotal}
            </strong>
          </div>

          <p className="folio-persistence-badge">
            {storageAvailable
              ? 'Saved automatically to this browser'
              : 'Session preview (browser storage restricted)'}
          </p>

          {confirmingClear && summary.lineItems.length > 0 && (
            <div
              className="chianti-confirm-bar"
              role="alertdialog"
              aria-label="Confirm clearing tasting folio"
            >
              <p className="chianti-confirm-text">
                Clear all {summary.totalItemCount}{' '}
                {summary.totalItemCount === 1 ? 'dish' : 'dishes'} from your
                Evening Tasting Folio?
              </p>
              <div className="chianti-confirm-actions">
                <button
                  type="button"
                  className="btn-chianti-confirm"
                  onClick={() => {
                    onConfirmClearAll();
                    setConfirmingClear(false);
                  }}
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  className="btn-chianti-keep"
                  onClick={() => setConfirmingClear(false)}
                >
                  Keep Selections
                </button>
              </div>
            </div>
          )}

          <div className="folio-footer-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                onClose();
                onProceedToReserve();
              }}
            >
              Reserve a Table
            </button>
            {summary.lineItems.length > 0 && !confirmingClear && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setConfirmingClear(true)}
              >
                Clear All
              </button>
            )}
          </div>
        </footer>
      </aside>
    </div>
  );
}
