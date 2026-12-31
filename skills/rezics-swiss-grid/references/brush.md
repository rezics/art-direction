# Fields, type and strip masks

Load `assets/swiss.js` as a classic browser script. It exposes `globalThis.RezicsSwiss`. It ships no fonts. Use an installed family with coverage for the language. Wait for project fonts before measuring and check missing glyphs visually.

## A vertical theatre announcement

Run after a canvas and the brush have loaded. The three slanted sweeps meet on one field and stay out of the date. Call `paint(n)` for each integer frame. Save the completed canvas after each call or export the held frame alone.

```js
const S = RezicsSwiss
const canvas = document.querySelector('canvas')
canvas.width = 1080
canvas.height = 1440
const ctx = canvas.getContext('2d')
ctx.scale(2, 2)
const page = S.grid(540, 720, {columns: 6, rows: 12, margin: 30, gutter: 12})
const spec = {weight: 700, step: page.step, origin: page.origin, tracking: -0.04}
const title = S.fit(ctx, 'Night shift', page.cell(0, 0, 6, 2),
  {...spec, min: 32, max: 120, wrap: false})
const info = S.fit(ctx, '19 May\nDock Theatre', page.cell(0, 10, 4, 2),
  {...spec, min: 16, max: 36, valign: 'bottom'})
const stage = page.cell(0, 2, 6, 8)

function paint(n) {
  ctx.fillStyle = '#f1eee6'
  ctx.fillRect(0, 0, 540, 720)
  S.draw(ctx, title)
  S.draw(ctx, info)
  S.strips(ctx, stage, {axis: 'y', count: 6, progress: n / 32,
    stagger: 0.4, travel: 80, alternate: true}, c => {
    c.translate(stage.x, stage.y)
    c.transform(1, -0.48, 0, 1, 0, 0)
    c.fillStyle = '#223dd4'
    for (let i = 0; i < 3; i++) c.fillRect(0, 152 + i * 125, stage.w, 92)
  })
}
paint(40)
```

## Contract

- `grid(w,h,{columns,rows,margin,gutter,gap,step})` defaults to 12 by 6 in landscape and 6 by 12 in portrait. The horizontal gutter and vertical gap are independent. `page.cell(col,row,wide,tall)` takes zero-based indices and positive spans. The result is a logical `{x,y,w,h}` field including interior gutters. `page.field` is the live area. `page.snap(y)` rounds to the nearest baseline.
- `fit(ctx,text,field,options)` finds a fitting integer size between `min` (8) and `max` (twice field height). Set CSS `family`, `weight`, `style`, tracking in em and `leading` in multiples of font size. Set `step` and `origin` together to lock baselines. Choose `align` of left, center or right and `valign` of top, center or bottom. The defaults are left and center.
- Hard newlines survive. Soft wraps prefer words, allow breaks between CJK characters and split oversize words at grapheme boundaries. Review local punctuation conventions at each break. Use `wrap: false` for fixed lines or `maxLines` to cap the count. If a `RangeError` reports overflow at the minimum, enlarge the field, rebreak a phrase or move a fact to another field.
- The returned layout contains `size`, `font`, pixel `spacing`, `pitch` and `lines`. A line stores its text, alphabetic baseline `y`, drawing origin `x` and visible `ink` rectangle. `draw(ctx,layout,{fill,dx,dy})` prints the layout with optional pixel offsets.
- `overprint(ctx,field,paint)` clips to one rectangular field and calls `paint(ctx)`. `strips(ctx,field,options,paint)` calls `paint(ctx,index,t)` for every active strip, using a zero-based index and eased local progress. Draw in page coordinates inside the callback. It runs once per visible strip, so calculate motion outside it.
- Axis `x` reveals horizontal bands from the left. Axis `y` reveals columns from above. `count` sets the number of bands. `progress` runs from 0 to 1. `stagger` in [0,1) delays the start of the final strip. `reverse` changes the order and `alternate` changes the direction of odd strips. `travel` offsets the picture in pixels behind each mask and returns to zero at the lock. Axis-aligned joins snap to device pixels.
- For an environment check, load [verify.js](../assets/verify.js) after the brush and call `verifyBrush()`.
