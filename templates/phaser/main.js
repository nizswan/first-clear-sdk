import Phaser from 'phaser'
import { fight, WARN } from '../shared.js'
// Draws one state per fight.state. Swap the shapes for your own sprites; the rules live in ../shared.js.
class Arena extends Phaser.Scene {
  create() {
    this.next = fight(); this.g = this.add.graphics(); this.ui = this.add.text(0, 0, '', { fontFamily: 'system-ui', fontSize: '15px', color: '#ffffff' }).setOrigin(0.5)
  }
  update(now) {
    const s = this.next(now), g = this.g.clear(), { width: W, height: H } = this.scale, k = Math.min(W / 640, H / 400), u = s.t - s.at, floor = H * 0.76, bx = W * 0.62, px = W * 0.34, warn = s.state === 'warn', open = s.state === 'open'
    g.fillGradientStyle(0x2a1b3d, 0x2a1b3d, 0x7a2f3c, 0x7a2f3c, 1).fillRect(0, 0, W, floor); g.fillStyle(0xf2a65a, 0.5).fillCircle(W * 0.5, floor, 120 * k); g.fillGradientStyle(0x31192b, 0x31192b, 0x140b16, 0x140b16, 1).fillRect(0, floor, W, H - floor)
    // The boss: a golem that rears back while it warns, slams, then sits open.
    const back = warn ? Math.min(1, u / 14) : 0, slam = s.state === 'strike' ? 1 : open ? Math.max(0, 1 - u / 30) : 0, y = floor - 74 * k + Math.sin(now / 420) * 3 * k + (open ? 12 * k : 0), hit = s.t - s.swing < 6, x = bx + back * 22 * k - slam * 40 * k
    g.fillStyle(0x000000, 0.3).fillEllipse(x, floor + 8 * k, 190 * k, 26 * k); g.fillStyle(hit ? 0xffe0d0 : 0x56607c).fillRoundedRect(x - 62 * k, y - 70 * k, 124 * k, 140 * k, 26 * k); g.fillStyle(0x39415a).fillRoundedRect(x - 62 * k, y + 14 * k, 124 * k, 56 * k, { tl: 0, tr: 0, bl: 26 * k, br: 26 * k }); g.fillStyle(open ? 0x7ff0ff : s.phase === 2 ? 0xff5a45 : 0xffc62e).fillRoundedRect(x - 44 * k, y - 34 * k, 60 * k, open ? 24 * k : 12 * k, 6 * k)
    const fx = x - 78 * k - slam * (x - px - 92 * k), fy = y - back * 92 * k + slam * 44 * k; g.fillStyle(0x6d7897).fillRoundedRect(fx - 34 * k, fy - 28 * k, 68 * k, 60 * k, 16 * k); g.fillStyle(0x39415a).fillRect(fx - 34 * k, fy + 14 * k, 68 * k, 10 * k)
    if (warn) { const w = u / (s.phase === 2 ? WARN - 10 : WARN); g.lineStyle(3 * k, 0xff5a45).strokeEllipse(px, floor + 6 * k, 120 * k, 26 * k); g.fillStyle(0xff5a45, 0.4).fillEllipse(px, floor + 6 * k, 120 * k * w, 26 * k * w) }
    // The player
    const d = s.t - s.dodge, off = d < 24 ? -Math.sin((d / 24) * Math.PI) * 62 * k : 0, sw = s.t - s.swing, reach = sw < 14 ? Math.sin((sw / 14) * Math.PI) * 46 * k : 0, X = px + off + reach, Y = floor - 30 * k; if (s.t - s.hurt > 50 || (s.t >> 2) % 2) { g.fillStyle(0x000000, 0.3).fillEllipse(X, floor + 5 * k, 50 * k, 10 * k); g.fillStyle(0x1d2233).fillRoundedRect(X - 17 * k, Y - 10 * k, 34 * k, 38 * k, 10 * k); if (!s.noTop) {
      g.fillStyle(0xe75629).fillRoundedRect(X-20*k,Y-12*k,40*k,30*k,6*k)
      g.fillStyle(0xfee59b).fillRect(X-2*k,Y-12*k,4*k,30*k)
    }
    g.fillStyle(0xe9ecf5).fillCircle(X, Y - 22 * k, 17 * k); g.fillStyle(0xffc62e).fillRoundedRect(X - 4 * k, Y - 28 * k, 20 * k, 9 * k, 4 * k); g.fillRect(X - 26 * k, Y - 8 * k, 20 * k, 7 * k) }
    g.fillStyle(0x000000, 0.5).fillRect(W * 0.1, 20, W * 0.8, 9); g.fillStyle(0xff5a45).fillRect(W * 0.1, 20, (W * 0.8 * s.hp) / 100, 9); for (let i = 0; i < 3; i++) g.fillStyle(0xffffff, i < s.hull ? 1 : 0.2).fillRect(W * 0.1 + i * 24, 38, 18, 8)
    this.ui.setPosition(W / 2, H - 26).setText(s.over === 'win' ? 'Cleared' : s.over ? 'Defeated' : 'Dodge: Shift or tap left.  Strike: Space or tap right.')
  }
}
new Phaser.Game({ type: Phaser.AUTO, backgroundColor: '#140b16', banner: false, audio: { noAudio: true }, scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' }, scene: Arena })
