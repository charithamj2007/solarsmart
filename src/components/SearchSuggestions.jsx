import { ArrowUpRight, Clock3, Sparkles } from 'lucide-react'
import HighlightedText from './HighlightedText'

export default function SearchSuggestions({ suggestions, activeIndex, query, onActiveChange, onSelect }) {
  if (!suggestions.length) {
    return <div className="search-suggestions search-suggestions-empty" id="search-suggestions" role="status">No quick matches. Press Enter to search all topics.</div>
  }

  let previousSection = ''

  return (
    <div className="search-suggestions" id="search-suggestions" role="listbox" aria-label="Search suggestions">
      {suggestions.map((suggestion, index) => {
        const showSection = suggestion.section !== previousSection
        previousSection = suggestion.section
        const Icon = suggestion.kind === 'result' ? ArrowUpRight : suggestion.kind === 'recent' ? Clock3 : Sparkles

        return (
          <div className="search-suggestion-group" key={suggestion.id}>
            {showSection && <div className="suggestion-section-label">{suggestion.section}</div>}
            <button
              aria-selected={activeIndex === index}
              className={`search-suggestion${activeIndex === index ? ' is-active' : ''}`}
              id={`search-option-${index}`}
              onClick={() => onSelect(suggestion)}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => onActiveChange(index)}
              role="option"
              type="button"
            >
              <span className="suggestion-icon"><Icon size={15} /></span>
              <span className="suggestion-copy">
                <strong><HighlightedText query={query} text={suggestion.title} /></strong>
                <small>{suggestion.kind === 'result' ? suggestion.category : suggestion.description}</small>
              </span>
              {suggestion.kind === 'result' && <span className="suggestion-category">{suggestion.category}</span>}
            </button>
          </div>
        )
      })}
    </div>
  )
}
