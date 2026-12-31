// SPDX-License-Identifier: AGPL-3.0-only
globalThis.verifyBrush = () => {
  const { create, registration } = globalThis.RezicsRiso;
  const assert = (ok, why) => {
    if (!ok) throw Error('Risograph — ' + why);
  };
  const rect = (x, y, w, h) => {
    const path = new Path2D();
    path.rect(x, y, w, h);
    return path;
  };
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 64;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const press = create(96, 64, { colors: ['#ff4000', '#2080ff'], stock: '#ffffff' });
  const still = {
    offsets: [
      [0, 0],
      [0, 0],
    ],
  };
  const sample = (x, y, rgb, why) => {
    const actual = ctx.getImageData(x, y, 1, 1).data;
    assert(actual[3] === 255 && rgb.every((v, i) => Math.abs(actual[i] - v) <= 1), why);
  };
  const first = [255, 64, 0],
    second = [32, 128, 255],
    stock = [255, 255, 255];
  press.run(({ fill, stroke, ctx: g, color }) => {
    fill(rect(0, 0, 64, 64), [1, 0]);
    fill(rect(32, 0, 64, 64), [null, 1]);
    fill(rect(46, 0, 12, 64), [0, 1]);
    stroke(rect(8, 8, 76, 48), [0, 0], 4);
    registration(g, 90, 58, 4, color);
  });
  ctx.scale(2, 2);
  press.print(ctx, still);
  assert(ctx.getTransform().a === 2, 'Printing changed the destination transform');
  sample(18, 18, first, 'Warm plate is missing');
  sample(40, 18, [32, 32, 0], 'A null on the first plate must preserve it for multiply');
  sample(50, 18, second, 'Zero coverage must remove the earlier warm ink');
  sample(40, 8, stock, 'A two-plate knockout stroke should expose the paper');
  press.print(ctx, { ...still, only: 0 });
  sample(40, 18, first, 'Plate inspection must hide the other pass');
  sample(50, 18, stock, 'Knockout must survive plate inspection');
  press.print(ctx, {
    only: 1,
    offsets: [
      [0, 0],
      [6, 0],
    ],
  });
  sample(35, 18, stock, 'Offset ignored or applied in logical units');
  sample(40, 18, second, 'Offset damaged the second plate');
  press.print(ctx, { ...still, reveal: [0.5, 0], angle: 25 });
  sample(43, 12, stock, 'The angled leading edge exposed the upper strip early');
  sample(43, 48, first, 'The angled leading edge lost the lower strip');
  press.print(ctx, still);
  sample(40, 18, [32, 32, 0], 'Printing a proof mutated the stored separations');
  press.run(() => {});
  press.print(ctx, still);
  sample(40, 18, stock, 'A new run must start on clean masters');

  for (const ratio of [1, 2, 4]) {
    const side = 48 * ratio;
    const screen = create(side, side, {
      colors: ['#000000', '#ffffff'],
      pixelRatio: ratio,
      pitch: 8,
      angles: [0, 45],
    });
    const pixels = (moved, coverage, options) => {
      screen.run(({ ctx: g, ink, index }) => {
        if (index) return;
        if (moved) {
          g.translate(21, 18);
          g.rotate(0.65);
          g.transform(-1.7, 0.3, 0, 1.25, 0, 0);
        }
        g.fillStyle = ink(coverage, options);
        g.fillRect(-150, -150, 300, 300);
      });
      return screen.plates[0].ctx.getImageData(0, 0, side, side).data;
    };
    const difference = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length;
    const original = pixels(false, 0.35);
    const area = 1 - original.reduce((sum, v, i) => (i % 4 === 0 ? sum + v : sum), 0) / (side * side * 255);
    assert(Math.abs(area - 0.35) < 0.025, 'Requested coverage did not survive sampling');
    const center = 4 * ratio;
    const dot = (x) => original[(center * side + x) * 4];
    assert(
      dot(center) < 15 && dot(2 * center) > 240 && dot(3 * center) < 15,
      'The dot pitch must follow sheet units at ' + ratio + '×',
    );
    const opts = { angle: 23, phase: [2.25, -1.5] };
    const fixed = pixels(false, 0.35, opts);
    assert(
      difference(fixed, pixels(true, 0.35, opts)) < 0.5,
      'Moving, mirroring or skewing a subject changed the screen at ' + ratio + '×',
    );
    assert(
      difference(fixed, pixels(true, 0.35, { ...opts, anchor: 'object' })) > 15,
      'An explicitly local screen should follow its subject',
    );
    const light = pixels(false, 0.48),
      heavy = pixels(false, 0.52);
    assert(
      light.every((v, i) => v >= heavy[i] - 1),
      'Dots inverted while crossing half coverage',
    );
  }
};
