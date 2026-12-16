import {
  ArrowUpRight, BookOpen, Calculator, CircleHelp, Landmark, Leaf, MapPin, PanelsTopLeft,
  Sun, Wrench,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import HighlightedText from './HighlightedText'

const icons = {
  book: BookOpen,
  calculator: Calculator,
  government: Landmark,
  help: CircleHelp,
  leaf: Leaf,
  map: MapPin,
  panels: PanelsTopLeft,
  sun: Sun,
  wrench: Wrench,
}

export default function SearchResults({ results, query }) {
  if (!results.length) {
    return (
      <div className="empty-state search-empty">
        <CircleHelp size={23} />
        <h2>No results found</h2>
        <p>Try a shorter phrase or another solar topic. You can also explore the <Link to="/awareness">solar awareness guide</Link>.</p>
      </div>
    )
  }

  return (
    <div className="search-results">
      {results.map((result) => {
        const Icon = icons[result.icon] || Sun
        return (
          <article className="search-result-card" key={result.id}>
            <span className="search-result-icon"><Icon size={18} /></span>
            <div className="search-result-copy">
              <span className="search-result-category">{result.category}</span>
              <h2><Link to={result.href}><HighlightedText query={query} text={result.title} /></Link></h2>
              <p><HighlightedText query={query} text={result.description} /></p>
            </div>
            <Link aria-label={`Open ${result.title}`} className="result-arrow" to={result.href}><ArrowUpRight size={18} /></Link>
          </article>
        )
      })}
    </div>
  )
}
