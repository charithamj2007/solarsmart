import { Link } from 'react-router-dom'

export default function PageIntro({ eyebrow, title, description, action, to = '/calculator' }) {
  return (
    <section className="page-intro">
      <div className="container page-intro-inner">
        <div className="page-intro-copy">
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {action && <Link className="button button-outline" to={to}>{action}</Link>}
      </div>
    </section>
  )
}
