// Canvas helpers shared by the three procedural scenes.
export const ice = '#75ffe4', red = '#ff6459', paper = '#fff6de', ink = '#091421'
export function label(c, text, x, y, color = paper, size = 14, align = 'center') {
  c.fillStyle = color
  c.font = 'bold ' + size + 'px ui-monospace, monospace'
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillText(text, x, y)
}
export function polygon(c, color, ...points) {
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.closePath()
  c.fill()
}
export function ring(c, x, y, radius, color, width, fraction = 1) {
  c.beginPath()
  c.arc(x, y, radius, -Math.PI / 2, (fraction - 0.25) * Math.PI * 2)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}
export function hud(c, s, w, h, title, note) {
  const left = w / 2 - 155
  if (s.t - s.hurt < 14) { c.fillStyle = '#ff423640'; c.fillRect(0, 0, w, h) }
  label(c, title.length > 21 ? title.slice(0, 19) + "…" : title, left, 60, paper, 15, 'left')
  label(c, 'HULL ' + (100 - s.harm), left + 310, 60, red, 14, 'right')
  c.fillStyle = '#ffffff30'
  c.fillRect(left, 76, 310, 5)
  c.fillStyle = s.t - s.flash < 12 ? paper : ice
  c.fillRect(left, 76, 3.1 * s.progress, 5)
  label(c, s.result ? (s.result === 'win' ? 'CLEARED' : 'DEFEATED') : note, w / 2, h - 22, paper, 13)
}
