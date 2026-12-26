export async function checkHealth(signal) {
  const response = await fetch('/api/health', { signal, cache: 'no-store', credentials: 'omit' })
  return response.ok && (await response.json()).status === 'ok'
}
