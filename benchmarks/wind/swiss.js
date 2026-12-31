// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  const S = RezicsSwiss;
  const paper = '#f3f0e7',
    ink = '#151619',
    signal = '#ee2d19',
    seam = '#b51e17';
  const { sin, cos, PI, sqrt } = Math;
  const grid = S.grid(960, 540, { columns: 12, rows: 6, margin: 36, gutter: 12, gap: 12, step: 6 });
  const pitch = grid.cw + grid.gutter;
  const ease = (n) => ((n = Math.min(1, Math.max(0, n))), n * n * (3 - 2 * n));
  const between = (f, start, stop) => ease((f - start) / (stop - start));
  function shape(ctx, d, fill, line, width = 3) {
    const path = new Path2D(d);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (line) {
      ctx.strokeStyle = line;
      ctx.lineWidth = width;
      ctx.stroke(path);
    }
  }
  function dot(ctx, x, y, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * PI);
    ctx.fill();
  }
  function headline(ctx, pressure) {
    const spec = {
      weight: 700,
      step: grid.step,
      origin: grid.origin,
      tracking: -0.055,
      wrap: false,
      valign: 'top',
    };
    const first = S.fit(ctx, 'Inside', grid.cell(0, 0, 5, 2), spec);
    const second = S.fit(ctx, 'out.', grid.cell(0, 0, 5, 4), { ...spec, min: first.size, max: first.size });
    const inkBox = first.lines[0].ink;
    const dy = grid.snap(inkBox.y + inkBox.h + 16) - second.lines[0].ink.y;
    S.draw(ctx, first, { fill: ink });
    S.draw(ctx, second, { fill: ink, dy });
    S.strips(ctx, grid.cell(0, 1, 5, 2), { count: 6, axis: 'x', stagger: 0.35, progress: pressure }, (c) =>
      S.draw(c, second, { fill: signal, dy }),
    );
  }
  function gust(ctx, frame) {
    const band = grid.cell(0, 3, 8, 3);
    const stage = grid.cell(0, 1, 8, 5);
    S.overprint(ctx, stage, (c) => {
      c.strokeStyle = ink;
      for (let i = 0; i < 7; i++) {
        const front = between(frame, 14 + i * 2, 42 + i * 2);
        const back = between(frame, 67 + i, 86 + i);
        if (front <= back) continue;
        const x = band.x,
          y = band.y + 68 + i * 21;
        const end = 547 + 18 * sin(frame * 0.21 - i * 0.34) - i * 9;
        const lift = 147 + 14 * cos(i * 0.17 + frame * 0.12) + i * 5;
        const open = { x: x + end * back, y: stage.y, w: end * (front - back), h: stage.h };
        S.overprint(c, open, (g) => {
          g.lineWidth = i === 0 ? 10 : 7;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + 112, y);
          g.bezierCurveTo(x + 271, y, x + 296, y - lift, x + end, y - lift);
          g.stroke();
        });
      }
    });
  }
  const span = (h) => sqrt((pitch * 3.2) ** 2 - h * h);
  function canopy(ctx, h, deflect, tension) {
    const w = span(h);
    const y = (u) => h * (0.98 + 0.02 * u * u) + deflect * u;
    const left = y(-1),
      right = y(1);
    const bow = -28 * tension;
    const dome =
      'M' + -w + ' ' + left + ' Q' + -0.8 * w + ' ' + bow + ' 0 0 Q' + 0.8 * w + ' ' + bow + ' ' + w + ' ' + right;
    let path = dome;
    for (let u = 1; u > -0.95; u -= 0.5) {
      const v = u - 0.5;
      path += ' Q' + w * (u - 0.25) + ' ' + (y(u - 0.25) - 0.38 * h) + ' ' + w * v + ' ' + y(v);
    }
    shape(ctx, path + ' Z', signal);
    if (tension > 0) shape(ctx, dome, null, signal, 8 * tension);
    const panel =
      'M0 0 Q' +
      0.8 * w +
      ' ' +
      bow +
      ' ' +
      w +
      ' ' +
      right +
      ' Q' +
      0.75 * w +
      ' ' +
      (y(0.75) - 0.38 * h) +
      ' ' +
      0.5 * w +
      ' ' +
      y(0.5) +
      ' Q' +
      0.46 * w +
      ' ' +
      0.16 * h +
      ' 0 0Z';
    shape(ctx, panel, seam);
    for (const side of [-1, 1]) {
      const r = 0.5 * w * side;
      shape(ctx, 'M0 0 Q' + r * 0.92 + ' ' + 0.16 * h + ' ' + r + ' ' + y(0.5 * side), null, paper, 2.5);
    }
    shape(ctx, 'M0 0 V' + y(0), null, paper, 2.5);
    for (let u = -1; u <= 1; u += 0.5) dot(ctx, w * u, y(u), 3.5, ink);
  }
  function grip(ctx) {
    ctx.lineJoin = 'round';
    // The cuff exits the page. The thumb overlaps three curled fingers.
    shape(ctx, 'M94 -26 L401 27 V197 L85 50 Z', ink);
    shape(ctx, 'M91 -26 L128 -20 L113 61 L78 49 Z', paper, ink, 5);
    dot(ctx, 108, 1, 5, ink);
    shape(
      ctx,
      'M-17 -36 Q-7 -47 17 -41 L86 -26 L95 -24 L83 40 L62 36 Q41 48 13 41 L-16 36 Q-31 29 -23 16 Q-38 8 -29 -6 Q-41 -24 -17 -36 Z',
      paper,
      ink,
      5.5,
    );
    shape(
      ctx,
      'M-28 -6 L1 -3 Q13 -1 12 9 Q11 17 -1 17 L-23 16 M-22 17 L-1 18 Q10 20 8 28 Q7 37 -2 38',
      null,
      ink,
      4.5,
    );
    shape(ctx, 'M-29 -7 L-4 -6 Q6 -5 7 -14 Q7 -23 -5 -26 L-20 -29', null, ink, 4.5);
    shape(ctx, 'M29 -41 Q11 -53 0 -45 L-18 -25 Q-22 -17 -13 -15 Q0 -12 13 -25 L29 -18 Q14 -8 21 9', paper, ink, 5);
    shape(ctx, 'M46 -1 Q31 9 29 25', null, ink, 4);
  }

  function paint(ctx, frame) {
    const f = frame;
    const gustRise = between(f, 20, 46),
      gustFall = between(f, 70, 88);
    const snap = between(f, 39, 54) - between(f, 89, 99);
    const pull = between(f, 77, 89) - between(f, 90, 113);
    const drift = sin((f * PI) / 72);
    const flutter = sin(1.06 * f) * (gustRise - gustFall);
    const rest = between(f, 97, 103) - between(f, 103, 114);
    const h = 112 - 208 * snap + flutter * 3 + 13 * rest;
    const tension = 4 * snap * (1 - snap);
    const deflect = flutter * 5 + 42 * tension;
    const lean = 0.021 * drift + 0.13 * (gustRise - gustFall) - 0.032 * pull + 0.068 * rest;
    const x = grid.cell(8, 0).x + 16 + 7 * (gustRise - gustFall) + 18 * pull + drift * 4;
    const y = 308 + 94 * snap + 21 * pull - 12 * rest + 4 * drift;
    ctx.save();
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 960, 540);
    headline(ctx, snap);
    gust(ctx, f);
    ctx.translate(x, y);
    ctx.rotate(lean);
    ctx.lineCap = 'round';
    shape(ctx, 'M0 -240 V30', null, ink, 10);
    shape(ctx, 'M0 -24 V54 C0 84 -53 84 -53 54', null, ink, 18);
    ctx.save();
    ctx.translate(0, -222);
    const runner = 124 - 82 * snap + 12 * pull;
    const brace = span(h) * 0.5;
    shape(
      ctx,
      'M' +
        -brace +
        ' ' +
        (0.985 * h - 0.5 * deflect) +
        ' L0 ' +
        runner +
        ' L' +
        brace +
        ' ' +
        (0.985 * h + 0.5 * deflect),
      null,
      ink,
      4,
    );
    shape(ctx, 'M0 ' + (runner - 6) + ' v26', null, ink, 20);
    canopy(ctx, h, deflect, tension);
    ctx.restore();
    grip(ctx);
    ctx.restore();
  }
  globalThis.RezicsTransfer = {
    title: 'Inside out',
    frames: 144,
    hero: 62,
    events: [20, 39, 54, 77, 89, 99, 114],
    paint,
  };
})();
