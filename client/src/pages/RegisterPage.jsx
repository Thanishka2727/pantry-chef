import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      await register(values)
      navigate('/login', {
        replace: true,
        state: { message: 'Your account is ready. Sign in to continue.' },
      })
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
      <p className="eyebrow">Start fresh</p>
      <h2 className="auth-card__title">Create your account</h2>
      <p className="auth-card__description">
        A more organized, more resourceful kitchen is just around the corner.
      </p>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="form-field">
          <span>Your name</span>
          <input
            autoComplete="name"
            name="name"
            onChange={handleChange}
            placeholder="Name"
            required
            type="text"
            value={values.name}
          />
        </label>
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
            autoComplete="new-password"
            minLength={8}
            name="password"
            onChange={handleChange}
            placeholder="At least 8 characters"
            required
            type="password"
            value={values.password}
          />
        </label>
        {error && <div className="form-error" role="alert">{error}</div>}
        <button className="primary-button" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Creating account…' : 'Create account'}
          {!isSubmitting && <ArrowRight size={16} aria-hidden="true" />}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in <ArrowRight size={15} /></Link>
      </p>
    </>
  )
}

export default RegisterPage
