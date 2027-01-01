# Drawing and exposure API

Load `assets/dryink.js` in a browser before the drawing code. Everything lives on `globalThis.RezicsDryInk`. Use a 2D canvas context, coordinates in logical units, angles in radians and ordinary CSS colors. No image files or fonts are required.

## A worked action

A hinged vane swings against a stop. Its outer corner registers at (630, 270). A moving streak follows the tip into the stop and clears while the vane holds. Call `draw(ctx, frame)` with integer frames at 24 fps on a 16∶9 canvas.

```js
const D = RezicsDryInk
const hinge = [360, 270]
const angleAt = f => D.key(f, [
  [0, -1], [12, -1.18, 'in'], [20, 0, 'hold'], [24, 0],
  [29, -.16], [37, 0], [62, -1]
])
function draw(ctx, frame) {
  const f = D.expose(frame, {loop: 72, ones: [[15, 19], [24, 29]], holds: [[20, 23]]})
  const s = ctx.canvas.width / 960
  ctx.save()
  ctx.setTransform(s, 0, 0, s, 0, 0)
  ctx.fillStyle = '#f8ead0'
  ctx.fillRect(0, 0, 960, 540)
  const ink = '#142335'
  D.planes(ctx, 'M570 270H685L652 364H570Z', ink)
  const pose = t => D.mount(hinge, [0, 0], angleAt(t))
  if (f >= 17 && f <= 20) {
    const route = [5, 4, 3, 2, 1, 0].map(age => pose(f-age).point([270, 0]))
    D.drag(ctx, route, {color: ink, width: 14, spread: 32, seed: 71})
  }
  pose(f).draw(ctx, c => {
    D.planes(c, 'M0 -12L260 -53L270 0H0Z', '#dc4530', [
      ['#a22d26', 'M54 0L275 -24V3H54Z']
    ])
    D.stroke(c, [[0, 0], [180, 0], [270, 0]], {
      color: ink, width: 6, spans: [[0, .16], [.67, .83], [.86, 1]],
      pressure: [1, .12, .28, 1.1], dry: .64, seed: 9
    })
  })
  ctx.restore()
}
```

## Geometry

- `rail(points, {bend, steps})` turns an array of [x,y] knots into a reusable route. Its `length` is in drawing units. `at(t, offset=0)` returns a point at fraction t of the travelled length. A positive offset goes downward on a left-to-right horizontal line. `angle(t)` gives the tangent. Fractions clamp to 0–1. Use `bend:0` for corners, 1 for smooth turns. Default subdivision is 14 per segment. A stationary rail draws nothing.
- `planes(ctx, shape, color, layers=[])` accepts a closed SVG path string or Path2D and fills it. Each [color, shape] layer is clipped to the base. Give shadow cuts generous overhang. The clip ends on return.
- `band(ctx, line, {color, width, pressure, offset, from, to})` fills one smooth strip. Use points or a rail as `line`. The default 12-unit strip spans the whole line. `from` and `to` are travelled fractions. Both pressure and offset may be a number, an evenly spaced sample array or a function of t. Pressure multiplies width. Offset is in drawing units. Split very sharp turns into two strips to avoid folded inner edges.
- `mount(at, pivot=[0,0], angle=0, scale=1)` pins the drawing's local pivot at the specified location. Pass a scalar or [sx,sy] scale. `.point([x,y])` maps an attachment into the parent coordinates. `.draw(ctx, paint)` scopes the corresponding canvas transform and calls `paint(ctx)`.

## Ink

`stroke(ctx, line, options)` separates a mark into bristle bundles along a shared center. Short interruptions show the untouched surface under the mark. For a wide scuff, try a thin core with a broader dry stroke in the same direction.

```js
const edge = RezicsDryInk.rail([[110, 290], [235, 210], [398, 265]])
RezicsDryInk.band(ctx, edge, {
  color: '#b65a49', width: 36, pressure: [0, 1, .25], offset: 12
})
RezicsDryInk.stroke(ctx, edge, {
  color: '#142335', width: 9, pressure: [.35, 1, .96, .1],
  spans: [[.03, .24], [.27, .52], [.82, 1]], dry: .72, seed: 38
})
```

| Option | Default | Use |
| --- | --- | --- |
| color | #15212b | Same ink for a whole stroke |
| width | 4 | Width at full pressure |
| pressure | [.12,.94,1,.72,.03] | Modulate width along the entire route, including gaps |
| offset | 0 | Move a mark across its normal |
| spans | [[0,1]] | Ink only these fractional intervals |
| dry | .56 | From 0 for a solid nib to 1 for separated fibres |
| seed | 1 | Stable integer identity per mark |

`drag(ctx, line, {color, width=10, spread=28, count=7, dry=.75, seed=1, from=0, to=1})` lays staggered tangential cuts over a swept path. Put the oldest knot first. Count includes the broad central stroke. Spread is the approximate side distance in drawing units. Shorten the route as the tip settles.

## Timing

`expose(frame, {step=2, ones=[], holds=[], loop=0})` returns the integer drawing number. A positive loop length wraps even negative input. Ranges are inclusive. Each hold maps to its first frame, with priority over ranges on ones. The base cadence restarts immediately after either kind of range. Give trailing parts their own clock.

`key(frame, keys)` interpolates scalar or equal-length numeric vector values. Supply strictly increasing [frame, value, easing] entries. Easing describes departure from a key and may be `smooth` (default), `in`, `out`, `linear` or `hold`. The first and last values extend outside the range. For loops, repeat the starting pose at the period and wrap the clock.

For a quick browser check load `assets/verify.js` after the brush and call `verifyBrush()`. It throws if registration, exposure, clipped bands, bristle gaps or repeatable drawing fail.
