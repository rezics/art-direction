# Cutting a colour impression

## Planes, pigment and type

Try a warm paper (#f6e6c3), indigo key (#173953), a cool green and one warm red. Mix the green with a thin red overprint for a muted shadow. Keep paper visible inside the subject as well as beyond it. Let a broad clear interval separate a dense foreground from the smaller distant repeat of its contour.

Bokashi is a gradation in the ink. Set its strongest value along a boundary such as a ridge. Fade it through a short transition, leaving most of the surface flat. A separate gradient on every small shape can make the block look inflated.

For a title, reserve a quiet strip at the sketch stage. Keep the letter counters open, print with the key colour and register the backing separately. Check small type at the final output scale.

## Worked plate

Load `assets/woodblock.js` with a classic script tag. The example takes a 320 × 240 Canvas 2D context and a phase in turns. A pear rocks around its base. The accent follows the fruit while the paper stays still.

```js
function pear(ctx, turn) {
  const { block, mask, knife, bokashi, grain } = RezicsWoodblock;
  const paper = '#f6e6c3', key = '#173953';
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 320, 240);
  ctx.save();
  ctx.translate(156, 213);
  ctx.rotate(0.075 * Math.sin(2 * Math.PI * turn));
  const shape = 'M0 0C-83 4 -74 -72 -39 -104Q-21 -122 -19 -146C-16 -171 18 -168 24 -143C36 -94 75 -92 63 -38Q56 0 0 0Z';
  const green = bokashi(ctx, [0,-155,0,0], [
    [0,'#e7cf69'], [0.5,'#b2bc62'], [1,'#448274']
  ]);
  block(ctx, shape, green, { key, weight: 2.4, register: [0.8,-0.4] });
  mask(ctx, shape, () => {
    block(ctx, 'M-21 0Q60 -28 35 -119L90 -63V10Z', '#cf643e',
      { overprint: true, opacity: 0.52 });
    block(ctx, knife([[-39,-45,0],[-42,-68,8],[-28,-95,0]]), paper);
  });
  block(ctx, knife([[0,-157,4],[2,-180,6],[18,-193,1]]), key);
  ctx.restore();
  grain(ctx, [0,0,320,240], 0.7, 18);
}
```

## Brush details

All dimensions are in the current user coordinates. Shapes can be SVG path strings or `Path2D` objects.

- `block(ctx, shape, pigment, options)` fills with a CSS colour, gradient or pattern. Pass null for just the key. The optional `register` pair shifts the fill alone. `opacity` from 0 to 1 and `overprint` (multiply) also affect the fill alone. `key` and `weight` set the contour. `rule: 'evenodd'` opens nested reserves.
- `mask(ctx, shape, draw, rule)` clips to a shape for the duration of `draw(ctx)`. Use for veins, secondary impressions and decoration. It restores the previous clip even if drawing fails.
- `knife([[x,y,width], ...])` returns a closed, smooth path. Use at least two distinct stations, with full width in local units. Add a station before a sharp turn and narrow it to avoid folds. Fill with pigment to print a rib or paper colour to open a light cut.
- `bokashi(ctx, [x0,y0,x1,y1], [[offset,colour], ...])` returns a linear ink gradient. Offsets range from 0 to 1.
- `sequence(seed)` returns a repeatable sampler in [0,1). Give each moving part an integer seed and restart its sequence each frame.
- `grain(ctx, [x,y,w,h], amount, seed)` lays down horizontal fibres and mottling. Use 0 to bypass, 1 for a dry impression. Reset object transforms first. The sheet repeats every 960 × 540 units.

## Proof by separation

Cover the key to check whether the colours describe planes. Cover the colour to check whether the contour explains overlaps. If an edge turns muddy, reserve the lower block under it or reduce overlap. If a clipped shadow slides during a turn, create the clip inside the object's transform. Keep `assets/verify.js` out of the artwork. Load it after the brush on a blank browser page and call `verifyBrush()` to check the printing primitives.
