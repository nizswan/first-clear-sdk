import { sdk } from '../sdk.js'
/** A complete small fight to build on: the boss warns, you dodge, it strikes, you hit back. Replace the numbers and the drawing. */
export const WARN = 42 // ticks at 60 Hz. Never go under 24, which is 400 ms.
export function fight() {
  const s = { t: 0, live: false, hp: 100, hull: 3, phase: 1, state: 'rest', at: 0, dodge: -99, swing: -99, hurt: -99, over: '' }
  let log = [], rnd = 1, last = 0, acc = 0
  const random = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647, go = state => { s.state = state; s.at = s.t }
  sdk.start(({ seed, noTop, hard }) => { Object.assign(s, { noTop, hard, t: 0, live: true, hp: 100, hull: 3, phase: 1, dodge: -99, swing: -99, hurt: -99, over: '' }); rnd = (seed % 2147483646) + 1; log = []; go('rest') })
  const end = result => { s.live = false; s.over = result; sdk.inputLog(log); sdk[result]() }
  const act = name => { if (!s.live) return; log.push([s.t, name === 'dodge' ? 2 : 1]); if (name === 'dodge') { if (s.t - s.dodge > 40) s.dodge = s.t } else if (s.t - s.swing > 16) { s.swing = s.t; const n = Math.min(s.hp, s.state === 'open' ? 4 : 1); s.hp -= n; sdk.hit(n); if (s.phase === 1 && s.hp <= 50) { s.phase = 2; sdk.phase(2) } if (!s.hp) end('win') } }
  addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'Space') act('strike'); if (e.code.startsWith('Shift') || e.code === 'ArrowLeft' || e.code === 'ArrowRight') act('dodge') })
  addEventListener('pointerdown', e => act(e.clientX < innerWidth / 2 ? 'dodge' : 'strike'))
  function tick() {
    s.t++; const u = s.t - s.at, warn = s.phase === 2 ? WARN - 10 : WARN
    if (s.state === 'rest' && u > 30 + random() * 50) go('warn')
    else if (s.state === 'warn' && u >= warn) { go('strike'); if (s.t - s.dodge > 15) { s.hull--; s.hurt = s.t; sdk.damage(s.hull ? 33 : 34); if (!s.hull) end('lose') } } // the dodge protects for 250 ms
    else if (s.state === 'strike' && u > 10) go('open')
    else if (s.state === 'open' && u > 48) go('rest')
  }
  sdk.ready()
  /** Call once per frame. Returns the state to draw. */
  return now => { acc += Math.min(60, now - last || 0); last = now; while (acc >= 1000 / 60) { acc -= 1000 / 60; if (s.live) tick() } return s }
}
