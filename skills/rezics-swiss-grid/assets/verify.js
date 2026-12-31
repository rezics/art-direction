// SPDX-License-Identifier: AGPL-3.0-only
globalThis.verifyBrush = () => {
  const api = globalThis.RezicsSwiss;
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 640;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const check = (condition, why) => {
    if (!condition) throw Error(why);
  };
  const page = api.grid(360, 640, { margin: 24, step: 4 });
  const field = page.cell(0, 0, 6, 7);
  ctx.font = '11px monospace';
  ctx.fillStyle = '#323232';
  const texts = [
    'Café au lait for the very last one awake in the house',
    '風がやんだ。「小さな船」が港に戻る。木の影は長く、街は静かだ。',
    'UncharacteristicallyLongUnbrokenHeading2028'.repeat(2),
    'a\u0301👩‍🚀'.repeat(12),
  ];
  for (const text of texts) {
    const spec = { min: 10, max: 90, step: page.step, origin: page.origin, tracking: -0.018 };
    const layout = api.fit(ctx, text, field, spec);
    const { lines } = layout;
    check(lines.length > 1, 'Portrait heading failed to reflow');
    check(
      lines
        .map((l) => l.text)
        .join('')
        .replaceAll(' ', '') === text.replaceAll(' ', ''),
      'Reflow lost or duplicated copy',
    );
    for (const [i, line] of lines.entries()) {
      const { x, y, w, h } = line.ink;
      check(page.snap(line.y) === line.y, 'Baseline is off grid');
      check(
        x >= field.x && x + w <= field.x + field.w + 1e-5 && y >= field.y && y + h <= field.y + field.h + 1e-5,
        'Ink escaped a measured field',
      );
      check(i === 0 || y >= lines[i - 1].y + lines[i - 1].below, 'Two lines collided');
      check(
        !/^(?:[、。」]|\u0301|\u200d|🚀)|(?:「|\u200d|👩)$/u.test(line.text),
        'Bad punctuation or cluster break',
      );
    }
    api.draw(ctx, layout);
    check(ctx.fillStyle === '#323232' && ctx.font === '11px monospace', 'Type leaked into subsequent drawing');
  }
  const forced = api.fit(ctx, 'Cool\n\nAir', field, { max: 24 });
  check(forced.lines.length === 3 && forced.lines[1].text === '', 'Lost a hard break');
  let refused = false;
  try {
    api.fit(ctx, 'A tall order', { x: 0, y: 0, w: 2, h: 3 }, { min: 22, max: 32 });
  } catch (e) {
    refused = e instanceof RangeError;
  }
  check(refused, 'Impossible copy must request reflow');
  ctx.clearRect(0, 0, 360, 640);
  const alpha = (x, y) => ctx.getImageData(x, y, 1, 1).data[3];
  const fill = (c) => c.fillRect(0, 0, 360, 640);
  check(
    field.x === 24 && field.w === 312 && Math.abs(page.cell(5, 11).y + page.rh - 616) < 1e-5,
    'Grid fails to close at the far margin',
  );
  ctx.scale(0.5, 0.5);
  api.strips(ctx, field, { count: 7, axis: 'y', progress: 1, alternate: true }, fill);
  const row = ctx.getImageData(12, 30, 156, 1).data;
  check(
    row.every((v, i) => i % 4 !== 3 || v === 255),
    'Visible joins after strips lock',
  );
  check(!alpha(11, 30) && !alpha(168, 30), 'Mask leaked outside the poster');
  ctx.clearRect(0, 0, 360, 640);
  api.strips(ctx, field, { count: 2, progress: 0.5, stagger: 0, alternate: true }, fill);
  check(
    alpha(24, 40) && !alpha(140, 40) && !alpha(24, 140) && alpha(140, 140),
    'Opposing strip masks travel in the wrong direction',
  );
};
