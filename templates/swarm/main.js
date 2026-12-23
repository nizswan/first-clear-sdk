import { title } from './boss.json'
import { play } from '../../templates/runtime.js'
import { create, step } from './fight.js'
import { hud, polygon, ring, label, paper, red, ink, ice } from '../../templates/ink.js'

const keys = { ArrowUp: 1, ArrowRight: 2, ArrowDown: 3, ArrowLeft: 4 }
const radius = (w, h) => Math.min(w * 0.46, (h - 136) / 2)
function tap(x, y, w, h) {
  const dx = x - w / 2, dy = y - (h / 2 + 20)
  return Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 2 : 4 : dy > 0 ? 3 : 1
}
function paint(c, s, w, h) {
  const cx = w / 2, cy = h / 2 + 20
  const sky = c.createRadialGradient(cx, cy, 10, cx, cy, h * 0.7)
  sky.addColorStop(0, '#193b45')
  sky.addColorStop(1, ink)
  c.fillStyle = sky
  c.fillRect(0, 0, w, h)
  c.save()
  c.translate(cx, cy)
  c.scale(radius(w, h) / 170, radius(w, h) / 170)
  for (const r of [50, 86, 122, 158]) ring(c, 0, 0, r, '#ffffff22', 1)
  for (let i = 0; i < 4; i++) {
    c.save()
    c.rotate(i * Math.PI / 2)
    const active = i === s.facing
    label(c, '▲', 0, -165, active ? ice : '#7e9b9f', 18)
    c.beginPath()
    c.arc(0, 0, 45, -2.25, -0.89)
    c.lineWidth = active ? 7 : 2
    c.strokeStyle = active ? ice : '#62818b'
    c.stroke()
    for (const flock of s.flocks) {
      if (flock.side !== i) continue
      const time = (flock.impact - s.t) / 156, front = 45 + time * 108
      const color = flock === s.flocks[0] ? red : '#ffbb6266'
      for (let j = 0; j < 31; j++) {
        const x = Math.sin(j * 13 + s.t / 12) * (13 + time * 24)
        const y = -front - (j % 8) * 4
        polygon(c, color, x, y, x - 3, y - 7, x + 3, y - 7)
      }
      polygon(c, paper, 0, -front, -8, -front - 12, 8, -front - 12)
    }
    if (i === s.lastSide && s.t - s.flash < 26) {
      ring(c, 0, -45 - (s.t - s.flash) * 5, 10 + s.t - s.flash, ice, 3)
    }
    c.restore()
  }
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4)
    polygon(c, paper, 0, -28, -9, -7, 9, -7)
  }
  ring(c, 0, 0, 10, ice, 5)
  c.restore()
  hud(c, s, w, h, title.toUpperCase(), 'ARROWS OR TAP  /  FACE THE FLOCK')
}
play({ create, step, keys, tap, paint })
