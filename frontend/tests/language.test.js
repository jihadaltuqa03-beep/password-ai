import test from 'node:test'
import assert from 'node:assert/strict'
import { analyzePatterns } from '../src/analysis/patterns.js'

test('risk messages follow the selected language', () => {
  const tr = analyzePatterns('123456', { score: 0 }, 'tr')
  const en = analyzePatterns('123456', { score: 0 }, 'en')
  assert.match(tr.explanation, /zayıflık/)
  assert.match(tr.detectedSignals.join(' '), /Ardışık/)
  assert.match(en.explanation, /Rule-based/)
  assert.equal(tr.aiScore, en.aiScore)
  assert.equal(analyzePatterns('', null, 'tr').explanation, 'Henüz parola girilmedi.')
})

test('common terms in Turkish and English are detected independently of UI language',()=>{
  for (const value of ['ŞİFRE','şifre','SIFRE','PASSWORD','Parola']) {
    for (const lang of ['tr','en']) assert.ok(analyzePatterns(value,{score:1},lang).riskCodes.includes('common'))
  }
})
