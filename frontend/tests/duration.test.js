import test from 'node:test'
import assert from 'node:assert/strict'
import { durationLabel } from '../src/utils/duration.js'

test('display thresholds and upper bound in both languages', () => {
  const year = 365 * 86400
  for (const [time, expected] of [[0.2,'Under a second'],[1,'Seconds'],[60,'Minutes'],[3600,'Hours'],[86400,'Days'],[604800,'Weeks'],[2592000,'Months'],[year,'1–9 years'],[10*year,'10–99 years'],[100*year-1,'10–99 years'],[100*year,'100 years or more'],[NaN,'—']]) {
    assert.equal(durationLabel(time,'en'), expected)
  }
  assert.equal(durationLabel(1e80,'tr'),'100 yıl veya daha fazla')
  assert.equal(durationLabel(0.1,'tr'),'Bir saniyeden az')
})
