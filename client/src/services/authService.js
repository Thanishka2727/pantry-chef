import { apiClient } from './apiClient.js'

export async function login(credentials) {
  const { data } = await apiClient.post('/auth/login', credentials, {
    skipAuth: true,
  })
  return data
}

export async function register(details) {
  const { data } = await apiClient.post('/auth/register', details, {
    skipAuth: true,
  })
  return data
}
