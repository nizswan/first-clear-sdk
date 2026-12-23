import { initial, pick } from '../../templates/simulation.js'

// Add or remove rows to change the number of phases. Progress advances by 4 per gate.
const phases = [
  { at: 0, ticks: 180 },
  { at: 36, ticks: 150 },
  { at: 68, ticks: 120 }
]
function gate(s) {
  s.open = (s.lane + 1 + pick(s, 2)) % 3
  s.at = s.t + 1
  s.period = phases[s.phase - 1].ticks
}
export function create(seed) {
  const s = { ...initial(seed), lane: 1, x: 1 }
  gate(s)
  s.at = 0
  return s
}
export function step(s, action) {
  if (action === 1 || action === 2) s.lane = Math.max(0, Math.min(2, s.lane + (action === 1 ? -1 : 1)))
  if (action >= 3) s.lane = action - 3
  s.x += Math.max(-0.08, Math.min(0.08, s.lane - s.x))
  if (s.t + 1 - s.at < s.period) return
  if (Math.abs(s.x - s.open) < 0.32) s.progress += 4
  else s.harm += 25
  if (s.progress >= phases[s.phase]?.at) s.phase++
  gate(s)
}
