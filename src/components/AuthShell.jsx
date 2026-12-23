import { Leaf, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function AuthShell({ children, eyebrow = 'WELCOME TO SOLARSMART' }) {
  return (
    <main className="auth-page">
      <div aria-hidden="true" className="auth-particles">
        {Array.from({ length: 8 }, (_, index) => <span key={index} />)}
      </div>
      <div className="auth-orbit auth-orbit-one" />
      <div className="auth-orbit auth-orbit-two" />
      <div className="auth-layout">
        <aside className="auth-story">
          <Link aria-label="SolarSmart home" className="auth-brand" to="/">
            <span className="auth-brand-mark"><Leaf size={22} /></span>
            <span>solar<span>smart</span></span>
          </Link>
          <span className="auth-story-eyebrow"><Zap size={14} /> {eyebrow}</span>
          <h2>Make room for a brighter energy future.</h2>
          <p>Explore practical solar insights, understand your options and move forward at your own pace.</p>
          <div className="auth-story-glow" />
        </aside>
        <section className="auth-panel">
          {children}
        </section>
      </div>
      <Link className="auth-home-link" to="/">Return to SolarSmart</Link>
    </main>
  )
}
