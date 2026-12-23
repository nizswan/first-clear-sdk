// pnpm test: load boss.zip the way the site does, in an opaque sandboxed iframe under the same rules, then check isolation and play it.
// Red Orbit is flown to a real win and a real loss. For your own boss, replace the "play" part with your controls.
import { chromium } from 'playwright'
import { readFileSync, mkdirSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { validate } from '../validator.js'
const { manifest, files } = validate(readFileSync('boss.zip')), app = 'https://app.invalid', base = 'https://files.invalid/', type = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', json: 'application/json' }
const csp = `sandbox allow-scripts; default-src 'none'; script-src ${base} 'wasm-unsafe-eval'; style-src 'unsafe-inline' ${base}; connect-src ${base}; img-src data: blob: ${base}; font-src ${base}; media-src blob: ${base}`
const browser = await chromium.launch(), context = await browser.newContext({ viewport: { width: 640, height: 400 } })
const flyer = readFileSync('scripts/pilot.mjs', 'utf8').replace(/^import.*$/m, 'const ORBIT=[.56,.86],gap=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))').replace('export function', 'function')
async function load() {
  const page = await context.newPage(); page.on('pageerror', e => { throw e })
  await page.route('**/*', route => {
    const url = route.request().url(); if (url === app + '/') return route.fulfill({ contentType: 'text/html', body: '<style>*{margin:0;border:0}</style><iframe sandbox="allow-scripts" width="640" height="400"></iframe>' })
    const name = url.startsWith(base) && url.slice(base.length); if (!files[name]) return route.abort()
    return route.fulfill({ body: Buffer.from(files[name]), contentType: type[name.split('.').pop()] || 'application/octet-stream', headers: { 'Access-Control-Allow-Origin': '*', 'Content-Security-Policy': csp } })
  })
  await page.goto(app + '/')
  await page.evaluate(url => { const frame = document.querySelector('iframe'), nonce = crypto.randomUUID(); window.events = []; onmessage = e => { if (e.source !== frame.contentWindow || e.origin !== 'null' || e.data?.nonce !== nonce) return; events.push([e.data.type, e.data.data]); if (e.data.type === 'ready') e.source.postMessage({ type: 'start', fc: 1, seed: 7, loadout: [], nonce }, '*') }; frame.onload = () => frame.contentWindow.postMessage({ fc: 1, type: 'init', nonce }, '*'); frame.src = url }, base + manifest.entry)
  await page.waitForFunction(() => events.some(e => e[0] === 'start'), null, { timeout: 8000 }); return page
}
const over = page => page.waitForFunction(() => events.find(e => e[0] === 'win' || e[0] === 'lose')?.[0], null, { timeout: 120000 }).then(h => h.jsonValue())
function check(events, result) {
  const sum = k => events.filter(e => e[0] === k).reduce((a, e) => a + e[1], 0), names = events.map(e => e[0])
  assert.deepEqual(names.slice(0, 2), ['ready', 'start']); assert.equal(names.at(-1), result); assert.equal(names.at(-2), 'inputLog'); assert(events.length <= 2048 && sum('hit') <= 100 && sum('damage') <= 100)
  if (result === 'win') assert.equal(sum('hit'), 100); else assert.equal(sum('damage'), 100)
}
try {
  const [win, lose] = await Promise.all([load(), load()]), frame = win.frames()[1]
  assert.deepEqual(await frame.evaluate(async () => { let cookie = false, parentRead = false, network = false, storage = false; try { cookie = typeof document.cookie === 'string' } catch {} try { parentRead = !!parent.document.body } catch {} try { storage = !!localStorage } catch {} try { await fetch('https://example.org/', { mode: 'no-cors' }); network = true } catch {} return { cookie, parentRead, storage, network } }), { cookie: false, parentRead: false, storage: false, network: false })
  console.log('isolation: no cookies, no storage, no parent page, no network')
  if (manifest.id !== 'red-orbit') { console.log('SDK handshake works. Add your own play test here.'); process.exit(0) }
  await frame.evaluate(`{${flyer};let was=0,cool=0;const key=(t,code)=>window['on'+t](new KeyboardEvent(t,{code}));setInterval(()=>{const s=game.state;if(!game.live)return;const p=pilot(s);if(p.move!==was){if(was)key('keyup',was<0?'ArrowLeft':'ArrowRight');if(p.move)key('keydown',p.move<0?'ArrowLeft':'ArrowRight');was=p.move}if(p.swap&&--cool<0){key('keydown','Space');cool=9}},16)}`)
  if (process.env.GIF) {
    await win.waitForFunction(() => events.filter(e => e[0] === 'hit').length > 44, null, { timeout: 60000 }); rmSync('dist/frames', { recursive: true, force: true }); mkdirSync('dist/frames', { recursive: true })
    const t0 = Date.now(); let n = 0; while (Date.now() - t0 < 8000) await win.screenshot({ path: `dist/frames/${String(n++).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 92 })
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(n / 8), '-i', 'dist/frames/%03d.jpg', '-vf', 'fps=14,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4', 'gameplay.gif']); console.log('gameplay.gif from', n, 'frames')
  }
  await lose.frames()[1].locator('canvas').click({ position: { x: 320, y: 200 } })
  assert.equal(await over(lose), 'lose'); check(await lose.evaluate(() => events), 'lose'); console.log('a player who stands still loses')
  assert.equal(await over(win), 'win'); const events = await win.evaluate(() => events); check(events, 'win'); console.log('a flown run wins:', events.length, 'events,', (await frame.evaluate(() => game.state.t / 60)).toFixed(0), 'seconds')
} finally { await browser.close() }
