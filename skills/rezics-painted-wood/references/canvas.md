# Canvas side elevations

Load [wood.js](../assets/wood.js) as a classic script in a browser. It installs `globalThis.RezicsWood` without starting a timer. The examples in `playground.html` are deliberately drawn side views. Use [Blender](blender.md) if the request needs a moving camera, self-shadowing or editable geometry.

## A swinging pear

Save the following HTML beside the `assets` directory. Change the frame argument to inspect the motion. The hinge carries the pear, its stalk and all the marks on the surface.

```html
<canvas id="toy" width="960" height="540"></canvas>
<script src="assets/wood.js"></script>
<script>
const ctx = document.querySelector('#toy').getContext('2d');
const w = RezicsWood;
function draw(frame) {
  const b = w.bench(ctx, {grain:0.75, edge:1, lamp:-32});
  b.studio('#c7cab9', '#f7e9c8');
  const angle = 0.28*Math.cos(frame*2*Math.PI/96);
  b.shade(480-220*Math.sin(angle),451,130,16);
  b.pose(480,87,angle,() => {
    b.panel(w.spindle([[-14,10],[-9,15],[10,15],[17,8],[109,10]]),
      [-15,-14,30,123], '#7a462f', {angle:Math.PI/2,depth:6,bevel:3});
    b.panel('M0 56 C-71 55 -55 141 -99 183 C-174 286 -75 335 0 334 C75 335 174 286 99 183 C55 141 71 55 0 56Z',
      [-126,56,252,278], '#9caf42', {dome:0.95,seed:4,angle:0.2}, () => {
        b.spot(-55,178,13,24,'#fff3bf',0.37);
        b.spot(-27,149,6,10,'#fff3bf',0.37);
      });
    b.rivet(0,0,10,0.8);
  });
}
draw(4);
</script>
```

## Cut list

Use 960 × 540 logical units. Before drawing to a larger 16:9 canvas set `ctx.setTransform(canvas.width/960,0,0,canvas.width/960,0,0)`. Keep each frame a pure function of its input. Save and restore the caller's context if other drawings share it.

| Call | Purpose |
| --- | --- |
| `w.bench(ctx,{grain,edge,lamp})` | Get drawing functions. Grain runs from 0 to 1. Edge scales the revealed thickness and bevel. Lamp is an angle in degrees from overhead. |
| `b.pose(x,y,angle,draw,sx=1,sy=sx)` | Translate, rotate clockwise in radians and scale the callback's local frame. Pose a child hinge relative to its parent. |
| `b.panel(path,[x,y,w,h],chip,options,marks)` | Draw a sawn XY outline. Accepts an SVG path string or Path2D. The tight bounding box positions the wax sheen. Use a six-digit hex colour. The marks callback is clipped to the face, including any holes. |
| `b.bead(x,y,rx,ry,chip,options,marks)` | Paint convex stock with elliptical radii. The callback still uses the current pose coordinates. |
| `b.rivet(x,y,r,slot)` | Place a brass fastener. Pass a slot angle in radians or `null` for a smooth cap. |
| `b.line(path,chip,width)`, `b.paint(path,chip)`, `b.spot(x,y,rx,ry,chip,angle)` | Paint stripes, shapes and oval dabs inside a panel. |
| `b.shade(x,y,rx,ry,alpha)` | Lay an elliptical contact shadow in floor space before moving the part. |

Panel options include `depth` and `bevel` in local units, `angle` for fibre orientation in radians, `seed` for a stable cut, `endgrain` for the exposed edge colour and `dome` from 0 to 1 for surface curvature. Set `metal:true` for unpainted brass. Set `cut:false` to leave grain off a polished insert. Add a hole with `outline.addPath(w.oval(cx,cy,r))`. The even-odd fill cuts out the inner path. If a deep board closes a small bore, reduce the projected thickness or widen the hole.

## Kinematics

- `w.hop(frame,start,end,distance,height)` returns `{x,y}` offsets, with negative Y in flight. Keep both feet fixed outside the flight interval. Sum an outward and a return hop to close a loop.
- `w.roll(angle,radius)` gives the horizontal travel `dx` of the circle centre and the contact point `contactX,contactY` in the part's local coordinates. Place the pivot at `(startX+dx, floorY-radius)` and draw the runner as a circular arc centred on that pivot. Extend the arc beyond the full angular travel.
- `w.crank(angle,radius,length)` returns crank pin coordinates `x,y` and the Y position `slider` of the upper end at X zero. Use one pivot for the wheel and the rod. Keep the connecting rod longer than the crank radius.

To diagnose a broken joint, draw the pivot as a dot and scrub both directions. If the pivot stays put but the paint swims, move the grain and daubs inside the same pose. Load [verify.js](../assets/verify.js) after the brush and call `verifyBrush()` to check contacts, rod length, nested transforms, cutouts and deterministic grain.
