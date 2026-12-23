# First Clear SDK

Build a playable boss encounter for [First Clear](https://first-clear.cristianlegendary.workers.dev). Bring a one-sentence idea, an existing game, or a coding agent. You choose the world, controls, pace and win condition. First Clear hosts the attempt, records clears and handles review.

| [Tail Light](templates/drive) | [Queen Static](templates/swarm) | [Fourth Door](templates/fold) |
| --- | --- | --- |
| ![A car chasing a convoy along a sunset highway](docs/drive.png) | ![A directional shield surrounded by flocks](docs/swarm.png) | ![A projected tesseract and four axis controls](docs/fold.png) |
| Steer through three stages | Turn back a continuous swarm | Solve four stages in 4D |

## Give your agent a fight idea

Clone the repo, then open **first-clear-sdk** as the project root in your coding agent.

```sh
git clone https://github.com/nizswan/first-clear-sdk.git
cd first-clear-sdk
```

| Agent | How to start |
| --- | --- |
| [Codex](https://developers.openai.com/codex/skills/) | Type `$first-clear` followed by your idea. The [project skill](.agents/skills/first-clear/SKILL.md) ships in the repo. |
| [Claude Code](https://code.claude.com/docs/en/skills) | Type `/first-clear` followed by your idea. [CLAUDE.md](CLAUDE.md) imports the shared instructions. |
| Other agents | Ask the agent to read [AGENTS.md](AGENTS.md) and [docs/design.md](docs/design.md), then give it your brief. The same commands work without an agent. |

Try this brief or invent a format the starters don't cover.

> Build a First Clear chase called Night Ferry. I drive a boat under a moving city. Each district changes how the tide steers me. Give me five phases with a quiet passage before the final sprint. Let me win by rescuing passengers. Test a clear and a loss on keyboard and touch, then return boss.zip.

A two-phase duel is a useful default. One continuous encounter, a five-stage pursuit or a different structure works too. [See how to change phase counts, map objectives to progress and design slower fights](docs/design.md).

## Make a playable copy

Use Node 22.22+ and pnpm 11. Run everything from the SDK root.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm new night-ferry drive
pnpm play fights/night-ferry
```

Open the printed loopback URL. Try a seed, restart, or switch to phone width. The preview builds a local archive and runs it in a sandbox with an empty loadout. Press Ctrl+C to stop. Run again to rebuild after edits.

Edit `fights/night-ferry/`. In the three new Canvas starters, fight.js holds the rules, main.js draws and handles controls, and pilot.js drives the tests. Update boss.json with the actual hook, controls, duration, credits and AI disclosure. The scaffold refuses to overwrite an existing folder.

```sh
pnpm build fights/night-ferry
pnpm validate
pnpm test fights/night-ferry
```

A build replaces dist/ and boss.zip. The test reads that ZIP. Passing a local project folder runs its trusted pilot with the optional Canvas adapter. For other engines run `pnpm test` without the folder. A **SMOKE ONLY** message means only startup and isolation were checked. Add your own play test for custom controls. See [testing details](docs/design.md#test-your-own-controls).

## Choose a starter

Use `pnpm new <id> <starter>` with a unique lowercase id. These are starting points. Any web engine compatible with the sandbox can use [sdk.js](sdk.js) directly.

| Starter | What you get | Built-in test coverage on the original |
| --- | --- | --- |
| `drive` | Perspective highway chase, adjustable phase table | Keyboard, touch, loss and replay |
| `swarm` | 2D arena, overlapping flocks, directional shield | Keyboard, touch, loss and replay |
| `fold` | Four-dimensional movement, 130-second puzzle | Keyboard, touch, loss and replay |
| `phaser` | 2D duel, optional jacket and trophies | Startup and isolation |
| `three` | Lit 3D arena and a stone golem | Startup and isolation |
| `orbit` | Red Orbit, Canvas movement and seeded replay | Real-time win, defeat and replay |
| `godot` | Eclipse Bell, single-threaded Godot Web | Real-time clear and defeat with the editor setup below |

Run `pnpm test:starters` for all three new games with accelerated animation clocks. Find screenshots in artifacts/. Run `pnpm test:preview` for a real-time browser check of the local preview. Both commands replace the current build. Run `pnpm build` and `pnpm test` for the original Red Orbit.

<details>
<summary>Watch Red Orbit in the sandbox</summary>

![Red Orbit, the example boss, played in the sandbox](gameplay.gif)

</details>

## Share your build

Rebuild your own folder after testing examples. Select boss.zip at [Upload](https://first-clear.cristianlegendary.workers.dev/upload) to inspect it. For submission, [enable developer tools](https://first-clear.cristianlegendary.workers.dev/developer) and follow the site's availability and size limits. Passing a local check does not publish anything. Hosted checks, a creator clear on that version and human review are separate steps.

## Eclipse Bell in Godot 4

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
import { sdk } from '../../sdk.js' // from fights/<id>/main.js

// Connect these callbacks to your engine's actual gameplay events.
sdk.start(options => {
  startMyGame(options, {
    progress: delta => sdk.hit(delta),
    harm: delta => sdk.damage(delta),
    stageChanged: number => sdk.phase(number),
    finished: (won, log) => {
      sdk.inputLog(log)
      if (won) sdk.win()
      else sdk.lose()
    }
  })
})
sdk.ready() // only after the game has loaded
```

Provide your own startMyGame, or use [the Canvas adapter](templates/runtime.js). The start options include seed, loadout, hard, noTop and an optional replay. Only the host initiates an attempt.

`boss.json` sits next to `index.html` and describes the fight. Start from [a manifest](templates/drive/boss.json) and use [validator.js](validator.js) to check its fields.

- The host starts in phase 1. Stay there or advance by one per transition through 100. The archive checker looks for the full SDK interface even if no transition happens.
- Send positive integer deltas. Only the winning side reaches 100. Send inputLog exactly once immediately before win or lose. The host accepts up to 2,048 events including ready, start and the log, excluding the result.
- Input pairs use nondecreasing integer ticks from 0 and integer codes from −2,147,483,647 to 2,147,483,647. Limit the log to 4,000 pairs and 65,536 serialized characters. No input can be more than six ticks ahead of the host.
- Set expectedSeconds to an integer from 1 to 180. A clear must take at least a quarter of that estimate. Finish within 10,800 host ticks (180 seconds) even on a losing run. Budget time for mistakes.
- Design for keyboard and touch. A readable 400 ms warning is a good starting point. Aim for 60–180 seconds where that suits the idea. Neither a specific warning length nor a minimum of two phases is enforced by the archive validator.

## The rules the validator and the site enforce

- Bosses run in a sandbox on a separate domain with no cookies, storage, parent page access or outside network. Bundle everything.
- No inline scripts. The ZIP and expanded contents must each be under 50 MB with at most 300 files. The hosted fallback allows only 45 files and under 4 MB. Check the limit shown at Upload.
- Use only work you made or that is CC0. List it in `credits`, and say how AI was used in `aiDisclosure`.
- You have to beat your own boss before anyone else can play it. A person approves it after that.
- Uploaded games stay unverified until a trusted server implementation can reproduce their results. An unverified boss can only drop Common rewards.

## Deterministic replays

Red Orbit separates its 60 Hz simulation from rendering. Its transitions use codes 1 and 2 for pressing left and right, 11 and 12 for releasing them, and 3 for a lane change. The replay decoder consumes each transition just before the corresponding tick. A replay supplies the original seed and input log through the optional `replay` property of the start callback. Ignore live controls in that mode. The play test feeds the recorded victory into a second browser frame, tries to interfere with a click and compares every event and the final tick.

The platform recognizes the exact reviewed Red Orbit build. It hashes every path and file, including the manifest, and uses its own copy of the reviewed rules to simulate the run. Setting `deterministic` does not grant verification. A modified build needs separate review and a matching server implementation before it can earn a Verified result. Use the frozen lockfile for reproducible builds. All uploads still require a creator clear and approval.

MIT licensed. See [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md).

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
