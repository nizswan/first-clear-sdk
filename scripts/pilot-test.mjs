import assert from 'node:assert/strict'
import { advance } from '../templates/simulation.js'
import { check } from './contract.mjs'

export function run(create, step, pilot, seed, seconds, touch = false, replay) {
  const state = create(seed, { seed, loadout: [], replay })
  const events = [['ready', null], ['start', null]], controls = [], log = []
  while (!state.result && state.t < 10800) {
    const tick = state.t
    const action = replay ? (replay[log.length]?.[0] === tick ? replay[log.length][1] : 0) : pilot(state, touch)
    const code = replay ? action : action?.[0]
    if (code) {
      log.push([tick, code])
      if (!replay) controls.push([tick, ...action.slice(1)])
    }
    advance(state, step, code || 0, (type, value) => events.push([type, value]))
  }
  events.push(['inputLog', log], [state.result, null])
  const summary = check(events, state.t, seconds)
  return { events, state, controls, log, summary }
}

export function verify(create, step, pilot, seconds) {
  for (const seed of [0, 1, 7, 22, 123456789, 4294967295]) {
    const win = run(create, step, pilot, seed, seconds)
    assert.equal(win.summary.result, 'win')
    assert.equal(run(create, step, () => {}, seed, seconds).summary.result, 'lose')
    const replay = run(create, step, null, seed, seconds, false, win.log)
    assert.deepEqual(replay.events, win.events)
    assert.deepEqual(replay.state, win.state)
  }
}
