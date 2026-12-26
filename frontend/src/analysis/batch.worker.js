import { analyzeBatch } from './batch.js'

self.onmessage = ({ data }) => {
  try {
    const rows = analyzeBatch(data, done => self.postMessage({ done }))
    self.postMessage({ rows })
  } catch {
    self.postMessage({ error: true })
  }
}
