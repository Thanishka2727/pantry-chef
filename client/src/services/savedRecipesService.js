import { apiClient } from './apiClient.js'

export async function listSavedRecipes() {
  const { data } = await apiClient.get('/recipes')
  return data
}

export async function saveRecipe(recipe) {
  const { data } = await apiClient.post('/recipes', recipe)
  return data
}

export async function deleteSavedRecipe(id) {
  const { data } = await apiClient.delete(
    `/recipes/${encodeURIComponent(id)}`,
  )
  return data
}
