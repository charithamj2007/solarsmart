import { useCallback, useEffect } from 'react'
import useLocalStorage from './useLocalStorage'
import { normalizeSearchText } from '../utils/search'

const STORAGE_KEY = 'solarsmart-recent-searches'
const HISTORY_EVENT = 'solarsmart:search-history'
const MAX_RECENT_SEARCHES = 7

export default function useSearchHistory() {
  const [storedSearches, setStoredSearches] = useLocalStorage(STORAGE_KEY, [])
  const recentSearches = Array.isArray(storedSearches)
    ? storedSearches.filter((search) => typeof search === 'string')
    : []

  useEffect(() => {
    function syncHistory(event) {
      if (Array.isArray(event.detail)) setStoredSearches(event.detail)
    }

    window.addEventListener(HISTORY_EVENT, syncHistory)
    return () => window.removeEventListener(HISTORY_EVENT, syncHistory)
  }, [setStoredSearches])

  const addSearch = useCallback((value) => {
    const search = String(value ?? '').trim()
    if (!search) return

    const normalized = normalizeSearchText(search)
    const next = [
      search,
      ...recentSearches.filter((item) => normalizeSearchText(item) !== normalized),
    ].slice(0, MAX_RECENT_SEARCHES)
    setStoredSearches(next)
    window.dispatchEvent(new CustomEvent(HISTORY_EVENT, { detail: next }))
  }, [recentSearches, setStoredSearches])

  const clearSearches = useCallback(() => {
    setStoredSearches([])
    window.dispatchEvent(new CustomEvent(HISTORY_EVENT, { detail: [] }))
  }, [setStoredSearches])

  return { recentSearches, addSearch, clearSearches }
}
