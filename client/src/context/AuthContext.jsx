import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import * as authService from '../services/authService.js'
import {
  clearStoredSession,
  getStoredSession,
  saveStoredSession,
  SESSION_EXPIRED_EVENT,
} from '../services/sessionStorage.js'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSessionState] = useState(
    () => getStoredSession() || { token: null, user: null },
  )

  const login = useCallback(async (credentials) => {
    const result = await authService.login(credentials)
    if (!result?.token || !result?.user) {
      throw new Error('The login response did not include a token and user.')
    }

    const nextSession = { token: result.token, user: result.user }
    saveStoredSession(nextSession)
    setSessionState(nextSession)
    return result.user
  }, [])

  const register = useCallback((details) => authService.register(details), [])

  const logout = useCallback(() => {
    clearStoredSession()
    setSessionState({ token: null, user: null })
  }, [])

  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED_EVENT, logout)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, logout)
  }, [logout])

  const value = useMemo(
    () => ({ ...session, login, register, logout }),
    [session, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

