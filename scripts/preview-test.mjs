import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createInterface } from 'node:readline'
import assert from 'node:assert/strict'

const server = spawn(process.execPath, ['scripts/preview.mjs', 'templates/drive'], { stdio: ['ignore', 'pipe', 'inherit'] })
const exit = once(server, 'exit')
let browser
try {
  let url
  for await (const line of createInterface({ input: server.stdout })) {
    url = line.match(/http:\/\/127\.0\.0\.1:\d+\//)?.[0]
    if (url) break
  }
  assert(url, 'No preview URL')
  browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  page.on('pageerror', e => { throw e })
  await page.goto(url)
  await page.getByText('Phase 1', { exact: false }).waitFor()
  await page.keyboard.press('ArrowRight')
  await page.getByText(/Progress 4%/).waitFor({ timeout: 6500 })
  await page.getByRole('button', { name: 'Phone width' }).click()
  assert.equal((await page.locator('iframe').boundingBox()).width, 390)
  await page.locator('input').fill('42')
  await page.getByRole('button', { name: 'Restart' }).click()
  await page.getByText(/Progress 0%/).waitFor()
  await page.getByText(/LOSE .* Local event checks passed/).waitFor({ timeout: 16000 })
  console.log('Local preview passed keyboard input, phone width, restart and a real-time defeat')
} finally {
  await browser?.close()
  server.kill()
  await exit
}
