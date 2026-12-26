import test from 'node:test'
import assert from 'node:assert/strict'
import { individualContext, batchContext } from '../src/services/ai/context.js'

test('only allowlisted individual features, no raw input, free text or hashes',()=>{
  const d = {score:42,length:12,risks:['year'],checksPassed:4}
  assert.deepEqual(individualContext(d),d)
  for (const fields of [{password:'synthetic'},{hash:'test'},{risks:['untrusted']},{score:101},{length:'12'}]) {
    assert.throws(()=>individualContext({...d,...fields}))
  }
})
test('only consistent aggregate statistics, no per-record data',()=>{
  const d = {total:12,valid:10,mean:51,levels:[2,2,2,2,2],risks:{short:3},passed:2,duplicates:1}
  assert.deepEqual(batchContext(d),d)
  for (const fields of [{rows:[]},{risks:{secret:1}},{valid:0},{passed:12},{levels:[1,1,1,1,1]}]) {
    assert.throws(()=>batchContext({...d,...fields}))
  }
})
