# Canvas brush

Load `assets/manga.js` as a classic script. It creates `globalThis.RezicsManga` and needs only browser Canvas 2D. The example draws a striker approaching a bell. Call `draw(ctx, frame)` for integer frames 0 through 71 on a 16:9 canvas.

```js
function draw(ctx, frame) {
  const M = RezicsManga;
  const scale = ctx.canvas.width / 960;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const m = M.page(ctx, { pitch: 7 });
  const board = M.box(0, 0, 960, 540);
  m.fill(board, m.paper);
  const seam = M.key(frame, [[0,560],[27,382,'out'],[51,382],[72,560]]);
  const [left,right] = M.split(board, [seam,0], [seam-150,540], 18);
  m.panel(left, () => {
    m.tone(board, .25);
    m.pen([[10,435,0],[145,315,42],[360,271,3]]);
    m.pen([[0,403,0],[143,290,8],[251,276,0]]);
  });
  const f = M.expose(frame, 2);
  const tilt = M.key(f, [[0,0],[28,0],[34,-.13,'out'],[44,.06],[54,-.03],[66,0]]);
  m.panel(right, () => {
    if (f >= 28 && f < 40) m.rays([542,337], {inner:108, count:104});
    m.camera({x:704,y:70,cx:704,cy:70,angle:tilt}, () => {
      m.line('M704 0V94', 14);
      m.fill(M.ellipse(704,355,47));
      const shell = 'M511 348 C610 304 521 81 704 81 S798 304 897 348Z';
      m.fill(shell);
      m.pen([[594,301,0],[632,162,34],[695,102,0]], m.paper);
      m.pen([[531,332,0],[700,322,10],[884,332,0]], m.paper);
    });
  });
  // Print this shape once across both panel rules.
  const x = M.key(f, [[0,336],[18,235],[28,478,'in'],[32,478],[46,339,'out'],[72,336]]);
  m.pen([[8,460,0],[180,395,32],[x,338,22]]);
  const striker = M.ellipse(x,338,48,53,-.28);
  m.fill(striker,'#db3726');
  m.line(striker,6);
}
```

## Shapes and time

- Shapes accept an SVG path data string, a `Path2D` or a closed polygon of `[x,y]` pairs. For an open line use SVG commands. `M.path(shape)` normalizes the three forms. `M.box(x,y,w,h)` returns a polygon. `M.ellipse(x,y,rx,ry=rx,angle=0)` returns a path. All angles are in radians.
- `M.split(polygon, a, b, gap=12)` cuts a convex polygon with a line through point pairs a and b. A downward cut returns left then right. A rightward cut returns bottom then top. A vanishing side becomes an empty array. Split a returned polygon again for inset sequences. The visible opening is the gap minus one full centred rule for two equal borders.
- `M.key(frame, keys)` samples increasing `[frame, value, curve]` keys and clamps to the end values. The arriving key specifies the preceding interval with `soft` (default), `linear`, `in`, `out` or `hold`. A hold switches on the arriving frame. `M.expose(frame, every=2, start=0)` returns the first frame of the current exposure. Keep camera or paper motion on single frames when a drawing holds.

## Page and drawing

Create `m = M.page(ctx, {ink, paper, weight, pitch})` after scaling for output, before moving the camera. The current transform fixes the dot screen for that page. Defaults are #121117, #fffdf5, 1 and 6. Use consistent color strings. Recreate the page on resize. Paint an opaque board explicitly.

- `m.fill(shape, color=m.ink)`, `m.line(shape, width=2, color=m.ink)` and `m.pen([[x,y,width],…], color=m.ink)` draw in local coordinates. The pen interpolates pressure along a smooth curve. Use separate paths at sharp corners. Zero width makes a tip. `M.stroke(points, weight=1)` returns the pen silhouette as a reusable clip or mask.
- `m.layer(draw)` saves and restores the Canvas state around a zero-argument callback. `m.clip(shape, draw)` also masks it. `m.panel(shape, draw, {ground, rule, color})` lays down paper, clips the callback, then draws a 4-unit ink rule by default. Use `ground:null` for a transparent interior or `rule:0` for an unruled bleed. Draw any breakout after the panel.
- `m.camera({x,y,cx,cy,zoom,angle}, draw)` maps art point (x,y) to page point (cx,cy), with a uniform zoom of 1 and rotation of 0 by default. Both points default to (480,270). For a local drawing use `x:0, y:0` and place its pivot at (cx,cy).
- `m.tone(shape, coverage, {step,angle,color})` masks an ink screen to the shape, with coverage from 0 to 1 and a default angle of π/4. The step defaults to the page pitch. Ink lands on the underlying color. Fill paper first if the shape must hide art behind it. Keep to a few fixed densities.
- `m.hatch(shape,[x,y,w,h],{step,width,angle,seed,color})` clips a family of irregular tapered cuts to the shape. Supply its local bounding box. Defaults are 6, 2, −1, 1 and ink.
- `m.rays([x,y],{inner,outer,count,from,to,width,seed,color})` leaves a clean focal disk of radius 90, spreading 92 blades out to radius 800 through a full turn by default. Set `from` and `to` to limit the arc. Width defaults to 7 at the rim. Set `outer` past the panel corners.
- `m.streaks([x,y,w,h],{angle,length,count,width,seed,travel,color})` rotates a positive strip about its centre and draws 50 horizontal cuts of up to 55% strip width by default. Width defaults to 4. Positive travel slides strokes right along that axis. Advance a whole multiple of the strip width per loop. Both line fields default to seed 1 and page ink.
- Page weight multiplies rules, outlines, pen widths, hatches, rays and streaks. Drawing primitives can change the active fill and stroke styles. Put custom Canvas work in `m.layer` where isolation matters.

For local verification load `assets/verify.js` after the brush and call `verifyBrush()`. It throws on clipping, timing, pressure, registration or motion field regressions.
