# Designing a First Clear encounter

What does the player notice, what can they do about it, and how will they know it worked? Decide those three things before picking a template. A player could reroute a train, conduct an orchestra or patiently coax a storm into a bottle. Only the host-facing measurements have to look the same.

## Start with a verb

| Example | What earns progress | What costs the attempt | Try changing |
|---|---|---|---|
| [Drive](../templates/drive) | Steer through the convoy’s open lane | Hitting shutters | Split the road, bank charge on corners, turn the boss into a moving finish line |
| [Swarm](../templates/swarm) | Reflect each approaching flock | Leaving a side open | Let the player herd, split or redirect flocks on an arena floor |
| [Fold](../templates/fold) | Match a target vertex when a pulse lands | Missing a sign | Make W change which surfaces collide, or let the player hold a route across several pulses |
| [Three](../templates/three) or [Phaser](../templates/phaser) | Strike in a safe opening | A telegraphed slam | Build a free-moving arena, a duel or a squad with shared progress |
| [Orbit](../example) or [Godot](../templates/godot) | Hold a risky orbit or return a pulse | Staying exposed or missing the beat | Vary gravity, the rhythm or the relation between motion and danger |

These names only choose files to copy. There is no genre field or required combat loop. For a new renderer, use an HTML entry point with external JavaScript, import the root sdk.js, and supply a boss.json. Choose the closest supported dimension for discovery. Fourth Door stores a real four-coordinate position, rotates the XW plane and projects it onto the screen. Its W input changes legal paths through a tesseract.

## Decide how time works

A two-phase duel can teach a rule and then combine it with another. A swarm can escalate continuously and never send a phase. A chase can use as many route changes as make sense. Keep internal waves, scenes or reversible stances separate from the host's ascending phase count. A branching story can send phase 3 down either path.

In a copy of Drive, replace the `phases` array in fight.js with this five-leg route. Each gate advances progress by four, so each leg takes five perfect gates. The total is 75 seconds at 60 Hz.

```js
const phases = [
  { at: 0,  ticks: 240 },
  { at: 20, ticks: 210 },
  { at: 40, ticks: 180 },
  { at: 60, ticks: 150 },
  { at: 80, ticks: 120 }
]
```

Set expectedSeconds to 75 and retest. You can also use just the first row for one steady pace. The numbers are progress thresholds and gate lengths in ticks. Keep thresholds increasing and reachable before the final hit. To change the trigger entirely, increment state.phase after a lap, a rescued crew or another irreversible milestone. The adapter reports it. With the raw SDK call sdk.phase(2), then sdk.phase(3), and so on up to 100.

Leave room for mistakes. Fourth Door gives the player eight seconds per decision at first, then seven, six and five. Five correct answers per stage take 130 seconds. Even four misses in the slowest stage still leave room under three minutes. For an epic longer than that, design independently clearable encounters. The current host has no checkpoint transfer between games.

## Map the objective to the host

Use separate counters for irreversible progress and harm. A convoy might require 25 gates worth four points each. A swarm might take 50 reflections worth two each. With an awkward total, compute the integer portion earned so far and send only the difference.

```js
let sent = 0
function rescued(count, total) {
  const earned = Math.floor(100 * count / total)
  if (earned > sent) sdk.hit(earned - sent)
  sent = earned
}
```

For a temporary setback, change route position, heat or some other local resource. Host counters cannot go backwards. Reserve the 100th point for the actual objective. On defeat, a lost convoy or an expired shield must consume all remaining player health. Always finish the input log before the result.

## Test your own controls

Drive, Swarm and Fold share an optional adapter. `create(seed, options)` returns state. `step(state, action)` updates the rules once per tick. The adapter owns time, progress and harm deltas, phase messages, recording and the terminal result. Each tick takes at most one nonzero action, with the last input winning. For simultaneous controls, analog steering or another model, adapt the input representation or start from the raw SDK.

Keep pilot.js outside the game's imports. Its `pilot(state, touch)` returns nothing to wait, `[action, keyboardKey]` for a desktop key or `[action, x, y]` for a tap on a 390×844 viewport. React to visible warnings with a human delay. Use `pnpm test fights/<id>` after building. This runs trusted local pilot code, so review code from others before executing it.

The test checks a win, idle loss and replay on six seeds. Chromium then sends keyboard and touchscreen input through the sandbox and compares events with the simulation. The animation clock is accelerated. Screenshots land in dist/. Use the real-time preview to judge pace and playability. Adapt the idle case if inactivity is a deliberate strategy. For other engines add a browser pilot based on scripts/test.mjs.

A local preview uses an empty loadout and standard difficulty. Test any gear, challenge options, phone performance and creator qualification on the target host. Use [the SDK guide](../README.md#creator-trophies) for optional trophies. If a jacket can be removed, show a suitable base layer and compare both appearances.
