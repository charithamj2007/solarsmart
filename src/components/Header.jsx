import { useRef, useState } from 'react'
import { ArrowUpRight, Leaf, Menu, UserRound, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import SearchBar from './SearchBar'

const primaryLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/calculator', label: 'Calculator' },
  { to: '/services', label: 'Solutions' },
  { to: '/dashboard', label: 'Dashboard' },
]

const moreLinks = [
  { to: '/search', label: 'Smart search' },
  { to: '/electricity-calculator', label: 'Electricity Calculator' },
  { to: '/energy-assistant', label: 'AI Energy Saving Assistant' },
  { to: '/rooftop-checker', label: 'Rooftop Suitability Checker' },
  { to: '/carbon-calculator', label: 'Carbon Footprint Calculator' },
  { to: '/solar-investment', label: 'Solar Investment & Payback' },
  { to: '/energy-report', label: 'Downloadable Energy Report' },
  { to: '/energy-history', label: 'Energy history' },
  { to: '/locations', label: 'Location explorer' },
  { to: '/awareness', label: 'Solar awareness' },
  { to: '/schemes', label: 'Government schemes' },
  { to: '/services', label: 'Find solar services' },
  { to: '/about', label: 'About us' },
  { to: '/contact', label: 'Contact' },
]

function linkClass({ isActive }) {
  return `nav-link${isActive ? ' is-active' : ''}`
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const moreMenuRef = useRef(null)
  const { user, logout } = useAuth()

  function closeMenu() {
    setMenuOpen(false)
    if (moreMenuRef.current) moreMenuRef.current.open = false
  }

  function toggleMenu() {
    if (menuOpen) {
      closeMenu()
      return
    }
    setMenuOpen(true)
  }

  async function handleLogout() {
    setLogoutError('')
    try {
      await logout()
      closeMenu()
    } catch {
      setLogoutError('Unable to log out. Please try again.')
    }
  }

  return (
    <header className="site-header">
      <div className="header-inner container">
        <Link className="brand" to="/" aria-label="SolarSmart home" onClick={closeMenu}>
          <span className="brand-mark"><Leaf size={21} strokeWidth={2.2} /></span>
          <span>solar<span className="brand-light">smart</span></span>
        </Link>

        <button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="menu-toggle"
          onClick={toggleMenu}
          type="button"
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        <nav className={`main-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
          {primaryLinks.map((item) => (
            <NavLink
              className={linkClass}
              end={item.end}
              key={item.to}
              onClick={closeMenu}
              to={item.to}
            >
              {item.label}
            </NavLink>
          ))}
          <SearchBar placeholder="Search solar..." />
          <details className="nav-more" ref={moreMenuRef}>
            <summary>Discover <span className="chevron">⌄</span></summary>
            <div className="nav-dropdown">
              {moreLinks.map((item) => (
                <NavLink className={linkClass} key={item.to} onClick={closeMenu} to={item.to}>
                  {item.label}
                </NavLink>
              ))}
            </div>
          </details>
          {user ? (
            <div className="auth-nav-user">
              <Link aria-label="Open your profile" className="auth-nav-name" onClick={closeMenu} to="/profile">
                <span className="auth-nav-avatar"><UserRound size={15} /></span>
                {user.fullName}
              </Link>
              <button className="auth-nav-logout" onClick={handleLogout} type="button">Log out</button>
            </div>
          ) : (
            <div className="auth-nav-links">
              <Link className="auth-nav-login" onClick={closeMenu} to="/login">Log in</Link>
              <Link className="button button-small auth-nav-register" onClick={closeMenu} to="/register">Register</Link>
            </div>
          )}
          <Link className="button button-small header-cta" onClick={closeMenu} to="/calculator">
            Get started <ArrowUpRight size={15} />
          </Link>
          {logoutError && <span className="auth-nav-error" role="alert">{logoutError}</span>}
        </nav>
      </div>
    </header>
  )
}
