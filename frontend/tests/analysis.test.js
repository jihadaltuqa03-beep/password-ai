import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { policy, supported, strength } from '../src/analysis/policy.js'
import { makeAlternatives } from '../src/utils/generator.js'
import { analyzePatterns } from '../src/analysis/patterns.js'

test('Turkish letters and eight-character policy', () => {
  assert.equal(policy('ŞğİıçÜö').sym, false)
  assert.equal(policy('ŞğİıçÜö').len, false)
  assert.ok(Object.values(policy('ŞğİıçÜ1!')).every(Boolean))
  for (const c of [' ', '😀', 'ع', '\n']) assert.equal(supported('abc' + c), false)
  assert.ok(supported('ÇĞİÖŞÜçğıöşü123!'))
})

test('generated alternatives satisfy policy and length', () => {
  for (const lang of ['tr','en']) {
    const samples = makeAlternatives({balanced:19,extended:35,wordCount:9},lang)
    assert.deepEqual(samples.slice(0,2).map(v=>v.length),[19,35])
    assert.equal(samples[2].split('-').length,10)
    for (const s of samples) assert.ok(supported(s) && Object.values(policy(s)).every(Boolean))
  }
  assert.throws(()=>makeAlternatives({balanced:20,extended:18,wordCount:9},'tr'))
})

test('one score for both panels, no matched token in feedback', () => {
  for (const score of [0,1,2,3,4]) {
    const result = analyzePatterns('parola123!', { score })
    assert.equal(result.aiScore, strength(score, 10))
    assert.ok(!JSON.stringify(result).includes('parola'))
  }
  assert.equal(strength(0, 0), 0)
})

test('App storage access limited to preferences', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
  assert.doesNotMatch(app, /cipherpulse_history|STORAGE_KEYS.history/)
  for (const line of app.split('\n').filter(s => s.includes('localStorage'))) {
    assert.match(line, /localStorage\.(getItem|setItem)\(STORAGE_KEYS\.(theme|lang)\b/)
  }
})
