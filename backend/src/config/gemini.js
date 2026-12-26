import { readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'

export function geminiSettings() {
  let local = {}
  try {
    local = parseEnv(readFileSync(new URL('../../.env', import.meta.url), 'utf8'))
  } catch (error) {
    if (error.code !== 'ENOENT') return { configured: false }
  }
  const key = (local.GEMINI_API_KEY ?? process.env.GEMINI_API_KEY ?? '').trim()
  const model = local.GEMINI_MODEL || process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
  return { configured: !!key && /^gemini-[a-z0-9.-]{2,80}$/.test(model), key, model }
}
