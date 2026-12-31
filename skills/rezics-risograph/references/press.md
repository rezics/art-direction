# Drawing two masters

Load `assets/riso.js` from this skill into a browser. This example starts with one shape on each drum and cuts paper through their intersection. Run the entire block from a page beside the assets folder.

```html
<canvas width="1600" height="1000" style="width: min(100%, 800px)"></canvas>
<script src="assets/riso.js"></script>
<script>
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const ratio = canvas.width / 800
const press = RezicsRiso.create(canvas.width, canvas.height, {
  colors: ['#ff4e36', '#2156cc'], stock: '#fff6de',
  pixelRatio: ratio, pitch: 7, angles: [15, 60]
})

function expose(frame) {
  const wave = Math.sin(2 * Math.PI * frame / 96)
  press.run(({ctx: g, fill, stroke, color}) => {
    RezicsRiso.registration(g, 27, 27, 10, color)
    RezicsRiso.registration(g, 773, 473, 10, color)
    const sun = new Path2D()
    sun.arc(390, 220, 155, 0, 2 * Math.PI)
    fill(sun, [1, 0])
    g.save()
    g.translate(400, 270 + 18 * wave)
    g.rotate(-0.16 + wave * 0.14)
    g.scale(1 + 0.15 * wave, 1)
    const wing = new Path2D('M-265 52 Q-72 -220 240 -32 Q105 157 -265 52 Z')
    fill(wing, [null, 0.58])
    stroke(wing, [null, 1], 5)
    stroke(new Path2D('M-185 24 Q-60 -38 124 -23'), [0, 0], 12)
    g.restore()
  })
  press.print(ctx, {offsets: [[0, 0], [1.5 * ratio, -ratio]], grain: 0.14})
}
expose(12)
</script>
```

To animate, pass successive integer frames from 0 through 95 to `expose`. To export that frame, call `canvas.toBlob(callback, 'image/png')` where the callback accepts a Blob. Inspect both color masters in `press.plates` before the next call to `run`. Each `plate` is a white-backed canvas in its own spot color. For a black separation, repeat the same drawing on a second press with both colors set to black. For physical output, confirm image polarity, bleed, final dimensions and screening requirements with the printer. This is an RGB preview and does not calibrate real ink or generate a spot-channel PDF.

## Reference

- `RezicsRiso.create(width, height, options)` takes integer backing dimensions. `pixelRatio` defaults to 1. The drawing area is `width / pixelRatio` by `height / pixelRatio`. Allocate a new press when size or palette changes. Use opaque CSS ink and paper colors.
- `press.run(draw)` clears the masters to white, sets their drawing scale and calls `draw(layer)` twice in plate order. The layer has `index` (0 or 1), `color`, `plate`, `ctx`, `ink`, `fill` and `stroke`. Balance every local save with a restore. Compute pose, text and any seeded variation identically on both passes.
- `layer.fill(path, pair, options)` and `layer.stroke(path, pair, width, options)` use a Path2D and two coverage values. Use `[0, 0]` for exposed paper, `[1, 0]` for a solid first ink, `[0.3, 1]` for a tint under the second ink and `[null, 1]` to print the second over existing marks. The latter only produces a dark mix where the first plate already carries ink.
- `layer.ink(coverage, options)` returns a fill or stroke style on that plate. Call it **after** transforming the object and immediately before drawing. For type, set `g.fillStyle = layer.ink(1)` on the desired plate and use `g.fillText(...)`. Skip the other plate for overprint, or draw the same glyph there with `layer.ink(0)` for knockout.
- `RezicsRiso.screen(ctx, color, coverage, options)` makes a standalone style. The press supplies its ink, pitch, pixel ratio and one of its two screen angles to this function. The style accepts `pitch` in logical sheet units, `angle` in degrees, `phase: [x, y]` in sheet units and `anchor: 'sheet'`. A standalone call needs its own `pixelRatio` at high DPI. Choose `anchor: 'object'` only for a printed pattern meant to turn or scale with a prop. A zero tint is white on a plate. On a colored background it would visibly paint white.
- `RezicsRiso.registration(g, x, y, radius, layer.color)` makes a ring and crosshair on a master. Set targets in the untransformed margin. They should move with their ink.
- `press.print(ctx, options)` fills the entire destination with stock and multiplies the two masters over it. It restores the destination transform. `only: 0` or `only: 1` isolates an ink. Omit the key for both. `offsets` is a pair of vectors in **destination pixels** and defaults to `[[0, 0], [2, 1]]`. Convert any shift measured in artboard units using the destination scale.
- `reveal: [1, 0.5]` prints all of the first pass and half of the second from the left. `angle` tilts this edge in degrees from vertical, independently of the two screen angles. Keep it well below a right angle. `grain` adds fixed, seeded paper texture from 0 to 1 after compositing. It defaults to zero. Print again with `grain: 0` and both offsets zero for a clean registration check.
