import axios from 'axios'
import {
  clearStoredSession,
  getStoredSession,
  SESSION_EXPIRED_EVENT,
} from './sessionStorage.js'

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
const trimmedBaseUrl = configuredBaseUrl.replace(/\/+$/, '')
const baseUrl = trimmedBaseUrl.endsWith('/api')
  ? trimmedBaseUrl
  : `${trimmedBaseUrl}/api`

export class ApiError extends Error {
  constructor(message, { status = null, errors = [], data = null, cause } = {}) {
    super(message, { cause })
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
    this.data = data
  }
}

export function toApiError(error) {
  if (error instanceof ApiError) return error

  const response = error?.response
  const data = response?.data
  const errors = Array.isArray(data?.errors) ? data.errors : []
  const validationMessage = errors
    .map((item) => item?.message)
    .filter(Boolean)
    .join(' ')
  const message =
    data?.message ||
    validationMessage ||
    (response
      ? 'The request could not be completed.'
      : 'Unable to reach PantryChef. Check your connection and API URL.')

  return new ApiError(message, {
    status: response?.status ?? null,
    errors,
    data,
    cause: error,
  })
}

export const apiClient = axios.create({
  baseURL: baseUrl,
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use((config) => {
  if (config.skipAuth) return config

  const session = getStoredSession()
  if (session?.token) {
    config.headers.Authorization = `Bearer ${session.token}`
    config.requiresAuth = true
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const request = error.config
    if (error.response?.status === 401 && request?.requiresAuth) {
      clearStoredSession()
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    }

    return Promise.reject(toApiError(error))
  },
)
