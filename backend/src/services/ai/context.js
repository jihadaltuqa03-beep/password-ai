// No provider is invoked here. Only validated, bounded metadata can leave this boundary.
const risks = ['common','keyboard','sequence','repeat','year','short','diversity']

function check(condition) {
  if (!condition) throw new TypeError('Invalid analysis context')
}
function integer(value, min, max) {
  check(Number.isInteger(value) && value >= min && value <= max)
  return value
}
function exact(obj, fields) {
  check(obj && typeof obj === 'object' && !Array.isArray(obj))
  check(Object.keys(obj).every(key => fields.includes(key)))
  check(fields.every(key => Object.hasOwn(obj, key)))
}

export function individualContext(data) {
  exact(data, ['score','length','risks','checksPassed'])
  check(Array.isArray(data.risks) && data.risks.length <= risks.length)
  check(data.risks.every(key => risks.includes(key)))
  return {
    score: integer(data.score,0,100),
    length: integer(data.length,1,128),
    checksPassed: integer(data.checksPassed,0,5),
    risks: [...new Set(data.risks)],
  }
}

export function batchContext(data) {
  exact(data, ['total','valid','mean','levels','risks','passed','duplicates'])
  const total = integer(data.total,1,5000)
  const valid = integer(data.valid,1,total)
  check(Array.isArray(data.levels) && data.levels.length === 5)
  const levels = data.levels.map(n => integer(n,0,valid))
  check(levels.reduce((a,b)=>a+b,0) === valid)
  check(data.risks && typeof data.risks === 'object' && !Array.isArray(data.risks))
  const counts = {}
  for (const [key,count] of Object.entries(data.risks)) {
    check(risks.includes(key))
    counts[key] = integer(count,0,valid)
  }
  return { total, valid, levels, risks: counts, mean: integer(data.mean,0,100),
    passed: integer(data.passed,0,valid), duplicates: integer(data.duplicates,0,valid-1) }
}

export function comparisonContext(data) {
  exact(data, ['original','alternatives'])
  check(Array.isArray(data.alternatives) && data.alternatives.length === 3)
  return { original:individualContext(data.original), alternatives:data.alternatives.map(individualContext) }
}
