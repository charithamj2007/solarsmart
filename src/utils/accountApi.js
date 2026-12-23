export async function accountRequest(path, options = {}) {
  const response = await fetch(`/api/account${path}`, {
    ...options,
    credentials: 'same-origin',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })

  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error(`Account service returned an unexpected response (${response.status}).`)
  }
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'Account request failed.')
  return result
}
