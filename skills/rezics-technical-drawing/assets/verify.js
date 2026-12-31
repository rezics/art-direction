// SPDX-License-Identifier: AGPL-3.0-only
globalThis.verifyBrush = () => {
  const { span, project, plate } = RezicsBlueprint;
  const ok = (condition, msg) => {
    if (!condition) throw Error(msg);
  };
  const { p, q, length } = span([2, 3], [32, 43], 10);
  ok(
    length === 50 && p[0] === -6 && p[1] === 9 && q[0] === 24 && q[1] === 49,
    'Aligned witnesses must be perpendicular to the actual diagonal',
  );
  const side = span([80, 15], [30, 40], -15, 'x');
  ok(
    side.length === 50 && side.p[1] === side.q[1] && side.q[0] === 30,
    'Horizontal projections must retain reversed endpoints and omit depth',
  );
  const point = project({ origin: [6, 12], azimuth: 0, elevation: 0, scale: 2 });
  ok(
    point([3, 41, 5]).join() === point([3, -12, 5]).join() && point([3, 41, 5]).join() === '12,2',
    'Orthographic front views cannot change size with depth',
  );
  const canvas = document.createElement('canvas');
  canvas.width = 200;
  canvas.height = 150;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const d = plate(ctx, { scale: 2 });
  const alpha = (x, y) => ctx.getImageData(x, y, 1, 1).data[3];
  d.hatch(d.rectData(10, 10, 80, 80) + d.ovalData([50, 50], 15), [0, 0, 100, 100], {
    angle: 0,
    pitch: 5,
    width: 2,
  });
  ok(
    alpha(15, 50) > 160 && !alpha(50, 50) && !alpha(4, 50),
    'Section hatching must respect the void and the outside boundary',
  );
  d.line([10, 100], [190, 100], { reveal: 0.5, width: 3 });
  ok(alpha(90, 100) > 160 && !alpha(110, 100), 'A half trace must stop halfway along the pen path');
  ok(
    d.dimension([20, 100], [180, 100], 24) === 80 && alpha(21, 124) > 0,
    'Dimensions must share model scale and land at the projected witness',
  );
};
