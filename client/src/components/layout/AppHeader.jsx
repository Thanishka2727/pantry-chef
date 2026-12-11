import { LogOut } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'

export function AppHeader() {
  const { user, logout } = useAuth()
  const displayName = user?.name || user?.email || 'PantryChef user'
  const firstName = displayName.split(/\s+/)[0]

  return (
    <header className="app-header">
      <p className="app-header__greeting">
        Good to see you, <strong>{firstName}</strong>
      </p>
      <div className="app-header__user">
        <span className="user-chip__avatar" aria-hidden="true">
          {displayName.slice(0, 1).toUpperCase()}
        </span>
        <span className="app-header__user-name">{displayName}</span>
        <button
          aria-label="Sign out"
          className="icon-button"
          onClick={logout}
          title="Sign out"
          type="button"
        >
          <LogOut size={17} aria-hidden="true" />
        </button>
      </div>
    </header>
  )
}
