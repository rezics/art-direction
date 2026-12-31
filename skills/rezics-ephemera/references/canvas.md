# Canvas recipes

Load `assets/ephemera.js` once as a classic browser script. Here a baggage check lies across a folded timetable. `canvas` is a 16 by 9 HTML canvas.

```js
const c = canvas.getContext('2d')
c.setTransform(canvas.width/960,0,0,canvas.width/960,0,0)
const p = RezicsEphemera.create(c)
c.fillStyle = '#293F3E'
c.fillRect(0,0,960,540)
p.sheet({x:443,y:268,w:575,h:342,angle:-.14,paper:'#EEDAB5',rough:3},(w,h)=>{
  p.text('WESTERN SERVICE',34,28,415,27,'#49382B',{tracking:14})
  c.fillStyle='#A7896D'
  for(let y=84; y<h-20; y+=21) c.fillRect(26,y,w-52,1)
  p.fold(w/2,0,h,Math.PI/2)
})
p.sheet({x:528,y:292,w:438,h:172,angle:.13,paper:'#E7A145',lift:4,
  nick:15,rough:.6,punches:[[48,86,14]]},()=>{
  p.text('BAGGAGE',84,31,309,57,'#44291C',{family:'sans-serif'})
  p.text('N  051603',85,111,205,24,'#44291C',{family:'monospace'})
})
p.tape({x:309,y:192,w:134,h:34,angle:-.56})
p.cancel({x:722,y:354,r:65,city:'RIVER PORT',date:'26 JUL',code:'BAY 7',tail:90})
p.texture(.3,37)
```

## Cut and place

`RezicsEphemera.create(ctx)` returns a brush. Dimensions are local drawing units and rotations use radians. The incoming transform is restored after each operation. Use nested sheets for things glued together.

`p.sheet(options, (w,h)=>{})` positions a sheet by its center `x,y`, width `w`, height `h` and `angle`. The optional callback draws in the clipped local rectangle from the top left. `paper` accepts a CSS color or Canvas fill style. `lift` is a nonnegative height in drawing units. `shadow` sets opacity from 0 to 1. Set it to zero to print a flat label. The returned Path2D remains in local coordinates.

`RezicsEphemera.cut(w,h,options)` returns a reusable Path2D. Specify `shape` on a sheet to reuse a cut or supply a custom contour. Otherwise these options also work directly on the sheet.

| Option | Effect |
| --- | --- |
| `rough` | Amount of edge variation. Start at 0 for a knife cut, 1.4 for worn stock and 4 for a tear. |
| `seed` | Stable integer for this piece. Change the seed between sheets and hold it across frames. |
| `nick` | Radius of ticket bites on left and right. |
| `pitch` | Scallop spacing for postage. Positive spacing supersedes ticket bites. |
| `punches` | Array of interior `[x,y,r]` holes. Leave space between holes and keep them clear of rough or scalloped edges. Use even-odd fills for custom rendering. |

## Print and finish

- `p.text(str,x,y,w,h,ink,options)` fits a single line to a cap-height box. Lowercase descenders extend below it. Options include `family` as a CSS font stack, `weight`, `italic` and `tracking` measured at 100 px. A zero tracking value keeps native kerning and shaping. Prefer a bundled or local font available on the rendering machine.
- `p.fold(x,y,length,angle=0,depth=9)` draws a crease starting at a point along the local positive x axis. Apply it after printing within a sheet.
- `p.tape({x,y,w,h,angle,color,opacity,seed})` places a strip by its center. Call it after leaving the sheet callback to bridge two surfaces.
- `p.cancel({x,y,r,city,date,code,ink,angle,tail,opacity,seed})` draws a circular ink impression at its center. Keep city and code short. A signed tail length places waves to the left or right.
- `p.texture(amount=.25,seed=81)` applies stationary paper fibers inside the current clip. Call once at the artboard level. Use a fixed amount between 0 and 1.
- `RezicsEphemera.sequence(seed)` returns a function yielding a reproducible sequence in [0,1). Recreate it at the start of each frame when varying handwritten marks.

Load `assets/verify.js` after the brush and call `verifyBrush()` to check clipping, transparency and repeatability in a browser. The file is only needed for tests.
