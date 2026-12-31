# Canvas brush

Load [silhouette.js](../assets/silhouette.js) as a classic script before the drawing script. It exposes `globalThis.RezicsSilhouette`. Coordinates are in the current Canvas 2D space, with positive y down. Positive rotations turn clockwise in radians. Paths can be SVG path strings or `Path2D` instances. No study or player is required.

## A small mechanical arm

This complete drawing function makes a jointed brass picker bow and lift a light. Call it on an HTML canvas context with integer frames 0 through 95. Set the canvas pixel dimensions to any 16:9 size. The drawing explicitly repeats at frame 96.

```js
function drawPicker(g, frame) {
  const S = globalThis.RezicsSilhouette;
  const u = g.canvas.width / 960;
  const ink = '#231528';
  const dy = S.cue(frame, [[0,0],[16,0],[36,84],[43,84],[72,0],[96,0]]);
  const arm = S.reach([268,350], [590,210 + dy], 188, 202, -1);

  g.save();
  g.setTransform(u,0,0,u,0,0);
  S.screen(g, 594, 240, 650, ['#ffefb0','#ed9142','#611e47']);
  S.project(g, 4, .35, q => {
    S.plate(q, 'M-30 320 Q260 250 520 375 T990 315 V570 H-30Z', ink);
  });
  S.plate(g, 'M0 460 H960 V540 H0Z M222 470 L252 340 H284 L314 470Z', ink);
  function bar(q, length) {
    S.plate(q, 'M0 -16 H' + length + ' v32 H0 a16 16 0 0 1 0 -32Z',
      ink, [S.slit(23,0,length-20,0,10)]);
    S.pin(q, 0, 0, 7);
  }
  S.limb(g, arm, {
    upper: bar, lower: bar, tilt: 0,
    end(q) {
      S.plate(q, 'M-12 -16 H10 V36 H-6 V16 H-12Z', ink);
      S.pin(q, 0, 0, 6);
      S.plate(q, S.disk(2,58,26), '#fffde3');
    }
  });
  S.gauze(g, .14);
  g.restore();
}
```

## Cutting and movement

- `plate(g, outline, ink, holes = [])` inks a plate and leaves apertures transparent. Use a simple outer contour and separate, nonoverlapping openings. Holes use even-odd parity, so overlapping cuts restore material. An opening can cross the rim. Ink may be a colour, gradient or pattern.
- `disk(x,y,r)` and `slit(x,y,u,v,width,camber = 0)` return paths. A slit has pointed ends, full width at its midpoint and a signed bend perpendicular to its chord. `pin(g,x,y,r,metal,ink)` draws a washer and stud with optional colours.
- `mask(g, outline, draw)` clips its callback to an outline. For example, `S.mask(g, S.disk(0,0,40), q => S.plate(q, S.disk(32,0,33), '#cf602e'))` confines a moving second plate within a porthole.
- `hinge(g,x,y,angle,draw,sx = 1,sy = sx)` translates to a pivot, rotates, then scales the child drawing. Nest callbacks for a hierarchy. For a mirrored child specify both scale values, e.g. `-1,1`. State is restored on return.
- `reach([x,y],[tx,ty],a,b,bend = 1)` solves two rigid positive lengths in the same coordinate space. Positive bend puts the elbow below a horizontal reach to the right. Pass `-1` to switch side. The result contains `root`, `elbow`, `tip`, `angle`, relative `fold`, lengths `a` and `b`, and `clamped`. Unreachable targets project to the nearest reachable radius. Change the staging if a required grip clamps.
- `limb(g,pose,{upper,lower,end,tilt})` draws in that order. Each optional bar callback receives its transformed context and length. Draw from the origin along +x. The optional end callback receives the transformed context at the solved tip. Its tilt is absolute within the caller's space and defaults to zero.
- `cue(t, [[time,value],…])` interpolates one channel with cubic easing between strictly increasing keys. Supply at least one key. Outside the range it holds the nearest end value.

## Screen and projection

`lamp(g,x,y,r,colors)` returns a radial gradient. Use evenly spaced colours or explicit stops such as `[[0,'#fffad3'],[.4,'#ec7650'],[1,'#381643']]`. `screen(g,x,y,r,colors,width,height)` fills from the origin with that light. `gauze(g,strength,width,height)` overlays a repeatable cloth texture. Both rectangles default to 960 by 540. Use opaque screen colours for a complete background.

`project(g,softness,opacity,draw)` assembles a translucent shadow layer. Draw via the supplied context, which inherits the transform and starts with fresh drawing styles. Softness is a blur radius in drawing units at uniform scale. Opacity is a fraction from 0 to 1. Use a single call for objects sharing one depth. Extend scenery past the frame by three blur radii. The receiving clip applies to the assembled layer. Call `gauze` outside moving pivots.

For a standalone smoke test load [verify.js](../assets/verify.js) after the brush and call `verifyBrush()`. It throws on a failed invariant. For output, seek directly to each frame and capture the canvas after drawing. Compare the same frame before and after a distant seek.
