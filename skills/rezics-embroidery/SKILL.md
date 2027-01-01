---
name: rezics-embroidery
description: Design and animate embroidered fabric patches with a shaped felt backing, directional fill stitches, satin borders, running details and twisted floss. Use for a new sewn illustration, a thread-by-thread reveal, a tactile Blender render or an interactive Canvas stitch study.
license: AGPL-3.0-only
---

# REZICS embroidered patch

Work from one cut silhouette and a map of thread directions. These tools make illustrations and animation. Manufacturing stitch files and machine setup are outside their scope.

## Plan the patch

1. Extract the subject, focal detail, size, background cloth and action from the brief. Choose an emblem that still reads as a thumb-sized dark cutout. Keep a perimeter wide enough to turn the binding around the narrowest notch.
2. Sketch the backing first. Divide the interior at form changes such as a folded cuff, a beak or the midrib of a leaf. Mark the direction, dye, height and order of each field. Leave some felt visible to separate adjacent forms.
3. Sample a small swatch at delivery size. Place the brightest thread near the focal detail. Change thread direction where two neighboring panels share a dye. Check the color with the key light on either side.
4. Bind the perimeter with satin bars running across its edge. Fill broad fields with staggered rows, add narrower seams and finish with eye lights, knots or lettering. For a growing motif, key the first and last stitch of each pass. For a moving badge, keep each piercing fixed in the local fabric.
5. Choose a renderer and follow [the stitch and render guide](references/stitches.md). [scripts/build.py](scripts/build.py) makes an editable Cycles scene with actual strands. [assets/embroidery.js](assets/embroidery.js) makes a fast 2D Canvas interpretation. [playground.html](playground.html) shows three interactive studies.
6. Inspect the thumbnail, a full-resolution crop at an inside corner, the middle of one pass, and the complete frame. Scrub back through a join. Repair a gap by adding columns at the turn. Reduce a muddy overlap by lowering the earlier layer or exposing a strip of backing. Hide a distracting thread end under the next pass.

Return the requested artwork and its editable pattern or scene, with the renderer, frame range and reproduction command. Identify a Canvas study as a 2D interpretation when presenting it beside a Blender render.
## Inspect the scene

With MCP for Blender connected, open a copy of the built scene. Confirm the active camera with `get_scene_info`. Compare frames 1, 43, 83, 108 with `look` in frames mode, camera view, first solid and then rendered. Check the edge binding, direction of the wing fills and eyespot highlights. Without the add-on, inspect the same frames from the saved project. Run the builder in a fresh background process to protect open work.
