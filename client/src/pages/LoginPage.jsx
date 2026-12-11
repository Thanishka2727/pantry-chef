import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

function LoginPage() {
  const { login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [values, setValues] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const registrationMessage = location.state?.message
  const destination = location.state?.from?.pathname || '/pantry'

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      await login(values)
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleChange(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  return (
    <>
      <p className="eyebrow">Welcome back</p>
      <h2 className="auth-card__title">Sign in to your kitchen</h2>
      <p className="auth-card__description">
        Your pantry and favorite ideas are right where you left them.
      </p>
      {registrationMessage && <div className="form-message" role="status">{registrationMessage}</div>}
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="form-field">
          <span>Email address</span>
          <input
            autoComplete="email"
            name="email"
            onChange={handleChange}
            placeholder="you@example.com"
            required
            type="email"
            value={values.email}
          />
        </label>
        <label className="form-field">
          <span>Password</span>
          <input
            autoComplete="current-password"
            name="password"
            onChange={handleChange}
            placeholder="Enter your password"
            required
            type="password"
            value={values.password}
          />
        </label>
        {error && <div className="form-error" role="alert">{error}</div>}
        <button className="primary-button" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Signing in…' : 'Sign in'}
          {!isSubmitting && <ArrowRight size={16} aria-hidden="true" />}
        </button>
      </form>
      <p className="auth-switch">
        New to PantryChef? <Link to="/register">Create an account <ArrowRight size={15} /></Link>
      </p>
    </>
  )
}

export default LoginPage
