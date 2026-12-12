import { Sparkles } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import { Brand } from '../common/Brand.jsx'

export function AuthLayout() {
  return (
    <main className="auth-shell">
      <section className="auth-aside" aria-label="PantryChef introduction">
        <Brand />
        <div className="auth-aside__message">
          <span className="auth-aside__icon" aria-hidden="true">
            <Sparkles size={20} />
          </span>
          <p className="eyebrow">A little more inspired</p>
          <h1>Make good things with what you have.</h1>
          <p className="auth-aside__description">
            Keep your kitchen organized and discover recipes that start with your pantry.
          </p>
        </div>
        <p className="auth-aside__footnote">A calmer kitchen starts here.</p>
      </section>
      <section className="auth-content">
        <div className="auth-content__mobile-brand">
          <Brand compact />
        </div>
        <div className="auth-card">
          <Outlet />
        </div>
        <p className="auth-legal">
          By continuing, you agree to use PantryChef responsibly.
          <span> · </span>
          <Link to="/pantry">Explore the app</Link>
        </p>
      </section>
    </main>
  )
}
