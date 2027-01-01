# {{name}} · an editable shot

Open `index.html` directly. Step with the arrow keys, jump to a cue or export a full-size PNG. The preview starts on the hero pose. Use **Brush studies** to inspect the three original exercises.

## Make it your own

Start by changing one thing in [scene.js](scene.js). Reload `index.html` to see the new drawing. This file begins as the complete wind example. You can also replace it entirely with a new action. The page loads [{{global}}]({{folder}}/assets/{{id}}.js) first. The [Skill]({{folder}}/SKILL.md) links to its drawing methods.

Expose one object on `globalThis.RezicsTransfer`. Give it a `title`, a positive integer `frames`, the still frame `hero`, optional cue numbers in `events` and a synchronous `paint(ctx, frame)` function. Frames start at 0. Paint the entire scene in logical units from (0, 0) through (960, 540). The host sets the scale. Draw from the requested frame so that jumping backwards works. The playback rate is 24 fps.

A simple starting point for a different subject follows. It puts a landing on frame 24. Replace the ball and floor with marks from the selected brush.

```js
globalThis.RezicsTransfer = {
  title: 'One bounce',
  frames: 48,
  hero: 24,
  events: [0, 24, 40],
  paint(ctx, frame) {
    const t = Math.abs(frame - 24) / 24;
    const y = 412 - 328 * (2 * t - t * t);
    ctx.fillStyle = '#f8f6ee';
    ctx.fillRect(0, 0, 960, 540);
    ctx.fillStyle = '#192629';
    ctx.fillRect(95, 450, 770, 3);
    ctx.fillStyle = '#b8391e';
    ctx.beginPath();
    ctx.arc(480, y, 38, 0, 2 * Math.PI);
    ctx.fill();
  },
};
```

## Export

Run the commands from the extracted [Art Direction v{{version}}]({{source}}) source or offline edition. Install the [render prerequisites]({{source}}/docs/production.md#render-a-movie) first. Replace the project path with this directory. Use only trusted project code.

```sh
npm run study -- --project /path/to/shot --output out/film
npm run study -- --project /path/to/shot --frame 24 --output out/film
```

These commands load this project's copy of the brush and `scene.js`. Files under `out/film` with matching names are replaced. Keep one output directory per edit.

[Original source]({{source}}/benchmarks/wind/{{id}}.js) · [AGPL-3.0-only](LICENSE)
