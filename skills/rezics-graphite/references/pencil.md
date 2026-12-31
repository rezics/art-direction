# Pencil handling

## Place the light

A stock near `#f4f1eb` leaves room for cool graphite `#292a2d`. Decide which silhouette edge dissolves into the light. Across the opposite edge compress three or four hatches, then soften only the reflected light. Keep the cast shadow closest and darkest where weight lands. Let one or two search lines run past the form. Equal outlines and a uniform hatch screen erase these depth cues.

For captions, leave an intentional margin outside the drawing. Small, plainly set serif text can contrast with the graphite. Align any measured labels to actual projections. Avoid fabricated signatures, random dimension strings or a drawing hand covering the contact.

## Draw a chipped chisel

Load `assets/graphite.js`. This example expects an output context already scaled to 960 × 540 and a progress value `t` in [0, 1]. The long edge catches the light after the shaded plane has formed.

```js
function chisel(ctx, t) {
  const G = RezicsGraphite
  const stock = G.create(ctx)
  stock.paper({ tooth:.2 })
  const ink = G.sheet(960,540,ctx.canvas.width/960)
  const p = G.create(ink, 31)
  const facet = [[162,350],[472,156],[548,189],[239,396],[202,374],[197,366]]
  p.shade(345,307,245,43,{angle:-30,opacity:.24})
  p.line([[139,362,.12],[467,155,1],[574,202,.12]], {opacity:.34,straight:true})
  p.hatch(facet,{angle:43,spacing:2,width:1.1,progress:t*1.5})
  p.hatch(facet,{angle:-32,spacing:4,opacity:.3,progress:t*2-.5})
  p.smudge([[215,364],[483,188]],{width:22,drag:[1,3],opacity:.56})
  p.line([[165,351,.2],[199,367,1],[202,374,1.3],[238,396,.4]],
    {width:2,straight:true})
  p.lift([[236,391,.5],[543,188,1]],{width:5,progress:t*5-4})
  ctx.drawImage(ink.canvas,0,0,960,540)
  stock.grainOver(.75)
}
```

## Drawing contract

- `RezicsGraphite.sheet(width, height, scale)` returns a transparent Canvas 2D context with the requested logical scale. Defaults are 960 × 540 at 1×. `outline(vertices)` returns a closed Path2D from coordinate pairs. `random(seed)` returns a repeatable function yielding numbers in [0, 1).
- `RezicsGraphite.create(ctx, seed)` binds the following tools to a context. Recreate per frame with a stable integer seed for each part. A conditional mark can advance the stream used by later marks.
- `paper({width,height,color,tooth})` paints the stock. `grainOver(alpha,width,height)` adds a fixed transparent tooth. The page defaults to 960 × 540. Use the same transform for both.
- `line(points, options)` splines through `[x,y,pressure]` knots. Pressure multiplies `width` and defaults to 1. A zero tip tapers out. Set `straight:true` for a faceted path. `rough` controls wander in page units. Use `progress` from 0 to 1 for distance along the control polygon.
- `hatch(vertices, options)` clips pencil runs to a polygon. `angle` is clockwise degrees from horizontal. Set `spacing`, `width`, `rough` and `bend` in page units. Bend pulls the middle of the strokes normal to their direction. `progress` advances across the run. A second pass should reinforce a specific plane.
- `shade(x,y,rx,ry,{angle,color,opacity})` deposits a soft elliptical tone rotated in degrees. Line, hatch and shade take a CSS `color` and `opacity` from 0 to 1.
- `smudge(points,{width,drag,blur,opacity})` picks up the existing layer, shifts a softened copy by the local `[dx,dy]` vector and deposits it within the stump path. A clean sheet stays clean. Render large fixed blends once per size.
- `lift(points, options)` removes alpha with the pressure, width, roughness, opacity, progress and straightness controls of a line. Composite over opaque stock afterward. A thin highlight crossing dark tone reads brighter than a broad erasure across the whole form.

When replaying a reveal, create or clear the drawing layer first. Cache a settled stage only if its seed, framing, resolution and tool settings match. Keep the stock outside a moving layer to prevent the paper texture from sliding.
