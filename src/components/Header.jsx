import { useRef, useState } from 'react'
import { ArrowUpRight, Leaf, Menu, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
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
  const moreMenuRef = useRef(null)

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
          <Link className="button button-small header-cta" onClick={closeMenu} to="/calculator">
            Get started <ArrowUpRight size={15} />
          </Link>
        </nav>
      </div>
    </header>
  )
}
