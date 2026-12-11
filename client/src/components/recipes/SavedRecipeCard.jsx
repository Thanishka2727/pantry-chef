import { useState } from 'react'
import { Clock3, Trash2 } from 'lucide-react'

function splitIngredients(ingredients) {
  const grouped = { available: [], missing: [], other: [] }

  for (const ingredient of Array.isArray(ingredients) ? ingredients : []) {
    if (typeof ingredient !== 'string') continue
    const availableMatch = ingredient.match(/^Available:\s*(.*)$/i)
    const missingMatch = ingredient.match(/^Missing:\s*(.*)$/i)

    if (availableMatch) {
      grouped.available.push(availableMatch[1])
    } else if (missingMatch) {
      grouped.missing.push(missingMatch[1])
    } else {
      grouped.other.push(ingredient)
    }
  }

  return grouped
}

function IngredientGroup({ title, ingredients, tone }) {
  if (!ingredients.length) return null

  return (
    <section className={`recipe-ingredients recipe-ingredients--${tone}`}>
      <h3>{title}</h3>
      <ul>
        {ingredients.map((ingredient, index) => (
          <li key={`${ingredient}-${index}`}>{ingredient}</li>
        ))}
      </ul>
    </section>
  )
}

export function SavedRecipeCard({
  recipe,
  isDeleting,
  deleteError,
  onDelete,
}) {
  const [confirming, setConfirming] = useState(false)
  const ingredients = splitIngredients(recipe.ingredients)
  const steps = Array.isArray(recipe.steps)
    ? recipe.steps.filter((step) => typeof step === 'string')
    : []
  const hasPrefixedIngredients = ingredients.available.length || ingredients.missing.length

  function handleDelete() {
    if (!confirming) {
      setConfirming(true)
      return
    }
    onDelete(recipe)
    setConfirming(false)
  }

  return (
    <article className="recipe-card saved-recipe-card">
      <header className="recipe-card__header">
        <div>
          <span className="recipe-card__number">
            {recipe.source === 'ai' ? 'AI recipe' : 'Saved recipe'}
          </span>
          <h2>{recipe.title}</h2>
        </div>
        {Number(recipe.timeMinutes) > 0 && (
          <span className="recipe-time">
            <Clock3 size={15} aria-hidden="true" />
            {recipe.timeMinutes} min
          </span>
        )}
      </header>

      <div className="saved-recipe-card__ingredients">
        {hasPrefixedIngredients ? (
          <>
            <IngredientGroup
              ingredients={ingredients.available}
              title="Available"
              tone="available"
            />
            <IngredientGroup
              ingredients={ingredients.missing}
              title="Missing"
              tone="missing"
            />
            <IngredientGroup
              ingredients={ingredients.other}
              title="Other ingredients"
              tone="other"
            />
          </>
        ) : (
          <IngredientGroup
            ingredients={ingredients.other}
            title="Ingredients"
            tone="available"
          />
        )}
        {!ingredients.available.length &&
          !ingredients.missing.length &&
          !ingredients.other.length && (
            <p className="recipe-card__unavailable">No ingredients listed.</p>
          )}
      </div>

      <section className="recipe-steps">
        <h3>Cooking steps</h3>
        {steps.length ? (
          <ol>
            {steps.map((step, index) => (
              <li key={`${step}-${index}`}>
                <span>{index + 1}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        ) : (
          <p className="recipe-card__unavailable">No cooking steps available.</p>
        )}
      </section>

      {deleteError && (
        <p className="recipe-save-error saved-recipe-card__error" role="alert">
          {deleteError}
        </p>
      )}
      <footer className="recipe-card__footer saved-recipe-card__footer">
        {confirming ? (
          <div className="saved-recipe-card__confirmation">
            <span>Delete this recipe?</span>
            <button
              className="secondary-button saved-recipe-card__cancel"
              disabled={isDeleting}
              onClick={() => setConfirming(false)}
              type="button"
            >
              Cancel
            </button>
            <button
              className="delete-button"
              disabled={isDeleting}
              onClick={handleDelete}
              type="button"
            >
              {isDeleting ? 'Deleting…' : 'Confirm delete'}
            </button>
          </div>
        ) : (
          <button
            aria-label={`Delete ${recipe.title}`}
            className="delete-button"
            disabled={isDeleting}
            onClick={handleDelete}
            type="button"
          >
            {isDeleting ? (
              <>
                <span className="loading-spinner loading-spinner--small" aria-hidden="true" />
                Deleting…
              </>
            ) : (
              <>
                <Trash2 size={15} aria-hidden="true" />
                Delete recipe
              </>
            )}
          </button>
        )}
      </footer>
    </article>
  )
}
