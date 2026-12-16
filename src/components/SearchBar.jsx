import { useEffect, useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { POPULAR_SEARCHES } from '../data/searchData'
import useSearchHistory from '../hooks/useSearchHistory'
import { getUniqueQueries, searchContent } from '../utils/search'
import SearchSuggestions from './SearchSuggestions'

export default function SearchBar({
  variant = 'header',
  initialQuery = '',
  placeholder = 'Search solar topics...',
  onSearch,
  onClear,
}) {
  const [query, setQuery] = useState(initialQuery)
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const navigate = useNavigate()
  const { recentSearches, addSearch } = useSearchHistory()

  useEffect(() => {
    setQuery(initialQuery)
    setActiveIndex(-1)
  }, [initialQuery])

  const suggestions = useMemo(() => {
    const trimmedQuery = query.trim()
    if (trimmedQuery) {
      return searchContent(trimmedQuery).slice(0, 7).map((result) => ({
        ...result,
        kind: 'result',
        section: 'Matching results',
      }))
    }

    const recent = recentSearches.map((search, index) => ({
      id: `recent-${index}-${search}`,
      title: search,
      description: 'Search this topic again',
      kind: 'recent',
      section: 'Recent searches',
    }))
    const recentTerms = new Set(recentSearches.map((search) => search.toLocaleLowerCase('en-IN')))
    const popular = getUniqueQueries(POPULAR_SEARCHES)
      .filter((search) => !recentTerms.has(search.toLocaleLowerCase('en-IN')))
      .map((search) => ({
        id: `popular-${search}`,
        title: search,
        description: 'Popular topic',
        kind: 'popular',
        section: 'Popular searches',
      }))

    return [...recent, ...popular].slice(0, 8)
  }, [query, recentSearches])

  function runSearch(searchValue) {
    const search = searchValue.trim()
    setQuery(search)
    setIsOpen(false)
    setActiveIndex(-1)
    if (search) addSearch(search)
    if (onSearch) {
      onSearch(search)
    } else {
      navigate(search ? `/search?q=${encodeURIComponent(search)}` : '/search')
    }
  }

  function selectSuggestion(suggestion) {
    if (suggestion.kind === 'result') {
      addSearch(query.trim() || suggestion.title)
      setQuery(suggestion.title)
      setIsOpen(false)
      setActiveIndex(-1)
      navigate(suggestion.href)
      return
    }
    runSearch(suggestion.title)
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (isOpen && activeIndex >= 0 && suggestions[activeIndex]) {
      selectSuggestion(suggestions[activeIndex])
      return
    }
    runSearch(query)
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown' && suggestions.length) {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((index) => (index + 1) % suggestions.length)
    } else if (event.key === 'ArrowUp' && suggestions.length) {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((index) => (index <= 0 ? suggestions.length - 1 : index - 1))
    } else if (event.key === 'Escape') {
      setIsOpen(false)
      setActiveIndex(-1)
    }
  }

  function clearQuery() {
    setQuery('')
    setActiveIndex(-1)
    setIsOpen(true)
    onClear?.()
  }

  return (
    <form
      className={`search-bar search-bar-${variant}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false)
      }}
      onSubmit={handleSubmit}
      role="search"
    >
      <div className="search-input-wrap">
        <Search aria-hidden="true" className="search-input-icon" size={variant === 'header' ? 16 : 19} />
        <label className="sr-only" htmlFor={`solarsmart-search-${variant}`}>Search SolarSmart</label>
        <input
          aria-activedescendant={activeIndex >= 0 ? `search-option-${activeIndex}` : undefined}
          aria-autocomplete="list"
          aria-controls="search-suggestions"
          aria-expanded={isOpen && suggestions.length > 0}
          autoComplete="off"
          autoFocus={variant === 'page'}
          id={`solarsmart-search-${variant}`}
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveIndex(-1)
            setIsOpen(true)
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          role="combobox"
          value={query}
        />
        {query && (
          <button aria-label="Clear search" className="search-clear" onClick={clearQuery} type="button">
            <X size={variant === 'header' ? 14 : 17} />
          </button>
        )}
        <button aria-label="Search" className="search-submit" type="submit">
          <Search size={variant === 'header' ? 15 : 18} />
          {variant === 'page' && <span>Search</span>}
        </button>
      </div>
      {isOpen && (suggestions.length > 0 || query.trim()) && (
        <SearchSuggestions
          activeIndex={activeIndex}
          onActiveChange={setActiveIndex}
          onSelect={selectSuggestion}
          query={query}
          suggestions={suggestions}
        />
      )}
    </form>
  )
}
