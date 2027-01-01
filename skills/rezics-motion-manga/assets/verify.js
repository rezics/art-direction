// SPDX-License-Identifier: AGPL-3.0-only
globalThis.verifyBrush = () => {
  const { box, split, page, key, expose } = globalThis.RezicsManga;
  const assert = (test, message) => {
    if (!test) throw Error(message);
  };
  const board = box(0, 0, 128, 128);
  const [left, right] = split(board, [100, 0], [4, 128], 10);
  const distance = ([x, y]) => 0.8 * (100 - x) - 0.6 * y;
  for (const [shape, sign] of [
    [left, 1],
    [right, -1],
  ]) {
    const edges = shape.map((p) => sign * distance(p));
    assert(
      edges.filter((v) => Math.abs(v - 5) < 1e-6).length === 2 && Math.min(...edges) > 4.999,
      'Both ends of the sloped gutter should stay five units from its centre.',
    );
  }
  assert(!split(board, [180, 0], [180, 1])[1].length, 'An offstage panel should disappear.');
  const keys = [
    [0, 0],
    [8, 16, 'hold'],
    [16, 4, 'linear'],
  ];
  assert(
    key(7, keys) === 0 && key(8, keys) === 16 && key(12, keys) === 10,
    'The hold must release exactly on the drawing change.',
  );
  assert(expose(-1, 3) === -3 && expose(4, 3, 2) === 2, 'Exposure timing slipped at the origin.');

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const m = page(ctx, { ink: '#000', paper: '#fff', pitch: 8 });
  const reset = () => m.fill(board, m.paper);
  const gray = (x, y) => ctx.getImageData(x, y, 1, 1).data[0];
  const pixels = () => ctx.getImageData(0, 0, 128, 128).data;
  reset();
  m.panel(
    left,
    () => {
      m.fill(board);
      ctx.translate(30, 10);
    },
    { rule: 0 },
  );
  assert(
    gray(12, 55) === 0 && gray(100, 55) === 255 && ctx.getTransform().e === 0,
    'A panel leaked through its clipping boundary or changed the page transform.',
  );
  reset();
  m.pen([
    [8, 64, 0],
    [64, 64, 20],
    [120, 64, 0],
  ]);
  assert(gray(64, 56) < 20 && gray(15, 56) > 245, 'The pen lost the pressure change between tip and belly.');
  reset();
  m.tone(board, 0.28);
  const a = pixels();
  reset();
  m.camera({ cx: 64, cy: 64, x: 18, y: 54, zoom: 2, angle: 0.19 }, () => m.tone(box(-200, -200, 480, 480), 0.28));
  const mean = a.reduce((sum, v, i) => sum + (i % 4 ? 0 : 1 - v / 255), 0) / (128 * 128);
  assert(
    Math.abs(mean - 0.28) < 0.035 && pixels().every((v, i) => a[i] === v),
    'The screen should hold its coverage and page phase under the camera.',
  );
  reset();
  m.rays([64, 64], { inner: 30, outer: 82, width: 6, count: 110, seed: 9 });
  const rays = pixels();
  assert(
    rays.some((v) => v < 40),
    'No focus lines were painted.',
  );
  for (let x = 0; x < 128; x++)
    for (let y = 0; y < 128; y++) {
      if (Math.hypot(x - 64, y - 64) < 28)
        assert(rays[4 * (128 * y + x)] === 255, 'A focus line crossed the protected centre.');
    }
  reset();
  m.streaks([0, 0, 128, 128], { travel: -31, seed: 23 });
  const pass = pixels();
  reset();
  m.streaks([0, 0, 128, 128], { travel: 97, seed: 23 });
  assert(
    pass.some((v) => v === 0) && pixels().every((v, i) => v === pass[i]),
    'Speed strokes jumped at their loop seam.',
  );
};
