import { useEffect, useMemo, useState } from 'react'
import { Check, ChevronDown, MapPin, Search, X } from 'lucide-react'
import { INDIAN_STATES, POPULAR_CITY_IDS, locationData } from '../data/locationData'

function normalize(value) {
  return value.trim().toLocaleLowerCase('en-IN')
}

export default function LocationSearch({ selectedLocation, onSelect, onManualSelect }) {
  const [query, setQuery] = useState(selectedLocation.city)
  const [stateFilter, setStateFilter] = useState('')
  const [activeIndex, setActiveIndex] = useState(-1)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    setQuery(selectedLocation.city)
  }, [selectedLocation.city])

  const suggestions = useMemo(() => {
    const term = normalize(query)
    return locationData
      .filter((location) => !stateFilter || location.state === stateFilter)
      .filter((location) => !term || normalize(`${location.city} ${location.state}`).includes(term))
      .slice(0, 7)
  }, [query, stateFilter])

  const popularLocations = useMemo(() => POPULAR_CITY_IDS
    .map((id) => locationData.find((location) => location.id === id))
    .filter((location) => location && (!stateFilter || location.state === stateFilter)), [stateFilter])

  function chooseLocation(location) {
    onSelect(location)
    setQuery(location.city)
    setActiveIndex(-1)
    setIsOpen(false)
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      chooseLocation(suggestions[activeIndex])
      return
    }

    const exactMatch = suggestions.find((location) => normalize(location.city) === normalize(query))
    if (exactMatch) {
      chooseLocation(exactMatch)
    } else if (query.trim()) {
      onManualSelect(query.trim(), stateFilter || 'Unspecified state')
      setIsOpen(false)
    }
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

  return (
    <section className="location-search-panel" aria-label="Find a location">
      <div className="location-search-intro">
        <span className="eyebrow">YOUR LOCATION</span>
        <h2>Find your local sunshine.</h2>
        <p>Choose a city for an illustrative solar starting point, or enter a location to use your own sunlight-hours assumption.</p>
      </div>
      <div className="location-search-controls">
        <form
          className="location-search-form"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false)
          }}
          onSubmit={handleSubmit}
          role="search"
        >
          <div className="location-query-wrap">
            <Search aria-hidden="true" size={18} />
            <label className="sr-only" htmlFor="location-query">Search an Indian city or state</label>
            <input
              aria-activedescendant={activeIndex >= 0 ? `location-option-${activeIndex}` : undefined}
              aria-autocomplete="list"
              aria-controls="location-suggestions"
              aria-expanded={isOpen && suggestions.length > 0}
              autoComplete="off"
              id="location-query"
              onChange={(event) => {
                setQuery(event.target.value)
                setActiveIndex(-1)
                setIsOpen(true)
              }}
              onFocus={() => setIsOpen(true)}
              onKeyDown={handleKeyDown}
              placeholder="Search a city or state..."
              role="combobox"
              value={query}
            />
            {query && <button aria-label="Clear location search" className="location-clear" onClick={() => { setQuery(''); setIsOpen(true) }} type="button"><X size={15} /></button>}
            <button aria-label="Choose location" className="location-search-submit" type="submit"><Search size={16} /><span>Find</span></button>
            {isOpen && (
              <div className="location-suggestions" id="location-suggestions" role="listbox" aria-label="City suggestions">
                {suggestions.length ? suggestions.map((location, index) => (
                  <button
                    aria-selected={activeIndex === index}
                    className={`location-suggestion${activeIndex === index ? ' is-active' : ''}`}
                    id={`location-option-${index}`}
                    key={location.id}
                    onClick={() => chooseLocation(location)}
                    onMouseDown={(event) => event.preventDefault()}
                    role="option"
                    type="button"
                  >
                    <span className="location-suggestion-icon"><MapPin size={15} /></span>
                    <span><strong>{location.city}</strong><small>{location.state} · {location.peakSunHours.toFixed(1)} sample hours/day</small></span>
                    {selectedLocation.id === location.id && <Check size={15} />}
                  </button>
                )) : query.trim() ? (
                  <div className="location-no-match">
                    <span>No sample city matches “{query.trim()}”.</span>
                    <button onClick={handleSubmit} type="button">Use this location manually</button>
                  </div>
                ) : <p className="location-suggestion-hint">Choose a state or try a popular city below.</p>}
              </div>
            )}
          </div>
        </form>
        <label className="state-select-wrap" htmlFor="location-state">
          <span>Filter by state</span>
          <select id="location-state" onChange={(event) => { setStateFilter(event.target.value); setQuery(''); setIsOpen(true); setActiveIndex(-1) }} value={stateFilter}>
            <option value="">All sample states</option>
            {INDIAN_STATES.map((state) => <option key={state} value={state}>{state}</option>)}
          </select>
          <ChevronDown aria-hidden="true" size={15} />
        </label>
      </div>
      <div className="popular-location-list">
        <span>POPULAR LOCATIONS</span>
        <div>
          {popularLocations.map((location) => (
            <button
              aria-pressed={selectedLocation.id === location.id}
              className={selectedLocation.id === location.id ? 'is-selected' : ''}
              key={location.id}
              onClick={() => chooseLocation(location)}
              type="button"
            >
              {location.city}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
