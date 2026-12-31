# Measured folios on Canvas

Load `assets/editorial.js` as a classic browser script. It exposes `globalThis.RezicsEditorial`. The only inputs are a 2D context, strings, numbers and colours. No font files ship with it. Choose an installed family and wait for any project fonts to load before measuring. Inspect the actual glyphs for missing characters. A measured replacement square still occupies space.

## An independent portrait title

Use this after a canvas and the brush have loaded. Set the backing store to an integer multiple of the logical dimensions before scaling. The example paints a still at frame 52. For a sequence, call `paint(n)` for each integer frame, saving each completed canvas before advancing.

```js
const E = RezicsEditorial
const canvas = document.querySelector('canvas')
canvas.width = 1080
canvas.height = 1440
const ctx = canvas.getContext('2d')
ctx.scale(2, 2)
const page = E.folio(540, 720, {columns: 4, margin: 42, step: 6})
const label = E.fit(ctx, 'ESSAYS ON WINTER', page.span(0, 4, 0, 5),
  {family: 'sans-serif', tracking: 0.13, max: 13})
const title = E.fit(ctx, 'The long walk\nhome', page.span(0, 4, 15, 50),
  {step: page.step, origin: page.origin, style: 'italic', leading: 1,
   tracking: -0.025, min: 32, max: 132, maxLines: 3})

function paint(n) {
  ctx.fillStyle = '#eee9dc'
  ctx.fillRect(0, 0, 540, 720)
  E.draw(ctx, label)
  E.rule(ctx, 42, 84, 498, 84, {progress: n / 18})
  E.draw(ctx, title, {fill: '#284c58', progress: (n - 5) / 34, trail: 0.32})
}
paint(52)
```

## Contract

- `folio(w,h,{columns,margin,gutter,step})` uses 4 columns in portrait and 8 otherwise by default. `page.span(first,count,row,height)` takes zero-based column and baseline-row indices and positive counts. It returns a logical `{x,y,w,h}` field including interior gutters. `page.snap(y)` rounds a coordinate to the nearest baseline.
- `fit(ctx,text,field,options)` searches integer font sizes from `min` (8) to `max` (twice field height). Set CSS `family`, `style`, `weight`, tracking in em and baseline `leading` as a multiple of font size. A positive `step` rounds pitch up and places baselines on the grid starting at `origin`. Use `align` of left, center or right, and `valign` of top, center or bottom. Defaults are left and center. Optical edges follow visible ink.
- Explicit newlines survive. Soft wrapping treats ordinary interword spaces as break opportunities, including within Latin and CJK mixtures. The last two lines can trade whole words to reduce a ragged ending. Use `balance: false` for a fuller measure. Long tokens may split at grapheme boundaries. Use `wrap: false` for fixed breaks or `maxLines` for a bounded field. Common CJK closing marks stay with the preceding character. Review language-specific punctuation and hyphenation manually.
- The result holds `size`, `pitch`, `font`, `spacing` in pixels and `lines`. Each line stores its text, drawing origin `x`, alphabetic baseline `y`, and visible `ink` rectangle. Outlines require extra clearance. If the copy exceeds its field at the minimum, catch the `RangeError`, add space or redistribute copy across pages, then fit again.
- `draw(ctx,layout,{fill,stroke,lineWidth,progress,trail,lift})` takes normalized progress, a fraction of the interval for line delays, and lift in line heights. Use `fill: null` for outline only. `reveal(ctx,field,fraction,'right',paint)` clips arbitrary artwork and calls `paint(ctx)` in page coordinates. Other reveal directions are left, up and down.
- `rule(ctx,x1,y1,x2,y2,{ink,weight,progress})` grows a line toward the second point. To verify a browser environment, load [verify.js](../assets/verify.js) after the brush and call `verifyBrush()`.
