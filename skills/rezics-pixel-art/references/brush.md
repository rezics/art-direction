# Canvas recipes

Load `assets/pixel.js` as a classic browser script. The brush exposes `globalThis.RezicsPixel`. It has no animation clock. Call your draw function with a frame number for playback, scrubbing or export.

## A complete frame

Save beside `SKILL.md` as an HTML file to run this example. The tiny beetle sits on a leaf. The wing case changes ink and the antennae lift on a held beat. The example paints one still. Call `draw(n)` with successive integer indices for a 24-frame loop.

```html
<canvas width="480" height="270"></canvas>
<script src="assets/pixel.js"></script>
<script>
const out = document.querySelector('canvas').getContext('2d')
const {create, sprite, cycle} = RezicsPixel
const page = create(48, 27)
const shell = sprite([
  '..kk.....',
  '.kttk....',
  'kthhttkk.',
  'kttktkckk',
  '.kkkkkkk.',
  'k..k..k..'
])
function draw(frame) {
  page.rect(0, 0, 48, 27, '#17263e')
  page.poly([0,20, 18,16, 45,16, 31,23, 0,27], '#305678')
  page.line(18, 16, 44, 16, '#72b3c1')
  const t = cycle(['#de7745','#fa9951','#de7745'], frame, 8)
  const tip = cycle([10,9,10,11], frame, 6)
  page.line(26, 12, 28, tip, '#d3f0df')
  page.stamp(shell, 19, 10, {k:'#0b1126', t, h:'#ffe59a', c:'#d3f0df'})
  page.present(out)
}
draw(0)
</script>
```

## Coordinates and inks

`create(width, height, palette?)` returns a board with `width`, `height` and a native 2D `ctx`. Use positive integer dimensions. The drawing methods below use board coordinates even when the native context is transformed. They preserve the context's transform. Existing clipping, alpha and compositing still apply. Use opaque CSS colour strings for clean clusters.

| Call on the board | Footprint |
| --- | --- |
| `rect(x,y,w,h,ink)` | Rounded origin and dimensions. One cell uses 1 × 1. |
| `line(x,y,u,v,ink,size=1)` | Endpoints included. Even square tips extend one more cell up and left. |
| `oval(x,y,rx,ry,ink)` | Centred at a cell, spanning 2 × radius + 1 along each axis. |
| `poly([x,y, ...],ink)` | Rounded boundary vertices. Fills cell centres by even-odd crossings. A square from 0 to 8 covers cells 0 through 7. |
| `dither(x,y,w,h,ink,amount=.5,originX=0,originY=0)` | Ordered 4 × 4 mask. Use fractions of 16 for exact steps. Move both origins with a travelling surface. |
| `glint(x,y,radius,base,core)` | Four-point glint with a coloured fringe. Radius zero suppresses it. |
| `stamp(tile,x,y,inks,options?)` | Top-left placement. Optional `{flipX:true,flipY:true,scale:2}` mirrors within the bounds and doubles each cell. |
| `present(out,x,y,w,h)` | Nearest-neighbour copy onto the destination context, respecting its transform. Defaults to the full canvas with an identity transform. |

Compile `RezicsPixel.sprite(rows)` outside the frame function. Use one ASCII character per cell. Dots, spaces and short row endings are transparent. Map every painted character to an ink when stamping. `tile.width` includes the longest row, including intentional blank space. Mirroring preserves the box. To mirror a hotspot at column `i`, use column `tile.width - 1 - i` before subtracting the hotspot from the target position.

`RezicsPixel.cycle(values, frame, hold=1)` selects one entry per positive integer hold, wrapping negative frames. It works with poses as well as colours. A list of four poses held for three frames takes twelve frames.

## Output and verification

A palette passed to `create` contains 1–256 six-digit hex colours. It resolves on presentation and leaves the drawing surface unchanged. Exact swatches survive. Other colours use the nearest weighted RGB match to a five-bit-per-channel bucket centre. Alpha below 128 becomes transparent and the rest becomes opaque. For direct RGBA bytes, `RezicsPixel.paletteMap(swatches)(imageData.data)` applies the same conversion **in place**.

When a host already scales its 960 × 540 drawing space to fit the canvas, pass `page.present(ctx,0,0,960,540)` explicitly. Choose a grid that divides the backing size on both axes. A CSS resize can still soften a crisp export. Use `image-rendering: pixelated` and inspect the saved image at native size.

For a transparent sprite sheet, start each frame by clearing the native board with `page.ctx.clearRect(0,0,page.width,page.height)` under an identity transform. Present each frame into its own empty rectangle. For an opaque shot, repaint the entire base colour instead. Load `assets/verify.js` after the brush and call `verifyBrush()` to check palette resolution, joined fills, mirrored transparency and scaling in a browser.

## Hold an object without slipping

Keep the hand and prop on the same grid point. In this small flag wave, each row gives frame, wrist x, wrist y and clockwise angle from vertical in radians. Close the loop with a repeated pose at the exclusive end. The sampler returns all channels, including the frame, at the chosen exposure.

```js
const poses = [[0, 40, 60, 0], [9, 48, 54, 0.4], [16, 40, 60, 0]]
const [, x, y, angle] = RezicsPixel.sample(poses, frame, {hold: 2})
const local = RezicsPixel.grip(x, y, angle)
board.line(...local(0), ...local(23), '#403225')
board.poly([ ...local(23), ...local(23, 11), ...local(14) ], '#ed502c')
board.oval(...local(0), 3, 3, '#ffa652')
```

Pass `{loop: false}` to clamp to the ends. The point function takes distances along and across the prop in grid cells. Attach fingers at zero and move the camera once around the entire rig.
