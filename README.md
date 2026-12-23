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
pnpm test         # plays it in the same sandbox the site uses
```

Then upload `boss.zip` at [first-clear.cristianlegendary.workers.dev/upload](https://first-clear.cristianlegendary.workers.dev/upload).

Start your own from a copy of `example` (Canvas) or a starter:

| Starter | Build it with |
| --- | --- |
| Phaser, 2D | `pnpm build templates/phaser` |
| Three.js, 3D | `pnpm build templates/three` |
| Godot 4 | Open `templates/godot`, export for Web, zip the result |

The Godot starter has not been export-tested yet. A Godot web build is also larger than the 4 MB upload limit in the current preview.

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
- Clears of uploaded bosses are marked unverified, because the site cannot re-simulate your engine. They never award rare loot.

MIT licensed. See [CONTRIBUTING.md](CONTRIBUTING.md), and [AGENTS.md](AGENTS.md) if a coding agent is doing the building.
