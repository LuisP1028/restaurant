import { formatUsdCents } from '../../domain/currency';
import type {
  DietaryTag,
  Dish3DId,
  MenuItem,
} from '../../types/domain';

export interface MenuItemRowProps {
  item: MenuItem;
  quantityInFolio: number;
  highlighted: boolean;
  onAddToFolio: (itemId: string) => void;
  onInspectIn3D: (dishId: Dish3DId) => void;
}

const DIETARY_LABELS: Record<DietaryTag, string> = {
  vegetarian: 'Vegetarian',
  'gluten-free': 'Gluten-Free',
  'house-made-pasta': 'House-Made Pasta',
};

export function MenuItemRow({
  item,
  quantityInFolio,
  highlighted,
  onAddToFolio,
  onInspectIn3D,
}: MenuItemRowProps) {
  return (
    <article
      id={`menu-item-${item.id}`}
      className={`menu-item-row${highlighted ? ' is-highlighted' : ''}`}
      data-menu-item-id={item.id}
    >
      <div className="menu-item-top">
        <h4 className="menu-item-name">{item.name}</h4>
        <span className="menu-item-leader" aria-hidden="true" />
        <span className="menu-item-price">{formatUsdCents(item.priceCents)}</span>
      </div>

      <div className="menu-item-meta">
        <span className="menu-item-region">{item.regionalTag}</span>
        {item.pairingNote && (
          <span className="menu-item-pairing">Pair with {item.pairingNote}</span>
        )}
      </div>

      <p className="menu-item-desc">{item.description}</p>

      <div className="menu-item-footer">
        <div className="menu-item-tags">
          {item.dietary.map((tag) => (
            <span key={tag} className="dietary-tag">
              {DIETARY_LABELS[tag]}
            </span>
          ))}
        </div>

        <div className="menu-item-actions">
          {item.dish3dId && (
            <button
              type="button"
              className="btn-inspect-3d"
              onClick={() => onInspectIn3D(item.dish3dId!)}
            >
              Inspect in 3D
            </button>
          )}
          <button
            type="button"
            className="btn-add-folio"
            onClick={() => onAddToFolio(item.id)}
            aria-label={`Add ${item.name} to Evening Tasting Folio`}
          >
            {quantityInFolio > 0
              ? `In Folio (${quantityInFolio}) +`
              : '+ Add to Folio'}
          </button>
        </div>
      </div>
    </article>
  );
}
