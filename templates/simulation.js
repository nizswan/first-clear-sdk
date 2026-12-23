// A convention for these three starters. Keep progress and harm monotonic.
export function initial(seed) {
  return { seed: seed >>> 0, t: 0, phase: 1, progress: 0, harm: 0, flash: -100, hurt: -100, result: '' }
}
export function pick(s, count) {
  s.seed = (Math.imul(1664525, s.seed) + 1013904223) >>> 0
  return Math.floor(s.seed * count / 4294967296)
}
export function advance(s, step, action, emit) {
  const { phase, progress, harm } = s
  step(s, action)
  s.t++
  if (s.phase !== phase) emit('phase', s.phase)
  if (s.progress > progress) { s.flash = s.t; emit('hit', s.progress - progress) }
  if (s.harm > harm) { s.hurt = s.t; emit('damage', s.harm - harm) }
  if (s.progress === 100) s.result = 'win'
  if (s.harm === 100) s.result = 'lose'
}
