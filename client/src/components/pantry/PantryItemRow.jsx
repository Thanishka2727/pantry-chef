import { Pencil, Trash2 } from 'lucide-react'
import {
  formatExpiryDate,
  getCategoryLabel,
  getExpiryStatus,
} from '../../utils/pantry.js'

const expiryLabels = {
  expired: 'Expired',
  expiring: 'Use soon',
  fresh: 'Fresh',
}

export function PantryItemRow({ item, onEdit, onDelete, isDeleting = false }) {
  const expiryStatus = getExpiryStatus(item.expiryDate)

  return (
    <article className={`pantry-item pantry-item--${expiryStatus}`}>
      <div className="pantry-item__name">
        <span className="pantry-item__avatar" aria-hidden="true">
          {(item.name || '?').slice(0, 1).toUpperCase()}
        </span>
        <span>
          <strong>{item.name}</strong>
          <small>{getCategoryLabel(item.category)}</small>
        </span>
      </div>
      <span className="pantry-item__quantity">
        {item.quantity} <span>{item.unit || 'pcs'}</span>
      </span>
      <span className="pantry-item__expiry">
        <span className={`expiry-badge expiry-badge--${expiryStatus}`}>
          {expiryLabels[expiryStatus]}
        </span>
        <small>{formatExpiryDate(item.expiryDate)}</small>
      </span>
      {onEdit || onDelete ? (
        <div className="pantry-item__actions">
          {onEdit && (
            <button
              aria-label={`Edit ${item.name}`}
              className="icon-button"
              onClick={() => onEdit(item)}
              type="button"
            >
              <Pencil size={16} aria-hidden="true" />
            </button>
          )}
          {onDelete && (
            <button
              aria-label={`Delete ${item.name}`}
              className="icon-button icon-button--danger"
              disabled={isDeleting}
              onClick={() => onDelete(item)}
              type="button"
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      ) : null}
    </article>
  )
}
