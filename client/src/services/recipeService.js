import { apiClient } from './apiClient.js'

export async function suggestRecipes(request) {
  const { data } = await apiClient.post('/recipes/suggest', request)
  return data
}
