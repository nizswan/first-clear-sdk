// The rules, kept apart from the drawing so they are easy to read, test and change.
// One tick is 1/60 s. Angles are radians. Orbit 0 is close and deals damage, orbit 1 is far and safe from most things.
export const ORBIT = [0.56, 0.86], WARN = 38
export function begin(seed) {
  let n = seed >>> 0 || 1
  return { t: 0, hp: 100, hull: 3, phase: 1, a: Math.PI / 2, orbit: 1, r: ORBIT[1], v: 0, safe: 60, next: 90, last: '', over: '', attacks: [], shots: [], ev: [], rnd: () => ((n = Math.imul(n ^ (n >>> 15), 2246822507) + 0x9e3779b9), ((n ^= n >>> 13) >>> 0) / 2 ** 32) }
}
export const gap = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b))
function attack(s) {
  const two = s.phase === 2, kinds = ['lance', 'sweep', 'burn'].filter(k => k !== s.last), kind = (s.last = kinds[Math.floor(s.rnd() * kinds.length)]), warn = two ? WARN - 6 : WARN + 6
  if (kind === 'lance') for (let i = 0; i < (two ? 4 : 3); i++) s.attacks.push({ kind, at: s.t + i * (two ? 16 : 22), warn, live: 12, a: s.a + s.v * 20 + (i % 2 ? 0.5 : -0.5) * Math.ceil(i / 2), w: 0.17 })
  if (kind === 'sweep') { const d = s.rnd() < 0.5 ? -1 : 1; for (let i = 0; i < (two ? 3 : 2); i++) s.attacks.push({ kind, at: s.t, warn: warn + 12, live: 110, a: s.a + Math.PI / 3 + (i * Math.PI * 2) / (two ? 3 : 2), spin: d * 0.0135, w: 0.1 }) }
  if (kind === 'burn') for (let i = 0; i < (two ? 3 : 2); i++) s.attacks.push({ kind, at: s.t + i * 52, warn: warn + 6, live: 14, orbit: (s.orbit + i) % 2 })
  s.next = s.t + (kind === 'sweep' ? 190 : kind === 'burn' ? (two ? 170 : 150) : two ? 95 : 130)
}
/** move is -1, 0 or 1. swap is true on the tick the orbit changes. */
export function step(s, move, swap) {
  s.ev.length = 0; s.t++; if (s.over) return
  s.v += (move * (s.orbit ? 0.029 : 0.036) - s.v) * 0.25; s.a += s.v
  if (swap) { s.orbit ^= 1; s.ev.push('swap') }
  s.r += (ORBIT[s.orbit] - s.r) * 0.2
  // Only the close orbit is near enough to hurt the star, so safety and progress pull against each other.
  if (s.r < 0.66 && s.t % 30 === 0) s.shots.push({ a: s.a, r: s.r })
  for (const q of s.shots) q.r -= 0.022
  if (s.shots.some(q => q.r < 0.25)) { s.shots = s.shots.filter(q => q.r >= 0.25); s.hp--; s.ev.push('hit'); if (s.hp === 50) { s.phase = 2; s.attacks.length = 0; s.next = s.t + 100; s.ev.push('phase') } if (!s.hp) { s.over = 'win'; s.attacks.length = 0; s.ev.push('win'); return } }
  if (s.t >= s.next) attack(s)
  for (const q of s.attacks) {
    const k = s.t - q.at; if (k === q.warn) s.ev.push('fire'); if (k >= q.warn && q.spin) q.a += q.spin
    if (k < q.warn || k >= q.warn + q.live || s.t < s.safe) continue
    if (q.kind === 'burn' ? Math.abs(s.r - ORBIT[q.orbit]) < 0.11 : Math.abs(gap(s.a, q.a)) * s.r < q.w * 0.5 + 0.02) { s.hull--; s.safe = s.t + 90; s.ev.push('hurt'); if (!s.hull) { s.over = 'lose'; s.ev.push('lose'); return } }
  }
  s.attacks = s.attacks.filter(q => s.t - q.at < q.warn + q.live + 12)
}

// Read all transitions for one tick, preserving order when two pointers change together.
// The same decoder drives verification and watch mode.
export function playback(log) {
  let next = 0, left = 0, right = 0
  return {
    tick(s) {
      let swap = false
      while (next < log.length && log[next][0] === s.t) {
        const code = log[next++][1]
        if (code === 3) swap = true
        else if (code === 1 && !left) left = 1
        else if (code === 11 && left) left = 0
        else if (code === 2 && !right) right = 1
        else if (code === 12 && right) right = 0
        else return false
      }
      step(s, right - left, swap)
      return true
    },
    done: () => next === log.length
  }
}
