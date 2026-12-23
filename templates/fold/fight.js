import { initial, pick } from '../../templates/simulation.js'
// A vertex is four signs packed into four bits. Each move crosses one edge.
function rupture(s) {
  let mask = 0
  for (let i = 0; i < s.phase; i++) {
    const unused = [1, 2, 4, 8].filter(bit => !(bit & mask))
    mask |= unused[pick(s, unused.length)]
  }
  s.target = s.vertex ^ mask
  s.period = 540 - s.phase * 60
}
export function create(seed) {
  const s = { ...initial(seed), vertex: 0, at: 0 }
  rupture(s)
  return s
}
export function step(s, action) {
  if (action) s.vertex ^= 1 << (action - 1)
  if (s.t + 1 - s.at < s.period) return
  if (s.vertex === s.target) s.progress += 5
  else s.harm += 20
  s.phase = Math.min(4, 1 + Math.floor(s.progress / 25))
  s.at = s.t + 1
  rupture(s)
}
