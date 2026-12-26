import test from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import { once } from 'node:events'
import { createApi } from '../src/routes/api.js'
import { parseAdvice, focusAdvice } from '../src/services/ai/geminiService.js'

const context = {score:35,length:10,risks:['short'],checksPassed:4}
const body = {lang:'tr',context}
const advice = {priority:'Length',risk:'high',assessment:'Review',actions:['First','Second'],balanced:18,extended:28,wordCount:8,reasons:['a','b','c']}

async function endpoint(t, generate, configured=true) {
  const server = express().use('/api',createApi({settings:()=>({configured}), generate})).listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>server.close())
  return (value,kind='individual',headers={}) => fetch('http://127.0.0.1:'+server.address().port+'/api/ai/'+kind,{
    method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(value)
  })
}

test('reject unknown fields, external origins and raw passwords before provider call',async t=>{
  let calls=0
  const post=await endpoint(t,async()=>{calls++})
  assert.equal((await post({...body,password:'fixture'})).status,400)
  assert.equal((await post({...body,context:{...context,hash:'fixture'}})).status,400)
  assert.equal((await post(body,'individual',{origin:'https://example.org'})).status,403)
  assert.equal((await post({...body,lang:'invalid'})).status,400)
  assert.equal(calls,0)
})

test('only approved metadata reaches the provider adapter',async t=>{
  const received=[]
  const post=await endpoint(t,async(_config,kind,lang,data)=>{
    received.push({kind,lang,data})
    return {advice,model:'test'}
  })
  assert.equal((await post(body)).status,200)
  const summary={valid:1,total:1,levels:[0,1,0,0,0],mean:35,risks:{short:1},passed:0,duplicates:0}
  assert.equal((await post({lang:'en',context:summary},'batch')).status,200)
  assert.deepEqual(received,[{kind:'individual',lang:'tr',data:context},{kind:'batch',lang:'en',data:summary}])
})

test('missing key, quota and provider failures return safe errors',async t=>{
  const missing=await endpoint(t,async()=>{},false)
  assert.equal((await missing(body)).status,503)
  for(const status of [429,403,500,503]){
    const post=await endpoint(t,async()=>{throw Object.assign(Error('secret-detail'),{status})})
    const res=await post(body)
    assert.equal(res.status,status===503?503:status===429?429:502)
    assert.doesNotMatch(await res.text(),/secret-detail/)
  }
})
test('enforce structured recommendations and generator bounds',()=>{
  assert.deepEqual(parseAdvice('individual',JSON.stringify(advice)),advice)
  const batch={priority:'Length',risk:'high',assessment:'Review',actions:['A','B']}
  assert.deepEqual(parseAdvice('batch',JSON.stringify(batch)),batch)
  for(const patch of [{score:50},{extended:17},{wordCount:7},{actions:['']},{assessment:'<script>'},{strategy:'https://example.org'}]){
    assert.throws(()=>parseAdvice('individual',JSON.stringify({...advice,...patch})))
  }
})

test('comparison checks all four summaries and never passes raw values', async t=>{
  const post=await endpoint(t,async(_cfg,kind,lang,data)=>({kind,lang,data}))
  const group={original:context,alternatives:[context,context,context]}
  assert.equal((await post({lang:'tr',context:group},'comparison')).status,200)
  group.alternatives[1]={...context,value:'private'}
  assert.equal((await post({lang:'tr',context:group},'comparison')).status,400)
  const response={risk:'medium',priority:'Length',assessment:'Review',actions:['A','B'],choice:2}
  assert.equal(parseAdvice('comparison',JSON.stringify(response)).choice,2)
  assert.throws(()=>parseAdvice('comparison',JSON.stringify({...response,choice:4})))
})

test('qualifies exaggerated security claims in Turkish and English',()=>{
  const output=parseAdvice('individual',JSON.stringify({...advice,reasons:['Bu yöntem risklerini ortadan kaldırır.','b','c'],assessment:'It eliminates all risks.'}))
  assert.match(output.reasons[0],/azaltmaya/)
  assert.match(output.assessment,/may reduce risk/)
})

test('clean results allow empty actions; unrelated actions are removed',()=>{
  const good={score:100,checksPassed:5,risks:[]}
  const result=focusAdvice('individual',good,{...advice},'tr')
  assert.deepEqual(result.actions,[])
  assert.match(result.priority,/gerekmiyor/)
  assert.equal(focusAdvice('comparison',{original:good},{...advice,choice:2},'tr').choice,0)
  assert.deepEqual(focusAdvice('individual',context,{...advice,actions:['Enable MFA','Use more characters']},'en').actions,['Use more characters'])
})

test('comparison keeps the explanation without repeating action items', () => {
  const result = focusAdvice('comparison', {original:context}, {...advice,choice:1}, 'en')
  assert.deepEqual(result.actions, [])
  assert.equal(result.choice, 1)
  assert.equal(result.assessment, advice.assessment)
})
