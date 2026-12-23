import assert from 'node:assert/strict'
import { check } from './contract.mjs'

const win = (actions, log = [], ticks = 4000) => check([
  ['ready'], ['start'], ...actions, ['inputLog', log], ['win']
], ticks, 60)
const finish = ['hit', 100]
assert.equal(win([finish]).phase, 1)
assert.equal(win([...Array.from({ length: 99 }, (_, i) => ['phase', i + 2]), finish]).phase, 100)
for (const invalid of [
  [['phase', 3], finish], [['phase', 2], ['phase', 2], finish],
  [['hit', 101]], [['hit', 0.5], ['hit', 99.5]], [['damage', 100], finish],
  [finish, ['phase', 2]], [['hit', 99]], [['hit', 5], finish]
]) assert.throws(() => win(invalid))
for (const invalid of [[[2, 1], [1, 2]], [[4007, 1]], [[0, 2147483648]], Array(4001).fill([1, 1]), Array(4000).fill([1000, 2147483647])]) {
  assert.throws(() => win([finish], invalid))
}
for (const ticks of [899, 10801]) assert.throws(() => win([finish], [], ticks))
console.log('Phase, timing, damage and input bounds passed')
