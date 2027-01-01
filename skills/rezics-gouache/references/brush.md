# Browser brush

Load the file relative to the skill. This miniature paints light moving across a shallow wooden sill. The drawing units here are 640 × 360. A new scene can use different dimensions.

```html
<canvas width="1280" height="720"></canvas>
<script src="assets/gouache.js"></script>
<script>
const G = RezicsGouache
const ctx = document.querySelector('canvas').getContext('2d')
ctx.scale(2, 2)
const room = G.plate(672, 360, 2, p => {
  p.wash([[-8,-8], [688,-8], [688,380], [-8,380]],
         ['#42546b', '#baa097'], { size: 28 })
  p.wash([[-4,259], [680,219], [680,370], [-4,370]],
         ['#df9959', '#a15c42'], { size: 18, angle: -.06 })
  p.line([[-5,286], [267,269], [680,245]], 4, '#815048', 2)
  p.fan(490, 230, -1.83, 83, 13, ['#335252', '#506545', '#7f8d59'])
}, 17)
function render(frame) {
  const a = Math.PI * 2 * frame / 120
  const offset = 9 * Math.sin(a)
  ctx.drawImage(room, -16 + offset, 0, 672, 360)
  const p = G.brush(ctx, 81)
  const x = 255 + offset + 71 * Math.sin(a - .8)
  p.shaft(x - 140, -35, x, 290, 90, '#ffebb4', .35)
  p.pull(x - 59, 260, x + 73, 252, 15, '#f8ce84', { dry: 1.3 })
}
render(32)
</script>
```

Call `render(frame)` with integer samples at 24 fps for five seconds. The painted plate stays in memory. Rebuild it when its scale, seed, pigment or geometry changes.

## Signatures

- `G.brush(ctx, seed = 1, tooth = 1)` returns a painter. Seed is a 32-bit integer. Tooth scales edge variation, dry filaments and pigment variation. Start near 1 and try 0.4 for smoother passages or 1.4 for a rougher tooth. Recreate the painter with the same seed for every repaint. Layout and bristles use separate sequences, so varying a mark’s width or tooth leaves later layout choices intact. Each sequence advances in call order. Isolate unrelated moving parts with their own seeds.
- `G.plate(width, height, scale, draw, seed = 1, tooth = 1)` paints once into a new transparent canvas. The callback receives a painter in logical units. Place the result with `ctx.drawImage(plate, x, y, width, height)` at the desired logical size.
- `G.mix(a, b, t)` and `G.ramp(colors, t)` interpolate RGB channels with t clamped to 0–1. A ramp has equally spaced stops. Supply six-digit hex colors throughout, including the leading hash.

The painter exposes `ctx`, `random(low = 0, high = 1)`, `pick(array)` and these marks. Save and restore the context around your own transforms or compositing. Brush marks may change the fill style.

| Mark | Purpose and options |
| --- | --- |
| `pull(x, y, u, v, width, color, options)` | Drag from (x,y) to (u,v). Set `heel` and `tip` as fractions of width, `bow` as signed perpendicular displacement at midpoint, `dry` from 0 to 2 and `trace` for a specific residual pigment. A tip of 0 releases into a point. |
| `line(points, width, color, endWidth = width, dry = .72)` | Pull consecutive straight segments through an array of [x,y] pairs. The load changes linearly by segment. Use for ridges, stems and seams. |
| `wash(points, colors, options)` | Paint a closed contour of [x,y] pairs with overlapping swaths. Pass one hex or a top-to-bottom array. Set `size` in drawing units, `angle` in radians, `edge` in units of contour jitter, `grain` as a tint fraction, `warm` and `cool` as retained pigments, and `dry` for streaking. Start with grain near .05. Extend grounds beyond the frame by more than the edge jitter. |
| `fan(x, y, angle, length, width, colors, options)` | Rake a group from one root. Use one color or a palette. Set `count`, angular `spread` in radians, `sweep` as a fraction of length for bowing, `jitter` for length variation and `scatter` for separation at the root. Also accepts `heel`, `tip` and `dry`. |
| `shaft(x, y, u, v, width, color, strength = .3, spread = 1.45)` | Grade a shaft from source to receiver. Strength is 0–1, spread is the ratio of exit to entry width. Both ends fade. Extend it past the receiving plane, paint the landing separately, then overpaint occluders. |

For a high-resolution export, scale the destination context and the plates by the same factor. Keep only the active shot's plates. An RGBA plane at 3840 × 2160 uses about 32 MiB before any browser copies.
