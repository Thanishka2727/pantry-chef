import { useMemo, useState } from 'react'
import { AlertTriangle, Check, ChefHat, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { RecipeCard } from '../components/recipes/RecipeCard.jsx'
import { RecipeFilters } from '../components/recipes/RecipeFilters.jsx'
import { useRecipeSuggestions } from '../hooks/useRecipeSuggestions.js'

function RecipeSuggestionsPage() {
  const [useAll, setUseAll] = useState(true)
  const [selectedIds, setSelectedIds] = useState([])
  const [filters, setFilters] = useState({
    diet: '',
    maxTime: '',
    cuisine: '',
  })
  const [selectionError, setSelectionError] = useState('')
  const {
    pantryItems,
    isPantryLoading,
    pantryError,
    refreshPantry,
    recipes,
    hasGenerated,
    expiredSkipped,
    isGenerating,
    generationError,
    generate,
    dismissGenerationError,
    saveRecipe,
    savedRecipes,
    savingRecipes,
    saveErrors,
  } = useRecipeSuggestions()

  const selectedCount = useAll ? pantryItems.length : selectedIds.length
  const isSavingRecipe = Object.values(savingRecipes).some(Boolean)
  const recipeKeys = useMemo(
    () => recipes.map((recipe, index) => `${index}:${recipe.title}`),
    [recipes],
  )

  function toggleUseAll(checked) {
    setUseAll(checked)
    setSelectionError('')
    if (!checked) setSelectedIds([])
  }

  function toggleItem(id, checked) {
    setUseAll(false)
    setSelectionError('')
    setSelectedIds((current) =>
      checked
        ? [...new Set([...current, id])]
        : current.filter((selectedId) => selectedId !== id),
    )
  }

  async function handleGenerate(event) {
    event.preventDefault()
    setSelectionError('')

    if (!useAll && selectedIds.length === 0) {
      setSelectionError('Choose at least one ingredient or turn on Use all ingredients.')
      return
    }

    await generate({
      useAll,
      itemIds: selectedIds,
      filters,
    })
  }

  return (
    <>
      <PageHeader
        description="Choose what you have and get ideas tailored to your kitchen."
        eyebrow="Make something delicious"
        title="AI recipe ideas"
      />

      <form className="recipe-builder" onSubmit={handleGenerate}>
        <section className="recipe-builder__ingredients content-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Start with what you have</p>
              <h2>Choose ingredients</h2>
            </div>
            {!isPantryLoading && (
              <span className="item-count">{selectedCount} selected</span>
            )}
          </div>

          {pantryError && (
            <div className="status-banner status-banner--error" role="alert">
              <span>{pantryError}</span>
              <button className="text-button" onClick={refreshPantry} type="button">
                Try again
              </button>
            </div>
          )}

          {isPantryLoading ? (
            <div className="loading-panel loading-panel--ingredients" role="status">
              <span className="loading-spinner" aria-hidden="true" />
              Loading pantry ingredients…
            </div>
          ) : pantryItems.length ? (
            <>
              <label className={`use-all-option${useAll ? ' use-all-option--active' : ''}`}>
                <input
                  checked={useAll}
                  disabled={isGenerating}
                  onChange={(event) => toggleUseAll(event.target.checked)}
                  type="checkbox"
                />
                <span className="use-all-option__check" aria-hidden="true">
                  {useAll && <Check size={14} />}
                </span>
                <span className="use-all-option__text">
                  <strong>Use all ingredients</strong>
                  <small>Let the chef work with everything in your pantry</small>
                </span>
                <Sparkles size={17} aria-hidden="true" />
              </label>
              <div className="ingredient-picker">
                <p className="ingredient-picker__label">
                  {useAll ? 'All pantry ingredients included' : 'Select ingredients'}
                </p>
                <div className="ingredient-picker__grid">
                  {pantryItems.map((item) => {
                    const checked = useAll || selectedIds.includes(item._id)
                    return (
                      <label
                        className={`ingredient-option${checked ? ' ingredient-option--selected' : ''}`}
                        key={item._id}
                      >
                        <input
                          checked={checked}
                          disabled={useAll || isGenerating}
                          onChange={(event) => toggleItem(item._id, event.target.checked)}
                          type="checkbox"
                        />
                        <span className="ingredient-option__check" aria-hidden="true">
                          {checked && <Check size={12} />}
                        </span>
                        <span className="ingredient-option__details">
                          <strong>{item.name}</strong>
                          <small>{item.quantity} {item.unit || 'pcs'}</small>
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="recipe-empty-pantry">
              <span className="recipe-empty-pantry__icon">
                <ChefHat size={20} aria-hidden="true" />
              </span>
              <h3>Your pantry is empty</h3>
              <p>Add a few ingredients first, then come back for fresh recipe ideas.</p>
              <Link className="subtle-link" to="/pantry">Go to My Pantry</Link>
            </div>
          )}
        </section>

        <section className="recipe-builder__preferences content-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Make it yours</p>
              <h2>Recipe preferences</h2>
            </div>
            <span className="preferences-icon" aria-hidden="true">
              <ChefHat size={18} />
            </span>
          </div>
          <RecipeFilters
            disabled={isGenerating}
            onChange={setFilters}
            values={filters}
          />
          {selectionError && (
            <div className="form-error recipe-selection-error" role="alert">
              {selectionError}
            </div>
          )}
          {generationError && (
            <div className="status-banner status-banner--error recipe-generation-error" role="alert">
              <span>{generationError}</span>
              <button className="text-button" onClick={dismissGenerationError} type="button">
                Dismiss
              </button>
            </div>
          )}
          <button
            className="primary-button recipe-generate-button"
            disabled={
              isPantryLoading ||
              !pantryItems.length ||
              isGenerating ||
              isSavingRecipe
            }
            type="submit"
          >
            {isGenerating ? (
              <>
                <span className="loading-spinner loading-spinner--light" aria-hidden="true" />
                Finding inspiration…
              </>
            ) : (
              <>
                <Sparkles size={17} aria-hidden="true" />
                Generate recipes
              </>
            )}
          </button>
          <p className="recipe-builder__footnote">
            We&apos;ll find up to 3 ideas from the ingredients you choose.
          </p>
        </section>
      </form>

      {expiredSkipped.length > 0 && (
        <aside className="expired-warning" role="status">
          <span className="expired-warning__icon">
            <AlertTriangle size={18} aria-hidden="true" />
          </span>
          <span>
            <strong>Expired ingredients were left out</strong>
            <small>{expiredSkipped.join(', ')}</small>
          </span>
        </aside>
      )}

      {isGenerating && (
        <section className="recipe-results-loading" role="status">
          <span className="recipe-loading-art"><Sparkles size={23} aria-hidden="true" /></span>
          <h2>Finding a little inspiration…</h2>
          <p>Our kitchen is dreaming up ideas from your ingredients.</p>
          <span className="loading-spinner" aria-hidden="true" />
        </section>
      )}

      {!isGenerating && recipes.length > 0 && (
        <section aria-label="Generated recipe suggestions" className="recipe-results">
          <div className="recipe-results__heading">
            <div>
              <p className="eyebrow">Fresh from the kitchen</p>
              <h2>Your recipe ideas</h2>
            </div>
            <span>{recipes.length} {recipes.length === 1 ? 'idea' : 'ideas'}</span>
          </div>
          <div className="recipe-results__grid">
            {recipes.map((recipe, index) => {
              const key = recipeKeys[index]
              return (
                <RecipeCard
                  index={index}
                  isSaved={Boolean(savedRecipes[key])}
                  isSaving={Boolean(savingRecipes[key])}
                  isSaveDisabled={isSavingRecipe}
                  key={key}
                  onSave={saveRecipe}
                  recipe={recipe}
                  saveError={saveErrors[key]}
                />
              )
            })}
          </div>
        </section>
      )}

      {!isGenerating && !generationError && recipes.length === 0 && (
        <section className="recipe-prompt">
          <span className="recipe-prompt__icon"><Sparkles size={20} aria-hidden="true" /></span>
          <p>
            {expiredSkipped.length
              ? 'No recipes could be made from the available ingredients.'
              : hasGenerated
                ? 'No recipe ideas came back for this selection.'
                : 'Your next favorite meal could be hiding in your pantry.'}
          </p>
          <small>
            {hasGenerated
              ? 'Try a different ingredient selection or adjust your preferences.'
              : 'Choose ingredients and preferences above to get started.'}
          </small>
        </section>
      )}
    </>
  )
}

export default RecipeSuggestionsPage
