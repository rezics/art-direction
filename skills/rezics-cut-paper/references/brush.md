# Canvas brush

Load `assets/paper.js` in a browser before the drawing script. All methods live on `globalThis.RezicsPaper`. Use a Canvas 2D context, `Path2D` profiles, Canvas fill styles, local drawing units and radians. Use opaque stock for overlapping pieces. Set the context transform once for the output resolution.

## Try a hinged porthole

Save this HTML beside the skill’s `assets` directory. The lid starts to the right of its vertical hinge. As it swings past 90 degrees, the reverse appears on the left. The near side has a punched hole and a printed stripe. The same opening remains clear on the reverse. Change the flat pattern or call `draw(frame)` directly for an exact still.

```html
<canvas width="960" height="540"></canvas>
<script src="assets/paper.js"></script>
<script>
const p = RezicsPaper, ctx = document.querySelector('canvas').getContext('2d');
const blank = new Path2D('M0 -120H174Q220 -120 220 -74V74Q220 120 174 120H0Z');
const hole = new Path2D();
hole.arc(118, 0, 66, 0, 2 * Math.PI);
const lid = p.pierce(blank, hole);
function draw(frame) {
  ctx.fillStyle = '#163944';
  ctx.fillRect(0, 0, 960, 540);
  p.fibre(ctx, .18, 1);
  const sea = new Path2D();
  sea.rect(490, 160, 194, 220);
  p.cut(ctx, sea, '#89d2c0', {gap: 3}, g => {
    g.fillStyle = '#fff2b3';
    g.fill(new Path2D('M577 281L600 206V281ZM557 288H627L612 303H571Z'));
  });
  const lift = 1.45 * (1 - Math.cos(2 * Math.PI * frame / 96));
  p.hinge(ctx, lid, '#df522b', {
    x: 480, y: 270, lift, rule: 'evenodd', direction: [.23, .42],
    back: '#e9ad5a', texture: .21, blur: 2
  }, g => {
    if (Math.cos(lift) > 0) {
      g.fillStyle = '#ffd882';
      g.fillRect(0, -9, 220, 18);
    }
  });
}
draw(14);
</script>
```

For offline rendering, sample frames 0 through 95 at 24 fps and capture the canvas after each call. To double the resolution, double both canvas dimensions and call `ctx.scale(2, 2)` once before drawing. The same transforms and seeds apply. To check the brush in isolation, load `assets/verify.js` after the brush and call `verifyBrush()`. It throws on a broken invariant.

## Cut, mask and assemble

- `cut(ctx, profile, stock, options = {}, inside)` casts onto the current backing and paints a raised piece. The optional callback `inside(ctx)` paints through the profile before the grain and bevel. Context state is restored after the callback.
- `pierce(profile, ...holes)` returns a compound copy. Set `rule: 'evenodd'` on the piece. Nested holes alternate between clear and solid. Keep separate openings disjoint unless this alternation is intended.
- `shadow(ctx, profile, options)` paints just the cast. The default `gap` is 6. The vector `direction: [.36, .78]` gives x and y displacement per unit of height in the receiving plane. `softness` multiplies half the gap for blur. Set `softness: 0` for hard light. Use `shade` for the shadow color or `null` to suppress it.
- `bevel(ctx, profile, options)` paints opposing inner lips. Use `thickness` (default 1.2), `edge` and `underside` to tune the rim. Zero thickness leaves the cut flat.
- `fibre(ctx, opacity, seed)` textures the current clip in local coordinates. Pieces accept `texture` as opacity (default .09) and `seed` (default 53). Keep each piece’s integer seed fixed across frames.
- `tear(from, to, {spacing, roughness, seed})` returns ordered points including the exact endpoints. Spacing controls the average interval along the edge. Roughness controls lateral displacement. Each endpoint is an `[x, y]` pair.

`stack(ctx, layers, options)` sorts low to high and projects the higher pieces onto each receiver. Each layer has `profile`, `stock`, absolute `height` above the backing, optional `inside` and overrides for the shared cut options. Height replaces gap. Ties preserve input order. Use small stacks where a cast crosses several depths. For a long run of glued shapes, use individual cuts.

```js
const ridge = new Path2D();
for (const [x, y] of p.tear([0, 330], [960, 286], {roughness: 7, seed: 8})) {
  ridge.lineTo(x, y);
}
ridge.lineTo(960, 540);
ridge.lineTo(0, 540);
ridge.closePath();
const rock = new Path2D('M60 400L100 246L174 212L262 428Z');
p.stack(ctx, [
  {profile: rock, stock: '#315265', height: 14},
  {profile: ridge, stock: '#589992', height: 5}
], {texture: .2, direction: [.3, .7]});
```

## Attach and score

`hinge(ctx, profile, stock, options, inside)` expects a part extending toward positive local x from its pin on x = 0. Set the pin origin with `x, y`, rotate the pattern in its plane with `angle`, then set `lift` out of that plane. All default to zero. `gap` is the pin’s starting height, default zero. `blur` gives the projected shadow a constant radius in drawing units. `back` replaces the stock past a quarter turn. Reverse the lettering separately if needed. At the edge-on instant only the cast draws.

`jointMatrix(x, y, angle, lift, direction, gap)` and `hinge` return `{face, shadow}` as DOM matrices. Use `face.transformPoint({x: 220, y: 0})` to anchor another part to the porthole rim. Its height above the backing equals `gap + 220 * Math.sin(lift)`. Use the returned shadow matrix for a matching projected point.

`fold(ctx, profile, stock, options, inside)` divides one continuous drawing along the line from `options.from` to `options.to`. For a downward line the right side lifts. Reverse the endpoints to lift the other side. The line extends across the whole sheet, while the visible score runs between the two points. The callback receives `(ctx, side)` with `'fixed'`, `'front'` or `'back'`, in original drawing coordinates. The returned matrices describe the moving side. `crease(ctx, from, to, {width, ridge, valley})` draws just the score. Clip it first when its ends cross a cut edge.

```js
const leaf = new Path2D('M352 79Q546 182 352 410Q160 180 352 79Z');
p.fold(ctx, leaf, '#7fb169', {
  from: [352, 79], to: [352, 410], lift: .74, width: 5,
  direction: [.25, .53], texture: .24, blur: 3
}, (g, side) => {
  if (side === 'front') {
    g.fillStyle = '#174d423c';
    g.fillRect(352, 70, 200, 350);
  }
});
```
