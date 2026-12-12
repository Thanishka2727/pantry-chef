import { Bookmark, ChefHat, LayoutDashboard, Refrigerator } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { Brand } from '../common/Brand.jsx'
import { AppHeader } from './AppHeader.jsx'

const navigation = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/pantry', label: 'My pantry', icon: Refrigerator },
  { to: '/recipes/suggest', label: 'AI Recipes', icon: ChefHat },
  { to: '/recipes/saved', label: 'Saved recipes', icon: Bookmark },
]

export function AppLayout() {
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
      </aside>
      <main className="main-content">
        <AppHeader />
        <Outlet />
      </main>
    </div>
  )
}
