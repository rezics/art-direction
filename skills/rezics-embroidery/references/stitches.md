# Stitch and render guide

## Convert the drawing

Use [x, y] pairs or one SVG path per contour. Both tools support absolute `M`, `L`, `Q`, `C` and `Z` with repeated coordinate groups. Expand arcs and relative commands before handing over the path data. The tools read path coordinates directly. Apply any SVG transforms first. For an open seam omit `Z`. For a closed satin border supply the perimeter once and set `closed`. Separate nested motifs into passes.

Positive x goes right and positive y goes down. Angles are clockwise degrees from horizontal. The Blender pattern origin is at the center of the cloth. The Canvas origin follows the current transform. A sketch 600 units wide leaves room for loose thread in a 960-unit frame. Check the rotated silhouette at both ends of the move.

| Stitch | Construction | Use |
| --- | --- | --- |
| Fill | Intersect each row with every contour edge and pair crossings. Stagger the breaks near the requested span. | Broad wings, sleeves and petals |
| Satin | Space the piercings by arc length, then work across a centerline. Extra bars fan around bends. | Binding, tapered stems, thick letters |
| Run | Sample a single path by length and leave a fractional gap. | Veins, seams, small lettering |

For a first swatch use a pitch of 2.3 to 3 units, a 24 to 40 unit fill span and a border six to eight pitches wide. The span controls the nominal spacing of breaks. Edge stitches absorb residual length to avoid tiny scraps. Rotate the grain 30° to 70° between neighboring fields. Give lettering stems at least two pitches of width and leave room for counters. Test one letter before fitting a whole line. Use near-black under warm thread to expose tiny gaps and a lower-contrast weave under pale floss.

## Blender 5.3

Run the tool in a fresh background process. Its `stage()` function resets the scene. From this skill folder, choose a dedicated output directory. These commands write the same filenames in each directory.

```sh
blender -b --factory-startup -t 6 --python-exit-code 1 --python scripts/build.py -- --out .temp/draft --draft
blender -b --factory-startup -t 6 --python-exit-code 1 --python scripts/build.py -- --out .temp/portrait
blender -b .temp/draft/embroidery.blend -t 6 -o //frame-### -f 1,19,43,67,86,102,108,120
```

The first two commands each produce `embroidery.blend` and `embroidery.png`. The 120-frame Cycles scene runs at 24 fps. A draft is 640 × 360 and the final is 1600 × 900. The default portrait is frame 108. Pass `--frame 43 --no-save` after `--out .temp/check` to render only that still. Use `-a` in place of `-f …` in the third command to render the complete image sequence. The frame paths there are relative to the saved scene.

For a different design, save the following as a separate Python file in your work folder and run it with Blender from this skill folder. Adjust the script and output paths if working elsewhere. The example makes a folded leaf on a shaped backing.

```python
import runpy

kit = runpy.run_path("scripts/build.py")
scene = kit["stage"](draft=True)
kit["cloth"]()
w = kit["Needlework"](gauge=2.6)
edge = "M-258 98 C-224 -129 25 -202 258 -98 C224 129 -25 202 -258 98"
felt = kit["fabric"]("Forest felt", "102139", "253451")
kit["plate"]("Leaf", edge, 10, 11, 4, felt)
w.satin(edge, "bone", 16, 9, (1, 24), closed=True, rise=5, plunge=4)
w.fill("M-225 84 Q-159 -134 222 -87 Q-13 -40 -225 84Z",
       "mint", 35, 10.5, (18, 57), span=32)
w.fill("M-225 84 Q-13 -40 222 -87 Q82 141 -225 84Z",
       "lagoon", -74, 10.5, (43, 82), span=34)
w.satin("M-225 84 Q-13 -40 222 -87", "wheat",
        lambda t: 15 - 10*t, 13, (79, 98))
w.run("M-111 39 Q-45 56 -7 60", "ice", 14, (98, 105), length=12, width=3)
w.finish(kit["floss"]())
kit["render"](scene, ".temp/leaf", frame=108)
```

- `outline(path, step=4)`, `sample(path, pitch, closed=False)`, `oval(x, y, rx, ry, tilt=0)`, `rows(path, angle, pitch, span)` and `crossbars(path, width, pitch, closed=False)` are reusable geometry helpers. Pass the resulting endpoint pairs to `w.lay(lines, color, z, when)` for custom stitches. Colors accept palette names from `COLORS` or six-digit sRGB hex.
- `plate(name, path, face, height, bevel, shader)` locates the upper face at the given z. Use a bevel smaller than half the height. Place the first fill just above that face. Raise each overlapping pass by roughly a thread diameter. Move a loose-looking detail down until the ends sink into the layer below.
- `when` gives the first and last visible stitch frames. Each pair of plies follows a bowed stitch with varying tension and radius. `finish` groups them into native hair curves by first appearance and keys render and viewport visibility. Use Cycles rendered view to see the dye attribute. Move the area light across the grain to check the anisotropic sheen.

## Canvas

Load [the brush](../assets/embroidery.js) as a classic script. This 2D interpretation uses projected stitches, grouped glints and an optional cloth tile. It runs offline. A 960 × 540 example follows.

```html
<canvas id="swatch" width="960" height="540"></canvas>
<script src="assets/embroidery.js"></script>
<script>
  const g = document.getElementById('swatch').getContext('2d');
  const {Pattern, cloth, pad} = RezicsEmbroidery;
  const edge = 'M-258 98 C-224 -129 25 -202 258 -98 C224 129 -25 202 -258 98';
  const w = new Pattern(2.6);
  w.satin(edge, '#ffebce', {closed: true, width: 16, when: [1, 24]})
    .fill('M-225 84 Q-159 -134 222 -87 Q-13 -40 -225 84Z',
      '#6ed4b9', {angle: 35, span: 32, when: [18, 57]})
    .fill('M-225 84 Q-13 -40 222 -87 Q82 141 -225 84Z',
      '#199c9b', {angle: -74, span: 34, when: [43, 82]})
    .satin('M-225 84 Q-13 -40 222 -87', '#ffdb74',
      {width: t => 15-10*t, when: [79, 98]})
    .run('M-111 39 Q-45 56 -7 60', '#d0efdc',
      {length: 12, thread: 3, when: [98, 105]});
  function draw(frame) {
    cloth(g, 0, 0, 960, 540, '#34435b', 1.2, 0.6);
    g.save();
    g.translate(480, 270);
    pad(g, edge, '#15253b', {height: 6, shadow: 11});
    w.paint(g, {progress: frame, light: -40, loft: 1.02, shine: 0.6});
    g.restore();
  }
  draw(108);
</script>
```

For moving cloth, call `w.paths()` once on the flat pattern. It returns one entry per layer in sewing order with `lines`, `color`, `thread` and `when`. The endpoint pairs and timing intervals are independent copies. Project both ends of each stitch into the current panel before calling `lay` on a fresh pattern. Keep the flat version for the next frame so repeated transforms cannot stretch the weave.

Use `contour`, `resample`, `ellipse`, `rows` and `crossbars` for geometry. For example, `crossbars(edge, {width: 26, closed: true}).map(pair => pair[1])` follows one side of a band. Check which side faces inward after mirroring. Pass endpoint pairs to `w.lay(pairs, color, {thread: 2.8, when: [4, 12]})`.

Keep the pattern between frames. `progress` and `when` use the same units. Omit `when` for a complete pass. Each layer paints in insertion order. Change `loft` to multiply thread width, `light` to rotate the sheen in degrees and `shine` between zero and one to vary glint strength. Rebuild the pattern when changing pitch or the drawing. For fast playback with a steady light, pass `cacheScale: 1.75` to `paint`. This caches finished passes at 1.75 pixels per sketch unit. Omit it for native-resolution stills. If a light background drowns out the stitches, reduce the last argument of `cloth`, the texture opacity. Check [the studies](../assets/studies.js) for a traveling badge, piecewise petal motion and reversible construction.
