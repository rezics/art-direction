# @rezics/art-direction

A browser ES module for drawing with individual REZICS brushes and seeking through their films. Each drawing tool works on its own. The player uses a dedicated 16:9 HTML canvas. There are no runtime dependencies, setup commands in the browser or script globals.

## Open a film

Download `rezics-art-direction-1.0.0.tgz` from the [1.0.0 release](https://github.com/rezics/art-direction/releases/tag/v1.0.0). To use plain browser modules, unpack it in a new directory.

```sh
mkdir -p demo/art
tar -xzf rezics-art-direction-1.0.0.tgz -C demo/art --strip-components=1
```

To run the included example immediately, serve `demo` as shown below and open [Three exposures](http://127.0.0.1:8000/art/strip.html). Choose a direction, scrub the centre frame and change the spacing between the three drawings. **Save strip** produces a single PNG with frame numbers. The complete example lives in `strip.html` in the extracted package.

For a minimal caller, save this page as `demo/index.html`.

```html
<!doctype html>
<meta charset="utf-8">
<title>One more log</title>
<canvas width="960" height="540" style="max-width:100%">A fox by a campfire</canvas>
<button>Step forward</button>
<script type="module">
  import { loadStudies } from './art/index.js';

  const canvas = document.querySelector('canvas');
  const { clips } = await loadStudies('pixel');
  const fire = clips.find(c => c.id === 'embers');
  let frame = fire.render(canvas);
  document.querySelector('button').onclick = () => {
    frame = fire.render(canvas, frame + 1, { params: { light: 95 } });
  };
</script>
```

Run `python3 -m http.server 8000 --bind 127.0.0.1 --directory demo` and visit [localhost](http://127.0.0.1:8000/). Native module imports need HTTP and a JavaScript MIME type. Keep the package directories together when moving the files. After unpacking, this works without internet access. Use a browser with Canvas 2D, `reset()`, `Path2D`, `DOMMatrix` and `Intl.Segmenter`. Fonts come from the host.

In a project that resolves npm modules, run `npm install ./rezics-art-direction-1.0.0.tgz` and import from `'@rezics/art-direction'` instead of `'./art/index.js'`. TypeScript declarations ship with the tarball. The root import reads only the catalogue and loaders.

## Draw something new

Replace the module contents with this small sunrise. Only the pixel brush downloads. The palette, marks and geometry are yours. Other media have their own APIs, such as `paper.hinge`, `cel.stroke` and `riso.create`. See [brush signatures](./brushes.d.ts) and the [working methods and examples for each medium](https://github.com/rezics/art-direction/tree/v1.0.0/skills).

```js
import { loadBrush } from './art/index.js';

const pixel = await loadBrush('pixel');
const grid = pixel.create(96, 54);
grid.rect(0, 0, 96, 54, '#78465f');
grid.oval(48, 32, 15, 15, '#ffbe61');
grid.rect(0, 33, 96, 21, '#262f52');
grid.dither(0, 33, 96, 7, '#78465f', 0.5);
grid.line(37, 36, 59, 36, '#ffbe61');
grid.glint(55, 41, 3, '#ffbe61', '#fff0bc');
grid.present(document.querySelector('canvas').getContext('2d'));
```

## Compare motion

The same gust turns an umbrella inside out in each direction. This example plays the paper version once and leaves the last frame on screen.

```js
import { directions, fps, loadWind } from './art/index.js';

console.table(directions);
const wind = await loadWind('paper');
const canvas = document.querySelector('canvas');
const start = performance.now();
let last = -1;
function tick(now) {
  const frame = Math.min(wind.frames - 1, Math.max(0, Math.floor((now - start) * fps / 1000)));
  if (frame !== last) last = wind.render(canvas, frame);
  if (frame < wind.frames - 1) requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
```

## API contract

| Export | Caller behavior |
| --- | --- |
| `directions` | Frozen list of `{ id, number, slug, name, since }`. Use the exact `id` with each loader. |
| `fps` | 24 frames per second. The player has no internal clock. |
| `await loadBrush(id)` | Returns that medium's drawing API. Repeated requests share one ES module. |
| `await loadStudies(id)` | Loads its brush and three authored clips, with a blurb and control definitions. |
| `await loadWind(id)` | Loads its brush and a single wind clip. This film has no adjustable controls or fault. |

A clip exposes `id`, `title`, `frames`, `hero`, `events` and `render(canvas, frame)`. Rendering synchronously resets the target's pixels and drawing state, scales the 960 × 540 stage to its backing dimensions and returns the displayed zero-based frame number. Omit the frame for the hero. Integer frames wrap in either direction, so `-1` selects the last. Use a separate canvas for persistent overlays.

Study clips also expose `note`, `fault` and `fix` as text. Compare a mistake with its correction by calling `clip.render(canvas, clip.hero, { fault: true })` and then `clip.render(canvas)`. Pass `params` keyed by each control's `id`. Each render starts from the control's `value`. The `min` and `max` are inclusive, and `step` is guidance for a slider. Labels and units are available on each control.

An unknown direction rejects the loader promise with `RangeError`. An invalid frame, canvas size, control ID or value throws `RangeError` before painting. An unavailable 2D context, unknown option or invalid fault switch throws `TypeError`. Import failures propagate from the browser. Only the named exports and their public types are entry points. Treat the layout of generated modules as internal.

## Build from source

From the [source tree](https://github.com/rezics/art-direction/tree/v1.0.0), run `node packages/browser/build.mjs` with Node 22.2+ and npm. This reads the catalogue, wraps copies of the original brushes and films in isolated ES modules and writes `out/toolkit/rezics-art-direction-1.0.0.tgz` using offline `npm pack`. It never publishes.

For the integration check run `npm ci` at the repository root and `node packages/browser/test.mjs`. Set `CHROME_PATH` for a custom browser executable. Add `--tsc /path/to/typescript/lib/tsc.js` to compile a strict TypeScript caller and check declarations against every installed brush. These tools are used only to test the packed release.

[AGPL-3.0-only](https://github.com/rezics/art-direction/blob/v1.0.0/LICENSE) · [Corresponding source](https://github.com/rezics/art-direction/tree/v1.0.0)
