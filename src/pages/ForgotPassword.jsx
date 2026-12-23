import { Link } from 'react-router-dom'
import AuthShell from '../components/AuthShell'

export default function ForgotPassword() {
  return (
    <AuthShell eyebrow="ACCOUNT ACCESS">
      <div className="auth-form-heading">
        <span className="eyebrow">PASSWORD HELP</span>
        <h1>Forgot your password?</h1>
        <p>Self-service password reset is not configured for this installation.</p>
      </div>
      <p className="auth-notice" role="status">
        Contact your SolarSmart administrator to reset your password. No account information has been sent.
      </p>
      <Link className="button auth-submit auth-back-button" to="/login">Back to login</Link>
    </AuthShell>
  )
}
