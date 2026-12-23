// pnpm test: load boss.zip the way the site does, in an opaque sandboxed iframe under the same rules, then check isolation and play it.
// Pass a local runtime starter folder to exercise its custom pilot.
import { browserPilot } from './browser-pilot.mjs'
import { check as contract } from './contract.mjs'
import { chromium } from 'playwright'
import { readFileSync, mkdirSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { validate } from '../validator.js'
const { manifest, files } = validate(readFileSync('boss.zip')), app = 'https://app.invalid', base = 'https://files.invalid/', type = { wasm:'application/wasm', html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', json: 'application/json' }
const csp = `sandbox allow-scripts; default-src 'none'; script-src ${base} 'wasm-unsafe-eval'; style-src 'unsafe-inline' ${base}; connect-src ${base}; img-src data: blob: ${base}; font-src ${base}; media-src blob: ${base}`
const folder = process.argv[2] || new Map([['tail-light','templates/drive'], ['queen-static','templates/swarm'], ['fourth-door','templates/fold']]).get(manifest.id)
const browser = await chromium.launch({args: process.platform==='darwin' && !folder?['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']:[]}), context = await browser.newContext({ hasTouch: !!folder, viewport: { width: 640, height: 400 } })
const flyer = readFileSync('scripts/pilot.mjs', 'utf8').replace(/^import.*$/m, 'const ORBIT=[.56,.86],gap=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))').replace('export function', 'function')
async function load(width=640,height=400,replay,clock) {
  const page = await context.newPage(); await page.setViewportSize({width,height}); page.on('pageerror', e => { throw e })
  if (clock) await page.addInitScript(clock)
  await page.route('**/*', route => {
    const url = route.request().url(); if (url === app + '/') return route.fulfill({ contentType: 'text/html', body: `<style>*{margin:0;border:0}</style><iframe sandbox="allow-scripts" width="${width}" height="${height}"></iframe>` })
    const name = url.startsWith(base) && url.slice(base.length); if (!files[name]) return route.abort()
    return route.fulfill({ body: Buffer.from(files[name]), contentType: type[name.split('.').pop()] || 'application/octet-stream', headers: { 'Access-Control-Allow-Origin': '*', 'Content-Security-Policy': csp } })
  })
  await page.goto(app + '/')
  await page.evaluate(({url,replay}) => { const frame = document.querySelector('iframe'), nonce = crypto.randomUUID(); window.events = []; onmessage = e => { if (e.source !== frame.contentWindow || e.origin !== 'null' || e.data?.nonce !== nonce) return; events.push([e.data.type, e.data.data]); if (['win','lose'].includes(e.data.type)) window.finishedAt = performance.now(); if (e.data.type==='start') window.startedAt=performance.now(); if (e.data.type === 'ready') e.source.postMessage({ type: 'start', fc: 1, seed: 7, loadout: [], replay, nonce }, '*') }; frame.onload = () => frame.contentWindow.postMessage({ fc: 1, type: 'init', nonce }, '*'); frame.src = url }, {url:base+manifest.entry,replay})
  await page.waitForFunction(() => events.some(e => e[0] === 'start'), null, { timeout: 8000 }); return page
}
const elapsed = page => page.evaluate(() => Math.max(1, Math.floor((finishedAt - startedAt) * 0.06)))
const over = (page, timeout = 185000) => page.waitForFunction(() => events.find(e => e[0] === 'win' || e[0] === 'lose')?.[0], null, { timeout }).then(h => h.jsonValue())
function check(events, result, ticks) {
  assert.equal(contract(events, ticks, manifest.expectedSeconds).result, result)
}
async function test() {
  const bell=manifest.id==='eclipse-bell'
  const [win, lose] = await Promise.all(folder ? [load()] : bell ? [load(390,844),load(1440,900)] : [load(),load()])
  const frame = win.frames()[1]
  assert.deepEqual(await frame.evaluate(async () => { let cookie = false, parentRead = false, network = false, storage = false; try { cookie = typeof document.cookie === 'string' } catch {} try { parentRead = !!parent.document.body } catch {} try { storage = !!localStorage } catch {} try { await fetch('https://example.org/', { mode: 'no-cors' }); network = true } catch {} return { cookie, parentRead, storage, network } }), { cookie: false, parentRead: false, storage: false, network: false })
  console.log('isolation: no cookies, no storage, no parent page, no network')
  if (folder) {
    await win.close()
    return browserPilot(folder, manifest, load, over)
  }
  if (bell) {
    const waitUntil=async seconds=>win.evaluate(s=>new Promise(r=>setTimeout(r,Math.max(0,window.startedAt+s*1000-performance.now()))),seconds)
    await win.bringToFront()
    // Focus the opaque iframe and unlock Web Audio before the first timed strike.
    await waitUntil(0.7)
    await win.mouse.click(195,422)
    await waitUntil(1.8)
    await win.screenshot({path:'dist/eclipse-mobile.png'})
    await lose.screenshot({path:'dist/eclipse-desktop.png'})
    await win.bringToFront()
    for(let i=1;i<=20;i++){
      await waitUntil(i<=10 ? i*3.5 : 35+(i-10)*2.8)
      await win.mouse.click(195,422)
      await win.waitForFunction(n=>events.filter(e=>e[0]==='hit').length>=n,i,{timeout:1250}).catch(()=>{throw Error('Missed strike '+i)})
    }
    for(const [page,outcome] of [[win,'win'],[lose,'lose']]){
      assert.equal(await over(page),outcome)
      const events=await page.evaluate(()=>window.events)
      check(events,outcome,await elapsed(page))
      if(outcome==='win'){
        assert.equal(events.at(-2)[1].length,21)
        assert(events.some(([k,n])=>k==='phase'&&n===2))
      }
    }
    console.log('Eclipse Bell passed a real 63-second clear, phase change, input log and idle defeat')
    return
  }
  if (manifest.id !== 'red-orbit') { console.log('SMOKE ONLY: isolation and startup passed. No win or loss tested. For runtime.js games run pnpm test fights/<id>.'); return }
  await frame.evaluate(`{${flyer};let was=0,cool=0;const key=(t,code)=>window['on'+t](new KeyboardEvent(t,{code}));setInterval(()=>{const s=game.state;if(!game.live)return;const p=pilot(s);if(p.move!==was){if(was)key('keyup',was<0?'ArrowLeft':'ArrowRight');if(p.move)key('keydown',p.move<0?'ArrowLeft':'ArrowRight');was=p.move}if(p.swap&&--cool<0){key('keydown','Space');cool=9}},16)}`)
  if (process.env.GIF) {
    await win.waitForFunction(() => events.filter(e => e[0] === 'hit').length > 44, null, { timeout: 60000 }); rmSync('dist/frames', { recursive: true, force: true }); mkdirSync('dist/frames', { recursive: true })
    const t0 = Date.now(); let n = 0; while (Date.now() - t0 < 8000) await win.screenshot({ path: `dist/frames/${String(n++).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 92 })
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(n / 8), '-i', 'dist/frames/%03d.jpg', '-vf', 'fps=14,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4', 'gameplay.gif']); console.log('gameplay.gif from', n, 'frames')
  }
  await lose.mouse.click(320, 200)
  assert.equal(await over(lose), 'lose'); check(await lose.evaluate(() => events), 'lose', await elapsed(lose)); console.log('a player who stands still loses')
  assert.equal(await over(win), 'win'); const events = await win.evaluate(() => events); check(events, 'win', await elapsed(win)); console.log('a flown run wins:', events.length, 'events,', (await frame.evaluate(() => game.state.t / 60)).toFixed(0), 'seconds')
  const original=await frame.evaluate(()=>game.state.t)
  const recording=await load(390,844,events.at(-2)[1])
  await recording.waitForTimeout(1500)
  await recording.screenshot({path:'dist/replay-phone.png'})
  await recording.mouse.click(195,422)
  assert.equal(await over(recording),'win')
  assert.equal(await recording.frames()[1].evaluate(()=>game.state.t),original)
  assert.deepEqual(await recording.evaluate(()=>events),events)
  console.log('Recorded seed and inputs reproduced all events and the terminal tick')
}
try { await test() } finally { await browser.close() }
