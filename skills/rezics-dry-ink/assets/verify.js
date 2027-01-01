// SPDX-License-Identifier: AGPL-3.0-only
globalThis.verifyBrush = () => {
  const { rail, planes, band, stroke, drag, expose, key, mount } = globalThis.RezicsDryInk;
  const check = (ok, reason) => {
    if (!ok) throw Error('Dry ink · ' + reason);
  };
  const line = rail([
    [5, 37],
    [6, 37],
    [6, 37],
    [205, 37],
  ]);
  check(
    Math.abs(line.at(0.5, 9)[0] - 105) < 1e-6 && line.at(0.5, 9)[1] === 46,
    'A brush gap moved when an uneven knot was added',
  );
  check(
    rail([
      [10, 8],
      [10, 8],
    ]).at(0.7)[1] === 8,
    'A stopped tip lost its place',
  );
  const paper = document.createElement('canvas');
  paper.width = 210;
  paper.height = 80;
  const ctx = paper.getContext('2d', { willReadFrequently: true });
  const alpha = (x, y) => ctx.getImageData(x, y, 1, 1).data[3];
  const pixels = () => ctx.getImageData(0, 0, 210, 80).data;
  const clear = () => ctx.clearRect(0, 0, 210, 80);
  const print = (seed) =>
    stroke(ctx, line, {
      dry: 0.68,
      width: 20,
      seed,
      pressure: 1,
      spans: [
        [0, 0.36],
        [0.64, 1],
      ],
    });
  print(982);
  const first = pixels();
  check(
    alpha(34, 37) > 200 && alpha(176, 37) > 200 && alpha(100, 37) === 0,
    'The intended missing contour closed or a contact disappeared',
  );
  clear();
  print(983);
  check(
    pixels().some((p, i) => first[i] !== p),
    'Individual fibres did not respond to the seed',
  );
  clear();
  print(982);
  check(
    pixels().every((p, i) => first[i] === p),
    'A stroke changed when revisited',
  );
  clear();
  planes(ctx, 'M10 10H40V40H10Z', '#111', [['#fff', 'M35 0H90V90H35Z']]);
  check(
    alpha(50, 25) === 0 && ctx.getImageData(36, 25, 1, 1).data[0] === 255,
    'A shadow escaped or missed its silhouette',
  );
  band(ctx, line, { width: 12, pressure: [0, 1, 0], offset: 15 });
  check(alpha(105, 56) > 240 && alpha(195, 56) === 0, 'The shadow band lost its pressure or offset');
  clear();
  drag(
    ctx,
    [
      [100, 12],
      [100, 68],
    ],
    { width: 12, spread: 20 },
  );
  check(alpha(100, 47) > 0 && alpha(20, 47) === 0, 'Trailing cuts missed their path');
  const clock = { step: 3, loop: 32, ones: [[5, 7]], holds: [[13, 18]] };
  check(
    [4, 5, 6, 7, 8, 12, 13, 14, 18, 19, 20, -1].map((i) => expose(i, clock)).join() ===
      '3,5,6,7,8,11,13,13,13,19,19,31',
    'Contact leaked into the next exposure',
  );
  const pose = [
    [0, [22, 12]],
    [13, [100, 52]],
    [30, [152, 0]],
  ];
  for (let i = 13; i <= 18; i++) {
    const grip = mount(key(expose(i, clock), pose), [4, 6], 0.27 * i, [2, -1]);
    const p = grip.point([4, 6]),
      q = grip.point([6, 8]);
    check(p[0] === 100 && p[1] === 52, 'The registered grip slipped during its hold');
    grip.draw(ctx, (c) => {
      const actual = c.getTransform().transformPoint(new DOMPoint(6, 8));
      check(Math.hypot(q[0] - actual.x, q[1] - actual.y) < 0.001, 'A rope anchor diverged from its drawing');
    });
  }
};
