// SPDX-License-Identifier: AGPL-3.0-only
globalThis.verifyBrush = () => {
  'use strict';
  const { create, cycle, paletteMap, sprite } = globalThis.RezicsPixel;
  const check = (ok, message) => {
    if (!ok) throw Error(message);
  };
  const data = (ctx) => ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height).data;
  const keys = [
    [0, 0, 12],
    [4, 16, 8],
    [8, 0, 12],
  ];
  const { sample, grip } = globalThis.RezicsPixel;
  check(sample(keys, -1)[1] === 4 && sample(keys, 8)[2] === 12, 'Reverse seek across closed pose');
  check(
    sample(keys, 3, { hold: 2 })[1] === 8 && sample(keys, 99, { loop: false })[1] === 0,
    'Exposure and terminal pose',
  );
  const joint = grip(9.8, 6, Math.PI / 2);
  check(
    joint(0).join() === '10,6' && joint(6, 2).join() === '16,8',
    'Attachment and grip must share the snapped origin',
  );
  const near = paletteMap(['#010101', '#070707', '#fefefe']);
  const samples = new Uint8ClampedArray([1, 1, 1, 255, 7, 7, 7, 255, 250, 250, 250, 128, 1, 1, 1, 127]);
  near(samples);
  check(samples[0] === 1 && samples[4] === 7, 'Neighbouring exact inks in one RGB bucket must survive');
  check(samples[8] === 254 && samples[11] === 255 && samples[15] === 0, 'Resolve half-alpha pixels to solid ink');
  check(
    cycle(['a', 'b', 'c'], -1, 2) === 'c' && cycle(['a', 'b', 'c'], 6, 2) === 'a',
    'Cycle must wrap across zero',
  );

  const a = create(8, 8),
    b = create(8, 8),
    white = '#ffffff';
  a.ctx.translate(2, 3);
  a.dither(0, 0, 8, 8, white, 0.5);
  b.dither(0, 0, 3, 8, white, 0.5);
  b.dither(3, 0, 5, 8, white, 0.5);
  const mask = data(a.ctx);
  check(mask.filter((v, i) => i % 4 === 3 && v === 255).length === 32, 'Half-tone coverage must be exactly half');
  check(String(mask) === String(data(b.ctx)), 'Dither phase must join at an odd tile boundary');
  check(
    a.ctx.getTransform().e === 2 && a.ctx.getTransform().f === 3,
    'Grid tools must preserve the host transform',
  );

  const left = create(8, 8),
    right = create(8, 8);
  left.line(0, 1, 6, 4, white);
  right.line(6, 4, 0, 1, white);
  check(String(data(left.ctx)) === String(data(right.ctx)), 'Line retracing changed a tie pixel');
  left.ctx.clearRect(0, 0, 8, 8);
  left.poly([0, 0, 8, 0, 0, 8], white);
  left.poly([0, 8, 8, 0, 8, 8], white);
  check(
    data(left.ctx).every((v) => v === 255),
    'Paired triangles left a crack or blended edge',
  );

  const tile = sprite(['rr.b', 'b']);
  const src = create(4, 2, ['#ff0000', '#0000ff']);
  src.stamp(tile, 0, 0, { r: '#ff0000', b: '#0000ff' }, { flipX: true, flipY: true });
  const target = create(8, 4);
  target.ctx.imageSmoothingEnabled = true;
  src.present(target.ctx);
  const out = data(target.ctx);
  const rows = ['......bb', '......bb', 'bb..rrrr', 'bb..rrrr'];
  for (let y = 0; y < rows.length; y++)
    for (let x = 0; x < 8; x++) {
      const i = (y * 8 + x) * 4,
        key = rows[y][x];
      check(
        out[i] === (key === 'r' ? 255 : 0) &&
          out[i + 2] === (key === 'b' ? 255 : 0) &&
          out[i + 3] === (key === '.' ? 0 : 255),
        'Mirroring or integer presentation damaged an indexed sprite',
      );
    }
  check(target.ctx.imageSmoothingEnabled, 'Presentation leaked image smoothing state');
};
