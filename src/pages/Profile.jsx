import { useEffect, useState } from 'react'
import { Eye, EyeOff, KeyRound, Leaf, LogOut, Save, UserRound, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import PageIntro from '../components/PageIntro'
import { useAuth } from '../context/AuthContext'
import { accountRequest } from '../utils/accountApi'

function formatCreatedAt(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Not available'
    : date.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
}

export default function Profile() {
  const { user, updateProfile, logout } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(user)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ fullName: user?.fullName || '', username: user?.username || '' })
  const [profileMessage, setProfileMessage] = useState('')
  const [profileError, setProfileError] = useState('')
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [showPasswords, setShowPasswords] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  useEffect(() => {
    let active = true
    accountRequest('/profile')
      .then(({ user: currentProfile }) => {
        if (!active) return
        setProfile(currentProfile)
        setForm({ fullName: currentProfile.fullName, username: currentProfile.username })
      })
      .catch((error) => {
        if (active) setProfileError(error.message)
      })
    return () => {
      active = false
    }
  }, [])

  function beginEditing() {
    setForm({ fullName: profile?.fullName || '', username: profile?.username || '' })
    setProfileMessage('')
    setProfileError('')
    setEditing(true)
  }

  function cancelEditing() {
    setForm({ fullName: profile?.fullName || '', username: profile?.username || '' })
    setProfileError('')
    setEditing(false)
  }

  async function saveProfile(event) {
    event.preventDefault()
    setProfileMessage('')
    setProfileError('')
    if (!form.fullName.trim() || form.fullName.trim().length > 80) {
      setProfileError('Enter your name using 1 to 80 characters.')
      return
    }
    if (!/^[a-zA-Z0-9._-]{3,32}$/.test(form.username.trim())) {
      setProfileError('Username must be 3 to 32 characters and use letters, numbers, dots, underscores or hyphens.')
      return
    }
    setIsSaving(true)
    try {
      const updatedProfile = await updateProfile({
        fullName: form.fullName.trim(),
        username: form.username.trim(),
      })
      setProfile(updatedProfile)
      setForm({ fullName: updatedProfile.fullName, username: updatedProfile.username })
      setEditing(false)
      setProfileMessage('Your profile has been updated.')
    } catch (error) {
      setProfileError(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function changePassword(event) {
    event.preventDefault()
    setPasswordMessage('')
    setPasswordError('')
    if (passwords.newPassword.length < 12 || new TextEncoder().encode(passwords.newPassword).length > 128) {
      setPasswordError('New password must be at least 12 characters and no more than 128 bytes.')
      return
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('The new passwords do not match.')
      return
    }
    setIsChangingPassword(true)
    try {
      const result = await accountRequest('/password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        }),
      })
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setPasswordMessage(result.message)
    } catch (error) {
      setPasswordError(error.message)
    } finally {
      setIsChangingPassword(false)
    }
  }

  async function handleLogout() {
    setLogoutError('')
    try {
      await logout()
      navigate('/', { replace: true })
    } catch (error) {
      setLogoutError(error.message)
    }
  }

  const displayProfile = profile || user
  const initials = (displayProfile?.fullName || 'SolarSmart')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  return (
    <>
      <PageIntro
        eyebrow="YOUR ACCOUNT"
        title={<>Your profile,<br className="desktop-break" /> all in one place.</>}
        description="Manage your SolarSmart details and keep your account secure."
      />
      <section className="container account-page section-block section-top">
        <div className="account-profile-card">
          <div className="account-profile-heading">
            <div className="account-avatar" aria-hidden="true">{initials || <UserRound size={27} />}</div>
            <div>
              <span className="eyebrow"><span className="eyebrow-dot" /> SOLARSMART MEMBER</span>
              <h2>{displayProfile?.fullName || 'Your profile'}</h2>
              <p>@{displayProfile?.username || 'username'}</p>
            </div>
            {!editing && <button className="button button-outline account-edit-button" onClick={beginEditing} type="button">Edit profile</button>}
          </div>

          {editing ? (
            <form className="account-profile-form" onSubmit={saveProfile}>
              <label>
                Full name
                <input autoComplete="name" maxLength="80" onChange={(event) => setForm({ ...form, fullName: event.target.value })} required value={form.fullName} />
              </label>
              <label>
                Username
                <input autoComplete="username" maxLength="32" onChange={(event) => setForm({ ...form, username: event.target.value })} required value={form.username} />
                <small>3–32 letters, numbers, dots, underscores or hyphens.</small>
              </label>
              <label>
                Registered email
                <input readOnly value={displayProfile?.email || ''} />
              </label>
              <div className="account-form-actions">
                <button className="button" disabled={isSaving} type="submit"><Save size={16} /> {isSaving ? 'Saving…' : 'Save changes'}</button>
                <button className="button button-quiet" onClick={cancelEditing} type="button"><X size={16} /> Cancel</button>
              </div>
            </form>
          ) : (
            <dl className="account-details">
              <div><dt>Full name</dt><dd>{displayProfile?.fullName || '—'}</dd></div>
              <div><dt>Username</dt><dd>@{displayProfile?.username || '—'}</dd></div>
              <div><dt>Registered email</dt><dd>{displayProfile?.email || '—'}</dd></div>
              <div><dt>Member since</dt><dd>{formatCreatedAt(displayProfile?.createdAt)}</dd></div>
            </dl>
          )}
          {profileMessage && <p className="account-notice" role="status">{profileMessage}</p>}
          {profileError && <p className="account-error" role="alert">{profileError}</p>}
        </div>

        <div className="account-security-card">
          <div className="account-section-heading">
            <span className="account-section-icon"><KeyRound size={19} /></span>
            <div><span className="eyebrow">ACCOUNT SECURITY</span><h2>Change your password</h2></div>
          </div>
          <form className="account-password-form" onSubmit={changePassword}>
            {[
              ['currentPassword', 'Current password', 'current-password'],
              ['newPassword', 'New password', 'new-password'],
              ['confirmPassword', 'Confirm new password', 'new-password'],
            ].map(([field, label, autocomplete]) => (
              <label key={field}>
                {label}
                <input
                  autoComplete={autocomplete}
                  onChange={(event) => setPasswords({ ...passwords, [field]: event.target.value })}
                  required
                  type={showPasswords ? 'text' : 'password'}
                  value={passwords[field]}
                />
              </label>
            ))}
            <div className="account-form-actions">
              <button aria-pressed={showPasswords} className="button button-quiet account-show-passwords" onClick={() => setShowPasswords(!showPasswords)} type="button">
                {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
                {showPasswords ? 'Hide passwords' : 'Show passwords'}
              </button>
              <button className="button" disabled={isChangingPassword} type="submit">{isChangingPassword ? 'Updating…' : 'Update password'}</button>
            </div>
          </form>
          <p className="account-password-hint">Use at least 12 characters. Your new password is securely hashed before it is saved.</p>
          {passwordMessage && <p className="account-notice" role="status">{passwordMessage}</p>}
          {passwordError && <p className="account-error" role="alert">{passwordError}</p>}
        </div>

        <div className="account-footer-card">
          <span className="account-section-icon"><Leaf size={19} /></span>
          <div><h2>Keep your account yours</h2><p>Your calculations are stored privately with your account.</p></div>
          <button className="button button-outline" onClick={handleLogout} type="button"><LogOut size={16} /> Log out</button>
          {logoutError && <p className="account-error" role="alert">{logoutError}</p>}
        </div>
      </section>
    </>
  )
}
