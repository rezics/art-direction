// SPDX-License-Identifier: AGPL-3.0-only
globalThis.verifyBrush = () => {
  const { camera, view, fit, rect, ring } = globalThis.RezicsAxonometric;
  function expect(ok, message) {
    if (!ok) throw Error('Axonometric • ' + message);
  }
  function close(actual, expected, message) {
    expect(
      actual.every((x, i) => Math.abs(x - expected[i]) < 1e-7),
      message,
    );
  }
  // Invert a pick on a raised deck, then check equal distances at two depths.
  const eye = camera({ heading: 33, tilt: 29, unit: 13, origin: [83, 76] });
  const point = [2.3, -1.7, 1.1];
  close(eye.ground(eye.project(point), 1.1), point, 'A raised pick missed its deck');
  const delta = (a, b) => a.map((x, i) => x - b[i]);
  close(
    delta(eye.project([8, 2, 2]), eye.project([6, 1, 1])),
    delta(eye.project([2, 1, 1]), eye.project([0, 0, 0])),
    'Parallel beams have different projected lengths',
  );
  expect(eye.depth([1, -2, 0]) > eye.depth([-1, 2, 0]), 'Nearer points need greater depth');
  const points = [
    [-10, -4, 0],
    [12, 2, -1],
    [-2, 5, 8],
    [3, -3, 1],
  ];
  const fitted = camera(fit(points, { heading: 42, tilt: 35 }, [17, 31, 211, 113]));
  for (const p of points) {
    const [x, y] = fitted.project(p);
    expect(x >= 16.999 && x <= 228.001 && y >= 30.999 && y <= 144.001, 'Fitted envelope clipped');
  }

  const canvas = document.createElement('canvas');
  canvas.width = 168;
  canvas.height = 152;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const v = view(ctx, { heading: 33, tilt: 29, unit: 13, origin: [83, 76] });
  const hinge = v.child([1, 2, 3], 90, 2).child([1, 0, 0], -90);
  close(hinge.world([1, 0, 1]), [3, 4, 5], 'Nested pivots drifted');
  const pixel = (p) => {
    const [x, y] = v.project(p);
    return Array.from(ctx.getImageData(Math.round(x), Math.round(y), 1, 1).data);
  };
  for (const plan of [rect(0, 0, 5, 4, 0.2), rect(0, 0, 5, 4, 0.2).reverse()]) {
    ctx.clearRect(0, 0, 168, 152);
    v.prism(plan, 0, 2, '#257faa', '#fffbe0');
    close(pixel([0, 0, 2]), [255, 251, 224, 255], 'The lid disappeared after a winding change');
    const front = pixel([0, -2, 1]),
      side = pixel([2.5, 0, 1]);
    expect(
      front[3] === 255 && side[3] === 255 && front[1] > side[1],
      'The two visible courses need separate, opaque face values',
    );
    expect(pixel([-3, 3, 3])[3] === 0, 'A hidden wall escaped the footprint');
  }
  ctx.clearRect(0, 0, 168, 152);
  v.loft(ring(0, 0, 2, 2), ring(0, 0, 0.9, 0.9), 0, 3, '#558866');
  expect(pixel([0, 0, 3])[3] === 255, 'A tapered cap failed to close');
  let rejected = false;
  try {
    v.loft(ring(0, 0, 2, 2, 6), ring(0, 0, 1, 1, 8), 0, 2, '#006688');
  } catch (e) {
    rejected = e instanceof RangeError;
  }
  expect(rejected, 'Mismatched ring samples produced a torn surface');
};
