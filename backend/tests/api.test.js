import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createApp } from '../src/app.js'

let server, base
before(async () => {
  server = createApp().listen(0, '127.0.0.1')
  await once(server, 'listening')
  base = 'http://127.0.0.1:' + server.address().port
})
after(() => server.close())

test('health returns no-store JSON', async () => {
  const res = await fetch(base + '/api/health')
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('cache-control'), 'no-store')
  assert.equal(res.headers.get('x-powered-by'), null)
  assert.deepEqual(await res.json(), { status: 'ok' })
})
test('capabilities report configuration without credentials', async () => {
  const res = await fetch(base + '/api/capabilities')
  const body = await res.json()
  assert.equal(typeof body.ai,'boolean')
  assert.deepEqual(body, { analysis:'local', generation:'local', ai:body.ai, breachCheck: 'opt-in-browser' })
})
test('reject writes and unknown routes without echoing input', async () => {
  const res = await fetch(base + '/api/health', { method:'POST', body:'test-only' })
  assert.equal(res.status, 405)
  assert.deepEqual(await res.json(), { error:'method_not_allowed' })
  const missing = await fetch(base + '/api/missing')
  assert.equal(missing.status, 404)
  assert.deepEqual(await missing.json(), { error:'not_found' })
})
test('server does not publish source or project configuration', async () => {
  for (const path of ['/package.json','/backend/src/routes/api.js', '/datasets/README.md','/.env','/src/App.jsx']) {
    assert.equal((await fetch(base + path)).status, 404)
  }
})
