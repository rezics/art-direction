// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  globalThis.verifyBrush = () => {
    const B = globalThis.RezicsCel;
    const check = (test, message) => {
      if (!test) throw Error(message);
    };
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const clear = () => ctx.clearRect(0, 0, 128, 128);
    const px = (x, y) => ctx.getImageData(x, y, 1, 1).data;
    const snapshot = () => ctx.getImageData(0, 0, 128, 128).data;
    const hasInk = () => snapshot().some((v) => v > 0);

    check(B.hold(9 / 24) === 8 / 24 && B.hold(10 / 24) === 10 / 24, 'Twos changed phase');
    const keys = [
      [0, 0, 9],
      [2, 5, 6],
      [9, 6, 2],
      [12, 6, 2],
      [13, -3, 9],
    ];
    for (let i = 1; i < keys.length; i++) {
      const a = keys[i - 1],
        b = keys[i];
      for (let f = a[0]; f <= b[0]; f += 0.125) {
        B.pose(f, keys).forEach((v, k) => {
          check((v - a[k + 1]) * (v - b[k + 1]) <= 0, 'Overshoot or drift on a held contact');
        });
      }
    }
    check(B.pose(2, keys)[0] === 5 && B.pose(50, keys)[0] === -3, 'Lost a key or final hold');

    B.paint(ctx, new Path2D('M20 20H100V100H20Z'), '#f00', {
      shade: new Path2D('M0 60H128V128H0Z'),
      shadeColor: '#00f',
      light: new Path2D('M0 75H128V90H0Z'),
      lightColor: '#0f0',
      line: 0,
    });
    check(
      px(28, 28)[0] === 255 && px(28, 68)[2] === 255 && px(28, 80)[1] === 255 && !px(10, 80)[3],
      'Shadow and light must stay clipped to the silhouette, in order',
    );
    clear();
    B.stroke(
      ctx,
      [
        [20, 90],
        [20, 10],
        [100, 10],
        [100, 90],
      ],
      '#f00',
      12,
    );
    check(
      px(60, 30)[3] && px(60, 34)[3] && !px(60, 42)[3] && !px(24, 88)[3],
      'Curved ink must swell across its normal and taper into the tip',
    );
    clear();

    const curve = (u, t) => [
      64 + (30 + 20 * u) * Math.cos(t * Math.PI),
      64 - (30 + 20 * u) * Math.sin(t * Math.PI),
    ];
    B.sweep(ctx, curve, { taper: 0 });
    check(
      px(64, 24)[3] === 255 && !px(64, 64)[3] && !px(64, 12)[3],
      'A swept edge crossed its pivot or missed the arc',
    );
    clear();
    B.wake(ctx, (u) => [35, 30 + u * 60], 60);
    B.impact(ctx, 64, 64, 0.25);
    B.spray(ctx, 40, 50, -0.01);
    check(!hasInk(), 'Motion ink appeared before launch, at rest or after expiry');

    B.spray(ctx, 64, 80, 0.5, { seed: 7, speed: 115, gravity: 120, size: 6 });
    const first = snapshot();
    check(hasInk(), 'No visible airborne particles');
    clear();
    B.spray(ctx, 64, 80, 0.2, { seed: 1, speed: 115, gravity: 120, size: 6 });
    clear();
    B.spray(ctx, 64, 80, 0.5, { seed: 7, speed: 115, gravity: 120, size: 6 });
    check(
      snapshot().every((x, i) => first[i] === x),
      'Particles changed when seeking backwards',
    );
    clear();
    B.spray(ctx, 64, 60, 0.5, { speed: 0, gravity: 140, floor: 65 });
    check(!hasInk(), 'Falling droplets survived below the waterline');
  };
})();
