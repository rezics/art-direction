# Blender carvings

Use Blender 5.3 in background mode. The sample builder replaces the contents of the startup scene, writes a single PNG and saves an editable 120-frame scene at 24 fps. No linked files, auto-run scripts, fonts or add-ons are required.

From the installed skill directory, choose separate destinations for the draft and the full-size rendering.

```sh
blender -b --factory-startup -t 6 --python-exit-code 1 --python scripts/build.py -- --out .temp/proof --draft --frame 45
blender -b --factory-startup -t 6 --python-exit-code 1 --python scripts/build.py -- --out .temp/final
```

The files are `painted-wood.png` and `painted-wood.blend`. The default still is frame 1. Use `--frame 1` through `--frame 120` to inspect another pose. Add `--no-save` to render a still without rewriting the scene. Draft uses 640 × 360 pixels and three CPU Cycles samples. Production uses 1440 × 810 pixels and up to 36 samples.

To render the draft timeline from a saved file, create a fresh frame directory and override the saved still path.

```sh
mkdir -p .temp/frames
blender -b .temp/proof/painted-wood.blend -t 6 -o "$PWD/.temp/frames/finch-####" -F PNG -a
```

## Start from new stock

Load [build.py](../scripts/build.py) with `runpy.run_path` to use its functions without calling the sample builder. This example creates a rocking handbell with a drilled handle. Save it as `.temp/bell.py` and run `blender -b --factory-startup -t 6 --python-exit-code 1 --python .temp/bell.py` from the skill directory.

```python
import bpy, runpy
from math import pi
from pathlib import Path
from types import SimpleNamespace

w = SimpleNamespace(**runpy.run_path("scripts/build.py"))
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
scene = w.studio(True, eye=(-3, -10, 4), aim=(0, 0, 1.38), focus=(0, -0.7, 1.3))
paint = w.finish("Lacquer", "BC422A", 0.24)
timber = w.finish("Ash", "E7B16A", 0.45, axis="Y")
brass = w.finish("Bell metal", "EEB043", 0, 0.28, 0.08, 0.79)
grip = w.mount("Grip", at=(0, 0, 2.12))
w.panel("Handle", grip, (0, 0, 0), w.ring(0.49), 0.18, timber,
        bores=[w.ring(0.27)], bevel=0.04, angles=(pi/2, 0, 0))
w.turn("Bell", grip, (0, 0, -1.65), [
    (0, 1.03), (0.07, 1.08), (0.16, 1.06), (0.34, 0.84),
    (0.83, 0.63), (1.1, 0.56), (1.27, 0.31), (1.29, 0.17)
], paint)
w.disc("Lip", grip, (0, 0, -1.53), 1.085, 0.085, brass)
w.oval("Clapper", grip, (0, 0, -1.71), (0.19, 0.19, 0.22), brass)
for frame, angle in [(1, 0), (26, -0.21), (56, 0.19), (96, -0.04), (121, 0)]:
    grip.rotation_euler.y = angle
    grip.keyframe_insert(data_path="rotation_euler", index=1, frame=frame)
scene.frame_set(26)
scene.render.filepath = str(Path(".temp/bell.png").resolve())
bpy.ops.render.render(write_still=True)
```

## Joinery and paint

Coordinates are local to the parent. Z points up and angles are radians. The first three arguments of the shape tools are a name, a parent object or `None`, and a local position. The materials use six-digit sRGB chips with local-space fibres. The `axis` argument to `finish` selects the axis across the fibre, usually Z for an upright spindle and Y for a flat XY board.

- `turn` takes bottom-to-top sections. Use tuples of height and positive radius. Append a depth radius, then optional X and Y offsets to carve a swept or asymmetric spindle. Add closely spaced shoulder rings for a rounded edge.
- `panel` takes one simple XY perimeter, a thickness and a material. Use `contour(first, (handle1, handle2, end), ...)` to sample cubic outlines. Each bore must sit entirely inside the outline with enough wood between cuts for the bevel on both sides. Reduce the bevel if a tight concave corner folds over.
- `round_stock` returns an object and its surface map. Its azimuth starts at −X toward −Y, with latitude measured from the equator. `daub("Spot", obj, surface, (0.5, 0.1), (0.08, 0.12), paint)` fits an oval to that surface. Use `taper=0.5` for a pointed petal. Reduce `lift` if a mark casts a visible shadow or increase it slightly if an edge disappears.

Turn the finch to frame 15 to check takeoff, 22 for the airborne silhouette, 29 for landing, 45 for first contact with the apple and 57 for the open bill. The second hop begins at 76 and lands at 91. Frame 121 duplicates the boundary pose outside playback so the last displayed frame is still part of the motion. If the saved scene renders the wrong still, set the frame explicitly and override the output path. Rebuild from the script in a fresh directory if the scene was changed.
