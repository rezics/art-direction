# Brush and composition

## Light, distance and attention

Use the sheet for the lightest value. Warm white `#f5f1e6`, mineral grey `#627878` and soot `#14201f` form a starting palette. Give the darkest loaded stroke a neighbor made with a nearly spent brush. A single small vermilion accent can route attention across an empty interval. Repeating equal bright accents at every corner disperses it.

Let one pale shape lose its lower boundary on the way to the subject. Try three different edges on a rock face, a soaked edge on the shadow, fractured hairs on the crest and a gap on the light side. Preserve irregular pools within a mass. Parallel outlines around every form flatten the intervals between them.

If a title is required, place it in an existing quiet margin, in a restrained serif with room for ascenders and punctuation. Keep the action clear of the type through its full travel. Leave seals, signatures and calligraphy out unless supplied or commissioned for the piece.

## A reed against the current

Use the following with a Canvas 2D context `ctx` scaled to a 960 × 540 page and `t` from 0 to 1. Load `assets/ink.js` first. The tip trails the stem. The upright begins loaded, pulls thin and turns down under the weight of the seed head.

```js
function reed(ctx, t) {
  const ink = RezicsInk.create(ctx, 61)
  const sway = 17 * Math.sin(t * Math.PI * 2)
  const tip = 23 * Math.sin(t * Math.PI * 2 - .42)
  ink.paper()
  ink.wash([[0,450], [212,441], [315,452], [184,461], [0,469]],
    { color:'#677f80', opacity:.21, edge:5, bleed:4 })
  ink.stroke([[217,451,6], [225,296,4], [280+sway,138,2], [361+tip,101,.6]],
    { dry:.28, bleed:.4 })
  ink.stroke([[343+tip,103,1], [392+tip,104,20], [444+tip,121,0]],
    { color:'#654332', dry:.67, bleed:.8 })
  ink.stroke([[225,318,1], [300,257,20], [402+sway,245,0]], { dry:.36 })
  ink.bloom(215,451,16,3, { opacity:.45, bleed:2 })
  ink.tooth(.68)
}
```

## Drawing contract

`RezicsInk.create(ctx, seed)` returns a brush bound to the current context. Set scale with the context transform. Each mark takes its own stream from an integer seed. Recreate the brush for each frame and keep the mark order stable within a stream. `RezicsInk.random(seed)` returns a repeatable function yielding numbers in [0, 1).

- `paper({width, height, color, grain})` paints the background. Defaults are 960 × 540, warm white and no grain. `tooth(strength, width, height)` lays transparent paper fibers over finished work. Use a strength from 0 to 1. Keep the paper transform fixed.
- `stroke(points, options)` interpolates a centerline through `[x, y, diameter]` knots. The diameter defaults to one page unit. Press before a bend and let the last diameter run down to zero. Tight reversals wider than the local radius can fold the edges back. Split those marks at the turn.
- Stroke options `dry` and `progress` range from 0 to 1. Dryness separates the tuft. Progress travels by control polygon length. For an absolutely stable reveal of a large dry stroke, paint it once into a layer and move a soft mask along the same path.
- `wash(points, options)` closes a boundary of `[x, y]` vertices. `edge` perturbs its bank in page units, `bleed` feathers beyond it. Both can be zero for a crisp cut. `bloom(x, y, radiusX, radiusY, options)` uses the same model with an elliptical bank and `angle` in radians.
- All three marks accept `color` as a Canvas fill, including a gradient, `opacity` from 0 to 1 and `bleed` in page units. Test a translucent ramp across mountain feet before using a paper-colored veil. Set waves and distant actions on longer cycles than the foreground gesture.

For dense work, cache settled washes in a canvas at the target resolution. Include the scale, palette, brush settings and composition in its key. When blitting a full sheet, pass its logical width and height to `drawImage`.
