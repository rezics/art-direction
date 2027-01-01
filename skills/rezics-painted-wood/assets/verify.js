// SPDX-License-Identifier: AGPL-3.0-only
globalThis.verifyBrush = () => {
  const W = globalThis.RezicsWood;
  const check = (test, why) => {
    if (!test) throw new Error(why);
  };
  const close = (a, b) => Math.abs(a - b) < 1e-8;

  const start = W.hop(2, 2, 10, -24, 8),
    top = W.hop(6, 2, 10, -24, 8),
    land = W.hop(10, 2, 10, -24, 8);
  check(
    start.x === 0 && start.y === 0 && land.x === -24 && land.y === 0,
    'A hop must start and land on its baseline',
  );
  check(
    top.x === -12 && top.y === -8 && W.hop(4, 2, 10, -24, 8).y === -6,
    'The bird must follow a parabola with its apex halfway across',
  );

  for (const a of [-0.42, 0, 0.63, 2.4]) {
    const { dx, contactX: x, contactY: y } = W.roll(a, 171);
    check(
      close(171 * a, dx) &&
        close(x * Math.cos(a) - y * Math.sin(a), 0) &&
        close(y * Math.cos(a) + x * Math.sin(a), 171),
      'Runner contact slipped off the floor',
    );
    const pin = W.crank(a, 23, 96);
    check(
      close(Math.hypot(pin.x, pin.y), 23) &&
        close(Math.hypot(pin.x, pin.y - pin.slider), 96) &&
        pin.slider < pin.y,
      'The rod changed length or the slider crossed its pin',
    );
  }
  let rejected = false;
  try {
    W.crank(0, 20, 12);
  } catch (error) {
    rejected = error instanceof RangeError;
  }
  check(rejected, 'An unreachable crank must fail before drawing');

  const canvas = document.createElement('canvas');
  canvas.width = 110;
  canvas.height = 100;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const b = W.bench(ctx);
  const ring = W.oval(0, 0, 33);
  ring.addPath(W.oval(0, 0, 11));
  const sample = () => {
    ctx.clearRect(0, 0, 110, 100);
    b.pose(50, 50, 0.1, () => {
      b.panel(ring, [-33, -33, 66, 66], '#179699', { depth: 4, seed: 7 }, () => {
        b.spot(0, 0, 80, 80, '#bf4728');
      });
    });
    check(ctx.getTransform().isIdentity, 'A joint leaked its transform');
    const pixel = (x, y) => ctx.getImageData(x, y, 1, 1).data;
    check(pixel(50, 50)[3] === 0 && pixel(4, 2)[3] === 0, 'A daub crossed the bore or outer cut');
    const paint = pixel(70, 50);
    check(paint[3] === 255 && paint[0] > paint[1], 'The pigment was lost on the solid board');
    return ctx.getImageData(0, 0, 110, 100).data;
  };
  const first = sample();
  b.bead(35, 40, 22, 17, '#512414', { seed: 2 });
  const second = sample();
  check(
    first.every((v, i) => v === second[i]),
    'Seeking changed the wood grain',
  );
};
