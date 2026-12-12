export const STORAGE_KEY = 'pantrychef.session'
export const SESSION_EXPIRED_EVENT = 'pantrychef:session-expired'

export function getStoredSession() {
  const stored = window.localStorage.getItem(STORAGE_KEY)
  if (!stored) return null

  try {
    const session = JSON.parse(stored)
    if (session?.token && session?.user) return session
  } catch {
    window.localStorage.removeItem(STORAGE_KEY)
    return null
  }

  window.localStorage.removeItem(STORAGE_KEY)
  return null
}

export function saveStoredSession(session) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
}

export function clearStoredSession() {
  window.localStorage.removeItem(STORAGE_KEY)
}
