import { Bookmark, Check, Clock3 } from 'lucide-react'

function IngredientList({ title, ingredients, tone }) {
  return (
    <section className={`recipe-ingredients recipe-ingredients--${tone}`}>
      <h3>{title}</h3>
      {ingredients.length ? (
        <ul>
          {ingredients.map((ingredient, index) => (
            <li key={`${ingredient}-${index}`}>{ingredient}</li>
          ))}
        </ul>
      ) : (
        <p>{tone === 'available' ? 'No pantry ingredients listed.' : 'Nothing missing.'}</p>
      )}
    </section>
  )
}

export function RecipeCard({
  recipe,
  index,
  isSaving,
  isSaveDisabled,
  isSaved,
  saveError,
  onSave,
}) {
  const usesIngredients = Array.isArray(recipe.usesIngredients)
    ? recipe.usesIngredients
    : []
  const missingIngredients = Array.isArray(recipe.missingIngredients)
    ? recipe.missingIngredients
    : []
  const steps = Array.isArray(recipe.steps) ? recipe.steps : []

  return (
    <article className="recipe-card">
      <header className="recipe-card__header">
        <div>
          <span className="recipe-card__number">Recipe {index + 1}</span>
          <h2>{recipe.title}</h2>
        </div>
        <span className="recipe-time">
          <Clock3 size={15} aria-hidden="true" />
          {recipe.timeMinutes ? `${recipe.timeMinutes} min` : 'Time varies'}
        </span>
      </header>
      <div className="recipe-card__ingredients">
        <IngredientList
          ingredients={usesIngredients}
          title="From your pantry"
          tone="available"
        />
        <IngredientList
          ingredients={missingIngredients}
          title="You may need"
          tone="missing"
        />
      </div>
      <section className="recipe-steps">
        <h3>How to make it</h3>
        {steps.length ? (
          <ol>
            {steps.map((step, stepIndex) => (
              <li key={`${step}-${stepIndex}`}>
                <span>{stepIndex + 1}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        ) : (
          <p className="recipe-card__unavailable">Cooking steps are not available.</p>
        )}
      </section>
      {saveError && (
        <p className="recipe-save-error" role="alert">{saveError}</p>
      )}
      <footer className="recipe-card__footer">
        {isSaved ? (
          <span className="saved-confirmation">
            <Check size={16} aria-hidden="true" />
            Saved to your recipes
          </span>
        ) : (
          <button
            className="secondary-button recipe-save-button"
            disabled={isSaving || isSaveDisabled}
            onClick={() => onSave(recipe, index)}
            type="button"
          >
            {isSaving ? (
              <>
                <span className="loading-spinner loading-spinner--small" aria-hidden="true" />
                Saving…
              </>
            ) : (
              <>
                <Bookmark size={15} aria-hidden="true" />
                Save recipe
              </>
            )}
          </button>
        )}
      </footer>
    </article>
  )
}
