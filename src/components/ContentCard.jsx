import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function ContentCard({ icon: Icon, eyebrow, title, description, to, linkLabel = 'Explore more', children }) {
  return (
    <article className="content-card">
      {Icon && <span className="content-card-icon"><Icon size={20} strokeWidth={1.8} /></span>}
      {eyebrow && <span className="card-eyebrow">{eyebrow}</span>}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {children}
      {to && <Link className="text-link" to={to}>{linkLabel} <ArrowUpRight size={16} /></Link>}
    </article>
  )
}
