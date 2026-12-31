# Drawing on stone

Load `assets/lithograph.js` as a classic script once. This still draws a row of lanterns over blue water. The example assumes `canvas` is a 16 by 9 HTML canvas.

```js
const ctx = canvas.getContext('2d')
ctx.setTransform(canvas.width / 960, 0, 0, canvas.width / 960, 0, 0)
const {create, recession} = RezicsLithograph
const p = create(ctx, {
  inks: {night:'#142741', light:'#FCE4AD', fire:'#E1512B'},
  shifts: {fire:[0.6,-0.3]}
})
p.fill('M0 0H960V540H0Z', 'night')
p.wash([0,310,960,310,960,540,0,540], '#427F93', 0,310,0,510)
const project = recession(900,300,.55)
for (let n = 12; n >= 0; n--) {
  const [x,y,s] = project(180,248,n)
  p.stroke(`M${x} ${y-90*s}v${225*s}`, 'light', 4*s)
  const glass = p.oval(x,y,72*s,85*s,'fire')
  p.mask(glass, () => p.oval(x-40*s,y,64*s,105*s,'light'))
}
p.title('HARBOR', 523,55,370,88, 'light', {tracking:6, lean:.08})
p.tooth(.25, 5)
```

## Brush contract

`RezicsLithograph.create(ctx, {inks, shifts})` accepts an optional dictionary of named CSS colors and a dictionary of local registration offsets in drawing units. Literal CSS colors also work. Each operation restores the incoming state. An opacity between 0 and 1 multiplies the current alpha.

| Operation | Behavior |
| --- | --- |
| `fill(d, ink, opacity=1)` | Print a silhouette with even-odd counters. |
| `stroke(d, ink, width=1, opacity=1)` | Print a line using current joins and caps. Use an open SVG path for an open stroke. |
| `oval(x,y,rx,ry,ink,opacity=1,angle=0)` | Print and return the original ellipse path. Rotation is in radians. |
| `mask(d, draw)` | Clip to an unshifted contour and call the zero-argument function. |
| `wash(d, ink, x0,y0,x1,y1, opacity=1)` | Fade from the ink at the first point to clear at the second. |
| `title(text,x,y,w,h,ink,options)` | Draw the built-in letters and return their unshifted path. |
| `tooth(amount=.22,seed=71)` | Stipple the entire sheet within the active clip. Call once in the unrotated artboard transform for a stable physical texture. |

`d` accepts an SVG path string, a Path2D or a flat list of x,y pairs for a closed polygon. `RezicsLithograph.contour(d)` returns a Path2D for reuse. `RezicsLithograph.lettering(text,x,y,w,h,options)` builds the same path as title without printing. Capitals, digits, spaces, hyphens and periods are available. Lowercase becomes uppercase. Other characters raise a RangeError. Set `tracking` in units of the 70-unit cap, `lean` as a fraction of cap height and `rise` as the total upward displacement in drawing units. The box begins at the upper left before slant and rise. Curves may overshoot and Q descends.

`RezicsLithograph.recession(vx,vy,rate)` returns a function of near-plane x, y and depth. A unit interval advances by one repeated object. The projected scale is `1/(1+rate*depth)`. A point at or behind the eye raises a RangeError. For a continuous loop draw a few extra objects and use `n + frame / frames` as depth, hiding the endpoints beyond the trim.

For a browser smoke test load `assets/verify.js` after the brush and call `verifyBrush()`. This test file is independent of the studies.
