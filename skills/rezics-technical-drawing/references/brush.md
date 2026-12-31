# Drawing recipes

Load `assets/blueprint.js` as a classic browser script before the scene. These examples use a Canvas 2D context named `ctx` and a 16:9 target. Run the first example before the others.

## Draw a section with an open bore

```js
const B=globalThis.RezicsBlueprint;
const k=ctx.canvas.width/960;
ctx.setTransform(k,0,0,k,0,0);
const draft=B.plate(ctx,{scale:4,pen:1});
draft.paper();
const hub=[280,260], outer=124, bore=52;
const data=draft.ovalData(hub,outer)+draft.ovalData(hub,bore);
draft.path(data,{fill:'paper',role:'outline'});
draft.hatch(data,[156,136,248,248],{pitch:8});
draft.axis([156,260],[404,260]);
draft.axis([280,136],[280,384]);
draft.dimension([280-bore,260],[280+bore,260],-162,{prefix:'Ø',unit:' mm'});
```

`scale` means logical drawing units per model unit. Here the 104-unit diameter reads 26 mm. Camera scaling belongs on the context. `pen` multiplies stroke widths independently. Optional `colors` overrides keys in `B.palette`. `font` accepts a CSS family list. `paper({width,height,pitch,opacity})` defaults to a 960 × 540 plate. Use zero pitch for plain stock.

## Lay out moving witnesses

```js
const shoulder=[572,286], end=[818,214];
draft.line(shoulder,end,{role:'outline'});
draft.dimension(shoulder,end,60,{digits:1});
draft.dimension(shoulder,end,-132,{axis:'x',digits:1});
draft.leader(end,[846,288],'PIN',{length:16});
```

`B.span(a,b,offset,axis)` gives dimension tips p and q, midpoint mid, unit direction, normal, length and upright angle in radians. An aligned dimension defaults to true drawing length. Use `'x'` or `'y'` to project it. Positive offsets lie below a rightward line and left of a downward one. Offset starts at the first witness. For a short span `before:true` moves the outside value to the first end. For zero projected length omit the mark or change view. Dimensions return their unrounded model value.

## Construct and trace

```js
const view=B.project({origin:[650,375],scale:2,azimuth:.45,elevation:.36});
const rim=[[0,0,0],[65,0,0],[65,30,0],[0,30,0]].map(view);
const outline=B.pathData(rim,true);
draft.path(outline,{role:'outline',reveal:.8,tip:'measure'});
```

`project` takes [x,y,z] with z up. For a front view use zero angles. The projected length of a sloping world edge can be shorter than its model length. Dimension it on a true-length view or use the known projected units per model unit through the dimension's `scale` option.

`path` takes SVG path data. `line(a,b)`, `poly(points)`, `rect(x,y,w,h)`, `circle(center,r)` and `oval(center,rx,ry)` accept final options. Use `r` for corner rounding, `closed` on a polyline and `role` for outline, edge, fine, center, hidden or measure. Override with `ink`, `width`, `opacity`, `dash` and `fill`. Use a null role for a fill alone. Choose palette keys or CSS colors. For `hatch(path,[x,y,w,h],options)`, supply a local bounding box, positive pitch and optional angle in radians. Build compound outlines with `rectData` or `ovalData`. Holes follow the even-odd rule.

`reveal` ranges from zero to one and traces a single continuous path in place of a dash pattern. Set `tip` to a color for a moving pen point that disappears when the stroke completes. Any fill appears as soon as the stroke begins. For a line build, draw separate fill and trace passes. Render from explicit frame indices and export each complete frame with `canvas.toBlob` for PNG. Check the thinnest line at actual delivery size.
