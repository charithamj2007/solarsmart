import { searchDocuments } from '../data/searchData'

export function normalizeSearchText(value) {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('en-IN')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function scoreDocument(document, queryTerms, normalizedQuery) {
  const title = normalizeSearchText(document.title)
  const fullText = normalizeSearchText([
    document.title,
    document.description,
    document.category,
    document.keywords,
  ].join(' '))
  const searchableTerms = fullText.split(' ')

  if (!queryTerms.every((term) => searchableTerms.some((word) => word.includes(term)))) {
    return 0
  }

  let score = title.includes(normalizedQuery) ? 12 : 0
  for (const term of queryTerms) {
    if (title.split(' ').some((word) => word === term)) score += 5
    else if (title.split(' ').some((word) => word.includes(term))) score += 3
    else score += 1
  }
  return score
}

export function searchContent(query, category = 'All') {
  const normalizedQuery = normalizeSearchText(query)
  const queryTerms = normalizedQuery.split(' ').filter(Boolean)

  return searchDocuments
    .filter((document) => category === 'All' || document.category === category)
    .map((document, index) => ({
      document,
      index,
      score: queryTerms.length ? scoreDocument(document, queryTerms, normalizedQuery) : 0,
    }))
    .filter(({ score }) => !queryTerms.length || score > 0)
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .map(({ document }) => document)
}

export function getUniqueQueries(queries) {
  const seen = new Set()
  return queries.filter((query) => {
    const normalized = normalizeSearchText(query)
    if (!normalized || seen.has(normalized)) return false
    seen.add(normalized)
    return true
  })
}
