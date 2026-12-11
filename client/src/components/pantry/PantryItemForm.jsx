import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { PANTRY_CATEGORIES, PANTRY_UNITS } from '../../utils/pantry.js'

function getInitialValues(item) {
  return {
    name: item?.name || '',
    quantity: item?.quantity ?? '',
    unit: item?.unit || 'pcs',
    category: item?.category || 'other',
    expiryDate: item?.expiryDate ? String(item.expiryDate).slice(0, 10) : '',
  }
}

export function PantryItemForm({
  item,
  onClose,
  onSave,
  isSaving = false,
}) {
  const [values, setValues] = useState(() => getInitialValues(item))
  const isEditing = Boolean(item)

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isSaving) onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSaving, onClose])

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onSave({
      name: values.name.trim(),
      quantity: Number(values.quantity),
      unit: values.unit,
      category: values.category,
      expiryDate: values.expiryDate
        ? `${values.expiryDate}T00:00:00.000Z`
        : null,
    })
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !isSaving) onClose()
    }}>
      <section
        aria-labelledby="pantry-form-title"
        aria-modal="true"
        className="pantry-modal"
        role="dialog"
      >
        <div className="pantry-modal__header">
          <div>
            <p className="eyebrow">{isEditing ? 'Update your stock' : 'Add to your kitchen'}</p>
            <h2 id="pantry-form-title">
              {isEditing ? 'Edit ingredient' : 'Add ingredient'}
            </h2>
          </div>
          <button
            aria-label="Close form"
            className="icon-button"
            disabled={isSaving}
            onClick={onClose}
            type="button"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        <form className="pantry-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Ingredient name</span>
            <input
              autoFocus
              maxLength={100}
              name="name"
              onChange={handleChange}
              placeholder="e.g. Cherry tomatoes"
              required
              type="text"
              value={values.name}
            />
          </label>
          <div className="form-row">
            <label className="form-field">
              <span>Quantity</span>
              <input
                min="0.01"
                name="quantity"
                onChange={handleChange}
                required
                step="any"
                type="number"
                value={values.quantity}
              />
            </label>
            <label className="form-field">
              <span>Unit</span>
              <select name="unit" onChange={handleChange} value={values.unit}>
                {PANTRY_UNITS.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="form-field">
            <span>Category</span>
            <select
              name="category"
              onChange={handleChange}
              value={values.category}
            >
              {PANTRY_CATEGORIES.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span>Expiry date <small>(optional)</small></span>
            <input
              name="expiryDate"
              onChange={handleChange}
              type="date"
              value={values.expiryDate}
            />
          </label>
          <div className="pantry-form__actions">
            <button
              className="secondary-button"
              disabled={isSaving}
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button className="primary-button" disabled={isSaving} type="submit">
              {isSaving ? 'Saving…' : isEditing ? 'Save changes' : 'Add ingredient'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
