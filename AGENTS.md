# Building a boss from one sentence

Read the sentence as both the mechanic and the art direction. Find the one tension in it and build the fight around that.

1. Copy `example` to a new folder. Keep the split: `fight.js` holds rules with a fixed 60 Hz tick and no drawing, `main.js` draws and talks to the SDK.
2. Rewrite every field in `boss.json`. The `id` must be new.
3. Design one attack that forces movement and one that punishes it. Each needs a warning of at least 24 ticks (400 ms) that shows the exact area it will hit.
4. At half health add a combination or a faster rhythm, and call `sdk.phase(2)`.
5. Report damage in whole percentages that total exactly 100 before `sdk.win()`. Log inputs with ticks and call `sdk.inputLog(log)` before the result.
6. Give the boss a silhouette that reads at 100 px, react visibly to every hit, and keep the player the brightest small thing on screen.
7. Support keyboard and touch. Start the clock only inside `sdk.start`.

Never load anything from the network, add inline scripts, or claim `deterministic` unless the same seed and inputs give the same result every time.

Check it: write a pilot like `scripts/pilot.mjs` that reacts no faster than 12 ticks, confirm it can win in 60 to 180 seconds and that standing still loses. Then run `pnpm build <folder>` and `pnpm test`, with the play section of `scripts/test.mjs` changed to your controls. Look at screenshots of a real fight before calling it finished.

Deliver `boss.zip` and say plainly what you did not test. Do not try to get around the creator clear or the review.

For a Godot request, copy `templates/godot`, retain the single-threaded Web preset and use the same `pnpm build <folder>` command. Keep the signed attempt handshake separate from the game clock. Do not start until the callback receives the seed and loadout. Route sound through an external script with a user gesture. Test both outcomes and run the site's phone checks before claiming the upload is ready.

For a deterministic design, use fixed ticks and a seeded random stream. Store ordered transitions before each tick. Make a second run using only those transitions and the seed. Compare its events and terminal state against the first run and test that live input has no effect during playback. A successful local replay does not grant server verification to a new build.

Offer a small set of attainable trophies in boss.json, with original names and different conditions. Follow README and trophies.js. For a removable top, opt in with supportsNoTop and actually omit the jacket when sdk.start provides noTop. Keep a suitable base layer. Include comparison screenshots. Never mint a trophy from the game or use paid gear as a requirement.
