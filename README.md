# FIRST CLEAR SDK

Build a boss for an isolated browser arena. The example is Red Orbit. Hit the moving sun twenty times before it sets.

![Red Orbit recorded in the sandbox](gameplay.gif)

Use Node 22.22 or later and pnpm 11. Run `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm validate`, `pnpm exec playwright install chromium` and `pnpm test`. The test plays the canvas example through an opaque iframe and checks parent, cookie and fetch isolation. Upload the resulting boss.zip at [First Clear](https://first-clear.cristianlegendary.workers.dev/upload). Automated checks, a creator clear and owner approval precede publication. The preview requires email and dispatch services to be configured.

## Make a fight

Copy example or run `pnpm build templates/phaser` or `pnpm build templates/three`. Both use locally bundled engines. For Godot 4 use the project under templates/godot, install Web export templates, turn off threads and export as index.html. Use an external bootstrap file in place of inline scripts for CSP. Bundle sdk.js before engine initialization so window.FirstClear exists. Include boss.json at the root and validate the resulting zip. This template still needs a Godot export test.

Register sdk.start with a callback receiving {seed, loadout}, then call ready. Report integer percentage points through hit and damage. Report each phase in order beginning at 2. Submit a bounded inputLog before win or lose. Never send credentials or HTML. Use local files and relative paths. The SDK handles the nonce handshake. Custom games currently receive unverified attribution. No rare loot is available to them.

The validator enforces the manifest in example/boss.json, paths, extensions and a 50 MB limit on both archive and expansion. The preview storage fallback accepts fewer than 4 MB and at most 45 files. Only use work you created or CC0 material and document AI assistance.
