<!-- SPDX-License-Identifier: AGPL-3.0-only -->
# Cycles print studies

Turn an animated Blender shot into five print treatments. The example, **The Reed Gate**, is a fully modeled crane with two articulated wings, individually lofted feathers, lotus flowers and staggered mountain flats. The camera orbits through a 48-frame wingbeat at 24 fps. All geometry, materials, lights and animation come from [crane.py](crane.py).

The launcher uses Python 3.11+ and a headless Blender process with five CPU threads. Tested with Blender 5.3.1 and the NumPy shipped with it. No add-ons, downloads, browser server or Python package installation. Run from the repository root. Set `BLENDER` to the executable path if Blender is off PATH.

## Start with a print

```sh
python3 packages/blender/render.py --demo --size 960x540 --save-demo --keep-exr --out .temp/press
```

Open `.temp/press/index.html` locally. Choose any two images, then drag the divider or use its arrow keys. A thumbnail sets the right view. The page includes individual downloads, pass previews and run details. Share the directory together. The preview depends on its numbered subdirectories.

For a full turn of the wings, reopen the saved source through the same entry used for your projects.

```sh
python3 packages/blender/render.py --scene .temp/press/reed-gate.blend \
  --frames 1:48 --size 640x360 --samples 5 --out .temp/flight
python3 packages/blender/check.py .temp/flight --motion
```

Use Play or scrub the frame slider in `.temp/flight/index.html`. Frame 1 shows both wings raised, 13 passes through level flight and 25 shows the downstroke. Playback waits for both images to decode, so large prints can run below the scene frame rate. The PNG sequence is the export master.

## Print your scene

Use a trusted file with a camera in the active scene. Pack external textures and bake simulations or driver-dependent motion first. The launcher disables automatic script execution and loads the scene in a background process. It leaves the input file untouched. Use a dedicated output directory for each run. Existing output names in that directory can be replaced.

```sh
python3 packages/blender/render.py --scene /path/to/shot.blend \
  --layer ViewLayer --frames 8:32 --size 960x540 --samples 12 --scale 2 \
  --styles cel graphite ink woodblock silhouette --keep-exr --out .temp/shot
```

Omit `--layer` to use the active view layer. Omit `--frames` for the saved frame. Specify a single number or an inclusive range such as `8:32:3`. Without `--size`, the scene resolution and percentage determine the print dimensions. Respect the camera aspect ratio or expect reframing. Square pixels give the most predictable PNG display.

To change line weight or paper without tracing another ray, keep the EXRs from the first run and replay them.

```sh
python3 packages/blender/render.py --restyle .temp/shot --styles ink graphite \
  --weight 1.35 --seed 901 --exposure -0.25 --out .temp/heavier
```

Replay checks every source EXR against its recorded SHA-256. Use the same complete sequence for a pixel repeat. Starting in the middle discards the previous frame's lighting history. Replay preserves the original dimensions, samples and view layer. Add `--keep-exr` again to copy the raw files into the new run.

## Resume a long render

Start in a new directory with `--resume` on the **first** run. Repeat exactly the same command after an interruption. You can extend the end of a range if the new sequence starts with every completed frame in the same order.

```sh
python3 packages/blender/render.py --demo --frames 1:12 --size 640x360 \
  --samples 5 --workers 2 --resume --out .temp/wing
python3 packages/blender/render.py --demo --frames 1:48 --size 640x360 \
  --samples 5 --workers 2 --resume --out .temp/wing
```

The checkpoint records the completed files and previous frame's light, depth, normals, object IDs and reverse vectors. Loading checks the scene or replay manifest, settings, implementation, output hashes and saved arrays. When changing a linked asset, bake or pack it first and start a new run. Only one process should write to the directory. The hidden `.resume` directory is a local cache. Two history buffers may coexist briefly during a save, about 540 MiB in total at a 3840 × 2160 source grid. Keep it until the last frame has passed inspection. Exclude it from shared editions.

`--workers` accepts 1, 2 or 3. It spreads independent drawing passes for **one** frame across threads. Additional workers consume more memory. The ordered temporal filter still runs once per frame.

## Export a film

With FFmpeg (libx264) and FFprobe installed, export all prints and the Cycles view to separate silent movies at the source frame rate. For this example choose just two treatments.

```sh
python3 packages/blender/movie.py .temp/flight --views ink cel --out out/flight
```

Omit `--views` to include every treatment. Use at least two consecutive frames and even dimensions. The encoder checks each selected frame against the manifest as it streams it, then checks dimensions, frame count and rate before replacing matching movies. Use a separate directory for each edit. Set `FFMPEG_PATH` and `FFPROBE_PATH` for custom binaries. Keep the PNG sequence to make another delivery.

## Art direction

| Plate | What drives it | What to check |
| --- | --- | --- |
| Cel | Cool shadow, middle tone and warm key from direct diffuse light and occlusion. Depth separates heavy contour from light detail. | Keep the key directional. Small bevels help the line describe form. |
| Ink | Pooled contours, broken dark washes and warm accents extracted from red surfaces. | Reserve one red focal detail. Reduce exposure to join shallow gray islands. |
| Graphite | Three crossing pencil angles become denser with tone. Normals bend strokes, and a second line retraces the edge. | Watch hatch spacing at final size. Increase supersampling for fine work. |
| Woodblock | Indigo key plate, graded sky, registered color offsets, carved horizontal grain and exposed paper. | Group large values before adding texture. Protect small eyes and distant landmarks. |
| Silhouette | One value per object based on its mean visible depth, with a warm sky and receding planes. | Check the spaces between limbs. Split geometry into separate objects where the planes must differ. |

Optional string custom property `print_role` on a Blender object gives art direction to large flats. Set `sky` to reserve paper or the sky gradient, `light` for a bright disk or lamp and `water` for reflections on the silhouette plate. The world background already counts as sky. No tags are needed for ordinary geometry.

| Control | Default | Effect |
| --- | --- | --- |
| `--weight` | 1 | Multiply outer and detail widths from 0 to 4. Zero removes added lines. Silhouette remains a solid shape. |
| `--stability` | 0.54 | Weight from 0 to 1 for the previous direct illumination and luminance. Zero disables reuse. |
| `--seed` | 803 | Nonnegative integer for paper, wash and grain. The sheet stays fixed across frames. |
| `--exposure` | 0 | Stops applied before printing. The original linear EXR stays unchanged. |
| `--scale` | 1 | Render and print at 1×, 2× or 3× per axis, then average the finished plates. Maps retain source resolution. |
| `--samples` | 8 | Cycles samples per source pixel. Increase for noisy contact shadows. |

The motion filter traces the current pixel to the previous frame. It checks bounds, same object, depth, surface direction and reverse motion. Each reused value has a limited correction. Gaps in the frame sequence reset the filter. It never copies old edges or colored pixels. The fraction of indexed pixels that pass the filter is stored as `history` in each frame record. This measures correspondence, not a guarantee of flicker-free output.

## Read the maps

Each numbered directory contains the prints plus the following data. The manifest records `source.objects`, `source.roles`, `depth_limits`, `motion_range`, the source grid scale, print settings and per-file digests. Measurements are in source pixels before downsampling. Read data PNGs without an additional display transform. In the formulas, RGB and grayscale values are normalized to 0–1 unless marked as integers.

| File | Encoding |
| --- | --- |
| `beauty.png` | Combined scene-linear RGB mapped to sRGB with exposure. Transparent areas are composited over light stock. |
| `depth.png` | Grayscale16, near is white. With manifest limits `[near, far]`, Z equals `far − gray × (far − near)`. The first frame fixes the range. Later outliers clip. Mask world pixels with ID 0. |
| `normal.png` | World-space normal, `2 × RGB − 1`. |
| `object-id.png` | Exact unfiltered grayscale16 integer index. Zero is background. Use the manifest to find object names. |
| `objects.png` | False color preview of the indices. |
| `motion.png` | Current to previous frame. `(2 × RG − 1) × motion_range` gives the offset in pixels, with Y down. Blue gives speed divided by the same range. Eight-bit values clip at the range. |
| `direction.png` | Motion hue and magnitude preview. |
| `light.png` | Direct diffuse luminance including cast shadows. Decode with `gray / (1 − gray)` below white. Emissive or purely specular materials may have no diffuse light. |
| `occlusion.png` | Ambient occlusion, white is open. |
| `albedo.png` | Cycles Diffuse Color in sRGB. |
| `passes.exr` | Optional uncompressed float32 multilayer EXR. Includes all four raw Vector channels, scene-linear color, direct light, occlusion and unscaled data passes. |

For custom processing, [passes.py](passes.py) reads this writer's single-part interleaved float32 scanlines and validates their channel layout. [printmaking.py](printmaking.py) consumes the resulting arrays independently of the 3D scene. Adjust palettes and thresholds there and replay. The EXR reader accepts the exact output of this pipeline.

## Verify a run

```sh
python3 packages/blender/check.py .temp/press
python3 packages/blender/check.py .temp/flight --motion
python3 packages/blender/check.py --smoke .temp/press-check
```

The first two commands check hashes, PNG structure and dimensions, bit depth, object IDs and history continuity. The motion option also requires changing beauty frames and nonzero vectors. The smoke test uses disposable renders to check both vector axes against moving object boundaries, replay equality, line control, gaps in history, saved-scene import and detection of edited files.

## Production limits

- The active camera and one view layer feed Cycles. The run bypasses the compositor, sequencer, render border, multiview, motion blur and denoising. An Eevee-only shader can look different. Beauty uses an explicit sRGB conversion and omits the scene's display look.
- Use local, opaque geometry for reliable IDs. The run assigns deterministic indices by object name in memory, including hidden geometry. Linked objects need local copies, generated instances can share indices, and the Object Index pass supports 32,767 positive values. A frame with no indexed surface stops the run.
- A single depth and object index cannot describe multiple transparent layers. Motion filtering does not solve topology changes, hair, optical effects or cuts. Split shots at camera cuts. Strongly changing object visibility can shift a silhouette plane.
- The raw file needs roughly 88 bytes per source pixel for the requested passes, plus any additional passes already enabled. At 1920×1080 that is about 174 MiB per frame. A 2× render quadruples pixel count. The pipeline processes one frame at a time and keeps the previous lighting and geometry buffers. Use a small first pass when estimating time and memory.
- Raw EXRs can contain Blender scene metadata. Review names and file paths before publishing a cache.

Source and example are licensed under [AGPL-3.0-only](https://github.com/rezics/art-direction/blob/v0.7.0/LICENSE).
