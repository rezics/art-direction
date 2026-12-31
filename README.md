# REZICS Art Direction

**Drawing tools, motion studies and reproducible art direction for people and coding agents.**

A kitten raises a paw. The toy tips and rolls back. Hold that action constant and four different decisions become visible. Where do the pixels break? How high is the paw above the page? Which pose gets held? Where does the blue plate end?

![The same kitten in pixel art, cut paper, cel animation and a two-ink print](gallery/compare/kitten-all.webp)

[Project plan](docs/plan.md) · [Direction catalogue](directions.json) · [Releases](https://github.com/rezics/art-direction/releases) · [AGPL-3.0-only](LICENSE)

## 16 · Cel animation

[Download the standalone Skill](https://github.com/rezics/art-direction/releases/download/v0.1.0-cel.1/rezics-cel-animation.zip) · [Watch the three studies](https://github.com/rezics/art-direction/releases/download/v0.1.0-cel.1/cel-animation.mp4) · [Watch the independent wind study](https://github.com/rezics/art-direction/releases/download/v0.1.0-cel.1/cel-wind.mp4)

![Last inning, Right of way and Harbor patrol](gallery/compare/cel-animation.webp)

Unzip and open `rezics-cel-animation/playground.html` locally. Select a shot, choose **Show fault** and drag the wipe over the same frame. For an agent, place the entire folder inside a skills directory. Read [the Skill](skills/rezics-cel-animation/SKILL.md) or [the brush reference](skills/rezics-cel-animation/references/brush.md) to draw another subject.

This first preview includes 404 frames of original studies and [144 frames of independent transfer](benchmarks/wind/cel.js). All are silent and play at 24 fps.

## A small experiment

Compare the [moment of contact](gallery/compare/pinball-all.webp) on the pinball table with [a train crossing the bay](gallery/compare/coast-all.webp). One shot lives on a swing and a collision. The other needs depth, a fixed horizon and enough room for the train to enter the picture. An art direction has to work in both.

Each direction will pair an installable Skill and an executable brush with three short films and editable counterexamples. The release plan includes an offline playground, a director for choosing between media, original Blender scenes and a way to bring three-dimensional movement back into drawings.

The work here starts with original procedural artwork. See [the project plan](docs/plan.md) for the scope and acceptance tests of each release.
