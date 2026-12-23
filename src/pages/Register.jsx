import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { user, isLoading, register } = useAuth()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isLoading && user) return <Navigate replace to="/dashboard" />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }
    if (password.length < 12) {
      setError('Use a password with at least 12 characters.')
      return
    }
    if (!termsAccepted) {
      setError('Accept the terms to create an account.')
      return
    }

    setIsSubmitting(true)
    try {
      await register({ fullName, email, username, password, termsAccepted })
      navigate('/dashboard', { replace: true })
    } catch (requestError) {
      setError(requestError.message || 'Unable to create your account. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell eyebrow="START YOUR SOLARSMART ACCOUNT">
      <div className="auth-form-heading">
        <span className="auth-mobile-brand">SOLARSMART</span>
        <span className="eyebrow">CREATE AN ACCOUNT</span>
        <h1>Join SolarSmart</h1>
        <p>Save your solar journey and return to your estimates.</p>
      </div>

      {error && <p className="auth-error" role="alert">{error}</p>}

      <form className="auth-form auth-register-form" onSubmit={handleSubmit}>
        <label className="auth-field" htmlFor="register-name">
          Full name
          <input
            autoComplete="name"
            id="register-name"
            maxLength={80}
            onChange={(event) => setFullName(event.target.value)}
            required
            value={fullName}
          />
        </label>

        <label className="auth-field" htmlFor="register-email">
          Email address
          <input
            autoComplete="email"
            id="register-email"
            maxLength={254}
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />
        </label>

        <label className="auth-field" htmlFor="register-username">
          Username
          <input
            autoComplete="username"
            id="register-username"
            maxLength={32}
            minLength={3}
            onChange={(event) => setUsername(event.target.value)}
            pattern="[A-Za-z0-9._-]{3,32}"
            required
            value={username}
          />
          <small>3–32 letters, numbers, dots, underscores or hyphens.</small>
        </label>

        <div className="auth-field">
          <label htmlFor="register-password">Password</label>
          <div className="auth-password-wrap">
            <input
              autoComplete="new-password"
              id="register-password"
              maxLength={128}
              minLength={12}
              onChange={(event) => setPassword(event.target.value)}
              required
              type={passwordVisible ? 'text' : 'password'}
              value={password}
            />
            <button
              aria-label={passwordVisible ? 'Hide passwords' : 'Show passwords'}
              className="auth-password-toggle"
              onClick={() => setPasswordVisible((visible) => !visible)}
              type="button"
            >
              {passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          <small>Use at least 12 characters.</small>
        </div>

        <div className="auth-field">
          <label htmlFor="register-confirm-password">Confirm password</label>
          <div className="auth-password-wrap">
            <input
              autoComplete="new-password"
              id="register-confirm-password"
              maxLength={128}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              type={passwordVisible ? 'text' : 'password'}
              value={confirmPassword}
            />
          </div>
        </div>

        <label className="auth-checkbox auth-terms">
          <input checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} type="checkbox" />
          <span>I agree to the SolarSmart terms and conditions.</span>
        </label>

        <button className="button auth-submit" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
    </AuthShell>
  )
}
