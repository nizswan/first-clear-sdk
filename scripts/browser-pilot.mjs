import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { run, verify } from './pilot-test.mjs'
import { check } from './contract.mjs'

// Advance the game's animation clock explicitly to test long encounters quickly.
// Keep Playwright, the parent, the handshake and all browser input real.
export function clock() {
  if (window === top) return
  let time = 0, callbacks = []
  performance.now = () => time
  window.requestAnimationFrame = callback => callbacks.push(callback)
  window.advanceTo = tick => {
    time = (tick + 0.01) * 1000 / 60
    const next = callbacks
    callbacks = []
    for (const fn of next) fn(time)
  }
}

export async function browserPilot(folder, manifest, load, over) {
  // Only load local code explicitly selected by the developer. Never import from the archive.
  const source = file => pathToFileURL(resolve(folder, file)).href
  assert.deepEqual(JSON.parse(readFileSync(join(folder, 'boss.json'))), manifest, 'Build the selected folder first')
  const { create, step } = await import(source('fight.js'))
  const { pilot } = await import(source('pilot.js'))
  const seconds = manifest.expectedSeconds
  verify(create, step, pilot, seconds)

  async function play(mode, recording) {
    const touch = mode === 'touch'
    const plan = run(create, step, mode === 'idle' ? () => {} : pilot, 7, seconds, touch, recording)
    const page = await load(...(touch ? [390, 844] : [1280, 720]), recording, clock)
    const frame = page.frames()[1]
    const advance = tick => frame.evaluate(t => window.advanceTo(t), tick)
    await page.locator('iframe').focus()
    await advance(0)
    if (recording) {
      await page.mouse.click(100, 300)
      await page.keyboard.press('ArrowRight')
      await page.keyboard.press('x')
    }
    let captured = false
    for (const [tick, key, y] of plan.controls) {
      await advance(tick)
      if (!captured && tick > 180) {
        await page.screenshot({ path: 'dist/' + manifest.id + '-' + mode + '.png' })
        captured = true
      }
      if (touch) await page.touchscreen.tap(key, y)
      else await page.keyboard.press(key)
    }
    await advance(plan.state.t)
    await over(page, 2500)
    const received = await page.evaluate(() => events)
    check(received, plan.state.t, seconds)
    assert.deepEqual(received, plan.events, mode + ' events diverged from simulation')
    await page.close()
    return plan.log
  }
  const log = await play('keyboard')
  await play('touch')
  await play('idle')
  await play('replay', log)
  console.log(manifest.title + ': 6 simulation seeds, keyboard, touch, idle loss and replay passed (accelerated animation clock)')
}
