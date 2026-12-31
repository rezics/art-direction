# Canvas recipes

Load `assets/cel.js` as a classic script before your drawing code. The script installs `globalThis.RezicsCel` without drawing a scene. Coordinates follow the current Canvas transform, with y down, angles in radians and durations in seconds unless the caller supplies frame numbers to `pose`. Write a pure drawing function of frame, dimensions and parameters. Save and restore any caller transforms.

## Swing a signal paddle

This example draws an original paddle at a moving wrist. The mark is attached only to the blade. Evaluate the past angle from the same key table to keep the end of the smear against the leading drawing.

```html
<canvas id="art" width="960" height="540"></canvas>
<script src="assets/cel.js"></script>
<script>
const pen = RezicsCel
const c = document.querySelector('#art').getContext('2d')
const keys = [[0,375,305,3.4], [12,355,325,3], [17,446,312,4.4],
              [20,514,298,5.9], [23,514,298,5.9], [32,530,302,6.1]]
function draw(frame) {
  c.save()
  c.setTransform(c.canvas.width / 960, 0, 0, c.canvas.height / 540, 0, 0)
  c.fillStyle = '#fee8ba'
  c.fillRect(0,0,960,540)
  const f = frame < 14 ? pen.hold(frame / 24,12) * 24 : frame
  const [x,y,a] = pen.pose(f,keys)
  function blade(u,t) {
    const [px,py,angle] = pen.pose(f - 3*t,keys)
    const r = 116 + 105*u
    return [px + r*Math.cos(angle), py + r*Math.sin(angle)]
  }
  if (f >= 15 && f <= 20) {
    pen.sweep(c,blade,{ink:'#ff9962',end:1,reach:.72})
    pen.wake(c,blade,105,{ink:'#6d2537',seed:96,spacing:8})
  }
  c.translate(x,y)
  c.rotate(a)
  pen.paint(c,new Path2D('M-18 -8H145V8H-18Z'),'#be6949')
  pen.paint(c,new Path2D('M115 -35L215 -39Q236 0 215 39L115 35Z'),'#e64b36',{
    shade:new Path2D('M100 16L240 -4V60H100Z'),shadeColor:'#a62f40',
    light:new Path2D('M110 -40H200L110 -29Z'),lightColor:'#ffce8c'
  })
  pen.stroke(c,[[121,-19],[162,-29],[200,-24],[214,-25]],'#fff4dc',4,.25)
  c.restore()
}
draw(19)
</script>
```

## Choose a mark

- `hold(seconds, drawingsPerSecond = 12)` rounds down to the active drawing. At 24 fps, 12 draws on twos. Quantize the pose once, then sample the *continuous* path within its motion accent.
- `pose(frame, rows)` returns a fresh array of interpolated channel values. Supply strictly increasing rows of finite numbers, each `[frame, x, y, angle, ...]` with the same channels. The monotone cubic holds repeated values exactly and clamps at the ends. Unwrap rotations past one revolution. Add an explicit overshoot key if desired.
- `stroke(ctx, [start, controlA, controlB, end], ink, weight = 2, pressure = .54)` uses four `[x,y]` pairs and two pointed tips. Pressure near zero puts the swell earlier, near one later.
- `paint(ctx, outline, color, options)` fills a Path2D, clips `shade` and `light` paths to it in that order, then inks the rim. Set `ink`, `line`, `shadeColor`, `lightColor` or `depth` (shadow opacity from zero to one). Set `line:0` on internal color separations.
- `sweep(ctx, point, options)` fills the span of `point(u,t)` returning `[x,y]` across a moving strip. Use u from 0 to 1 across its width and t from 0 now to `reach` in the past. `end` selects the final tip across the strip. `taper:0` preserves full width. `steps` controls curve subdivision. `ink` and `alpha` set paint.
- `wake(ctx, point, width, options)` breaks the strip into tapered dry strokes. Width in local pixels sets the count with `spacing`. `minimum` suppresses marks below a travel threshold. Keep the callback valid a little beyond `reach` for irregular ends. Choose `ink` and a fixed integer `seed`. Use `arc(ctx, pivot, innerRadius, outerRadius, previousAngle, currentAngle, options)` for a fixed hub and `trail(ctx, from, to, width, options)` for translation. Pivot and positions are pairs.
- `impact(ctx, x, y, age, options)` emits a sharp radial accent. Set `count`, `radius`, `turn`, `seed`, `life` and `ink`. `spray(ctx, x, y, age, options)` launches drops within a total angular `spread` around `angle`. Set `speed` in pixels per second, `gravity` in pixels per second squared and `floor` to the local landing y. Add `size`, `count`, `life`, `seed`, fill `ink`, optional `shade`, outline `edge` and `line`. Both functions skip ages below zero and at or beyond their lifetime.

For a local check load `assets/verify.js` after the brush and invoke `verifyBrush()` in a browser. It throws on a broken invariant. For output call the drawing function at each integer frame, capture in order and encode at the sheet’s frame rate. Check the contact frame in the encoded result and compare two independent renders of it after seeking.
