import { title } from './boss.json'
import { play } from '../../templates/runtime.js'
import { create, step } from './fight.js'
import { hud, polygon, red, ice, ink, paper } from '../../templates/ink.js'

const keys = { ArrowLeft: 1, ArrowRight: 2 }
const tap = (x, y, w) => 3 + Math.max(0, Math.min(2, Math.floor((x - w / 2) / 108 + 1.5)))

function paint(c, s, w, h) {
  const cx = w / 2, horizon = h * 0.37, car = h - 112
  const sky = c.createLinearGradient(0, 0, 0, horizon)
  sky.addColorStop(0, '#090f26')
  sky.addColorStop(0.65, '#773571')
  sky.addColorStop(1, '#ff845c')
  c.fillStyle = sky
  c.fillRect(0, 0, w, horizon)
  c.fillStyle = '#ffcf76'
  c.beginPath()
  c.arc(cx, horizon - 19, 53, 0, 2 * Math.PI)
  c.fill()
  for (let i = 0; i < 6; i++) {
    c.fillStyle = '#eb655c'
    c.fillRect(cx - 56, horizon - 32 + 6 * i, 112, i * 0.7 + 1)
  }
  for (let i = -Math.ceil(w / 42); i <= w / 42; i++) {
    const x = cx + 21 * i, size = 13 + Math.abs(Math.sin(i * 73)) * 36
    if (Math.abs(i) < 3) continue
    c.fillStyle = '#261a42'
    c.fillRect(x - 10, horizon - size, 23, size)
    c.fillStyle = '#ffae76'
    c.fillRect(x - 4, horizon - size + 5, 3, 5)
  }
  c.fillStyle = '#110e29'
  c.fillRect(0, horizon, w, h)
  const y = k => horizon + (car - horizon) * k
  const road = (x, k) => cx + x * (0.16 + 0.84 * k)
  function stripe(x, a, b, width, color) {
    polygon(c, color, road(x - width, a), y(a), road(x + width, a), y(a),
      road(x + width, b), y(b), road(x - width, b), y(b))
  }
  stripe(0, 0, 2, 162, '#25213f')
  for (const sign of [-1, 1]) {
    stripe(162 * sign, 0, 2, 3, '#e2638f')
    for (let i = 0; i < 14; i++) {
      const k = ((i + s.t / (11 - s.phase)) % 14 / 10) ** 2
      stripe(54 * sign, k, k + 0.1 * k + 0.018, 2, '#ffebb9')
      stripe(175 * sign, k, k + 0.14 * k, 8, '#a03770')
    }
  }
  // The convoy leader and its three shutters approach in perspective.
  c.save()
  c.translate(cx, horizon - 3 + 3 * Math.sin(s.t / 23))
  polygon(c, s.t - s.flash < 12 ? paper : ink, -59, -24, -43, -38, 43, -38, 59, -24, 46, 12, -46, 12)
  polygon(c, red, -46, -25, 0, -15, 46, -25, 32, -10, 0, -4, -32, -10)
  c.fillStyle = paper
  c.fillRect(-6, -20, 12, 12)
  c.restore()
  const k = ((s.t - s.at) / s.period) ** 2
  for (let i = 0; i < 3; i++) {
    c.save()
    c.translate(road((i - 1) * 108, k), y(k))
    c.scale(0.29 + k * 0.71, 0.29 + k * 0.71)
    if (i === s.open) {
      for (const b of [0, -26]) polygon(c, ice, -42, b, 0, b - 21, 42, b, 42, b + 12, 0, b - 9, -42, b + 12)
    } else {
      c.fillStyle = red
      c.fillRect(-48, -35, 96, 38)
      for (let j = -42; j <= 18; j += 20) polygon(c, ink, j, -1, j + 14, -31, j + 25, -31, j + 11, -1)
    }
    c.restore()
  }
  c.save()
  c.translate(cx + (s.x - 1) * 108, car)
  c.rotate((s.lane - s.x) * 0.1)
  for (const x of [-25, 25]) polygon(c, ice, x - 5, 23, x + 5, 23, x, 41 + 8 * Math.sin(s.t))
  polygon(c, paper, -42, 20, -41, -7, -29, -12, -19, -30, 19, -30, 29, -12, 41, -7, 42, 20)
  polygon(c, '#18475a', -24, -12, -16, -26, 16, -26, 24, -12)
  c.fillStyle = ink
  c.fillRect(-38, 1, 76, 14)
  c.fillStyle = red
  for (const x of [-35, 12]) c.fillRect(x, 4, 23, 6)
  c.restore()
  c.fillStyle = ink
  c.fillRect(cx - 139, h - 38, 278, 34)
  hud(c, s, w, h, title.toUpperCase() + '  /  ' + String(s.phase).padStart(2, '0'), '←  STEER  →    /    TAP A LANE')
}
play({ create, step, keys, tap, paint })
