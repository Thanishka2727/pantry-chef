export function RecipeFilters({ values, onChange, disabled = false }) {
  function update(name, value) {
    onChange((current) => ({ ...current, [name]: value }))
  }

  return (
    <div className="recipe-filters">
      <label className="form-field">
        <span>Diet</span>
        <select
          disabled={disabled}
          onChange={(event) => update('diet', event.target.value)}
          value={values.diet}
        >
          <option value="">Any diet</option>
          <option value="veg">Vegetarian</option>
          <option value="nonveg">Non-vegetarian</option>
        </select>
      </label>
      <label className="form-field">
        <span>Maximum cooking time</span>
        <span className="recipe-filter-input">
          <input
            disabled={disabled}
            min="1"
            onChange={(event) => update('maxTime', event.target.value)}
            placeholder="Any"
            step="1"
            type="number"
            value={values.maxTime}
          />
          <span>min</span>
        </span>
      </label>
      <label className="form-field">
        <span>Cuisine</span>
        <input
          disabled={disabled}
          maxLength={60}
          onChange={(event) => update('cuisine', event.target.value)}
          placeholder="e.g. Italian"
          type="text"
          value={values.cuisine}
        />
      </label>
    </div>
  )
}
