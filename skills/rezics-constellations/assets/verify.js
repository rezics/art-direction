// SPDX-License-Identifier: AGPL-3.0-only
globalThis.verifyBrush = () => {
  const C = RezicsConstellations;
  const ok = (condition, msg) => {
    if (!condition) throw Error(msg);
  };
  const canvas = document.createElement('canvas');
  canvas.width = 200;
  canvas.height = 100;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const path = C.route([0, 0], [30, 0], [30, 0], [30, 40]);
  ok(
    path.length === 70 && path.at(35).y === 5 && path.at(-5, true).y === 35,
    'Distances must follow the route through corners, repeated points and the seam',
  );
  const circle = C.curve((t) => [20 * Math.cos(t * 2 * Math.PI), 20 * Math.sin(t * 2 * Math.PI)]);
  ok(Math.abs(circle.length - 40 * Math.PI) < 0.05, 'A circular path must preserve its circumference');
  const letters = C.along(ctx, C.route([0, 40], [180, 40]), 'WiWi', { fit: true });
  ok(
    letters.length === 4 && letters[0].x > 180 - letters[3].x && letters[2].angle === 0,
    'Advances must accommodate wide letters',
  );
  const mask = ctx.createImageData(30, 20);
  mask.data[4 * (5 * 30 + 15) + 3] = 128;
  const dots = C.sample(mask, 'A', { step: 10, scale: 2, origin: [4, 5] });
  ok(
    dots.length === 1 && dots[0].x === 34 && dots[0].y === 15 && dots[0].alpha === 128 / 255,
    'Transparent cells must vanish and mask coverage must reach the glyph',
  );
  const pairs = C.correspond(letters, dots);
  const ends = (p) => C.transit(pairs, p).filter((g) => g.alpha);
  ok(
    ends(0).length === letters.length && ends(1).length === 1 && ends(1)[0] === dots[0],
    'Changing populations cannot duplicate visible endpoint letters',
  );
  const opposite = C.transit(
    [
      [
        { ...dots[0], angle: 3 },
        { ...dots[0], angle: -3 },
      ],
    ],
    0.5,
    { stagger: 0 },
  );
  ok(Math.abs(opposite[0].angle - Math.PI) < 0.00001, 'Turns must take the short arc');
  const projected = C.project(dots[0], (x, y) => [x * 0.5, y + x * 0.25]);
  ok(
    projected.x === 17 && projected.basis.join() === '0.5,0.25,0,1',
    'Folding the field must carry each glyph basis along with its center',
  );
  ctx.translate(4, 1);
  ctx.globalAlpha = 0.5;
  C.draw(ctx, letters);
  const painted = ctx.getImageData(0, 0, 200, 100).data;
  ok(
    painted.some((x, i) => i % 4 === 3 && x > 32) && ctx.getTransform().e === 4 && ctx.globalAlpha === 0.5,
    'Rendering must paint type and preserve the camera and opacity',
  );
};
