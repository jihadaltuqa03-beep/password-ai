import { geminiSettings } from '../config/gemini.js'
export function health(_req, res) {
  res.json({ status: 'ok' })
}

export function capabilities(_req, res) {
  res.json({ analysis: 'local', generation: 'local', ai: geminiSettings().configured, breachCheck: 'opt-in-browser' })
}
