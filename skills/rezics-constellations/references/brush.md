# Drawing recipes

Load `assets/constellations.js` before your own classic script. All examples use a Canvas 2D context called `ctx`. The first example supplies the shared variables for the others.

## Place letters on a curve

```js
const C = globalThis.RezicsConstellations;
ctx.setTransform(ctx.canvas.width/960, 0, 0, ctx.canvas.width/960, 0, 0);
ctx.fillStyle = '#05142b';
ctx.fillRect(0,0,960,540);
const ridge = C.route([100,320],[230,70,510,120,665,240],[720,286,860,210]);
const words = C.along(ctx,ridge,'THE WIND KNOWS THE WAY HOME', {
  size:36, tracking:.16, fit:true, inset:12, color:'#ffd781'
});
C.draw(ctx,words);
C.star(ctx,100,320,13,'#fff5db',42);
```

`route(start,...commands)` takes [x,y] for lines, four values for a quadratic and six for a cubic. Each command ends with the endpoint. Use `track([[x,y],...])` for a polyline or `curve(t=>[x,y],steps)` for t from zero to one. Read `path.length` in logical units. `path.at(distance,wrap)` returns x, y and the tangent angle in radians. The default clamps at either end.

`along` measures character advances and adds tracking in em units. `font` accepts a CSS family list. `fit` re-sizes the line to fill its span. Use `repeat:true` to estimate a whole number of repetitions near the requested size. Set `start` and `end` for a subrange. Positive `lift` moves above a rightward path. Animate `offset` in drawing units with `wrap:true` on closed paths. Include a final space in repeated phrases.

To hinge or compress a field, pass each letter through `C.project(letter, (x,y)=>[newX,newY])` just before drawing. This carries the local horizontal and vertical axes through the same projection. Return a fresh projection of the original letters at each frame. Keep the surface facing the camera while words need to be readable.

For many repeated ornaments, pass a Map of custom paths to `C.draw(ctx,letters,stamps)`. Each path replaces one character on a 64-unit em, centered at the glyph origin. For example, `new Map([['+',new Path2D('M-16 -2H-2V-16H2V-2H16V2H2V16H-2V2H-16Z')]])` gives a simple cross.

## Use a mask

```js
const mask = document.createElement('canvas');
mask.width=480; mask.height=270;
const ink = mask.getContext('2d');
ink.beginPath();
ink.ellipse(240,135,145,65,-.4,0,2*Math.PI);
ink.fill();
const texture = C.sample(ink.getImageData(0,0,480,270),'AETHER', {
  scale:2, step:8, seed:26, color:'#a0c1d1',
  field:(x,y,coverage,edge)=>edge || -.4
});
C.draw(ctx,texture);
```

Sample transparent artwork before compositing the sky. `step` and `size` are in mask pixels. `scale` converts both into scene units. `origin:[x,y]` moves the result. Coverage comes from alpha, with a default minimum of .18. `field` can replace the local edge tangent. Use `glyph(char,x,y,{size,angle,alpha,color,font})` for a single independent mark.

## Carry a field into another

```js
const pairs = C.correspond(words,texture);
function show(progress) {
  ctx.fillStyle = '#05142b';
  ctx.fillRect(0,0,960,540);
  C.draw(ctx,C.transit(pairs,progress,{bow:50,stagger:.25,seed:7}));
}
show(.65);
```

Bind nonempty fields once. Unequal populations receive invisible partners at their nearest repeated positions. Each pair travels by the shortest turn with a stagger below one. `bow` is the typical rise in scene units. Use identical characters for continuous identity. Unlike characters change near their dimmest point. Drive `progress` from zero to one, then reverse the same pairs for a return trip. `C.noise(integer,seed)` gives repeatable variation in [0,1).

To export, set canvas dimensions first, keep matching aspect ratio and draw each frame from its index. Use `canvas.toBlob` for a PNG. Replaying the same index after seeking should reproduce the same pixels in the same browser with the same fonts.
