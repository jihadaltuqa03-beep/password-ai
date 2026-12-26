import Papa from 'papaparse'
import zxcvbn from 'zxcvbn'
import { policy, supported, strength } from './policy.js'
import { analyzePatterns } from './patterns.js'

export const maxRows = 5000
export const maxBytes = 2 * 1024 * 1024

export function parseCsv(text) {
  if (!text || text.includes('\0') || text.includes('\uFFFD')) throw Error('csv')
  const delimiters = [',',';','\t']
  const delimiter = delimiters.find(d => Papa.parse(text, { delimiter:d, preview:1 }).data[0]?.length > 1)
  const { data, errors } = Papa.parse(text, {
    delimiter: delimiter || ',', preview: maxRows + 3,
  })
  if (errors.some(e => e.code !== 'UndetectableDelimiter')) throw Error('csv')
  if (/[\n\r]$/.test(text)) data.pop()
  if (!data.length || data[0].length > 100 || data.some(r => r.length !== data[0].length)) throw Error('csv')
  if (data.length > maxRows + 1) throw Error('limit')
  return data
}

export function analyzeBatch(values, progress = () => {}) {
  if (!values.length || values.length > maxRows) throw Error('limit')
  const seen = new Map()
  return values.map((value, i) => {
    const id = i + 1
    if (id % 20 === 0 || id === values.length) progress(id)
    const issue = !value ? 'empty' : value.length > 128 ? 'long' : !supported(value) ? 'invalid' : ''
    if (issue) return { id, issue }
    if (seen.has(value)) return { ...seen.get(value), id, duplicate: true }
    const res = zxcvbn(value)
    const { riskCodes } = analyzePatterns(value, res)
    const row = { id, score: strength(res.score, value.length), level: res.score,
      passed: Object.values(policy(value)).every(Boolean), duplicate: false, risks: riskCodes }
    seen.set(value, row)
    return row
  })
}

export function summarize(rows) {
  const valid = rows.filter(r => !r.issue)
  const risks = {}
  const levels = [0,0,0,0,0]
  let sum = 0
  for (const row of valid) {
    levels[row.level]++
    sum += row.score
    for (const key of row.risks) risks[key] = (risks[key] || 0) + 1
  }
  return { total: rows.length, valid: valid.length, levels, risks,
    mean: valid.length ? Math.round(sum / valid.length) : '—',
    passed: valid.filter(r => r.passed).length, duplicates: valid.filter(r => r.duplicate).length }
}

export function report(rows, labels) {
  return '\uFEFF' + Papa.unparse([labels.headers, ...rows.map(r => [
    r.id, r.score ?? '', r.issue ? labels[r.issue] : labels.levels[r.level],
    r.issue ? '' : r.passed ? labels.yes : labels.no,
    r.issue ? '' : r.duplicate ? labels.yes : labels.no,
    r.risks?.map(k => labels[k]).join(' / ') || '', labels.unchecked,
  ])], { escapeFormulae: true })
}

export function detectColumns(data) {
  const names = data[0].map(s => s.trim().replaceAll('İ','i').toLowerCase().replace(/[ _-]/g,''))
  const matches = names.flatMap((name,i) =>
    ['password','passwords','pwd','parola','parolalar','şifre','sifre','şifreler','sample','örnek'].includes(name) ? [i] : [])
  const header = data.length > 1 && (matches.length > 0 || names.some(n => ['id','username','email','kullanıcıadı'].includes(n)))
  return { header, column: names.length === 1 ? 0 : matches.length === 1 && header ? matches[0] : -1 }
}
