// Optional adapter for discrete controls. Any engine can use sdk.js directly.
import { sdk } from '../sdk.js'
import { advance } from './simulation.js'

export function play({ create, step, paint, keys, tap }) {
  const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d')
  let w, h, scale, state, start, replay, log, cursor, pending
  function resize() {
    const dpr = Math.min(devicePixelRatio, 2)
    scale = Math.min(innerWidth / 360, innerHeight / 510)
    w = innerWidth / scale
    h = innerHeight / scale
    canvas.width = Math.round(innerWidth * dpr)
    canvas.height = Math.round(innerHeight * dpr)
    canvas.style.width = innerWidth + 'px'
    canvas.style.height = innerHeight + 'px'
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0)
  }
  resize()
  addEventListener('resize', resize)
  function input(code) {
    if (code && state && !state.result && !replay && log.length < 4000) pending = code
  }
  addEventListener('keydown', e => {
    if (!e.repeat && Object.hasOwn(keys, e.code)) {
      e.preventDefault()
      input(keys[e.code])
    }
  })
  canvas.onpointerdown = e => input(tap(e.clientX / scale, e.clientY / scale, w, h))
  function frame(now) {
    const target = Math.floor((now - start) * 0.06)
    while (!state.result && state.t < target) {
      if (replay) pending = replay[cursor]?.[0] === state.t ? replay[cursor++][1] : 0
      if (pending) log.push([state.t, pending])
      advance(state, step, pending, (type, value) => sdk[type](value))
      pending = 0
    }
    ctx.save()
    paint(ctx, state, w, h)
    ctx.restore()
    if (state.result) {
      sdk.inputLog(log)
      sdk[state.result]()
    } else requestAnimationFrame(frame)
  }
  sdk.start(options => {
    state = create(options.seed, options)
    replay = options.replay
    log = []
    cursor = pending = 0
    start = performance.now()
    requestAnimationFrame(frame)
  })
  sdk.ready()
}
