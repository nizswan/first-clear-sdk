import { title } from './boss.json'
import { play } from '../../templates/runtime.js'
import { create, step } from './fight.js'
import { hud, ring, label, paper, ice, ink } from '../../templates/ink.js'

const keys = { KeyX: 1, KeyY: 2, KeyZ: 3, KeyW: 4 }
const sign = (v, i) => v & (1 << i) ? 1 : -1
function tap(x, y, w, h) {
  const i = Math.floor((x - w / 2 + 160) / 80)
  if (i >= 0 && i < 4 && y > h - 112 && y < h - 38) return i + 1
}
function project(v, t) {
  const x = sign(v, 0), y = sign(v, 1), z = sign(v, 2), w = sign(v, 3)
  // Rotate in XW, project into XYZ, then use an oblique camera.
  const a = Math.sin(t / 165) * 0.36, cos = Math.cos(a), sin = Math.sin(a)
  const scale = 1.7 / (2.7 - w * cos - x * sin)
  return [scale * (x * cos - w * sin + z * 0.37), scale * (y - 0.32 * z)]
}
function paint(c, s, w, h) {
  c.fillStyle = '#111025'
  c.fillRect(0, 0, w, h)
  const cx = w / 2, cy = h / 2 - 5, r = Math.min(w * 0.43, (h - 266) / 2)
  const amber = '#ffb662'
  ring(c, cx, cy, r, '#393459', 4)
  ring(c, cx, cy, r, s.vertex === s.target ? ice : amber, 4, 1 - (s.t - s.at) / s.period)
  const vertices = Array.from({ length: 16 }, (_, v) => {
    const [x, y] = project(v, s.t)
    return [cx + x * r * 0.44, cy + y * r * 0.44]
  })
  for (const [i, p] of vertices.entries()) {
    for (const bit of [1, 2, 4, 8]) {
      if (i & bit) continue
      c.beginPath()
      c.moveTo(...p)
      c.lineTo(...vertices[i | bit])
      c.strokeStyle = bit === 8 ? '#b998ff' : '#635399'
      c.lineWidth = 1.5
      c.stroke()
    }
    ring(c, ...p, 2, paper, 2)
  }
  ring(c, ...vertices[s.target], 12 + Math.sin(s.t / 9), amber, 3)
  ring(c, ...vertices[s.vertex], 5, ice, 8)
  for (let i = 0; i < 4; i++) {
    const x = cx + (i - 1.5) * 80
    const tag = v => 'XYZW'[i] + (sign(v, i) > 0 ? '+' : '−')
    label(c, tag(s.target), x, 102, amber, 19)
    c.fillStyle = tag(s.target) === tag(s.vertex) ? ice : '#b998ff'
    c.fillRect(x - 35, h - 105, 70, 58)
    label(c, tag(s.vertex), x, h - 76, ink, 21)
  }
  hud(c, s, w, h, title.toUpperCase() + '  /  ' + String(s.phase).padStart(2, '0'), 'TAP OR TYPE AXIS  /  MATCH THE SIGNS')
}
play({ create, step, keys, tap, paint })
