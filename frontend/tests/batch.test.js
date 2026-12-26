import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { analyzeBatch, parseCsv, report, summarize } from '../src/analysis/batch.js'
import { checkBreach } from '../src/services/breach.js'

test('CSV delimiters, quotes, BOM, invalid columns and input sizes', () => {
  assert.deepEqual(parseCsv('\uFEFFid;sample\r\n1;"a,b"\r\n'),[['id','sample'],['1','a,b']])
  assert.throws(()=>parseCsv('a,b\n1,2,3'))
  assert.throws(()=>parseCsv('a,b\n1,"bad'))
  assert.throws(()=>parseCsv('x\n'.repeat(5002)))
  assert.equal(analyzeBatch(['x'.repeat(129)])[0].issue,'long')
})

test('1,000 synthetic rows, duplicate totals, valid levels and anonymous export', () => {
  const data = parseCsv(readFileSync(new URL('../../datasets/demo.csv',import.meta.url),'utf8'))
  const values = data.slice(1).map(r=>r[1])
  let done
  const rows = analyzeBatch(values,n=>{done=n})
  const stats = summarize(rows)
  console.log('Dataset stats',JSON.stringify(stats))
  assert.equal(done,1000)
  assert.equal(stats.valid,970)
  assert.equal(stats.duplicates,50)
  assert.deepEqual(stats.levels,[160,210,260,210,130])
  const counts = new Map()
  for (const value of values) counts.set(value,(counts.get(value)||0)+1)
  assert.equal(Math.max(...counts.values()),2)
  assert.equal(counts.size,950)
  assert.deepEqual(summarize(rows.filter(r=>!r.duplicate)).levels,[150,200,250,200,120])
  assert.ok(rows.some(r=>r.issue==='long') && rows.some(r=>r.issue==='empty'))
  assert.equal(stats.levels.reduce((a,b)=>a+b),970)
  const csv=report(rows,{headers:['id','score','level','policy','repeat','risk','breach'],levels:[0,1,2,3,4]})
  for(const sample of values.filter(v=>v.length>=10)) {
    assert.ok(!csv.includes(sample) && !JSON.stringify(rows).includes(sample))
  }
})

test('breach request uses a five-character prefix only, ignores padding, handles failure',async t=>{
  const value='MockTestOnly!'
  const digest=Buffer.from(await crypto.subtle.digest('SHA-1',new TextEncoder().encode(value))).toString('hex').toUpperCase()
  let body=digest.slice(5)+':0'
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.equal(url,'https://api.pwnedpasswords.com/range/'+digest.slice(0,5))
    assert.equal(options.headers['Add-Padding'],'true')
    assert.equal(options.body,undefined)
    assert.equal(options.credentials,'omit')
    return new Response(body,{status:body==='error'?503:200})
  })
  assert.equal(await checkBreach(value),false)
  body=digest.slice(5)+':3'
  assert.equal(await checkBreach(value),true)
  body='invalid'
  await assert.rejects(checkBreach(value))
  body='error'
  await assert.rejects(checkBreach(value))
})
test('CSV selection respects headerless input and ambiguous columns',async()=>{
  const {detectColumns}=await import('../src/analysis/batch.js')
  for(const name of ['ŞİFRE','Parola','Password','sample']){
    assert.deepEqual(detectColumns([['id',name],['1','x']]),{header:true,column:1})
  }
  assert.deepEqual(detectColumns([['x'],['y']]),{header:false,column:0})
  assert.deepEqual(detectColumns([['1','x'],['2','y']]),{header:false,column:-1})
  assert.equal(detectColumns([['password','parola'],['x','y']]).column,-1)
})
