# Draw, inspect and render

## Open a finished example

Open `index.html` directly in a recent browser. Choose a direction and a shot. Drag the timeline in either direction. A thin tick locates an event worth studying. Press **Show fault** to pause on the demonstration frame. Move the divider or resume to watch how the defect develops. **Save PNG** always exports the corrected drawing, even if the counterexample is visible. The lab respects reduced motion.

Each standalone folder includes its own `playground.html`, an original browser brush, three short scenes, the Skill, working notes and license. Copy the folder intact into your agent's skills directory. For example, place `rezics-cut-paper` under `~/.agents/skills/` in a tool that uses this path. Try a fresh request like the one below.

> Use $rezics-cut-paper to draw a kingfisher on a hinged card. Show its head tilt, dive and return. Preserve the crease under its feet. Show me the contact frame without the shadow too.

For browser work, load the local classic script in `assets/` and follow its brush reference. It needs a Canvas 2D context. Examples are self-contained. Reuse the primitive that solves your drawing problem, then design the shape and the timing for your own shot.

## Render a movie

The optional CLI requires Node.js 22.2 or newer, npm, Google Chrome or Chromium, and FFmpeg with libx264 for movies. Run `npm ci` from the repository root. If Chrome is outside the detected paths set `CHROME_PATH` to the executable, or install Chromium using the local `playwright-core` CLI. Set `FFMPEG_PATH` when needed. ImageMagick 7 is used by the proof-sheet command. ZIP packaging needs `zip` and `unzip`.

```sh
npm run render
npm run render -- --scene pinball --style cel --width 1280
npm run study -- --style paper
npm run study -- --style pixel --clip wind
npm run study -- --style cel --clip slugger --frame 36
npm run study -- --style riso --fault --stills
npm run proof -- cut-paper
```

`render` produces the fixed-camera comparisons. The first four brushes share a stage across kitten, pinball and coast. Use `--clean` to remove labels. `study` selects the artist's own scenes for any released direction. All produce 16:9 pictures. Use a width divisible by 32 from 320 to 3840. Prefer integer pixel scaling for the pixel brush. The defaults are 1920 × 1080 and 24 fps. Movies have no audio track. Set `--output` to keep exports from independent trials separate. The default folder is `out/` or `out/studies/`. Files with the same name are replaced.

Use **Copy settings** in a lab and save the resulting JSON in a file. `npm run study -- --settings my-shot.json` replays the selected corrected frame as a PNG. Remove the frame field from the JSON to render a movie. Choose a clip identifier from [the catalogue](../gallery/catalogue.js). A clip accepts integers from zero to one less than its frame count. Typography uses the browser's local fonts. Expect metrics, antialiasing and small marks to vary across platforms.

## Maintain the edition

- `npm run playgrounds` writes the standalone labs from [the template](../playground/lab.html), stylesheet and player. Each installed copy can run independently.
- `npm run gallery` refreshes catalogue data and poster frames. Review changes before committing. The gallery only includes packs introduced by the current version.
- `npm test` checks brush invariants and metadata, disconnected execution, seeks, resize and correction pairs. It opens each portable example and exercises playback, frame navigation, cue markers, reset and the wipe at narrow widths. `npm run test:deep` exercises every frame of the studies, their counterexamples and transfer tests. The tests catch regressions. Inspect accent placement, silence, contact and loop joins at playback speed as well.
- `npm run bundle` assembles and tests the ZIP files in a versioned output directory. The offline edition includes editable sources, full licenses and the assets needed for the labs.
- Use [the release plan](plan.md) to admit a direction. Keep examples free of project-specific imports, personal paths, private assets, fonts without redistribution rights, wall-clock animation and uncontrolled randomness.

## Provenance

The tools, examples and artwork were made for this collection. [Asakitan's anime-stylization](https://github.com/Asakitan/anime-stylization) informed the investigation of graphic animation and the value of studying a gesture one drawing at a time. The reference project uses [its own license](https://github.com/Asakitan/anime-stylization/blob/main/LICENSE). No source code, scenes, examples or images from it are distributed here. The development tools listed in the lockfile and the separately installed rendering applications retain their respective licenses.
