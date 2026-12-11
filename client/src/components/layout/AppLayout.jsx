import { Bookmark, ChefHat, LogOut, Refrigerator } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { Brand } from '../common/Brand.jsx'
import { useAuth } from '../../hooks/useAuth.js'

const navigation = [
  { to: '/pantry', label: 'My pantry', icon: Refrigerator },
  { to: '/recipes/suggest', label: 'Recipe ideas', icon: ChefHat },
  { to: '/recipes/saved', label: 'Saved recipes', icon: Bookmark },
]

export function AppLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />
        <p className="sidebar__label">Workspace</p>
        <nav className="sidebar__nav" aria-label="Main navigation">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              className={({ isActive }) =>
                `nav-link${isActive ? ' nav-link--active' : ''}`
              }
              to={to}
            >
              <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__bottom">
          <div className="user-chip">
            <span className="user-chip__avatar" aria-hidden="true">
              {(user?.name || user?.email || 'P').slice(0, 1).toUpperCase()}
            </span>
            <span className="user-chip__details">
              <strong>{user?.name || 'PantryChef user'}</strong>
              <span>{user?.email}</span>
            </span>
          </div>
          <button className="nav-link nav-link--button" type="button" onClick={logout}>
            <LogOut size={18} strokeWidth={1.9} aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
