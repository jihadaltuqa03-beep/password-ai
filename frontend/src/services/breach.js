export async function checkBreach(value, signal) {
  if (!value) throw Error('Empty input')
  // SHA-1 is only the lookup format required by Pwned Passwords.
  const hash = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(value))
  const hex = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2,'0')).join('').toUpperCase()
  const response = await fetch('https://api.pwnedpasswords.com/range/' + hex.slice(0,5), {
    signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
    redirect: 'error', headers: { 'Add-Padding': 'true' },
  })
  if (!response.ok) throw Error('Unavailable')
  const lines = (await response.text()).trim().split(/\r?\n/)
  if (!lines.every(line => /^[A-F0-9]{35}:\d+$/i.test(line))) throw Error('Invalid response')
  return lines.some(line => line.slice(0,35).toUpperCase() === hex.slice(5) && Number(line.slice(36)) > 0)
}
