import { ArrowUpRight, Leaf, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'

const footerLinks = [
  { to: '/calculator', label: 'Solar calculator' },
  { to: '/locations', label: 'Explore locations' },
  { to: '/schemes', label: 'Government schemes' },
  { to: '/services', label: 'Find an installer' },
]

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <Link className="brand brand-inverted" to="/">
              <span className="brand-mark"><Leaf size={21} /></span>
              <span>solar<span className="brand-light">smart</span></span>
            </Link>
            <p>Clear answers for a brighter, more sustainable home.</p>
            <Link className="footer-email" to="/contact">Contact SolarSmart</Link>
          </div>
          <div className="footer-links">
            <h3>Explore</h3>
            {footerLinks.map((item) => <Link key={item.to} to={item.to}>{item.label}</Link>)}
          </div>
          <div className="footer-note">
            <span className="footer-note-icon"><MapPin size={18} /></span>
            <h3>Made for your sunshine</h3>
            <p>Use our free tools to understand your rooftop's solar potential.</p>
            <Link to="/calculator">Start with an estimate <ArrowUpRight size={15} /></Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} SolarSmart. All rights reserved.</span>
          <span>Estimates are for guidance and are not a formal quotation.</span>
        </div>
      </div>
    </footer>
  )
}
