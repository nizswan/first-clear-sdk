import { check } from './contract.mjs'
const frame = document.querySelector('iframe'), seed = document.querySelector('input')
const status = document.querySelector('output'), size = document.querySelector('#size')
const boss = await fetch('/game/boss.json').then(r => r.json())
document.querySelector('strong').textContent = boss.title + ' · Local practice'
document.querySelector('span').textContent = boss.controls
let nonce, events, start, timeout, hit, damage, phase, attemptSeed
function restart() {
  if (!seed.reportValidity()) return
  attemptSeed = seed.valueAsNumber
  nonce = crypto.randomUUID()
  events = []
  start = hit = damage = 0
  phase = 1
  status.textContent = 'Loading…'
  clearTimeout(timeout)
  timeout = setTimeout(() => { status.textContent = 'No start within five seconds' }, 5000)
  frame.onload = () => frame.contentWindow.postMessage({ fc: 1, type: 'init', nonce }, '*')
  frame.src = '/game/' + boss.entry
}
window.onmessage = e => {
  const d = e.data
  if (!nonce || e.source !== frame.contentWindow || e.origin !== 'null' || d?.fc !== 1 || d.nonce !== nonce) return
  events.push([d.type, d.data])
  if (events.length > 2049) {
    nonce = null
    status.textContent = 'Too many events'
    return
  }
  if (d.type === 'ready' && events.length === 1) {
    frame.contentWindow.postMessage({ fc: 1, type: 'start', seed: attemptSeed, loadout: [], nonce }, '*')
    frame.focus()
  }
  if (d.type === 'start') {
    clearTimeout(timeout)
    start = performance.now()
  }
  if (d.type === 'hit') hit += d.data
  if (d.type === 'damage') damage += d.data
  if (d.type === 'phase') phase = d.data
  status.textContent = 'Phase ' + phase + ' · Progress ' + hit + '% · Damage ' + damage + '%'
  if (d.type === 'win' || d.type === 'lose') {
    const ticks = Math.max(1, Math.floor((performance.now() - start) * 0.06))
    nonce = null
    try {
      check(events, ticks, boss.expectedSeconds)
      status.textContent = d.type.toUpperCase() + ' · ' + (ticks / 60).toFixed(1) + ' s · Local event checks passed'
    } catch (err) { status.textContent = 'Invalid result · ' + err.message }
  }
}
document.querySelector('#restart').onclick = restart
size.onclick = () => {
  size.textContent = frame.classList.toggle('phone') ? 'Full width' : 'Phone width'
  frame.focus()
}
restart()
