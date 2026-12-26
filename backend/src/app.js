import express from 'express'
import { fileURLToPath } from 'node:url'
import { createApi } from './routes/api.js'

export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  app.use('/api', createApi())
  app.use(express.static(fileURLToPath(new URL('../../frontend/dist/', import.meta.url))))
  return app
}
