import { useState } from 'react'
import { Eye, EyeOff, Leaf, LockKeyhole } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import { useAuth } from '../context/AuthContext'

function getRedirectPath(location) {
  const statePath = location.state?.from?.pathname
  const queryPath = new URLSearchParams(location.search).get('redirect')
  const target = statePath || queryPath
  return target && target.startsWith('/') && !target.startsWith('//') && !target.startsWith('/login')
    ? target
    : '/dashboard'
}

export default function Login() {
  const { user, isLoading, sessionError, login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isLoading && user) return <Navigate replace to="/dashboard" />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      await login({ identifier, password, rememberMe })
      navigate(getRedirectPath(location), { replace: true })
    } catch (requestError) {
      setError(requestError.message || 'Unable to sign in. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell eyebrow="YOUR ENERGY JOURNEY CONTINUES">
      <div className="auth-form-heading">
        <span className="auth-mobile-brand"><Leaf size={17} /> SOLARSMART</span>
        <span className="eyebrow">WELCOME BACK</span>
        <h1>Welcome Back to SolarSmart</h1>
        <p>Power Your Future. Think Smart. Save Energy.</p>
      </div>

      {sessionError && <p className="auth-notice" role="status">{sessionError}</p>}
      {location.search.includes('registered=1') && (
        <p className="auth-success" role="status">Your account is ready. Sign in to continue.</p>
      )}
      {error && <p className="auth-error" role="alert">{error}</p>}

      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-field" htmlFor="login-identifier">
          Email or username
          <input
            autoComplete="username"
            id="login-identifier"
            name="identifier"
            onChange={(event) => setIdentifier(event.target.value)}
            placeholder="you@example.com"
            required
            value={identifier}
          />
        </label>

        <div className="auth-field">
          <label htmlFor="login-password">Password</label>
          <div className="auth-password-wrap">
            <LockKeyhole aria-hidden="true" size={17} />
            <input
              autoComplete="current-password"
              id="login-password"
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type={passwordVisible ? 'text' : 'password'}
              value={password}
            />
            <button
              aria-label={passwordVisible ? 'Hide password' : 'Show password'}
              className="auth-password-toggle"
              onClick={() => setPasswordVisible((visible) => !visible)}
              type="button"
            >
              {passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <div className="auth-form-options">
          <label className="auth-checkbox">
            <input checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} type="checkbox" />
            <span>Remember me</span>
          </label>
          <Link className="auth-inline-link" to="/forgot-password">Forgot password?</Link>
        </div>

        <button className="button auth-submit" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Signing in…' : 'Log in'}
        </button>
      </form>

      <p className="auth-switch">New to SolarSmart? <Link to="/register">Create an account</Link></p>
    </AuthShell>
  )
}
