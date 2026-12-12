import { useCallback, useRef, useState } from 'react'
import { usePantryData } from './usePantryData.js'
import { suggestRecipes as requestRecipes } from '../services/recipeService.js'
import { saveRecipe as saveRecipeRequest } from '../services/savedRecipesService.js'

function getErrorMessage(error, fallback) {
  return error?.message || fallback
}

export function useRecipeSuggestions() {
  const pantry = usePantryData({ includeExpiring: false })
  const [recipes, setRecipes] = useState([])
  const [hasGenerated, setHasGenerated] = useState(false)
  const [expiredSkipped, setExpiredSkipped] = useState([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationError, setGenerationError] = useState('')
  const [saveErrors, setSaveErrors] = useState({})
  const [savedRecipes, setSavedRecipes] = useState({})
  const [savingRecipes, setSavingRecipes] = useState({})
  const generatingRef = useRef(false)
  const savingRefs = useRef(new Set())
  const savedRefs = useRef(new Set())

  const generate = useCallback(async ({ useAll, itemIds, filters }) => {
    if (generatingRef.current || savingRefs.current.size > 0) return false

    const request = useAll
      ? { useAll: true }
      : { itemIds: [...itemIds] }
    const activeFilters = {}
    if (filters.diet) activeFilters.diet = filters.diet
    if (filters.maxTime) activeFilters.maxTime = Number(filters.maxTime)
    if (filters.cuisine.trim()) activeFilters.cuisine = filters.cuisine.trim()
    if (Object.keys(activeFilters).length) request.filters = activeFilters

    generatingRef.current = true
    setIsGenerating(true)
    setGenerationError('')
    setRecipes([])
    setHasGenerated(false)
    setExpiredSkipped([])
    setSavedRecipes({})
    savedRefs.current.clear()
    setSaveErrors({})

    try {
      const result = await requestRecipes(request)
      setRecipes(Array.isArray(result?.recipes) ? result.recipes : [])
      setHasGenerated(true)
      setExpiredSkipped(
        Array.isArray(result?.expiredSkipped) ? result.expiredSkipped : [],
      )
      return true
    } catch (error) {
      if (Array.isArray(error?.data?.expiredSkipped)) {
        setExpiredSkipped(error.data.expiredSkipped)
      }
      setGenerationError(
        getErrorMessage(error, 'Could not generate recipes. Please try again.'),
      )
      return false
    } finally {
      generatingRef.current = false
      setIsGenerating(false)
    }
  }, [])

  const saveRecipe = useCallback(async (recipe, index) => {
    const key = `${index}:${recipe.title}`
    if (
      generatingRef.current ||
      savingRefs.current.has(key) ||
      savedRefs.current.has(key) ||
      savedRecipes[key]
    ) return false

    savingRefs.current.add(key)
    setSavingRecipes((current) => ({ ...current, [key]: true }))
    setSaveErrors((current) => ({ ...current, [key]: '' }))

    const ingredients = [
      ...(Array.isArray(recipe.usesIngredients) ? recipe.usesIngredients : [])
        .map((ingredient) => `Available: ${ingredient}`),
      ...(Array.isArray(recipe.missingIngredients) ? recipe.missingIngredients : [])
        .map((ingredient) => `Missing: ${ingredient}`),
    ]

    try {
      await saveRecipeRequest({
        title: recipe.title,
        ingredients,
        steps: recipe.steps,
        timeMinutes: recipe.timeMinutes,
        source: 'ai',
      })
      savedRefs.current.add(key)
      setSavedRecipes((current) => ({ ...current, [key]: true }))
      return true
    } catch (error) {
      setSaveErrors((current) => ({
        ...current,
        [key]: getErrorMessage(error, 'Could not save this recipe. Please try again.'),
      }))
      return false
    } finally {
      savingRefs.current.delete(key)
      setSavingRecipes((current) => ({ ...current, [key]: false }))
    }
  }, [savedRecipes])

  const dismissGenerationError = useCallback(() => setGenerationError(''), [])

  return {
    pantryItems: pantry.items,
    isPantryLoading: pantry.isLoading,
    pantryError: pantry.error,
    refreshPantry: pantry.refresh,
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
  }
}
