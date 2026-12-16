import { useMemo, useState } from 'react'
import { Clock3, Search, Sparkles } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import PageIntro from '../components/PageIntro'
import SearchBar from '../components/SearchBar'
import SearchResults from '../components/SearchResults'
import SectionHeading from '../components/SectionHeading'
import { POPULAR_SEARCHES, SEARCH_CATEGORIES } from '../data/searchData'
import useSearchHistory from '../hooks/useSearchHistory'
import { searchContent } from '../utils/search'

export default function SmartSearch() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [activeFilter, setActiveFilter] = useState('All')
  const { recentSearches, addSearch, clearSearches } = useSearchHistory()
  const query = searchParams.get('q') || ''
  const results = useMemo(() => {
    if (query.trim()) return searchContent(query, activeFilter)
    return searchContent('solar', activeFilter).slice(0, 6)
  }, [activeFilter, query])

  function updateQuery(value) {
    const trimmed = value.trim()
    if (trimmed) setSearchParams({ q: trimmed })
    else setSearchParams({}, { replace: true })
  }

  function runPopularSearch(value) {
    addSearch(value)
    updateQuery(value)
  }

  return (
    <>
      <PageIntro eyebrow="SMART SEARCH" title={<>Find a clear answer<br className="desktop-break" /> to your solar questions.</>} description="Search practical solar guidance, tools and resources—all in one place." />
      <section className="container search-page section-block section-top">
        <SearchBar
          initialQuery={query}
          onClear={() => updateQuery('')}
          onSearch={updateQuery}
          placeholder="Search solar panels, cities, schemes..."
          variant="page"
        />
        <div className="popular-searches">
          <div className="popular-search-heading"><Sparkles size={14} /><span>POPULAR SEARCHES</span></div>
          <div className="suggestion-row">
            {POPULAR_SEARCHES.map((search) => (
              <button key={search} onClick={() => runPopularSearch(search)} type="button">{search}</button>
            ))}
          </div>
        </div>
        {recentSearches.length > 0 && (
          <div className="recent-searches">
            <div className="recent-search-heading">
              <span><Clock3 size={14} /> RECENT SEARCHES</span>
              <button onClick={clearSearches} type="button">Clear history</button>
            </div>
            <div className="recent-search-list">
              {recentSearches.map((search) => (
                <button key={search} onClick={() => runPopularSearch(search)} type="button">{search}</button>
              ))}
            </div>
          </div>
        )}

        <div className="search-filter-bar">
          <div className="search-results-heading">
            <div><Search size={15} /><span>{query ? `${results.length} result${results.length === 1 ? '' : 's'} for “${query}”` : 'Popular solar resources'}</span></div>
          </div>
          <div className="search-filters" aria-label="Filter search results">
            {SEARCH_CATEGORIES.map((category) => (
              <button
                aria-pressed={activeFilter === category}
                className={activeFilter === category ? 'is-selected' : ''}
                key={category}
                onClick={() => setActiveFilter(category)}
                type="button"
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <SearchResults query={query} results={results} />
        {!query && (
          <div className="search-help-links">
            <SectionHeading eyebrow="EXPLORE SOLARSMART" title="Looking for a place to begin?" description="Go straight to the tools and guides that help you plan your next step." />
            <div className="link-pills"><Link to="/calculator">Solar calculator <span>↗</span></Link><Link to="/locations">Location explorer <span>↗</span></Link><Link to="/schemes">Government schemes <span>↗</span></Link></div>
          </div>
        )}
      </section>
    </>
  )
}
