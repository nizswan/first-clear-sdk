# First Clear SDK

Build a boss fight. Put it in front of real players. See the one number that matters: how many of them beat it.

![Red Orbit, the example boss, played in the sandbox](gameplay.gif)

Any engine that exports to the web works. The SDK is one small file, and [First Clear](https://first-clear.cristianlegendary.workers.dev) handles players, clear rates, leaderboards and sharing.

## Make one in five minutes

You need Node 22.22 or later and pnpm 11.

```sh
git clone https://github.com/nizswan/first-clear-sdk
cd first-clear-sdk
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm build        # bundles example/ into boss.zip and validates it
pnpm test         # plays a clear, defeat and same-input replay in an opaque sandbox
```

Then upload `boss.zip` at [first-clear.cristianlegendary.workers.dev/upload](https://first-clear.cristianlegendary.workers.dev/upload).

Start your own from a copy of `example` (Canvas) or a starter:

| Starter | Build it with |
| --- | --- |
| Phaser, 2D | `pnpm build templates/phaser` |
| Three.js, 3D | `pnpm build templates/three` |
| Godot 4 | `pnpm build templates/godot` |

### Eclipse Bell in Godot 4

Use the standard [Godot 4.8 editor](https://godotengine.org/download/) and its matching Web export templates. Put `godot` on PATH or set `GODOT` to the executable. If you use a standalone release template, set `GODOT_WEB_TEMPLATE` to the matching `web_nothreads_release.zip`. Run these commands from the SDK directory.

```sh
pnpm build templates/godot
pnpm validate
pnpm test
```

Time twenty deflections by pressing Space, tapping or pressing gamepad A when the rings meet. The second phase speeds up after ten returns. Four misses break your shield. The browser test plays to both outcomes and saves 390×844 and 1440×900 screenshots in `dist/`.

Use the exported `boss.zip`. The build runs in a temporary project copy. It replaces the engine's inline launcher with two external scripts, packages the engine notices, disables persistent storage and uses a single thread. The default Godot audio worklet fails inside the opaque frame. This starter uses a small Web Audio module for the bell. Keep it alongside the GDScript or replace both ends of the sound callback together. Open the game through the SDK harness for the parent handshake.

**Preview limitation.** This build is about 10 MB zipped and 32 MB unpacked. It exceeds the hosted 4 MB fallback. A local R2 test with streamed WebAssembly passed the five-second startup and 30 fps checks under fourfold CPU slowdown. Earlier runs with buffered responses missed one or both targets. Check your own exported archive on the target host before publishing.

## The contract

```js
import { sdk } from './sdk.js'

sdk.start(({ seed, loadout }) => { /* begin the fight */ })
sdk.ready()          // call once everything is loaded

sdk.hit(5)           // the boss lost 5% of its health
sdk.damage(34)       // the player lost 34% of theirs
sdk.phase(2)         // phases go up one at a time, starting from 2
sdk.inputLog(log)    // [[tick, code], ...], up to 4,000 entries, just before the end
sdk.win()            // only after hits add up to exactly 100
sdk.lose()
```

`boss.json` sits next to `index.html` and describes the fight. Copy the one in `example` and change every field.

## What makes a fight good here

- Warn for at least 400 ms before anything can hurt. Show where it lands.
- Give it two phases, and between 60 and 180 seconds.
- Make every loss the player's own fault, and the restart instant.
- Support keyboard and touch.

## The rules the validator and the site enforce

- Bosses run in a sandbox on a separate domain with no cookies, storage, parent page access or outside network. Bundle everything.
- No inline scripts. The whole zip must be under 50 MB. The current preview accepts up to 45 files and 4 MB.
- Use only work you made or that is CC0. List it in `credits`, and say how AI was used in `aiDisclosure`.
- You have to beat your own boss before anyone else can play it. A person approves it after that.
- Uploaded games stay unverified until a trusted server implementation can reproduce their results. An unverified boss can only drop Common rewards.

## Deterministic replays

Red Orbit separates its 60 Hz simulation from rendering. Its transitions use codes 1 and 2 for pressing left and right, 11 and 12 for releasing them, and 3 for a lane change. The replay decoder consumes each transition just before the corresponding tick. A replay supplies the original seed and input log through the optional `replay` property of the start callback. Ignore live controls in that mode. The play test feeds the recorded victory into a second browser frame, tries to interfere with a click and compares every event and the final tick.

The platform recognizes the exact reviewed Red Orbit build. It hashes every path and file, including the manifest, and uses its own copy of the reviewed rules to simulate the run. Setting `deterministic` does not grant verification. A modified build needs separate review and a matching server implementation before it can earn a Verified result. Use the frozen lockfile for reproducible builds. All uploads still require a creator clear and approval.

MIT licensed. See [CONTRIBUTING.md](CONTRIBUTING.md), and [AGENTS.md](AGENTS.md) if a coding agent is doing the building.

## Creator trophies

Add up to 24 optional trophies in boss.json. The Upload screen can also edit this set before submission. A definition has a stable lowercase id, a display name up to 40 characters and a rule. Each name, id and condition must be unique in this build. Every trophy requires a ranked win. An award is permanent for that player and build, gives no power or rare loot, and is marked unverified if the run was not re-simulated. Practice, creator and automated attempts never earn trophies.

```json
{
  "supportsNoTop": true,
  "trophies": [
    {"id":"redline","name":"Redline","rule":"hard"},
    {"id":"unburdened","name":"Travel Light","rule":"noTop"},
    {"id":"quick","name":"Quick Work","rule":"seconds","value":75}
  ]
}
```

| Rule | Condition in addition to winning |
|---|---|
| clear | Any ranked win |
| hard | Select Hard and take at most 25 damage out of 100 |
| noTop, hardNoTop | Start with the top removed, optionally combine with Hard |
| flawless | Take zero damage |
| seconds | Finish within 1–180 seconds, at least one quarter of expectedSeconds |
| damage, brink | Take at most 1–99 damage, or finish with at most 1–99 health left |
| hits, phases | Use at most 1–100 hits, or reach phase 2–100 |
| finish | Deal at least 1–100 damage on the last hit |
| equipment | Carry exactly 1 or 2 platform items in Open or Vault mode |

The seconds, damage, brink, hits, phases, finish and equipment rules use an integer value. Pick achievable numbers for your rules. For example, Open always supplies two items. The platform binds challenge options to the attempt and evaluates the accepted event log. Going over the Hard limit still allows a standard clear. Keep the same simulation and damage units for all options. The SDK provides boolean hard and noTop fields in the start callback. Only set supportsNoTop if the game renders the change. See templates/phaser, where the jacket is removed over a base layer. Trophies do not require additional iframe messages.
