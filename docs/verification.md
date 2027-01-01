# Release checks and limits

## What the first edition covers

| Surface | Material to inspect | What a check can establish |
| --- | --- | --- |
| Skills | 21 drawing directions and Art Director | Folder names, front matter, references, agent entry points and licence copies are present. The drawing examples open offline. |
| Actions | 63 short performances, 9,534 authored frames | Frame drawing, control ranges, visible motion, a changed fault frame for each action and reproducible seeking. |
| Transfer | 21 six-second wind films, 3,024 authored frames | The brush alone can support a new composition. See [the notes](../benchmarks/README.md) for what still had to be built. |
| New projects | One editable project per direction | A changed file travels with the project. The preview and renderer use the same local drawing and brush. |
| Browser module | 21 brush APIs and 84 films | The installed package can load a single dependency, leave script globals untouched, wrap frames, reject invalid controls and export a three-frame sheet. |
| Materials | Three 120-frame Cycles shots | Signals, surface direction, cast shadows, contact and playback can be compared with the editable timelines. The controller seeks the matching Blender frame, starting at one. |
| Print workshop | One 48-frame flight, five prints, nine maps and a beauty view | The 720 PNG hashes, dimensions, channel formats, object assignments, motion and continuity can be checked. A different model supplies a still comparison. |

## Reproduce the checks

Use the [production prerequisites](production.md#render-a-movie). Work from a fresh extracted edition. The interactive pages can be opened directly, without installing the test tools.

```sh
npm ci
npm test
npm run test:deep
npm run test:toolkit
npm run bundle
python3 packages/blender/check.py --smoke .temp/print-check
```

The deep run draws 12,558 frame positions across both sets at a 480-pixel test width. It also exercises the fault versions of the 63 studies and checks selected frames at other sizes. The numerical count excludes those extra draws. The module check installs a fresh local tarball and runs a separate browser against it. Pass `-- --tsc /absolute/path/to/typescript/lib/tsc.js` to the module command for strict type checks.

For an independent distribution check, download an edition and its `SHA256SUMS` file. Compare a file with the corresponding SHA-256 entry. Extract the offline ZIP to a new location. With networking off, open the index, choose a lab, show a fault and scrub. Follow a pair from the director, switch the right-hand medium and step once. Try a material cue and a print wipe during playback. Keep every local directory together.

To verify a downloaded print archive, extract the ZIP and run `python3 packages/blender/check.py /path/to/reed-gate-1080p --motion`. Run the same command without `--motion` for the still finch. The [workshop](../packages/blender/README.md) lists the pass encodings and rendering limits.

## What needs an eye

Watch at actual speed. Freeze the first read, the decisive contact and the release, then reduce the frame to 180 pixels wide. Check the grip, small lettering, the light side of a contour and the silhouette of an overlapping limb. Repeat at each intended crop. A failed drawing can differ from the corrected version and still teach the wrong lesson. Inspect both against the stated fault.

The browser studies are silent and use a 16:9 stage at 24 fps. Their timing is deterministic at integer frames in the tested browser. Font metrics, rasterisation, hardware decoding and real-time playback can vary. The artist owns typography and framing for another language or aspect ratio. The archives do not include proprietary fonts, third-party music or raw render caches.

A successful transfer shows one way to extend a medium. It cannot predict how well a future author will solve a different brief. Choose a fresh subject for the next independent review.
