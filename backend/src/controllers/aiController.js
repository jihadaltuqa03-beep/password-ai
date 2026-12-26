import { individualContext, batchContext, comparisonContext } from '../services/ai/context.js'
import { geminiSettings } from '../config/gemini.js'
import { generateAdvice } from '../services/ai/geminiService.js'

export function advisor({ settings = geminiSettings, generate = generateAdvice } = {}) {
  let recent = []
  let active = 0
  return async (req, res) => {
    const fail = (status,error) => res.status(status).json({ error })
    const kind = req.params.kind
    if (!['individual','batch','comparison'].includes(kind)) return fail(404,'not_found')
    let context
    const lang = req.body?.lang
    try {
      if (!['tr','en'].includes(lang) || Object.keys(req.body).length !== 2) throw new Error()
      context = ({ individual:individualContext, batch:batchContext, comparison:comparisonContext })[kind](req.body.context)
    } catch { return fail(400,'invalid_context') }
    const config = settings()
    if (!config.configured) return fail(503,'not_configured')
    const now = Date.now()
    recent = recent.filter(time => now - time < 60000)
    if (active >= 2 || recent.length >= 8) return fail(429,'rate_limit')
    recent.push(now)
    active++
    const controller = new AbortController()
    res.once('close', () => controller.abort())
    const timer = setTimeout(()=>controller.abort(),26000)
    try {
      const result = await generate(config,kind,lang,context,controller.signal)
      if (!res.destroyed) res.json(result)
    } catch (error) {
      if (res.destroyed) return
      if (error.status === 503) return fail(503,'offline')
      if (error.status === 429) return fail(429,'rate_limit')
      if ([400,401,403,404].includes(error.status)) return fail(502,'access')
      return fail(502,'unavailable')
    } finally {
      clearTimeout(timer)
      active--
    }
  }
}
