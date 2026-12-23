# Assets

Everything here is original work made for First Clear with AI assistance, released under the MIT licence with the rest of the repository.

| File | What it is |
| --- | --- |
| `example/display.woff2` | First Clear Display, drawn from code with fontTools |
| `gameplay.gif` | Recorded from the example by `GIF=1 pnpm test` (needs ffmpeg) |
| Art and sound in `example` and `templates` | Drawn and synthesised in code at run time |

Phaser and Three.js are MIT-licensed npm dependencies and are bundled only into builds that import them.

Eclipse Bell uses original procedural geometry in `templates/godot/main.gd` and an original synthesized bell in `fc-audio.js`. The exported WebAssembly, engine scripts and fallback typeface come from the developer's Godot installation. The exporter writes the engine and third-party notices to `notices.json` inside the build. See [Godot licensing](https://godotengine.org/license/).

The three phone screenshots in docs/ come from the keyboard and touch suite (`pnpm test:starters`, touch captures). Tail Light, Queen Static and Fourth Door draw their original scenes in Canvas with system fonts.
