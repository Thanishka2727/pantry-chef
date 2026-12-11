import { useCallback, useEffect, useRef, useState } from 'react'
import { Bookmark, ChefHat } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { SavedRecipeCard } from '../components/recipes/SavedRecipeCard.jsx'
import {
  deleteSavedRecipe,
  listSavedRecipes,
} from '../services/savedRecipesService.js'

function SavedRecipesPage() {
  const [recipes, setRecipes] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [deletingIds, setDeletingIds] = useState({})
  const [deleteErrors, setDeleteErrors] = useState({})
  const [pageMessage, setPageMessage] = useState('')
  const deleteRequests = useRef(new Set())

  const loadRecipes = useCallback(async (signal) => {
    setIsLoading(true)
    setLoadError('')
    try {
      const result = await listSavedRecipes({ signal })
      if (signal?.aborted) return
      setRecipes(Array.isArray(result?.recipes) ? result.recipes : [])
    } catch (error) {
      if (signal?.aborted) return
      setLoadError(error?.message || 'Unable to load your saved recipes.')
    } finally {
      if (!signal?.aborted) setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    loadRecipes(controller.signal)
    return () => controller.abort()
  }, [loadRecipes])

  async function handleDelete(recipe) {
    const id = recipe._id
    if (!id || deleteRequests.current.has(id)) return

    deleteRequests.current.add(id)
    setDeletingIds((current) => ({ ...current, [id]: true }))
    setDeleteErrors((current) => ({ ...current, [id]: '' }))
    setPageMessage('')

    try {
      await deleteSavedRecipe(id)
      setRecipes((current) => current.filter((saved) => saved._id !== id))
      setPageMessage(`${recipe.title} was removed from your saved recipes.`)
    } catch (error) {
      setDeleteErrors((current) => ({
        ...current,
        [id]: error?.message || 'Could not delete this recipe. Please try again.',
      }))
    } finally {
      deleteRequests.current.delete(id)
      setDeletingIds((current) => ({ ...current, [id]: false }))
    }
  }

  return (
    <>
      <PageHeader
        description="Your favorite kitchen ideas, kept close for another day."
        eyebrow="A collection to come back to"
        title="Saved recipes"
      />

      {pageMessage && (
        <div className="status-banner status-banner--success" role="status">
          <span>{pageMessage}</span>
          <button
            className="text-button"
            onClick={() => setPageMessage('')}
            type="button"
          >
            Dismiss
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="content-card saved-recipes-state" role="status">
          <span className="loading-spinner" aria-hidden="true" />
          Loading your saved recipes…
        </div>
      ) : loadError ? (
        <section className="content-card saved-recipes-state saved-recipes-state--error">
          <span className="empty-state__icon">
            <Bookmark size={20} aria-hidden="true" />
          </span>
          <h2>We couldn&apos;t load your recipes</h2>
          <p role="alert">{loadError}</p>
          <button
            className="primary-link"
            onClick={() => loadRecipes()}
            type="button"
          >
            Try again
          </button>
        </section>
      ) : recipes.length === 0 ? (
        <section className="content-card saved-recipes-state">
          <span className="empty-state__icon">
            <ChefHat size={20} aria-hidden="true" />
          </span>
          <h2>Your collection is ready</h2>
          <p>
            Save a recipe you love and it will be waiting for you here.
          </p>
          <Link className="primary-link" to="/recipes/suggest">
            <Bookmark size={15} aria-hidden="true" />
            Find recipe ideas
          </Link>
        </section>
      ) : (
        <>
          <div className="saved-recipes-heading">
            <h2>Your collection</h2>
            <span className="item-count">
              {recipes.length} {recipes.length === 1 ? 'recipe' : 'recipes'}
            </span>
          </div>
          <section aria-label="Your saved recipes" className="saved-recipes-grid">
            {recipes.map((recipe) => (
              <SavedRecipeCard
                deleteError={deleteErrors[recipe._id]}
                isDeleting={Boolean(deletingIds[recipe._id])}
                key={recipe._id}
                onDelete={handleDelete}
                recipe={recipe}
              />
            ))}
          </section>
        </>
      )}
    </>
  )
}

export default SavedRecipesPage
