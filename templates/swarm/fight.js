import { initial, pick } from '../../templates/simulation.js'
function launch(s) {
  const previous = s.flocks.at(-1)?.side ?? s.facing
  s.flocks.push({ side: (previous + 1 + pick(s, 3)) % 4, impact: s.t + 156 })
}
export function create(seed) {
  const s = { ...initial(seed), facing: 0, flocks: [] }
  launch(s)
  return s
}
export function step(s, action) {
  if (action) s.facing = action - 1
  if (s.t && s.t % 78 === 0) launch(s)
  const next = s.flocks[0]
  if (next.impact === s.t + 1) {
    if (s.facing === next.side) s.progress += 2
    else s.harm += 20
    s.lastSide = s.flocks.shift().side
  }
}
