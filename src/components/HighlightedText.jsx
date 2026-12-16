import { normalizeSearchText } from '../utils/search'

function escapeExpression(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export default function HighlightedText({ text, query }) {
  const terms = normalizeSearchText(query).split(' ').filter(Boolean)
  if (!terms.length) return text

  const expression = new RegExp(`(${terms.sort((a, b) => b.length - a.length).map(escapeExpression).join('|')})`, 'gi')
  const normalizedTerms = new Set(terms)

  return text.split(expression).map((part, index) => (
    normalizedTerms.has(normalizeSearchText(part))
      ? <mark key={`${part}-${index}`}>{part}</mark>
      : part
  ))
}
