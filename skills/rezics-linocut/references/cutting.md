# Working from the black shape

## Design the white

Choose a black with a little warmth (#191916) and a paper that can carry a highlight (#f4e8cb). Add a single flat spot colour only where it guides the eye. Try connecting one foreground edge to the border, then backing the focal silhouette with a quiet opening. Keep an ink bridge between adjacent cuts so they read as separate strokes.

Carve light into a positive black form. For a pale object, leave a paper island and work inward from its edge in black. Switch the direction of each group at a change of plane. Use long cuts on the outside of a bend and bunch short ones on the inside. For lettering, draw the stems as solids, open counters with a broad gouge and keep texture out of the counters.

## Worked plate

Load `assets/linocut.js` in a classic script tag. Draw this scallop shell into a 320 × 240 Canvas context. The radiating channels use the same points as the moving shell. The shadow stays on the sheet.

```js
function shell(ctx, turn) {
  const { plate, hatch, cut, roll } = RezicsLinocut;
  const ink = '#191916', paper = '#f4e8cb';
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 320, 240);
  const shadow = 'M45 200Q190 174 281 199Q232 224 45 200Z';
  hatch(ctx, shadow, [45,174,236,50], ink, {
    angle: -0.17, spacing: 5, width: 3, length: 44, seed: 8
  });
  ctx.save();
  ctx.translate(157, 199);
  ctx.rotate(0.13 * Math.sin(turn * 2 * Math.PI));
  const outline = 'M-26 0Q-88 -40 -109 -93Q-117 -114 -94 -119Q-89 -147 -62 -142Q-53 -165 -26 -157Q0 -181 25 -156Q53 -169 64 -143Q90 -145 93 -120Q119 -112 106 -87Q84 -35 26 0Z';
  plate(ctx, outline, ink, () => {
    for (let i = -4; i <= 4; i++) {
      plate(ctx, cut([3*i,-11], [19*i,-80], [24*i, -150+3*i*i],
        10, { seed: i+8, tool: 'v' }), paper);
    }
    plate(ctx, cut([-18,-7], [0,-13], [18,-7], 4, { tool: 'u' }), paper);
  });
  ctx.restore();
  roll(ctx, [0,0,320,240], 0.5, 6);
}
```

## Brush details

- `plate(ctx, shape, ink, cuts, rule)` accepts a `Path2D` or SVG path string. It fills in the supplied CSS colour, clips to that silhouette while calling optional `cuts(ctx)` and restores the previous state. A null ink clips only. The default fill rule is `nonzero`. Use `evenodd` for nested holes.
- `cut(from, control, to, width, options)` returns a closed path following a quadratic curve. Each point is an [x,y] pair. Width is the full blade width in local units. `tool` can be `'v'` (pointed entry), `'u'` (rounded channel) or `'flat'` (square ends). Set `chatter` from 0 to 1 for uneven edges. Use an integer `seed` for each cut.
- `hatch(ctx, shape, [x,y,w,h], colour, options)` covers a local bounding box with rows clipped to the shape. `angle` is in radians. `spacing` and `length` are positive. `width`, `gap` and `bow` control cut weight, gaps and signed curve deflection. The cut options above work here too. Keep the box fixed in the part's coordinates to prevent new marks appearing as it turns.
- `sequence(seed)` returns a repeatable sampler in [0,1). Restart the sequence for each impression.
- `roll(ctx, [x,y,w,h], amount, seed)` adds ink skips and crumbs over a sheet. Amount ranges from 0 to 1. Use once in page coordinates. The roller repeats every 960 × 540 units.

## Recover a lost edge

If two black shapes merge, first open a larger gap by changing the pose. Where they must touch, carve a short light channel ending before the contact. If a flat region looks grey, remove every other row of cuts. If a moving form sparkles, disable roller wear and freeze its pose to find any frame-dependent seed. Test the brush in a browser by loading `assets/verify.js` after it and calling `verifyBrush()` on a blank page.
