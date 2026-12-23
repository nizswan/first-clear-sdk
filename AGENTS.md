# Build for First Clear

Start with the creator's idea. Keep the unusual mechanic, viewpoint, mood and pace. The SDK cares about a fair, self-contained attempt with a clear outcome. A two-phase duel is one possible default. Single-phase pursuits, many-stage encounters, swarms, puzzles, quiet stretches and formats nobody has named yet are welcome. Never force a half-health transition, a weapon, an arena, a particular engine or even a visible health bar.

## Choose a starting point

Work from the SDK root. Use Node 22.22+ and pnpm 11. Run `pnpm install --frozen-lockfile` and `pnpm exec playwright install chromium`. Preserve existing work. For a new project run `pnpm new <id> <starter>` and edit `fights/<id>/`. See [the starter guide](docs/design.md) for mappings and extension examples. Use any self-contained web build with [sdk.js](sdk.js) if none fits.

For drive, swarm and fold, change the simulation in fight.js, presentation and controls in main.js, and the test driver in pilot.js. Adapt the inherited manifest, art and names to the actual fight. Phaser and Three use templates/shared.js. Copy that file into the new fight and adjust imports before changing shared rules for just one project. For Godot use the single-threaded Web preset and external audio bridge described in README.

## Preserve the contract

- Read the [contract](README.md#the-contract) and [validator](validator.js). Keep title, controls, dimension, expected duration, rights, credits, AI disclosure and any optional trophies accurate. Use original or CC0 assets. Bundle dependencies. No remote resources, inline scripts or storage.
- Register sdk.start and call sdk.ready after loading. Wait for the callback before gameplay. Use the supplied seed, options and loadout. Provide readable warning cues, keyboard and touch. Aim for at least 400 ms of warning for dangers. Give a human a fair chance to respond.
- Start in phase 1. Advance only when the design calls for it, one integer at a time through 100. Never emit phase 1. Keep every result within 180 seconds of the host start, including pauses and transitions.
- Map real progress and player harm to positive whole percentage deltas. Report exactly 100 progress for a clear or 100 harm for defeat. Immediately precede the single result with an ordered input log. Use seeded fixed ticks for deterministic builds. Replay from inputs alone, ignoring live controls.
- Keep the host responsible for accounts, attempt validity, rewards and review. Don't bypass the creator clear or submit a build on the creator's behalf without authorization.

## Verify and deliver

Run `pnpm play fights/<id>` to try the sandbox. Rebuild with `pnpm build fights/<id>` and run `pnpm validate`. For the three simulation starters use `pnpm test fights/<id>`. For other engines run `pnpm test` and add a controls-specific test where coverage stops at startup. Check a real win, a loss, phase order, a phone layout and desktop controls. Inspect screenshots. Compare replay events and final state before claiming determinism.

Deliver boss.zip, the source path, how to play, checks completed and any gaps. A local test grants no server verification. Use [the developer page](https://first-clear.cristianlegendary.workers.dev/developer) for enrollment and the site's actual upload, creator clear and review process.
