// A test pilot for Red Orbit. It reads the same warnings a player sees, 12 ticks (200 ms) late, and looks 55 ticks ahead.
import { ORBIT, gap } from '../example/fight.js'
export function pilot(s) {
  const seen = s.attacks.filter(q => s.t >= q.at + 12), plan = (move, orbit) => {
    let a = s.a, v = s.v, r = s.r, cost = orbit ? 0.35 : 0
    for (let i = 1; i <= 55; i++) {
      v += (move * (orbit ? 0.029 : 0.036) - v) * 0.25; a += v; r += (ORBIT[orbit] - r) * 0.2; const t = s.t + i
      for (const q of seen) { const k = t - q.at; if (k < q.warn - 1 || k > q.warn + q.live) continue; const qa = q.a + (q.spin || 0) * Math.max(0, k - Math.max(q.warn, s.t - q.at)); if (q.kind === 'burn' ? Math.abs(r - ORBIT[q.orbit]) < 0.13 : Math.abs(gap(a, qa)) * r < q.w * 0.5 + 0.06) cost += t < s.safe ? 0.05 : 8 / i }
    }
    return cost + Math.abs(move) * 0.02 + (orbit !== s.orbit ? 0.05 : 0)
  }
  let best, low = 1e9; for (const orbit of [s.orbit, s.orbit ^ 1]) for (const move of [0, -1, 1]) { const k = plan(move, orbit); if (k < low) { low = k; best = { move, swap: orbit !== s.orbit } } }
  return best
}
