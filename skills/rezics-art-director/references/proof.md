# The mitten test

![Three trials, edge detail and thumbnail comparison](../assets/mitten.png)

The top row shows cut paper, cel animation and Risograph at frame 30 of the same scene. Keep the lifted paper edge. Borrow the smallest useful part of the cel treatment where two cream shapes meet.

The second row compares the untreated edge with one and two tapered arcs at the original drawing scale. The third repeats those choices at 240 pixels wide. One arc is enough to separate the mitten from the muzzle without tracing the wrist. The decision and shot examples use the middle column of the last two rows. The image is indexed for distribution. Take production colours from the brush inputs.

## Rebuild the reference

This optional publisher recipe uses the source checkout and its existing offline rendering environment. The skill's commands work with Node alone. At the source root, create a fresh `.temp/director` directory and run the block with `node --input-type=module` on standard input. It draws the original `studio/kitten.js` scene through the installed brushes, changing only the visible edge of the raised mitten. The scene's own transform places the extra stroke. No production files change.

```js
import { launch, stage } from './tools/capture.mjs';
import { writeFileSync } from 'node:fs';
const browser = await launch();
try {
  const page = await stage(browser, ['kitten']);
  const png = await page.evaluate(() => {
    const canvas = (width, height) => Object.assign(document.createElement('canvas'), {width, height});
    const sheet = canvas(726, 399);
    const g = sheet.getContext('2d');
    g.fillStyle = '#fff3cf';
    g.fillRect(0, 0, sheet.width, sheet.height);
    g.imageSmoothingQuality = 'high';
    const scene = RezicsStage.scenes.kitten;
    const paint = scene.paint;
    let count = 0;
    scene.paint = (d, time, pose) => {
      const cut = d.sheet;
      d.sheet = (ink, shape, ...args) => {
        cut(ink, shape, ...args);
        if (!d.paper || !String(shape).startsWith('M-43 17')) return;
        const arc = points => RezicsCel.stroke(d.ctx, points, d.color('ink'), 2.5);
        if (count > 0) arc([[5,-42],[22,-48],[34,-44],[40,-29]]);
        if (count > 1) arc([[-29,-35],[-21,-46],[-10,-49],[5,-42]]);
      };
      paint(d, time, pose);
    };
    const draw = style => {
      const c = canvas(960, 540);
      RezicsStage.create(c, style).paint('kitten', 30);
      return c;
    };
    ['paper', 'cel', 'riso'].forEach((style, i) => g.drawImage(draw(style), 243*i, 0, 240, 135));
    for (count = 0; count < 3; ++count) {
      const c = draw('paper');
      g.drawImage(c, 270, 234, 240, 123, 243*count, 138, 240, 123);
      g.drawImage(c, 243*count, 264, 240, 135);
    }
    return sheet.toDataURL().split(',')[1];
  });
  writeFileSync('.temp/director/mitten.png', Buffer.from(png, 'base64'));
} finally {
  await browser.close();
}
```

For the compact indexed copy, the publisher used `magick .temp/director/mitten.png +dither -colors 256 -strip PNG8:.temp/director/mitten8.png`. Keep the full-colour render for close inspection.
