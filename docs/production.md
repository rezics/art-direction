# Draw, inspect and render

## Open a finished example

Open `index.html` directly in a recent browser. Choose a direction and a shot. Drag the timeline in either direction. A thin tick locates an event worth studying. Press **Show fault** to pause on the demonstration frame. Move the divider or resume to watch how the defect develops. **Save PNG** always exports the corrected drawing, even if the counterexample is visible. The lab respects reduced motion.

Each standalone folder includes its own `playground.html`, an original browser brush, three short scenes, the Skill, working notes and license. Copy the folder intact into your agent's skills directory. For example, place `rezics-cut-paper` under `~/.agents/skills/` in a tool that uses this path. Try a fresh request like the one below.

> Use $rezics-cut-paper to draw a kingfisher on a hinged card. Show its head tilt, dive and return. Preserve the crease under its feet. Show me the contact frame without the shadow too.

For browser work, load the local classic script in `assets/` and follow its brush reference. It needs a Canvas 2D context. Examples are self-contained. Reuse the primitive that solves your drawing problem, then design the shape and the timing for your own shot.

## Make an editable shot

Download [the ready-to-edit projects](https://github.com/rezics/art-direction/releases/download/v1.0.0/editable-shots.zip) or use the following command in the source tree. Creating the shot needs Node.js. Editing and previewing a ready-made project requires only a text editor and a browser.

```sh
node tools/new-shot.mjs --style cel --out out/first-take
```

Open `out/first-take/index.html`. Play, step with the arrows or select a numbered cue. The preview opens paused on the hero. Save a full-size PNG with **Save PNG**. The adjacent Skill contains its own reference, working brush and three practice studies. Each project can be moved to another computer intact. The command refuses to overwrite an existing path.

Replace `scene.js` to draw a different subject. The generated README includes a short example. Define `globalThis.RezicsTransfer` with a title, frame count, hero frame, optional event frames and a synchronous `paint(ctx, frame)`. Draw on a 960 × 540 logical stage. The caller handles scaling and clears the canvas. Integer frames start at zero. Drawing the same frame after a jump must reproduce it. Prefer explicit pose tables and seeded variation to an internal simulation clock.

Keep `shot.json` and the Skill folder beside the scene. When using source tools to export a trusted project, pass the project directory. Both the preview and exporter load its own copy of the brush. Run from the repository root with the movie prerequisites below.

```sh
npm run study -- --project out/first-take --frame 24 --output out/cuts
npm run study -- --project out/first-take --output out/cuts
```

This makes `cel-shot-24.png`, `cel-shot.webp` and `cel-shot.mp4`. Give each shot a different output directory. Do not mix `--project` with the catalogue selectors, a fault flag or a saved lab preset. The player uses the canvas font environment on the device where you open it.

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

## Edit the comparison reel

```sh
npm run study -- --style all --clip wind --output out/wind
npm run reel
```

The [edit list](../tools/reel.mjs) groups the twenty-one films into seven related chapters. The edit checks that every direction is present exactly once and every input contains 144 frames at 24 fps. Keep the six-second drawings intact when changing groups. `--input` selects a different directory of movies and `--output` sets the destination path. The default is `out/one-gust.mp4`.

## Assemble a film library

```sh
npm run study -- --style all --output out/studies
npm run films -- --set studies
npm run films -- --set wind
```

Generate the wind movies first using the reel recipe above. The two archives in `out/films` contain the original encodes. Each includes a readable table and `index.json` with absolute zero-based start, still and cue frames inside each film. The exporter checks format, dimensions, frame count, frame rate and track count. It accepts `--input` and `--output` for alternate directories. Review a still from each chapter before delivery.

## Rebuild a model

[Material studies](../gallery/models.html) plays actual Cycles renders. The web labs linked under **2D studies** use separate illustrations. The [model release](https://github.com/rezics/art-direction/releases/tag/v0.6.0) includes editable project archives and H.264 masters. Model frame numbers run from 1 to 120. Use the frame strip, arrow keys or cue names to inspect an event. **Play** starts at frame 1 when the poster is visible.

Open each builder in a fresh headless process. It resets the current scene. The slug is `painted-wood`, `embroidery` or `axonometric`. Install Blender 5.3 with Cycles. At the repository root, choose an empty output directory and run the following commands for one model.

```sh
slug=painted-wood
dest="$PWD/.temp/models/$slug"
blender --factory-startup -b -t 6 --python-exit-code 1 \
  -P "skills/rezics-$slug/scripts/build.py" -- --out "$dest"
blender --factory-startup -b "$dest/$slug.blend" -t 6 --python-exit-code 1 \
  --python-expr 'import bpy; r=bpy.context.scene.render; r.resolution_x=1920; r.resolution_y=1080; r.resolution_percentage=100; r.image_settings.color_mode="RGB"; r.image_settings.color_depth="8"' \
  -o "$dest/shot-####" -F PNG -s 1 -e 120 -a
npm run models -- --input .temp/models --scene "$slug" --output .temp/previews
```

Add `--draft` after the build script's output path for a lighting test. Omit `--output` on the last line to replace the corresponding gallery preview after reviewing the complete sequence. The movie uses a smaller raster for browser playback. Preserve the original frame files when making another delivery.

## Use a different drawing treatment

Open [the print bench](../gallery/press.html) to compare the crane in motion or inspect frame 21 of the wooden finch. The gallery uses one compressed stream for both sides. Every view occupies a separate rectangle in the same decoded picture. Use the original PNGs for colour, depth, vector or object measurements.

The [Blender workshop](../packages/blender/README.md) covers the 3D source, pass conventions, five print methods, replay, interrupted sessions and limits. The following example makes a small version of the whole shot. Choose `--size 1920x1080 --scale 2 --samples 10` for the higher-resolution edition. Allow room for the PNGs and the temporal checkpoint. Retaining oversampled EXRs for a second print run can add more than 30 GiB.

```sh
python3 packages/blender/render.py --demo --frames 1:48 --size 640x360 \
  --samples 5 --resume --save-demo --out .temp/flight
python3 packages/blender/check.py .temp/flight --motion
python3 packages/blender/movie.py .temp/flight --out out/movies
npm run flight -- --input .temp/flight
npm run prints -- --input .temp/flight --shot crane --output .temp/previews
```

`flight` edits the six views into a twelve-second loop. Each wipe follows the same wingbeat across the edit. `prints` builds the interactive gallery previews. For its second subject, render one frame of the finch with `--scene /path/to/painted-wood.blend --frames 21 --size 1280x720 --samples 40 --scale 2`, then use `--shot finch` on the resulting print directory. All source files for the illustrations and viewer are included in the offline edition. The original Blender projects, raw PNG sequences and 1080p films are separate release downloads.

## Inspect poses through MCP for Blender

Use a disposable copy of the generated scene. In a separate Blender window with the add-on connected, check `get_addon_status`, then `get_scene_info`. Confirm the scene, camera and timeline. The builders reset a scene and belong in a fresh process. Keep the interactive review separate from the rebuild.

Call `look` with `mode="frames"`, `view="camera"`, `shading="solid"` and the frame numbers below. Repeat with `shading="rendered"` to check material response. Use `mode="camera"` for a single pose. A frame strip can crop the sides. Judge final framing and grain from the full-size local renders.

| Scene | Frames | What to check |
| --- | --- | --- |
| Wind-up finch | 1, 22, 45, 57 | Air under both feet, beak near the berry, moving key |
| Moon moth | 1, 43, 83, 108 | Perimeter, fill angle, eyespots and thread highlights |
| Coastal station | 1, 51, 82, 112 | Fixed coastline, clock clearance, train and platform |
| The Reed Gate | 1, 13, 25, 37 | Raised feathers, level flight, downstroke, clearance across the sun |

These local checks use the same geometry as the headless build. If no add-on is connected, render those frame numbers in Blender with `-f 1,22,45,57` for the finch and the corresponding numbers for each other scene. Keep review images beside the working copy.

## Package the browser API

Run `npm run toolkit` to prepare an installable `.tgz` in `out/toolkit`. Use `npm run test:toolkit` to install a fresh build offline, serve the installed modules on loopback and check them in Chrome. Use `npm run test:toolkit -- --tsc /path/to/typescript/lib/tsc.js` to include a strict TypeScript caller and compare public brush types with runtime exports. The [module guide](../packages/browser/README.md) covers plain HTML and package-based imports. The tarball is distributed through GitHub Releases.

## Maintain the edition

- `npm run playgrounds` writes the standalone labs from [the template](../playground/lab.html), stylesheet and player. Each installed copy can run independently.
- `npm run gallery` refreshes catalogue data and poster frames. Review changes before committing. The gallery only includes packs introduced by the current version.
- `npm test` checks brush invariants and metadata, disconnected execution, seeks, resize and correction pairs. It opens each portable example and exercises playback, frame navigation, cue markers, reset and the wipe at narrow widths. `npm run test:deep` exercises every frame of the studies, their counterexamples and transfer tests. The tests catch regressions. Inspect accent placement, silence, contact and loop joins at playback speed as well.
- `npm run bundle` assembles and tests the ZIP files in a versioned output directory. The offline edition includes editable sources, full licenses and the assets needed for the labs. The same command assembles the independent projects in `editable-shots.zip`.
- Use [the release plan](plan.md) to admit a direction. Keep examples free of project-specific imports, personal paths, private assets, fonts without redistribution rights, wall-clock animation and uncontrolled randomness.

## Provenance

The tools, examples and artwork were made for this collection. [Asakitan's anime-stylization](https://github.com/Asakitan/anime-stylization) informed the investigation of graphic animation and the value of studying a gesture one drawing at a time. The reference project uses [its own license](https://github.com/Asakitan/anime-stylization/blob/main/LICENSE). No source code, scenes, examples or images from it are distributed here. The development tools listed in the lockfile and the separately installed rendering applications retain their respective licenses.
