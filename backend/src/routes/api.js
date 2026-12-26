import { aiRoutes } from './aiRoutes.js'
import { health, capabilities } from '../controllers/status.js'
import express from 'express'

export function createApi(options) {
  const api = express()
  api.disable('x-powered-by')
  api.use((req, res, next) => {
    res.set('Cache-Control', 'no-store')
    res.set('X-Content-Type-Options', 'nosniff')
    next()
  })
  api.use('/ai', aiRoutes(options))
  api.get('/health', health)
  api.get('/capabilities', capabilities)
  api.all(['/health', '/capabilities'], (_req, res) => {
    res.set('Allow', 'GET, HEAD').status(405).json({ error: 'method_not_allowed' })
  })
  api.use((_req, res) => res.status(404).json({ error: 'not_found' }))
  return api
}
