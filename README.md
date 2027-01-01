# REZICS Art Direction

**21 drawing directions, 63 motion studies and 21 new takes on the same six-second brief.**

[Open the gallery](https://rezics.github.io/art-direction/) · [Compare the same shot](https://rezics.github.io/art-direction/gallery/compare.html) · [Download an edition](https://github.com/rezics/art-direction/releases) · [AGPL-3.0-only](LICENSE)

![A kitten reaches for a toy in four media](gallery/compare/kitten-all.webp)

A kitten raises a paw. The toy tips and rolls back. Hold that action constant and four different decisions become visible. Where do the pixels break? How high is the paw above the paper? Which pose gets held? Where does the blue plate end?

[Watch One Gust](https://github.com/rezics/art-direction/releases/download/v1.0.0/one-gust.mp4) to see the same gust of wind drawn twenty-one ways in 42 seconds. Or [choose any two drawings and scrub them together](https://rezics.github.io/art-direction/gallery/compare.html#wind?pair=cel,manga&frame=60).

[![A red umbrella in cel, dry ink, manga, gouache, woodblock and embroidery](gallery/compare/one-gust.webp)](https://rezics.github.io/art-direction/gallery/compare.html#wind)

## Choose a medium

[Try a brief](https://rezics.github.io/art-direction/gallery/director.html) to shortlist two or three directions. Change the movement, amount of text or effort and inspect the changed recommendations. [Art Director](skills/rezics-art-director/SKILL.md) can plan trials for an agent, record a visual decision and check continuity across later shots.

From an extracted edition or checkout, use Node.js to install only the packs you choose. This command refuses to replace an existing installation.

```sh
node tools/install.mjs --list
node tools/install.mjs --dest "$HOME/.agents/skills" rezics-art-director paper cel
```

## Draw something new

1. Open [the gallery](https://rezics.github.io/art-direction/) or download and extract an offline edition. No server is needed. Each direction includes three original shots. Select **Show fault**, scrub the timeline, then move the comparison line.
2. To use a Skill, extract its ZIP into your agent's skills directory. Keep the whole named folder. For example, open [Cel animation](skills/rezics-cel-animation/SKILL.md), try a prompt and inspect the first contact drawing before approving a longer sequence.
3. To use a brush in your own project, open the folder's `assets` directory. Its browser script has no runtime dependencies. The linked technical reference in each Skill includes a worked example.

> Use $rezics-cel-animation to draw a bicycle courier slamming on the brakes. Keep the frame wide enough to see both wheels. Let the scarf settle after the stop. Show me the two poses on either side of contact.

![Three cel animation shots](gallery/compare/cel-animation.webp)

## Make a first cut

[Download 21 editable shots](https://github.com/rezics/art-direction/releases/download/v1.0.0/editable-shots.zip). Open the folder of your choice, play `index.html` and change `scene.js`. Each project includes a local brush, a Skill and a short editing guide. To start just one project from the source tree and export a movie, use the [production guide](docs/production.md#make-an-editable-shot).

```sh
node tools/new-shot.mjs --style cel --out out/first-take
npm ci
npm run study -- --project out/first-take --output out/cuts
```

## Import a brush

[Download the browser package](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-art-direction-1.0.0.tgz) and install the local file with `npm install ./rezics-art-direction-1.0.0.tgz`. The package contains ES modules, TypeScript declarations, three studies per direction and one transfer film per direction. Start with [Three exposures](packages/browser/README.md), a small working example that puts three poses on one sheet.

```js
import { loadWind } from '@rezics/art-direction';

const wind = await loadWind('cel');
const canvas = document.querySelector('canvas'); // Use a dedicated 960 × 540 canvas.
wind.render(canvas, wind.hero);
```

## Editions

<!-- directions -->

| No. | Direction | Try it |
| --- | --- | --- |
| 01 | [Pixel art](skills/rezics-pixel-art/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-pixel-art/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-pixel-art.zip) |
| 02 | [Editorial typography](skills/rezics-editorial/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-editorial/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-editorial.zip) |
| 03 | [Constellations of type](skills/rezics-constellations/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-constellations/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-constellations.zip) |
| 04 | [Railway lithograph](skills/rezics-lithograph/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-lithograph/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-lithograph.zip) |
| 05 | [Swiss grid](skills/rezics-swiss-grid/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-swiss-grid/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-swiss-grid.zip) |
| 06 | [Technical drawing](skills/rezics-technical-drawing/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-technical-drawing/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-technical-drawing.zip) |
| 07 | [Cut paper](skills/rezics-cut-paper/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-cut-paper/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-cut-paper.zip) |
| 08 | [Painted wood](skills/rezics-painted-wood/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-painted-wood/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-painted-wood.zip) |
| 09 | [Embroidered patch](skills/rezics-embroidery/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-embroidery/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-embroidery.zip) |
| 10 | [Ink landscape](skills/rezics-ink-landscape/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-ink-landscape/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-ink-landscape.zip) |
| 11 | [Graphite](skills/rezics-graphite/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-graphite/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-graphite.zip) |
| 12 | [Colour woodblock](skills/rezics-woodblock/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-woodblock/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-woodblock.zip) |
| 13 | [Risograph](skills/rezics-risograph/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-risograph/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-risograph.zip) |
| 14 | [Linocut](skills/rezics-linocut/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-linocut/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-linocut.zip) |
| 15 | [Printed ephemera](skills/rezics-ephemera/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-ephemera/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-ephemera.zip) |
| 16 | [Cel animation](skills/rezics-cel-animation/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-cel-animation/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-cel-animation.zip) |
| 17 | [Silhouette theatre](skills/rezics-silhouette/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-silhouette/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-silhouette.zip) |
| 18 | [Axonometric miniature](skills/rezics-axonometric/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-axonometric/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-axonometric.zip) |
| 19 | [Dry ink animation](skills/rezics-dry-ink/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-dry-ink/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-dry-ink.zip) |
| 20 | [Gouache backgrounds](skills/rezics-gouache/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-gouache/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-gouache.zip) |
| 21 | [Motion manga](skills/rezics-motion-manga/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/rezics-motion-manga/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v1.0.0/rezics-motion-manga.zip) |

<!-- /directions -->

## Build in Blender

[Watch the finch, moth and station](https://rezics.github.io/art-direction/gallery/models.html) and scrub the actual Cycles renders. Each [editable project](https://github.com/rezics/art-direction/releases/tag/v0.6.0) includes the builder and the keyed scene. Use the [production commands](docs/production.md#rebuild-a-model) to rebuild the geometry, change a light or export another frame.

On [the print bench](https://rezics.github.io/art-direction/gallery/press.html), follow the same crane through cel, ink, graphite, woodblock and silhouette. Slide across the centre of the wing in motion. Switch to the depth, lighting or motion view to see which information can survive a change of medium. [Print your own Blender scene](packages/blender/README.md) or [download the editable crane and PNG sequences](https://github.com/rezics/art-direction/releases/tag/v0.7.0).

## Check that it transfers

The [pinball table](gallery/compare/pinball-all.webp) lives on a swing and a collision. The [coastal crossing](gallery/compare/coast-all.webp) needs a fixed horizon and room for a train to enter. Then we withheld the original scenes and gave different makers [one six-second wind brief](benchmarks/README.md). Open [the same umbrella in different media](https://rezics.github.io/art-direction/gallery/compare.html#wind).

## Full editions

[Offline gallery and source](https://github.com/rezics/art-direction/releases/download/v1.0.0/art-direction-1.0.0-offline.zip) · [63 motion studies](https://github.com/rezics/art-direction/releases/download/v1.0.0/studies-63.zip) · [21 wind films](https://github.com/rezics/art-direction/releases/download/v1.0.0/wind-21.zip) · [Release checks and limits](docs/verification.md)

[Render a movie or make a proof sheet](docs/production.md) · [Roadmap and craft criteria](docs/plan.md) · [Changes](CHANGELOG.md) · [Provenance](docs/production.md#provenance)
