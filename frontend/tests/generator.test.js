import { test } from 'node:test'
import assert from 'node:assert/strict'
import { groups, generateBatch, randomIndex } from '../src/utils/generator.js'

test('all 15 combinations include each selected group and nothing else', () => {
  for (let mask = 1; mask < 16; mask++) {
    const keys = Object.keys(groups).filter((_,i) => mask & (1 << i))
    for (const [length,count] of [[8,1],[16,3],[64,10]]) {
      const batch = generateBatch(length,count,keys)
      assert.equal(batch.length,count)
      for (const value of batch) {
        assert.equal(value.length,length)
        for (const [key,chars] of Object.entries(groups)) {
          assert.equal([...value].some(c => chars.includes(c)),keys.includes(key))
        }
      }
    }
  }
})

test('reject invalid settings', () => {
  for (const args of [[7,1],[65,1],[8,0],[8,11],[8,1,[]],[8,1,['bad']],[8,1.2]]) {
    assert.throws(() => generateBatch(...args),RangeError)
  }
  assert.throws(() => randomIndex(0),RangeError)
})
