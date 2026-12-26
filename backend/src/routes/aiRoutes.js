import express from 'express'
import { advisor } from '../controllers/aiController.js'

export function aiRoutes(options) {
  const router = express.Router()
  router.post('/:kind', (req,res,next) => {
    if (!req.is('application/json') || (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host && req.headers.origin !== 'https://' + req.headers.host)) {
      return res.status(403).json({error:'forbidden'})
    }
    next()
  }, express.json({limit:'3kb'}), advisor(options))
  router.use((error,_req,res,_next) => {
    res.status(error.status === 413 ? 413 : 400).json({error:'invalid_context'})
  })
  return router
}
