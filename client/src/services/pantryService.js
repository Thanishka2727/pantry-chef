import { apiClient } from './apiClient.js'

export async function listPantryItems(params = {}) {
  const { data } = await apiClient.get('/pantry', { params })
  return data
}

export async function listExpiringPantryItems() {
  const { data } = await apiClient.get('/pantry/expiring')
  return data
}

export async function createPantryItem(item) {
  const { data } = await apiClient.post('/pantry', item)
  return data
}

export async function getPantryItem(id) {
  const { data } = await apiClient.get(`/pantry/${encodeURIComponent(id)}`)
  return data
}

export async function updatePantryItem(id, changes) {
  const { data } = await apiClient.put(
    `/pantry/${encodeURIComponent(id)}`,
    changes,
  )
  return data
}

export async function deletePantryItem(id) {
  const { data } = await apiClient.delete(`/pantry/${encodeURIComponent(id)}`)
  return data
}
