// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  globalThis.verifyBrush = () => {
    const paper = globalThis.RezicsPaper;
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 96;
    const c = canvas.getContext('2d', { willReadFrequently: true });
    const check = (test, message) => {
      if (!test) throw Error('Cut paper — ' + message);
    };
    const pixel = (x, y) => c.getImageData(x, y, 1, 1).data;
    const alpha = (x, y) => pixel(x, y)[3];
    const reset = () => c.clearRect(0, 0, 128, 96);
    const box = (x, y, width, height) => {
      const path = new Path2D();
      path.rect(x, y, width, height);
      return path;
    };
    const flat = { texture: 0, thickness: 0, gap: 0 };
    const card = box(10, 10, 84, 65);
    const window = paper.pierce(card, box(24, 26, 42, 32));
    paper.cut(c, window, 'red', { ...flat, rule: 'evenodd' }, (ctx) => {
      ctx.fillStyle = 'blue';
      ctx.fillRect(0, 0, 128, 96);
      ctx.translate(12, 34);
    });
    check(
      !alpha(30, 42) && !alpha(3, 7) && pixel(16, 20)[2] === 255,
      'apertures must clip the insert as well as the stock',
    );
    check(
      c.getTransform().isIdentity && c.isPointInPath(card, 40, 40),
      'decorating a window must preserve the original profile and transform',
    );
    reset();
    paper.cut(c, card, '#808080', { ...flat, thickness: 3, direction: [0, 1] });
    check(
      pixel(42, 11)[0] > 128 && pixel(42, 73)[0] < 128,
      'a downward cast must light the top edge and darken the bottom',
    );
    reset();
    paper.hinge(c, box(0, 0, 60, 44), '#808080', {
      ...flat,
      thickness: 3,
      x: 84,
      y: 8,
      angle: Math.PI / 2,
      direction: [0, 1],
      shade: null,
    });
    check(
      pixel(48, 9)[0] > 128 && pixel(48, 66)[0] < 128,
      'turning a sheet must keep the bevel on the illuminated side',
    );
    reset();
    const upper = { profile: box(16, 10, 10, 66), height: 16, stock: 'red' };
    const lower = { profile: box(0, 40, 114, 48), height: 10, stock: 'white' };
    paper.stack(c, [upper, lower], { ...flat, shade: 'black', direction: [1, 0], softness: 0 });
    check(
      !alpha(30, 20) && alpha(36, 20) && pixel(30, 60)[0] === 0 && pixel(36, 60)[0] === 255,
      'shadow reach must shorten from sixteen to six on the higher receiver',
    );
    check(pixel(22, 60)[1] === 0, 'a lower sheet must sit behind a higher one');

    const angle = -0.63,
      lift = 1.06,
      light = [0.31, 0.62],
      gap = 7;
    const pose = paper.jointMatrix(18, 29, angle, lift, light, gap);
    for (const x of [0, 56]) {
      const pin = pose.face.transformPoint({ x, y: 12 });
      const cast = pose.shadow.transformPoint({ x, y: 12 });
      const h = gap + x * Math.sin(lift);
      check(
        Math.abs(cast.x - pin.x - light[0] * h) < 1e-8 && Math.abs(cast.y - pin.y - light[1] * h) < 1e-8,
        'the pin and tip need independent projected heights',
      );
    }
    reset();
    paper.hinge(c, box(0, 0, 44, 28), 'red', {
      ...flat,
      x: 10,
      y: 10,
      direction: [1, 0],
      lift: Math.PI / 2,
      shade: 'blue',
    });
    check(pixel(32, 24)[2] === 255 && !alpha(58, 24), 'an edge-on face still casts a full shadow');
    reset();
    paper.fold(c, card, 'red', {
      ...flat,
      from: [56, 12],
      to: [56, 72],
      back: 'blue',
      lift: (Math.PI * 2) / 3,
      width: 0,
      shade: null,
    });
    check(
      pixel(24, 32)[0] === 255 && pixel(44, 32)[2] === 255 && !alpha(78, 32),
      'the back must land on the fixed stock after passing ninety degrees',
    );
    const torn = (seed) => paper.tear([3, 7], [97, 52], { seed });
    const tornEdge = torn(6);
    check(
      tornEdge[0].join() === '3,7' &&
        tornEdge.at(-1).join() === '97,52' &&
        tornEdge.join() === torn(6).join() &&
        tornEdge.join() !== torn(7).join(),
      'a seeded tear must register at both ends and repeat exactly',
    );
    const sample = (x, seed) => {
      reset();
      c.save();
      c.translate(x, 0);
      paper.cut(c, card, 'white', { ...flat, texture: 0.55, seed });
      c.restore();
      return c.getImageData(x + 24, 24, 32, 32).data;
    };
    const a = sample(0, 8),
      b = sample(0, 11),
      moved = sample(20, 8);
    check(
      a.some((v, i) => v !== b[i]) && a.every((v, i) => v === moved[i]),
      'grain must change with the stock seed and stay fixed to the moving face',
    );
    check(
      c.getTransform().isIdentity && c.globalAlpha === 1 && c.filter === 'none',
      'the brush must leave the caller ready to draw the next piece',
    );
  };
})();
