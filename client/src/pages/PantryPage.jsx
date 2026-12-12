import { useState } from 'react'
import { Plus, Search, SlidersHorizontal } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { PantryItemForm } from '../components/pantry/PantryItemForm.jsx'
import { PantryItemRow } from '../components/pantry/PantryItemRow.jsx'
import { usePantryData } from '../hooks/usePantryData.js'
import { getCategoryLabel, PANTRY_CATEGORIES } from '../utils/pantry.js'

function PantryPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [isLoadingItem, setIsLoadingItem] = useState(false)
  const [detailError, setDetailError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const {
    items,
    isLoading,
    isMutating,
    error,
    getItem,
    createItem,
    updateItem,
    deleteItem,
    refresh,
    dismissError,
  } = usePantryData({ search, category, includeExpiring: false })

  function openCreateForm() {
    setEditingItem(null)
    setDetailError('')
    setIsFormOpen(true)
  }

  async function openEditForm(item) {
    setIsLoadingItem(true)
    setDetailError('')
    try {
      const result = await getItem(item._id)
      setEditingItem(result.item)
      setIsFormOpen(true)
    } catch (requestError) {
      setDetailError(requestError.message)
    } finally {
      setIsLoadingItem(false)
    }
  }

  function closeForm() {
    if (isMutating) return
    setIsFormOpen(false)
    setEditingItem(null)
  }

  async function handleSave(values) {
    try {
      if (editingItem) {
        await updateItem(editingItem._id, values)
        setSuccessMessage(`${values.name} was updated.`)
      } else {
        await createItem(values)
        setSuccessMessage(`${values.name} was added to your pantry.`)
      }
      setIsFormOpen(false)
      setEditingItem(null)
    } catch {
      setSuccessMessage('')
    }
  }

  async function handleDelete(item) {
    const confirmed = window.confirm(
      `Remove ${item.name} from your pantry? This cannot be undone.`,
    )
    if (!confirmed) return

    setSuccessMessage('')
    try {
      await deleteItem(item._id)
      setSuccessMessage(`${item.name} was removed from your pantry.`)
    } catch {
      setSuccessMessage('')
    }
  }

  const hasFilters = Boolean(search.trim() || category)

  return (
    <>
      <PageHeader
        action={
          <button className="primary-link" onClick={openCreateForm} type="button">
            <Plus size={16} aria-hidden="true" />
            Add ingredient
          </button>
        }
        description="Keep track of what you have and make the most of every ingredient."
        eyebrow="Your kitchen, at a glance"
        title="My pantry"
      />

      {detailError && (
        <div className="status-banner status-banner--error" role="alert">
          <span>{detailError}</span>
          <button className="text-button" onClick={() => setDetailError('')} type="button">
            Dismiss
          </button>
        </div>
      )}
      {error && (
        <div className="status-banner status-banner--error" role="alert">
          <span>{error}</span>
          <button className="text-button" onClick={dismissError} type="button">Dismiss</button>
          <button className="text-button" onClick={refresh} type="button">Try again</button>
        </div>
      )}
      {successMessage && (
        <div className="status-banner status-banner--success" role="status">
          <span>{successMessage}</span>
          <button className="text-button" onClick={() => setSuccessMessage('')} type="button">
            Dismiss
          </button>
        </div>
      )}

      <section aria-label="Pantry items" className="pantry-card content-card">
        <div className="pantry-toolbar">
          <div className="pantry-toolbar__summary">
            <h2>All ingredients</h2>
            <span className="item-count">{isLoading ? '…' : items.length}</span>
          </div>
          <div className="pantry-toolbar__filters">
            <label className="search-field">
              <Search size={17} aria-hidden="true" />
              <span className="visually-hidden">Search ingredients</span>
              <input
                onChange={(event) => {
                  setSearch(event.target.value)
                  setSuccessMessage('')
                }}
                placeholder="Search ingredients"
                type="search"
                value={search}
              />
            </label>
            <label className="category-filter">
              <SlidersHorizontal size={16} aria-hidden="true" />
              <span className="visually-hidden">Filter by category</span>
              <select
                onChange={(event) => {
                  setCategory(event.target.value)
                  setSuccessMessage('')
                }}
                value={category}
              >
                <option value="">All categories</option>
                {PANTRY_CATEGORIES.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {isLoading ? (
          <div className="loading-panel loading-panel--list" role="status">
            <span className="loading-spinner" aria-hidden="true" />
            Loading pantry…
          </div>
        ) : items.length ? (
          <div className="pantry-list">
            <div className="pantry-list__head">
              <span>Ingredient</span>
              <span>Quantity</span>
              <span>Expiry</span>
              <span className="visually-hidden">Actions</span>
            </div>
            {items.map((item) => (
              <PantryItemRow
                item={item}
                isDeleting={isMutating}
                key={item._id}
                onDelete={handleDelete}
                onEdit={openEditForm}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-state__icon"><Search size={20} aria-hidden="true" /></span>
            <h3>{hasFilters ? 'No ingredients found' : 'Your pantry is waiting'}</h3>
            <p>
              {hasFilters
                ? `No ingredients match ${search ? `"${search}"` : getCategoryLabel(category).toLowerCase()}. Try changing your search or filters.`
                : 'Add your first ingredient to start keeping track of what is in your kitchen.'}
            </p>
            {hasFilters ? (
              <button
                className="secondary-button"
                onClick={() => {
                  setSearch('')
                  setCategory('')
                }}
                type="button"
              >
                Clear filters
              </button>
            ) : (
              <button className="primary-link" onClick={openCreateForm} type="button">
                <Plus size={16} aria-hidden="true" />
                Add your first ingredient
              </button>
            )}
          </div>
        )}
      </section>

      {isLoadingItem && (
        <div className="modal-backdrop" role="status">
          <div className="loading-panel loading-panel--modal">
            <span className="loading-spinner" aria-hidden="true" />
            Loading ingredient…
          </div>
        </div>
      )}
      {isFormOpen && (
        <PantryItemForm
          isSaving={isMutating}
          item={editingItem}
          onClose={closeForm}
          onSave={handleSave}
        />
      )}
    </>
  )
}

export default PantryPage
