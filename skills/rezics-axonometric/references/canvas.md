# Canvas workshop

Load `assets/axonometric.js` as a classic script. The global `RezicsAxonometric` works without a player or other packages. It draws procedural 2D interpretations of solids. Draw complete objects from far to near. The brush culls faces within a convex loft and has no shared depth buffer.

## Small rotating instrument

This complete fragment uses a fixed frame envelope and a yaw pivot on top of a post. Supply a frame number from 0 through 119 to `draw` for a five-second loop at 24 fps.

```html
<canvas width="960" height="540"></canvas>
<script src="assets/axonometric.js"></script>
<script>
const { view, fit, rect, ring } = RezicsAxonometric;
const ctx = document.querySelector('canvas').getContext('2d');
const plan = rect(0,0,6,4,.37);
const limits = plan.flatMap(([x,y]) => [[x,y,-.6],[x,y,0]]);
limits.push(...ring(0,0,1.74,1.74).map(([x,y]) => [x,y,1.91]));
const options = fit(limits,{heading:31,tilt:27,light:.83});
function draw(frame) {
  ctx.fillStyle = '#f7e8d3';
  ctx.fillRect(0,0,960,540);
  const v = view(ctx,options);
  v.prism(plan,-.6,0,'#187269','#ffcb75');
  v.contact(ring(0,0,.49,.49),0);
  v.loft(ring(0,0,.36,.36),ring(0,0,.23,.23),0,1.35,'#fff3cb');
  const head = v.child([0,0,1.35],47*Math.sin(2*Math.PI*frame/120));
  head.box(.45,0,0,2.16,.42,.36,'#e64c30',.061);
  head.ball([1.53,0,.18],[.109,.169,.169],'#234c66');
  head.ball([-.51,0,.18],.271,'#ffb523');
}
draw(17);
</script>
```

## Projection

Use `camera({heading, tilt, origin, unit})` for geometry alone. Angles are degrees. `unit` is logical pixels per model unit. `project([x,y,z])` returns a point on screen. `ground([u,v], z=0)` performs the inverse on a chosen level. Sort detached objects by ascending `depth(point)`. Split spans that wrap behind and in front of another object.

`fit(points,options,[x,y,width,height])` returns a camera configuration for the whole envelope. Its default bounds leave 24 pixels around a 960 × 540 artboard. Use `ctx.setTransform(canvas.width/960,0,0,canvas.width/960,0,0)` for a different 16:9 raster. Keep the same model coordinates.

## Drawing methods

Create `v = view(ctx,options)`. Use six-digit hexadecimal colors for shaded solids. `light` controls the strength of face contrast and contact shadows, with a useful range from 0.3 to 1.2.

| Method | Convention |
| --- | --- |
| `v.child([x,y,z],yaw=0,factor=1)` | Return a new local frame. Parent transforms remain in effect. `child.world(point)` resolves its world position. |
| `rect(x,y,w,d,r=0)`, `ring(x,y,a,b,n=32)` | XY perimeter samples, centered. Ring sizes are radii. |
| `v.box(x,y,z,w,d,h,color,r=0,lid=color)` | XY center and **bottom** Z. Width, depth and height are full extents. |
| `v.prism(plan,low,high,color,lid)` | Extrude a plan between two levels. |
| `v.loft(bottom,top,low,high,color,lid)` | Connect equal-size convex XY rings with matching vertex order. |
| `v.panel([x,y,z],w,h,color,r=0,side=false)` | Centered XZ elevation. Set the last flag for YZ. |
| `v.face(xyz,color,rim)`, `v.floor(xy,z,color,rim)` | Ordered polygons. The optional seam cover uses logical pixels. Set it to zero for translucent fills. |
| `v.line(xyz,width,color,cap)` | Stroke width is measured in model units. |
| `v.ball(point,radii,color)` | A radius or XYZ radii. The projected ellipse follows the local frame. |
| `v.contact(plan,z,offset,opacity)` | Cast a shifted footprint onto a horizontal surface. Paint before the object. |

For a prop that pitches or rolls, transform its 3D vertices before calling `face` or `line`. A flat screen rotation breaks the measured angles. If the stroke of a far handrail cuts through a deck, draw that handrail before the deck and place the near handrail last.
