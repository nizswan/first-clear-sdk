import { sdk } from '../sdk.js'
import { begin, step, playback, ORBIT, WARN } from './fight.js'
const canvas = document.querySelector('canvas'), c = canvas.getContext('2d'), TAU = Math.PI * 2
let watch, s = begin(1), live = false, log = [], held = { left: 0, right: 0 }, swap = false, acc = 0, was = 0, shake = 0, flash = 0, lag = 100, bits = [], trail = [], W, H, R, X, Y, ready = false

// ---- input. Everything the player does is logged with its tick, which is what the platform asks for.
const note = code => { if (live && log.length < 3900) log.push([s.t, code]) }
const turn = (side, on) => { if (!live || watch || log.length >= 3900 || held[side] === on) return; held[side] = on; note((side === 'left' ? 1 : 2) + (on ? 0 : 10)) }
const change = () => { if (!live || watch || log.length >= 3900) return; swap = true; note(3) }
onkeydown = e => { if (e.repeat) return; if (e.code === 'ArrowLeft' || e.code === 'KeyA') turn('left', 1); if (e.code === 'ArrowRight' || e.code === 'KeyD') turn('right', 1); if (e.code === 'Space') { e.preventDefault(); change() } audio() }
onkeyup = e => { if (e.code === 'ArrowLeft' || e.code === 'KeyA') turn('left', 0); if (e.code === 'ArrowRight' || e.code === 'KeyD') turn('right', 0) }
const touches = new Map()
canvas.onpointerdown = e => { audio(); const x = e.clientX / innerWidth; if (x > 0.34 && x < 0.66) return change(); const side = x < 0.5 ? 'left' : 'right'; touches.set(e.pointerId, side); turn(side, 1) }
onpointerup = onpointercancel = e => { const side = touches.get(e.pointerId); touches.delete(e.pointerId); if (side && ![...touches.values()].includes(side)) turn(side, 0) }
onblur = () => { turn('left', 0); turn('right', 0) }

// ---- sound, all synthesised
let ac; const audio = () => { ac ??= new AudioContext(); if (ac.state === 'suspended') ac.resume() }
const tone = (type, f0, f1, len, vol) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g).connect(ac.destination); o.start(); o.stop(t + len) }
const SOUND = { hit: () => tone('triangle', 520, 180, 0.09, 0.12), swap: () => tone('sine', 240, 620, 0.12, 0.14), fire: () => tone('sawtooth', 150, 40, 0.4, 0.16), hurt: () => tone('square', 210, 38, 0.45, 0.2), phase: () => tone('sawtooth', 60, 340, 0.9, 0.2), win: () => [0, 130, 260, 420].forEach((d, i) => setTimeout(() => tone('triangle', [392, 494, 587, 784][i], [392, 494, 587, 784][i], 0.5, 0.2), d)), lose: () => tone('sawtooth', 160, 30, 1.1, 0.22) }

// ---- platform
sdk.start(({ seed, replay }) => { s = begin(seed); live = true; swap = false; log = replay || []; watch = replay ? playback(replay) : null; lag = 100; bits = []; trail = []; acc = 0; held.left = held.right = 0 })
function report() {
  for (const e of s.ev) {
    SOUND[e]?.()
    if (e === 'hit') { sdk.hit(1); burst(s.a + (Math.random() - 0.5) * 0.4, 0.25, 5, '#ffe2a0', 0.006); flash = Math.max(flash, 0.35) }
    if (e === 'phase') { sdk.phase(2); shake = 22; flash = 1; for (let i = 0; i < 40; i++) burst(Math.random() * TAU, 0.26, 1, '#ff7a3c', 0.016) }
    if (e === 'fire') shake = Math.max(shake, 7)
    if (e === 'hurt') { sdk.damage(s.hull ? 33 : 34); shake = 20; burst(s.a, s.r, 18, '#8ff0ff', 0.012) }
    if (e === 'win' || e === 'lose') { live = false; if (e === 'win') for (let i = 0; i < 90; i++) burst(Math.random() * TAU, Math.random() * 0.25, 1, i % 3 ? '#ffb45a' : '#fff', 0.02); sdk.inputLog(log); sdk[e]() }
  }
}
function burst(a, r, n, color, v) { for (let i = 0; i < n && bits.length < 400; i++) { const q = Math.random() * TAU, k = v * (0.4 + Math.random()); bits.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, vx: Math.cos(q) * k + Math.cos(a) * v * 0.6, vy: Math.sin(q) * k + Math.sin(a) * v * 0.6, life: 1, color }) } }

// ---- drawing
const stars = Array.from({ length: 170 }, (_, i) => [((i * 127.1) % 1000) / 1000, ((i * 311.7) % 1000) / 1000, 0.4 + ((i * 37) % 10) / 7, i % 9 === 0])
const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); R = Math.min(W * 0.52, (H - 90) * 0.5); X = W / 2; Y = H / 2 + 24 }
onresize = size; size()
const at = (a, r) => [Math.cos(a) * r * R, Math.sin(a) * r * R]
const glow = (x, y, r, color, k = 1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = k; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1 }
function star(t) {
  const beat = 1 + Math.sin(t * 2.2) * 0.012 + flash * 0.05, r = 0.22 * R * beat * (s.over === 'win' ? Math.max(0, 1 - (was - end) / 900) : 1), hot = s.phase === 2
  if (r < 1) return
  c.globalCompositeOperation = 'lighter'; glow(0, 0, r * 4.4, hot ? 'rgba(255,60,30,.55)' : 'rgba(255,96,32,.42)'); glow(0, 0, r * 2.1, 'rgba(255,170,80,.65)')
  // Corona: overlapping tongues that drift at different speeds.
  for (let j = 0; j < 3; j++) { c.beginPath(); for (let i = 0; i <= 120; i++) { const a = (i / 120) * TAU, k = 1.06 + j * 0.07 + 0.075 * Math.sin(a * (7 + j * 4) + t * (0.9 + j * 0.5)) + 0.05 * Math.sin(a * (13 - j * 3) - t * 1.7) + (hot ? 0.05 * Math.sin(a * 23 + t * 6) : 0); c.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k) } c.fillStyle = ['rgba(255,150,60,.5)', 'rgba(255,84,30,.32)', 'rgba(190,30,30,.28)'][j]; c.fill() }
  c.globalCompositeOperation = 'source-over'
  const g = c.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.05, 0, 0, r); g.addColorStop(0, '#fff7d8'); g.addColorStop(0.35, '#ffd27a'); g.addColorStop(0.75, hot ? '#ff5a2a' : '#ff8a3a'); g.addColorStop(1, '#b81f1c'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill()
  c.save(); c.clip(); c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = i * 2.4 + t * 0.12, d = r * (0.2 + ((i * 37) % 80) / 110); c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, r * (0.1 + ((i * 13) % 10) / 70), a, a + 2.6); c.lineWidth = r * 0.035; c.strokeStyle = i % 2 ? 'rgba(255,245,200,.5)' : 'rgba(140,16,20,.4)'; c.stroke() } c.restore()
  // The eye follows the ship, and closes as it is hurt.
  const [ex, ey] = [Math.cos(s.a) * r * 0.34, Math.sin(s.a) * r * 0.34], lid = 0.3 + 0.7 * (s.hp / 100); c.fillStyle = '#2a0508'; c.beginPath(); c.ellipse(ex, ey, r * 0.3, r * 0.3 * lid * (flash > 0.6 ? 0.3 : 1), s.a, 0, TAU); c.fill(); c.fillStyle = hot ? '#ff3a24' : '#ffb03a'; c.beginPath(); c.arc(ex * 1.25, ey * 1.25, r * 0.12 * lid, 0, TAU); c.fill()
  if (flash > 0.02) { c.globalCompositeOperation = 'lighter'; glow(0, 0, r * 1.6, '#fff', flash * 0.6); c.globalCompositeOperation = 'source-over' }
}
function hazards() {
  for (const q of s.attacks) {
    const k = s.t - q.at; if (k < 0) continue; const on = k >= q.warn, w = Math.min(1, k / q.warn), fade = on ? Math.max(0, 1 - Math.max(0, k - q.warn - q.live) / 12) : 1
    if (q.kind === 'burn') { const r = ORBIT[q.orbit] * R; c.lineWidth = 0.2 * R; c.strokeStyle = on ? `rgba(255,120,50,${0.75 * fade})` : `rgba(255,70,50,${0.1 + 0.2 * w})`; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); if (on) { c.lineWidth = 0.07 * R; c.strokeStyle = `rgba(255,240,200,${fade})`; c.stroke() } else { c.lineWidth = 2; c.strokeStyle = '#ff5a45'; for (const e of [-0.1, 0.1]) { c.beginPath(); c.arc(0, 0, r + e * R, -Math.PI / 2, -Math.PI / 2 + TAU * w); c.stroke() } } continue }
    c.save(); c.rotate(q.a); const L = Math.hypot(W, H), h = q.w * R
    if (on) { c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, -h, 0, h); g.addColorStop(0, 'rgba(255,60,20,0)'); g.addColorStop(0.5, 'rgba(255,120,50,.9)'); g.addColorStop(1, 'rgba(255,60,20,0)'); c.globalAlpha = fade; c.fillStyle = g; c.fillRect(0.2 * R, -h, L, h * 2); c.fillStyle = '#fff3d0'; c.fillRect(0.2 * R, -h * 0.22, L, h * 0.44); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over' }
    else { c.fillStyle = `rgba(255,70,50,${0.08 + 0.16 * w})`; c.fillRect(0.2 * R, -h / 2, L, h); c.fillStyle = 'rgba(255,90,60,.55)'; c.fillRect(0.2 * R, (-h / 2) * w, L * w, h * w); c.strokeStyle = '#ff5a45'; c.lineWidth = 2; for (const e of [-h / 2, h / 2]) { c.beginPath(); c.moveTo(0.2 * R, e); c.lineTo(L, e); c.stroke() } if (q.spin) { c.fillStyle = '#ffd0b0'; for (let i = 0; i < 4; i++) { const x = R * (0.42 + i * 0.16), y = Math.sign(q.spin) * h * (0.9 + 0.5 * ((k / 18) % 1)); c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.lineTo(x, y + Math.sign(q.spin) * 8); c.fill() } } }
    c.restore()
  }
}
function ship(t) {
  const [x, y] = at(s.a, s.r); trail.push([x, y]); if (trail.length > 26) trail.shift()
  c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; for (let i = 1; i < trail.length; i++) { c.beginPath(); c.moveTo(...trail[i - 1]); c.lineTo(...trail[i]); c.lineWidth = (i / 26) * R * 0.035; c.strokeStyle = `rgba(90,225,255,${(i / 26) * 0.6})`; c.stroke() }
  for (const q of s.shots) { const [a, b] = at(q.a, q.r), [d, e] = at(q.a, q.r + 0.07); c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.lineWidth = 4; c.strokeStyle = '#bff6ff'; c.stroke(); glow(a, b, 14, 'rgba(90,225,255,.8)') }
  glow(x, y, R * 0.13, 'rgba(90,225,255,.5)'); c.globalCompositeOperation = 'source-over'
  if (s.hull < 1 || (s.t < s.safe && s.t > 60 && (s.t >> 2) % 2)) return
  c.save(); c.translate(x, y); c.rotate(s.a + Math.PI + s.v * 9); const k = R * 0.05; c.fillStyle = '#e9fbff'; c.beginPath(); c.moveTo(k * 1.5, 0); c.lineTo(-k * 0.7, k); c.lineTo(-k * 0.25, 0); c.lineTo(-k * 0.7, -k); c.fill(); c.fillStyle = '#4fd8f5'; c.beginPath(); c.moveTo(k * 1.5, 0); c.lineTo(-k * 0.7, k); c.lineTo(-k * 0.25, 0); c.fill(); c.fillStyle = '#0b2b38'; c.beginPath(); c.arc(k * 0.35, 0, k * 0.2, 0, TAU); c.fill(); c.restore()
}
let end = 0
function paint(now) {
  const dt = Math.min(60, now - was || 16); was = now; const t = now / 1000
  if (live) { acc += dt; while (acc >= 1000 / 60 && live) { acc -= 1000 / 60; if (watch) watch.tick(s); else step(s, held.right - held.left, swap); swap = false; report(); if (!live) end = now } }
  shake *= 0.88; flash *= 0.86; lag += (s.hp - lag) * 0.08
  const g = c.createRadialGradient(X, Y, 0, X, Y, Math.hypot(W, H) * 0.62); g.addColorStop(0, s.phase === 2 ? '#4a0d14' : '#35101a'); g.addColorStop(0.5, '#170811'); g.addColorStop(1, '#070308'); c.fillStyle = g; c.fillRect(0, 0, W, H)
  for (const [x, y, r, big] of stars) { const a = 0.35 + 0.4 * Math.abs(Math.sin(t * r + x * 40)); c.fillStyle = `rgba(255,${big ? 200 : 226},${big ? 170 : 230},${a})`; c.fillRect(((x + t * 0.0012 * r) % 1) * W, y * H, r * 1.3, r * 1.3) }
  c.save(); c.translate(X + Math.sin(now) * shake * 0.6, Y + Math.cos(now * 1.3) * shake * 0.6)
  ORBIT.forEach((r, i) => { c.setLineDash(i ? [3, 9] : []); c.lineWidth = i ? 1.5 : 2; c.strokeStyle = i ? 'rgba(255,190,160,.32)' : 'rgba(110,228,255,.4)'; c.beginPath(); c.arc(0, 0, r * R, 0, TAU); c.stroke() }); c.setLineDash([])
  hazards(); star(t); ship(t)
  c.globalCompositeOperation = 'lighter'; bits = bits.filter(b => (b.life -= dt / 700) > 0); for (const b of bits) { b.x += b.vx * dt * 0.06; b.y += b.vy * dt * 0.06; b.vx *= 0.97; b.vy *= 0.97; c.globalAlpha = b.life; c.fillStyle = b.color; const q = 1 + b.life * 3.4; c.fillRect(b.x * R - q / 2, b.y * R - q / 2, q, q) } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.restore()
  // HUD
  const w = Math.min(W - 40, 560), x = (W - w) / 2; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = '26px Display'; c.fillText('Red Orbit', x, 36); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(x, 44, w, 10); c.fillStyle = '#fff'; c.fillRect(x, 44, (w * lag) / 100, 10); c.fillStyle = s.phase === 2 ? '#ff4a2e' : '#ff9a3c'; c.fillRect(x, 44, (w * s.hp) / 100, 10); c.fillStyle = '#12060a'; c.fillRect(x + w / 2 - 1, 44, 2, 10)
  for (let i = 0; i < 3; i++) { c.fillStyle = i < s.hull ? '#8ff0ff' : 'rgba(255,255,255,.18)'; c.save(); c.transform(1, 0, -0.25, 1, x + w - 24 - i * 28, 22); c.fillRect(0, 0, 22, 12); c.restore() }
  if (live && s.t < 330) { c.globalAlpha = Math.min(1, s.t / 20, (330 - s.t) / 40); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '24px Display'; c.fillText('Close orbit fires. Far orbit survives.', W / 2, H - 34); c.textAlign = 'left'; c.globalAlpha = 1 }
  requestAnimationFrame(paint)
}
// Readable state for your own tests. The platform never looks at it.
window.game = { get state() { return s }, get live() { return live }, WARN }
document.fonts.load('26px Display').finally(() => { if (!ready) { ready = true; requestAnimationFrame(paint); sdk.ready() } })
