// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const I = globalThis.RezicsInk,
    { sin, cos, PI } = Math,
    turn = 2 * PI;
  const black = '#142425',
    soot = '#1c3131',
    stock = '#f6f1e5',
    rust = '#c63625';
  const controls = [
    { id: 'load', label: 'Ink load', min: 0.5, max: 1.25, value: 1, step: 0.05, unit: '' },
    { id: 'soak', label: 'Edge bleed', min: 0, max: 3, value: 1, step: 0.1, unit: '' },
    { id: 'split', label: 'Bristle split', min: 0, max: 1, value: 0.48, step: 0.04, unit: '' },
    { id: 'wind', label: 'Drift', min: 0.2, max: 1.6, value: 1, step: 0.1, unit: '×' },
  ];
  const clamp = (n) => Math.min(1, Math.max(0, n));
  function fade(x) {
    const t = clamp(x);
    return t * t * (3 - 2 * t);
  }
  function brush(ctx, p, seed) {
    const ink = I.create(ctx, seed);
    return {
      s: (line, color = black, opacity = 1, dry = 0.2, bleed = 0.36) =>
        ink.stroke(line, {
          color,
          opacity: opacity * p.load,
          dry: clamp(dry + p.split - 0.48),
          bleed: bleed * p.soak,
        }),
      w: (bank, color = black, opacity = 0.7, edge = 1, bleed = 1) =>
        ink.wash(bank, {
          color,
          opacity: opacity * p.load,
          edge: edge * (0.57 + 0.43 * p.soak),
          bleed: bleed * p.soak,
        }),
      b: (x, y, rx, ry, color = black, opacity = 0.75, angle = 0, edge = Math.min(rx, ry) * 0.21, bleed = 0.54) =>
        ink.bloom(x, y, rx, ry, { color, opacity: opacity * p.load, angle, edge, bleed: bleed * p.soak }),
    };
  }
  // Keep both comparison plates for just the current sheet and resolution.
  let saved;
  function plate(ctx, name, p, draw, variant = false) {
    const scale = ctx.canvas.width / 960;
    const key = [name, p.load, p.soak, p.split, scale].join(',');
    if (saved?.key !== key) saved = { key, layers: [] };
    if (!saved.layers[+variant]) {
      const canvas = document.createElement('canvas');
      canvas.width = ctx.canvas.width;
      canvas.height = ctx.canvas.height;
      const c = canvas.getContext('2d');
      c.scale(scale, scale);
      I.create(c).paper({ color: stock });
      draw(c);
      saved.layers[+variant] = canvas;
    }
    ctx.drawImage(saved.layers[+variant], 0, 0, 960, 540);
  }
  function mist(ctx, x, y, w, h, alpha = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w, h);
    const g = ctx.createRadialGradient(0, 0, 0.03, 0, 0, 1);
    g.addColorStop(0, stock);
    g.addColorStop(0.36, '#f6f1e5d6');
    g.addColorStop(1, '#f6f1e500');
    ctx.globalAlpha *= clamp(alpha);
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  function pine(ctx, p, seed, x, y, h, lean = 1, opacity = 1) {
    const { s, b } = brush(ctx, p, seed),
      r = I.random(seed + 41);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((lean * h) / 100, h / 100);
    ctx.globalAlpha *= opacity;
    s(
      [
        [1, 5, 7],
        [-3, -18, 9],
        [6, -36, 6],
        [10, -65, 4],
        [21, -83, 3],
        [19, -101, 1],
      ],
      black,
      0.91,
      0.32,
      0.6,
    );
    s(
      [
        [-2, -5, 2],
        [1, -19, 3],
        [9, -38, 1],
        [11, -72, 0],
      ],
      soot,
      0.83,
      0.61,
    );
    for (const [a, v, dx, dy, spread] of [
      [8, -37, 53, -58, 26],
      [8, -42, -41, -52, 21],
      [11, -67, -25, -76, 26],
      [17, -75, 41, -79, 21],
      [17, -86, 22, -98, 28],
    ]) {
      s(
        [
          [a, v, 3],
          [a + (dx - a) * 0.42, v - 2, 3.8],
          [dx * 0.78, dy + 3, 2],
          [dx, dy, 0.5],
        ],
        black,
        0.92,
        0.15,
      );
      for (let j = 0; j < 9; j++) {
        const xx = dx + (r() - 0.5) * spread * 1.9,
          yy = dy - 13 * r() + Math.abs(xx - dx) * 0.18;
        if (j % 3 === 0)
          s(
            [
              [dx, dy + 3, 1.6],
              [(dx + xx) * 0.5, dy, 1.2],
              [xx, yy, 0],
            ],
            soot,
            0.89,
            0.21,
          );
        b(xx, yy, 3 + r() * 10, 2 + r() * 5, black, 0.61 + r() * 0.31, (r() - 0.5) * 0.6, 3, 1.1);
        if (h > 55)
          for (let k = 0; k < 5; k++) {
            const xx2 = xx + r() * 14 - 7;
            s(
              [
                [xx, yy, 1.8],
                [xx2, yy - 5 - r() * 5, 0.1],
              ],
              black,
              0.62,
              0.33,
            );
          }
      }
    }
    ctx.restore();
  }
  function cliff(ctx, p, seed, top, foot, color, strength, depth, flat) {
    const r = I.random(seed),
      { w, b, s } = brush(ctx, p, seed + 2);
    const y0 = Math.min(...top.map((v) => v[1]));
    const shade = ctx.createLinearGradient(0, y0, 0, foot);
    shade.addColorStop(0, color);
    shade.addColorStop(0.33, color + 'd8');
    shade.addColorStop(0.76, color + '6b');
    shade.addColorStop(1, color + '00');
    const bank = [...top, [top.at(-1)[0], foot], [top[0][0], foot]];
    ctx.save();
    ctx.globalAlpha *= flat ? 0.84 : strength;
    w(bank, flat ? black : shade, 1, 9 + depth * 5, 4 + depth);
    if (!flat) {
      const count = depth * 14 + 26;
      for (let i = 0; i < count; i++) {
        const k = Math.floor(r() * (top.length - 1)),
          a = top[k],
          d = top[k + 1],
          mix = r();
        const x = a[0] + mix * (d[0] - a[0]),
          y = a[1] + mix * (d[1] - a[1]) - r() * 6;
        const len = (foot - y) * (0.15 + r() * 0.76),
          side = (r() - 0.66) * len * 0.53,
          wide = r() * 13 + 3 + depth * 3;
        if (len < 14) continue;
        if (i % 6 === 0)
          w(
            [
              [x, y - 1],
              [x + wide, y + len * 0.34],
              [x + side * 0.7 + wide, y + len * 0.68],
              [x + side + wide * 0.22, y + len],
              [x - wide * 0.6, y + len * 0.44],
            ],
            shade,
            0.32 + r() * 0.5,
            3.5,
            4,
          );
        s(
          [
            [x + 3, y - 4, 0],
            [x, y + len * 0.1, wide * 0.69],
            [x + side * 0.6 - 6, y + len * 0.48, wide],
            [x + side, y + len, 0],
          ],
          shade,
          0.34 + r() * 0.51,
          0.34 + r() * 0.55,
          1.3,
        );
        if (depth > 1) {
          for (let j = 0; j < 3; j++) {
            const u = x + r() * wide - 4,
              v = y + r() * len * 0.7;
            s(
              [
                [u, v, 0],
                [u - 3, v + 7, 1 + r() * 2],
                [u + side * 0.16, v + len * 0.23, 0],
              ],
              shade,
              0.84,
              0.5,
            );
            if (r() > 0.4) b(u, v, 1 + r() * 4, 1 + r() * 1.3, shade, 0.83, 0.2, 0.6, 0.5);
          }
        }
      }
    }
    ctx.restore();
  }
  function valley(ctx, p, bad) {
    const { b, w, s } = brush(ctx, p, 240),
      r = I.random(158);
    const dawn = ctx.createLinearGradient(0, 70, 0, 230);
    dawn.addColorStop(0, '#c93e26');
    dawn.addColorStop(0.65, '#da5031');
    dawn.addColorStop(1, '#de5a3714');
    b(615, 141, 52, 52, dawn, 0.96, 0, 1.1, 1.4);
    b(611, 132, 45, 42, '#ca2a19', 0.23, 0, 3, 2);
    mist(ctx, 592, 184, 152, 15, 0.49);
    cliff(
      ctx,
      p,
      234,
      [
        [188, 236],
        [301, 148],
        [334, 165],
        [375, 109],
        [397, 141],
        [420, 136],
        [490, 226],
        [527, 190],
        [550, 185],
        [576, 214],
        [601, 213],
        [662, 269],
        [695, 255],
        [770, 297],
      ],
      336,
      '#748582',
      0.29,
      0,
      bad,
    );
    cliff(
      ctx,
      p,
      951,
      [
        [579, 285],
        [653, 233],
        [692, 226],
        [738, 176],
        [767, 179],
        [793, 213],
        [834, 139],
        [864, 134],
        [907, 172],
        [1006, 99],
      ],
      345,
      '#687c7b',
      0.38,
      1,
      bad,
    );
    mist(ctx, 574, 268, 318, 59, 0.75);
    cliff(
      ctx,
      p,
      623,
      [
        [-52, 152],
        [40, 143],
        [83, 70],
        [99, 76],
        [141, 23],
        [155, 39],
        [169, 33],
        [203, 131],
        [224, 106],
        [250, 121],
        [276, 196],
        [301, 176],
        [321, 192],
        [346, 172],
        [365, 208],
        [390, 222],
        [412, 254],
        [451, 237],
        [470, 278],
        [504, 290],
        [544, 317],
      ],
      373,
      '#344d4d',
      0.78,
      3,
      bad,
    );
    if (!bad) {
      mist(ctx, 280, 298, 258, 73, 0.93);
      mist(ctx, 210, 239, 175, 17, 0.63);
      mist(ctx, 410, 261, 165, 37, 0.63);
    }
    cliff(
      ctx,
      p,
      383,
      [
        [662, 334],
        [733, 284],
        [766, 285],
        [802, 246],
        [833, 261],
        [881, 180],
        [899, 195],
        [931, 158],
        [995, 214],
      ],
      376,
      '#294345',
      0.64,
      2,
      bad,
    );
    if (!bad) mist(ctx, 834, 328, 247, 57, 0.74);
    cliff(
      ctx,
      p,
      662,
      [
        [-60, 112],
        [46, 141],
        [72, 184],
        [113, 175],
        [138, 212],
        [157, 251],
        [178, 242],
        [201, 275],
        [240, 300],
        [259, 297],
        [291, 335],
        [346, 364],
        [360, 385],
      ],
      425,
      '#1c3738',
      0.87,
      2,
      false,
    );
    mist(ctx, 270, 384, 174, 56, 0.86);
    // Wet horizontal passages keep the white breathing between the steep faces.
    for (let i = 0; i < 60; i++) {
      const x = r() * 1070 - 43,
        y = 355 + r() * 179,
        d = 10 + r() * 152;
      s(
        [
          [x - d, y, 0],
          [x, y - 1, 1 + r() * 3],
          [x + d * 0.61, y, 0],
        ],
        '#3e6061',
        0.09 + r() * 0.27,
        0.67,
      );
    }
    for (let i = 0; i < 6; i++) {
      const x = 808 + i * 33,
        y = 357 - 13 * r();
      b(x, y, 32 + r() * 35, 6 + r() * 17, black, 0.32, 0, 6, 2);
      pine(ctx, p, 151 + i, x, y - 5, 17 + r() * 26, -0.85, 0.56);
      s(
        [
          [x - 59, y + 8, 0.2],
          [x, y + 6, 5],
          [x + 94, y + 8, 0],
        ],
        soot,
        0.52,
        0.51,
      );
    }
    w(
      [
        [-40, 258],
        [26, 297],
        [63, 315],
        [108, 362],
        [143, 377],
        [187, 422],
        [245, 438],
        [196, 453],
        [-15, 476],
      ],
      '#192c2c',
      0.94,
      9,
      3,
    );
    for (let j = 0; j < 55; j++) {
      const x = r() * 225,
        y = 325 + x * 0.56 + 36 * r(),
        l = r() * 79;
      s(
        [
          [x - 41, y, 0],
          [x, y + 3, l * 0.32],
          [x + l, y + 16, 0],
        ],
        black,
        0.69,
        0.42,
        1.2,
      );
      if (j < 24) b(x, y - 4, 10, 7, black, 0.85, 0.12, 3, 1.5);
    }
    pine(ctx, p, 774, 24, 339, 151, 1);
    pine(ctx, p, 556, 120, 390, 75, 0.92);
    pine(ctx, p, 821, 152, 418, 50, 0.85);
    for (let i = 0; i < 38; i++) {
      const x = r() * 252 - 21,
        y = 441 + r() * (96 - x * 0.26),
        d = r() * 133 + 24;
      s(
        [
          [x - d, y, 0],
          [x, y - 1, 1 + r() * 7],
          [x + d * 0.53, y, 0],
        ],
        soot,
        0.24 + r() * 0.55,
        0.5 + r() * 0.34,
      );
    }
    for (let i = 0; i < 18; i++) {
      const x = 618 + (r() - 0.5) * 43,
        y = 366 + 128 * r();
      s(
        [
          [x - r() * 25, y, 0],
          [x, y - 1, r() * 3],
          [x + r() * 41, y - 0.5, 0],
        ],
        '#c55737',
        0.13 + r() * 0.24,
        0.58,
      );
    }
  }
  function skiff(ctx, p, t) {
    const { s, w, b } = brush(ctx, p, 911);
    const cycle = turn * t * 3,
      push = sin(cycle);
    const pole = 19 + 43 * push,
      body = push * 6;
    ctx.save();
    ctx.rotate(sin(cycle - 0.57) * 0.014);
    s(
      [
        [-97, -17, 0.1],
        [-78, -9, 5],
        [-52, -6, 7],
        [21, -4, 7],
        [69, -7, 5],
        [90, -16, 0],
      ],
      black,
      1,
      0.11,
      0.3,
    );
    w(
      [
        [-84, -11],
        [-68, 0],
        [-37, 2],
        [58, 1],
        [76, -8],
        [37, -5],
        [-40, -6],
      ],
      black,
      0.98,
      0.35,
      0.38,
    );
    s(
      [
        [-87, -14, 1],
        [-44, -9, 1.1],
        [51, -10, 0.9],
        [86, -16, 1],
      ],
      black,
      0.86,
      0.2,
    );
    // A reed shelter with two light ribs and a dark water jar.
    w(
      [
        [-58, -8],
        [-50, -21],
        [-46, -24],
        [-20, -24],
        [-13, -20],
        [-9, -8],
      ],
      soot,
      0.84,
      1,
      0.6,
    );
    s(
      [
        [-51, -8, 1],
        [-46, -20, 2],
        [-40, -24, 0.3],
      ],
      stock,
      0.7,
      0.32,
    );
    s(
      [
        [-24, -24, 0],
        [-19, -20, 2],
        [-16, -8, 1],
      ],
      stock,
      0.71,
      0.34,
    );
    b(50, -12, 6, 5, black, 0.93);
    s(
      [
        [44, -18, 0.3],
        [49, -17, 2],
        [56, -18, 0.4],
      ],
      black,
      0.94,
    );
    s(
      [
        [15, -7, 4],
        [17, -19, 6],
        [23 + body, -31, 6],
      ],
      black,
      0.94,
    );
    s(
      [
        [30, -7, 4],
        [26, -18, 5],
        [24 + body, -30, 3],
      ],
      black,
      0.98,
    );
    ctx.save();
    ctx.translate(23 + body, -31);
    s(
      [
        [-26, -10 - 2 * push, 0],
        [-14, -8 + sin(cycle * 2) * 1.4, 3],
        [0, -13, 4],
      ],
      rust,
      0.98,
    );
    b(2, -15, 3.3, 5, black);
    w(
      [
        [-11, -16],
        [0, -23],
        [14, -16],
        [5, -15],
      ],
      black,
      0.97,
      0.28,
      0.3,
    );
    w(
      [
        [-3, -13],
        [4, -13],
        [8, 1],
        [4, 9],
        [-11, 7],
      ],
      black,
      0.97,
      0.6,
      0.34,
    );
    s(
      [
        [-4, -12, 2],
        [-9, -3, 5],
        [-14, 9, 0],
      ],
      soot,
      0.77,
      0.49,
    );
    const grip = 8 + push * 9;
    s(
      [
        [0, -9, 3],
        [4, 0, 3],
        [grip, 2, 2.5],
      ],
      black,
      1,
      0.05,
    );
    s(
      [
        [grip + pole * 0.64, -22, 0.5],
        [grip, 2, 1.4],
        [grip - pole, 35 + cos(cycle) * 3, 0.85],
      ],
      black,
      0.98,
      0.07,
    );
    ctx.restore();
    ctx.restore();
  }
  function crossing(ctx, frame, p, bad) {
    const t = frame / 168,
      phase = turn * t;
    plate(ctx, 'bank', p, (c) => valley(c, p, bad), bad);
    const { s } = brush(ctx, p, 68),
      r = I.random(156);
    mist(ctx, 335 + 90 * sin(phase) * p.wind, 273, 261, 35, 0.51);
    mist(ctx, 796 + 58 * sin(phase - 0.57) * p.wind, 309, 224, 48, 0.68);
    // Small geese cross the band of light, one beat out of phase.
    ctx.save();
    ctx.globalAlpha = fade(t * 7) * fade((1 - t) * 7);
    for (const [offset, dy, k] of [
      [0, 0, 1],
      [29, -11, 0.78],
      [60, -12, 0.66],
      [17, 14, 0.64],
      [-43, 21, 0.82],
    ]) {
      const x = 702 - 312 * t + offset,
        y = 169 + dy + 14 * cos(phase - 0.6) * p.wind;
      const rise = sin(phase * 6 + offset * 0.073);
      s(
        [
          [x - 12 * k, y + rise * 7 * k, 0],
          [x - 6 * k, y - 2, 1.5 * k],
          [x, y + 2, 2 * k],
          [x + 5 * k, y - 2, 1.2 * k],
          [x + 12 * k, y + rise * 5 * k, 0],
        ],
        black,
        0.89,
        0.12,
      );
    }
    ctx.restore();
    const x = 292 + t * 556 + 3 * sin(phase * 3),
      y = 415 + sin(phase * 3) * 1.5 + 6 * sin(phase) * p.wind;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = fade(t * 4.4) * fade((1 - t) * 4.4);
    for (let j = 0; j < 18; j++) {
      const u = r() * 166 - 83 + sin(phase * 4 + j) * 6,
        v = 5 + r() * 28,
        l = 12 + r() * 61;
      s(
        [
          [u - l, v, 0],
          [u, v + 1, r() * 3.4],
          [u + l, v, 0],
        ],
        soot,
        0.43 * (1 - v / 37),
        0.39,
      );
    }
    s(
      [
        [-248, 7, 0],
        [-137, 4, 2],
        [-37, 3, 2.6],
        [133, 1, 0],
      ],
      black,
      0.62,
      0.55,
    );
    skiff(ctx, p, t);
    ctx.restore();
    mist(ctx, 281 - 31 * cos(phase) * p.wind, 404, 208, 54, 0.96);
    mist(ctx, 855 + 47 * cos(phase) * p.wind, 405, 190, 61, 0.89);
    I.create(ctx).tooth(0.64);
  }
  function plum(ctx, p, x, y, size, angle, seed, bad = false, closed = false) {
    const { b, s } = brush(ctx, p, seed),
      r = I.random(seed + 130);
    ctx.save();
    ctx.translate(x, y);
    if (bad) {
      ctx.fillStyle = '#d03333';
      for (let i = 0; i < 5; i++) {
        ctx.rotate(turn / 5);
        ctx.beginPath();
        ctx.arc(12, 0, 9, 0, turn);
        ctx.fill();
      }
      ctx.fillStyle = black;
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, turn);
      ctx.fill();
      ctx.restore();
      return;
    }
    ctx.rotate(angle);
    const scale = size / 20;
    ctx.scale(scale, scale * (0.63 + r() * 0.45));
    if (closed) {
      b(0, -6, 10, 13, '#ad1f24', 0.89, 0.13, 1.3, 1.1);
      s(
        [
          [-8, -9, 0.2],
          [-6, 1, 5],
          [6, 5, 0.1],
        ],
        black,
        0.93,
        0.16,
      );
      s(
        [
          [9, -6, 0],
          [1, 5, 4],
          [-3, 8, 0.4],
        ],
        black,
      );
    } else {
      const tone = ['#ae2529', '#cd2633', '#da4c45', '#ba3030'][Math.floor(r() * 4)];
      for (let j = 0; j < 5; j++) {
        const a = (turn / 5) * j;
        ctx.save();
        ctx.rotate(a);
        const l = 12 + 7 * r();
        b(l * 0.78, 0, l * 0.72, 7 + r() * 4, tone, 0.46 + r() * 0.37, (r() - 0.5) * 0.7, 2, 1.7);
        s(
          [
            [0, 0, 0],
            [l * 0.6, 1, 10 + r() * 7],
            [l + 5, 2, 0.5],
          ],
          tone,
          0.5,
          0.22,
          1.3,
        );
        if (j % 2) b(6, 1, 3, 5, '#992027', 0.73, 0.6, 1.3, 0.9);
        ctx.restore();
      }
      b(0, 0, 4, 4, '#6c1e1d', 0.86);
      for (let j = 0; j < 11; j++) {
        const a = (turn / 11) * j,
          l = 5 + 8 * r(),
          u = cos(a) * l,
          v = sin(a) * l;
        s(
          [
            [0, 0, 0.55],
            [u * 0.6, v * 0.46, 0.93],
            [u, v, 0.15],
          ],
          stock,
          0.96,
          0.13,
          0.1,
        );
        b(u, v, 1 + r() * 0.6, 1, black, 0.96, 0.2, 0.3, 0.2);
      }
    }
    ctx.restore();
  }
  function plumTree(ctx, p, bad) {
    const { s, b } = brush(ctx, p, 507),
      r = I.random(830);
    // One branch washed behind the sitter keeps a second register of greys.
    ctx.save();
    ctx.globalAlpha = 0.18;
    s(
      [
        [971, 224, 16],
        [889, 269, 10],
        [814, 256, 8],
        [727, 283, 7],
        [670, 250, 4],
        [623, 183, 3],
        [592, 127, 0],
      ],
      '#53615d',
      1,
      0.37,
      2,
    );
    s(
      [
        [677, 256, 4],
        [654, 186, 3],
        [666, 126, 0],
      ],
      '#53615d',
      1,
      0.33,
      2,
    );
    for (let j = 0; j < 27; j++) {
      const x = 602 + r() * 115,
        y = 159 + r() * 105;
      b(x, y, 9, 6, '#934848', 0.69, 0, 4, 1.9);
    }
    ctx.restore();
    const boughs = [
      [
        [1017, 501, 95],
        [898, 416, 85],
        [788, 337, 61],
        [718, 327, 42],
        [635, 302, 32],
        [557, 290, 20],
        [489, 295, 15],
        [365, 341, 15],
        [295, 344, 13],
        [191, 310, 10],
        [136, 322, 6],
        [53, 294, 0],
      ],
      [
        [903, 467, 41],
        [880, 393, 39],
        [788, 332, 17],
        [824, 259, 11],
        [901, 202, 8],
        [947, 133, 3],
        [937, 41, 0.1],
      ],
      [
        [801, 344, 35],
        [750, 288, 20],
        [781, 236, 13],
        [734, 172, 11],
        [757, 90, 6],
        [715, 51, 2],
        [654, 29, 0],
      ],
      [
        [362, 339, 13],
        [345, 276, 10],
        [309, 227, 7],
        [316, 164, 6],
        [252, 127, 4],
        [205, 62, 0],
      ],
      [
        [319, 187, 4],
        [275, 188, 4],
        [221, 168, 2],
        [210, 146, 0],
      ],
      [
        [308, 223, 4],
        [351, 229, 3],
        [374, 236, 0],
      ],
      [
        [300, 350, 7],
        [254, 395, 5],
        [181, 427, 4],
        [96, 418, 0],
      ],
      [
        [275, 334, 6],
        [220, 298, 4],
        [136, 265, 2],
        [102, 227, 0],
      ],
      [
        [166, 317, 5],
        [111, 343, 4],
        [43, 341, 0],
      ],
      [
        [457, 307, 7],
        [434, 344, 6],
        [386, 396, 4],
        [364, 449, 0],
      ],
      [
        [641, 302, 14],
        [699, 353, 6],
        [732, 419, 4],
        [816, 474, 1],
        [879, 485, 0],
      ],
      [
        [742, 191, 6],
        [682, 142, 3],
        [635, 79, 0],
      ],
      [
        [741, 148, 5],
        [798, 93, 4],
        [862, 69, 2],
        [913, 83, 0],
      ],
      [
        [863, 228, 5],
        [865, 181, 3],
        [833, 141, 0],
      ],
      [
        [867, 410, 21],
        [826, 431, 13],
        [758, 496, 7],
        [715, 550, 0],
      ],
      [
        [760, 493, 3],
        [673, 505, 2],
        [615, 495, 0],
      ],
    ];
    for (const [i, line] of boughs.entries()) {
      s(line, black, 0.91, i < 4 ? 0.37 : 0.15, i < 4 ? 1.31 : 0.55);
      if (i < 4) {
        s(
          line.map(([x, y, d]) => [x - 1, y - d * 0.43, d * 0.35]),
          black,
          0.8,
          0.56,
          1,
        );
        s(
          line.map(([x, y, d]) => [x + 2, y + d * 0.34, d * 0.5]),
          soot,
          0.74,
          0.47,
          0.9,
        );
      }
      for (let j = 1; j < line.length - 1; j++) {
        const [x, y, d] = line[j],
          side = j % 2 === 0 ? 1 : -1;
        b(x, y, 1 + d * 0.43, 2 + d * 0.45, black, 0.8, 0.5, 2, 0.9);
        if (d > 9 || r() > 0.62) {
          const length = 8 + r() * 18;
          s(
            [
              [x, y, Math.min(5, d)],
              [x + side * 5, y - length * 0.41, 2],
              [x + side * (6 + 11 * r()), y - length, 0],
            ],
            black,
            0.96,
            0.24,
          );
        }
        if (d > 18)
          for (let k = 0; k < 6; k++) {
            s(
              [
                [x + 3 * r() * d * 0.35, y - 3, 0],
                [x - 25, y + 4 * r() * d * 0.13, 2 + r() * 5],
                [x - 42 - r() * 14, y - 10, 0],
              ],
              k % 3 === 0 ? stock : black,
              0.42,
              0.64,
              0.5,
            );
          }
      }
    }
    const sites = [
      [133, 318, 12],
      [198, 296, 18],
      [252, 319, 14],
      [296, 341, 9],
      [312, 223, 16],
      [318, 161, 13],
      [242, 104, 17],
      [210, 79, 8],
      [278, 182, 10],
      [363, 232, 12],
      [213, 411, 13],
      [126, 417, 9],
      [414, 365, 18],
      [381, 416, 9],
      [702, 323, 13],
      [776, 228, 15],
      [727, 158, 13],
      [745, 94, 18],
      [801, 88, 12],
      [676, 136, 10],
      [847, 170, 15],
      [919, 162, 12],
      [832, 416, 18],
      [802, 456, 20],
      [756, 490, 17],
      [734, 419, 15],
      [679, 493, 10],
      [63, 336, 9],
    ];
    let seed = 2204;
    for (const [x, y, size] of sites) {
      for (let j = 0; j < 6; j++) {
        const u = x + (r() - 0.5) * size * 3.4,
          v = y + (r() - 0.57) * size * 3.4;
        if (j < 3)
          s(
            [
              [x, y, 2],
              [(x + u) / 2 + 3, (y + v) / 2, 2.4],
              [u, v, 0.3],
            ],
            black,
            0.91,
            0.26,
          );
        b(u, v, 1 + r() * 3, 1 + r() * 2, black, 0.91, r());
        if (j < 2) plum(ctx, p, u, v, size * (0.42 + r() * 0.47), r() * turn, seed++, bad, r() > 0.5);
        else if (j === 3) plum(ctx, p, u, v, size * 0.59, r() * turn, seed++, bad, true);
      }
      plum(ctx, p, x, y, size, r() * turn, seed++, bad);
    }
    for (let j = 0; j < 92; j++) {
      const [x, y, size] = sites[Math.floor(r() * sites.length)];
      b(
        x + (r() - 0.5) * size * 6,
        y + (r() - 0.5) * size * 6,
        r() * 1.9,
        r() * 1.42,
        j % 4 === 0 ? rust : black,
        0.74,
        0.3,
        0.8,
        0.5,
      );
    }
  }
  function magpie(ctx, p, phase) {
    const { s, w, b } = brush(ctx, p, 582);
    const dip = Math.pow(0.5 - 0.5 * cos(phase), 8),
      tail = sin(phase - 0.48) * 11 * p.wind + dip * 17;
    for (const [x, y] of [
      [491, 293],
      [536, 288],
    ]) {
      s(
        [
          [x + 9, y - 43, 5],
          [x + 4, y - 22, 3],
          [x, y, 2.7],
        ],
        black,
        0.99,
        0.16,
      );
      for (let i = 0; i < 3; i++) {
        const u = x - 8 + i * 6;
        s(
          [
            [x, y - 4, 2],
            [u, y - 3, 2.6],
            [u - 2, y + 4, 1.8],
            [u + 1, y + 8, 0.2],
          ],
          black,
          0.99,
          0.12,
        );
      }
    }
    ctx.save();
    ctx.translate(516, 229);
    ctx.rotate(-dip * 0.17);
    ctx.translate(-516, -229);
    s(
      [
        [527, 218, 14],
        [593, 249, 34],
        [674, 276 + tail * 0.7, 24],
        [771, 313 + tail, 0],
      ],
      black,
      0.98,
      0.18,
      1.4,
    );
    s(
      [
        [541, 223, 12],
        [628, 251, 24],
        [737, 282 + tail, 14],
        [791, 302 + tail, 0.1],
      ],
      '#103435',
      0.96,
      0.34,
    );
    s(
      [
        [558, 237, 11],
        [640, 256, 9],
        [746, 285 + tail, 0],
      ],
      '#557378',
      0.76,
      0.5,
    );
    s(
      [
        [562, 248, 8],
        [640, 272, 14],
        [737, 309 + tail, 0],
      ],
      black,
      0.91,
      0.43,
    );
    b(503, 207, 80, 46, black, 0.97, 0.63, 2, 1.2);
    b(482, 216, 58, 40, '#263535', 0.92, 0.73, 1, 1);
    b(486, 225, 52, 32, stock, 1, 0.69, 1, 1);
    s(
      [
        [456, 181, 3],
        [493, 213, 52],
        [527, 241, 19],
        [547, 253, 0],
      ],
      stock,
      0.98,
      0.18,
    );
    s(
      [
        [453, 223, 0],
        [473, 251, 2.1],
        [496, 263, 1.6],
        [518, 264, 0.2],
      ],
      black,
      0.66,
      0.41,
    );
    s(
      [
        [468, 240, 0],
        [491, 254, 5],
        [522, 259, 0],
      ],
      soot,
      0.43,
      0.72,
    );
    s(
      [
        [486, 171, 2],
        [516, 183, 29],
        [558, 222, 10],
        [597, 252, 0],
      ],
      stock,
      0.95,
      0.24,
    );
    s(
      [
        [469, 177, 0],
        [507, 202, 34],
        [557, 241, 43],
        [628, 281, 0],
      ],
      black,
      0.98,
      0.07,
    );
    s(
      [
        [505, 199, 0],
        [546, 226, 21],
        [616, 270, 0],
      ],
      '#284e54',
      0.88,
      0.24,
    );
    for (let i = 0; i < 8; i++) {
      s(
        [
          [506 + i * 3, 195 - i, 0],
          [550 + i * 2, 232 - i * 2, 3.7],
          [608 + i * 1.9, 267 - i, 0],
        ],
        i % 3 === 0 ? '#568083' : black,
        0.8,
        0.37,
      );
    }
    s(
      [
        [531, 243, 0],
        [567, 256, 5],
        [605, 275, 0],
      ],
      stock,
      0.66,
      0.33,
    );
    s(
      [
        [423, 163, 9],
        [445, 189, 51],
        [484, 212, 36],
        [477, 221, 0],
      ],
      black,
      0.98,
      0.15,
      0.64,
    );
    s(
      [
        [433, 182, 1],
        [444, 212, 21],
        [472, 238, 0],
      ],
      black,
      0.92,
      0.22,
    );
    ctx.save();
    ctx.translate(451, 181);
    ctx.rotate(-0.1 - 0.48 * dip + 0.07 * sin(phase * 2));
    ctx.translate(-451, -181);
    b(438, 156, 39, 35, black, 1, 0.22, 1.1, 1.5);
    b(446, 165, 34, 30, black, 0.95, 0.4, 2, 1);
    s(
      [
        [402, 155, 0],
        [427, 129, 5],
        [456, 133, 0],
      ],
      '#476564',
      0.65,
      0.56,
    );
    w(
      [
        [411, 149],
        [390, 154],
        [368, 166],
        [395, 163],
        [414, 161],
      ],
      black,
      0.99,
      0.3,
      0.23,
    );
    s(
      [
        [374, 164, 0],
        [390, 159, 1],
        [406, 157, 0],
      ],
      stock,
      0.7,
      0.14,
    );
    b(424, 149, 6.2, 5.9, '#b19c76', 0.94, 0, 0.3, 0);
    b(424, 149, 4.9, 5.1, '#060d0f', 1, 0, 0.13, 0);
    b(422.3, 147, 1.7, 1.4, stock, 0.99, 0.32, 0.1, 0);
    ctx.restore();
    ctx.restore();
  }
  function plumWind(ctx, frame, p, bad) {
    const t = frame / 144,
      phase = turn * t;
    plate(ctx, 'plum', p, (c) => plumTree(c, p, bad), bad);
    magpie(ctx, p, phase);
    const { b, s } = brush(ctx, p, 146),
      r = I.random(66);
    for (let j = 0; j < 12; j++) {
      const u = (t + j * 0.61) % 1;
      const x = 92 + r() * 780 - p.wind * (u * 115 + sin(turn * u * 2 + j) * 31);
      const y = 65 + 475 * u + r() * 55;
      const a = turn * u * 2 + j,
        scale = 2.9 + r() * 3;
      ctx.save();
      ctx.globalAlpha = fade(u * 5) * fade((1 - u) * 5);
      b(x, y, scale * (0.6 + 0.42 * cos(a)), scale * 1.52, rust, 0.81, a, 0.63, 0.51);
      s(
        [
          [x, y, 0.1],
          [x + 4 * sin(a), y - 5 * cos(a), 2],
          [x + 8 * sin(a), y - 8 * cos(a), 0],
        ],
        '#a82427',
        0.67,
        0.25,
      );
      ctx.restore();
    }
    I.create(ctx).tooth(0.65);
  }
  function leaf(ctx, p, seed, x, y, radius, tilt, tone, alpha) {
    const { w, s, b } = brush(ctx, p, seed),
      r = I.random(seed + 54);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(radius / 100, radius * 0.0083);
    ctx.globalAlpha *= alpha;
    const edge = [];
    for (let i = 0; i < 54; i++) {
      const a = turn * (i / 60 + 0.16);
      const d = 96 + r() * 7 + 6 * sin(a * 5);
      edge.push([cos(a) * d, sin(a) * d]);
    }
    w([[-8, -6], ...edge], tone, 0.74, 5.8, 5);
    for (let j = 0; j < 26; j++) {
      const a = turn * (j / 29 + 0.16),
        u = cos(a),
        v = sin(a),
        d = 82 + r() * 22;
      s(
        [
          [-8, -6, 2],
          [u * 46, v * 50, 22],
          [d * u, d * v, 13 + r() * 14],
        ],
        tone,
        0.3 + r() * 0.53,
        0.4 + r() * 0.4,
        1.6,
      );
      b(d * u, d * v, 6 + r() * 8, 4 + r() * 9, tone, 0.4, a, 3, 2.8);
    }
    for (let i = 0; i < 14; i++) {
      const a = turn * (i / 15 + 0.16),
        u = cos(a),
        v = sin(a),
        d = 73 + r() * 26;
      s(
        [
          [-8, -6, 2.7],
          [u * 36 + 2, v * 36, 1.47],
          [u * d, v * d, 0.14],
        ],
        stock,
        0.46,
        0.28,
      );
      s(
        [
          [-7, -6, 1.6],
          [u * 36 + 3, v * 36, 1.5],
          [u * (d + 2), v * d, 0],
        ],
        black,
        0.47,
        0.29,
      );
      if (i % 2 === 0)
        s(
          [
            [u * 54, v * 54, 1.3],
            [u * 66 + v * 6, v * 66 - u * 6, 1],
            [u * 79 + v * 18, v * 79 - u * 18, 0],
          ],
          stock,
          0.43,
          0.12,
        );
      if (i < 6) b(u * (d - 19), v * (d - 19), 2.8, 2.5, stock, 0.7, a, 0.5, 0.3);
    }
    b(-8, -6, 3.6, 4.1, stock, 0.84);
    ctx.restore();
  }
  function lotus(ctx, p, x, y) {
    const { s, w, b } = brush(ctx, p, 108),
      r = I.random(31);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.29);
    const petal = (angle, len, width, shade) => {
      ctx.save();
      ctx.rotate(angle);
      const g = ctx.createLinearGradient(0, -len, 0, 0);
      g.addColorStop(0, shade);
      g.addColorStop(0.65, stock);
      g.addColorStop(1, '#eac5a6');
      w(
        [
          [0, 1],
          [-width * 0.74, -len * 0.27],
          [-width, -len * 0.52],
          [-width * 0.68, -len * 0.74],
          [1, -len],
          [width * 0.73, -len * 0.72],
          [width, -len * 0.52],
          [width * 0.7, -len * 0.24],
        ],
        g,
        1,
        0.88,
        0.18,
      );
      s(
        [
          [0, 1, 0.6],
          [-width, -len * 0.45, 1.1],
          [-width * 0.72, -len * 0.72, 0.8],
          [1, -len, 1.5],
          [width, -len * 0.52, 0.7],
          [0, -2, 0],
        ],
        '#a03735',
        0.75,
        0.43,
        0.3,
      );
      for (let i = 0; i < 4; i++)
        s(
          [
            [0, -len, 0],
            [(i - 2) * width * 0.32, -len * 0.65, 1.2],
            [0, -len * 0.18, 0],
          ],
          '#d24b4e',
          0.43,
          0.37,
        );
      ctx.restore();
    };
    for (let i = -3; i <= 3; i++) petal(0.27 * i, 68 + r() * 24, 16 + r() * 4, '#b93841');
    for (let i = 0; i < 21; i++) b(r() * 28 - 14, -27 - r() * 13, 1.4, 2.1, '#b27423', 0.98);
    for (let i = -3; i <= 3; i++) petal(0.47 * i, 36 + r() * 27, 16 + r() * 9, '#e67872');
    petal(-0.24, 34, 21, '#df6260');
    ctx.restore();
  }
  function pond(ctx, p) {
    const { s, b } = brush(ctx, p, 2423),
      r = I.random(241);
    s(
      [
        [76, 549, 0.1],
        [134, 498, 3],
        [230, 318, 5],
        [230, 199, 3],
        [207, 154, 1],
      ],
      soot,
      0.63,
      0.32,
    );
    s(
      [
        [-14, 297, 4],
        [52, 248, 6],
        [122, -30, 1],
      ],
      soot,
      0.66,
      0.34,
    );
    s(
      [
        [696, 556, 4],
        [776, 380, 7],
        [876, 260, 2],
      ],
      soot,
      0.56,
      0.41,
    );
    leaf(ctx, p, 234, 273, -23, 106, 1, '#456862', 0.38);
    leaf(ctx, p, 214, 900, 212, 138, 2.5, '#557971', 0.34);
    leaf(ctx, p, 445, 33, 15, 165, 2, '#193c3b', 0.95);
    leaf(ctx, p, 149, 148, 71, 119, -0.8, '#224b47', 0.92);
    leaf(ctx, p, 148, 44, 222, 98, 0.38, '#163435', 0.81);
    leaf(ctx, p, 481, 884, 409, 183, 2.8, '#163433', 0.85);
    leaf(ctx, p, 590, 708, 545, 114, -2.4, '#315c54', 0.74);
    leaf(ctx, p, 188, 982, 305, 97, 1.5, '#1c4342', 0.94);
    lotus(ctx, p, 201, 170);
    for (let j = 0; j < 42; j++) {
      const x = j % 2 === 0 ? r() * 204 : 763 + r() * 220,
        y = j % 2 === 0 ? 150 + r() * 244 : 236 + r() * 300;
      b(x, y, r() * 3.2, r() * 3.4, black, 0.53, 0.21, 1, 0.7);
    }
  }
  function fish(ctx, p, a, phase, red, bad) {
    const { s, w, b } = brush(ctx, p, red ? 368 : 826);
    const tone = red ? '#cb3522' : '#193132',
      pool = red ? '#ac281d' : '#0a1a20',
      light = red ? '#e26431' : '#37585d';
    const radius = 172,
      beat = sin(phase);
    ctx.save();
    ctx.translate(492 + radius * cos(a), 274 + radius * sin(a));
    ctx.rotate(a + PI / 2);
    function point(u, v, z) {
      const angle = u / radius;
      const wave = sin(phase + u * 0.026) * Math.pow(Math.max(0, -u) / 232, 2) * 25 * p.wind;
      let x = sin(angle) * (radius - v),
        y = radius - cos(angle) * (radius - v) + wave;
      if (bad) {
        x = radius * sin(-0.52) + (u + 89) * 0.87 + v * 0.5;
        y = radius * (1 - cos(-0.52)) - (u + 89) * 0.5 + v * 0.87;
      }
      return [x, y, z];
    }
    const mark = (knots, ...args) =>
      s(
        knots.map((k) => point(...k)),
        ...args,
      );
    const body = (knots, ...args) =>
      w(
        knots.map((k) => point(...k)),
        ...args,
      );
    const spot = (u, v, rx, ry, ...args) => {
      const [x, y] = point(u, v);
      b(x, y, rx, ry, ...args);
    };
    for (const k of [1, -1]) {
      const angle = beat * k * 9,
        reach = bad ? 51 : 50 + angle;
      body(
        [
          [-9, k * 25],
          [-18, k * reach],
          [-44, k * (reach + 10)],
          [-58, k * (reach + 5)],
          [-45, k * 29],
        ],
        light,
        0.31,
        2.3,
        2.8,
      );
      for (let j = 0; j < 8; j++) {
        mark(
          [
            [-13 - j * 3, 23 * k, 1.8],
            [-25 - j * 3.4, (reach - 6) * k, 2.5],
            [-29 - j * 4, (reach + 9 - j * 0.8) * k, 0.1],
          ],
          tone,
          0.54,
          0.37,
        );
      }
      mark(
        [
          [-91, k * 12, 1],
          [-103, k * 21, 11],
          [-127, k * 30, 0],
        ],
        light,
        0.55,
        0.38,
      );
      body(
        [
          [-154, k * 5],
          [-186, k * 18],
          [-220, k * 31],
          [-233, k * 30],
          [-211, k * 19],
          [-200, k * 2],
          [-163, -k * 6],
        ],
        light,
        0.41,
        2.1,
        2,
      );
      for (let j = 0; j < 8; j++) {
        mark(
          [
            [-145, k * 3, 0],
            [-179, k * (j * 2), 4.3],
            [-204 - j * 4, k * (j * 4 + 4), 0],
          ],
          tone,
          0.57,
          0.49,
        );
      }
    }
    mark(
      [
        [-182, 0, 1],
        [-129, 0, 25],
        [-76, 0, 44],
        [-26, 0, 62],
        [8, 0, 54],
        [30, 0, 37],
        [40, 0, 7],
      ],
      tone,
      0.94,
      0.24,
      1.6,
    );
    spot(9, 0, 31, 26, tone, 0.99, 0, 1.3, 1.4);
    mark(
      [
        [-172, 1, 0],
        [-100, 2, 15],
        [-59, 2, 36],
        [-15, 1, 29],
        [16, 0, 12],
        [34, 2, 0],
      ],
      light,
      0.86,
      0.26,
      1.3,
    );
    // The islands of uninked flank turn with the spine.
    if (red) {
      mark(
        [
          [-134, -2, 1],
          [-102, -9, 12],
          [-90, 3, 19],
          [-79, 22, 1],
        ],
        stock,
        0.91,
        0.12,
      );
      mark(
        [
          [-79, -21, 0],
          [-61, -12, 22],
          [-53, 7, 24],
          [-61, 23, 0],
        ],
        stock,
        0.92,
        0.14,
      );
      spot(-43, 8, 12, 13, stock, 0.97, 0.2, 2, 0.8);
      mark(
        [
          [-33, -28, 0],
          [-21, -13, 17],
          [-17, 12, 20],
          [-26, 26, 4],
        ],
        stock,
        0.96,
        0.05,
      );
      spot(-73, 7, 8, 6, black, 0.91, -0.5, 1.5, 1.1);
      spot(-106, -4, 5, 7, black, 0.93, 0.3, 1, 0.6);
      spot(-47, -13, 7, 6, black, 0.94, 0.2, 1, 0.7);
      spot(-32, -19, 5, 4, black, 0.76, 0.6, 0.6, 0.5);
    } else {
      mark(
        [
          [-154, -4, 0],
          [-96, -14, 9],
          [-67, -11, 17],
          [-44, -19, 15],
          [-18, -18, 4],
          [23, -20, 0],
        ],
        '#819286',
        0.63,
        0.59,
      );
      mark(
        [
          [-94, 16, 2],
          [-53, 13, 14],
          [-21, 21, 27],
          [25, 18, 0],
        ],
        pool,
        0.96,
        0.13,
      );
      spot(-61, 8, 13, 7, stock, 0.9, -0.39, 2, 1.1);
      spot(-28, 1, 10, 8, stock, 0.96, 0.9, 2.4, 1.1);
      spot(4, -7, 13, 9, stock, 0.86, 0.4, 1.5, 0.9);
      spot(9, -6, 8, 6, rust, 0.85, 0.4, 1, 0.8);
    }
    for (const k of [-1, 1]) {
      mark(
        [
          [4, k * 24, 0],
          [-4, k * 20, 2.4],
          [-10, k * 12, 0],
        ],
        pool,
        0.91,
        0.14,
      );
      const [x, y] = point(19, k * 21);
      b(x, y, 5, 4.1, stock, 0.95, 0, 0.42, 0.38);
      b(x, y, 3.6, 3.3, '#090e10', 1, 0.3, 0.3, 0.2);
      b(x + 0.9, y - 1, 0.97, 0.9, stock, 0.98, 0, 0.1, 0.1);
      mark(
        [
          [38, k * 5, 1.35],
          [44, k * 15, 1.2],
          [38, k * 31, 0],
        ],
        pool,
        0.97,
        0.24,
      );
      mark(
        [
          [34, k * 12, 0.37],
          [27, k * 21, 2.5],
          [15, k * 26, 0],
        ],
        pool,
        0.79,
        0.2,
      );
    }
    mark(
      [
        [-123, 0, 0],
        [-101, -4, 4],
        [-47, 1, 8],
        [-23, 1, 0],
      ],
      pool,
      0.68,
      0.53,
    );
    mark(
      [
        [-132, 0, 0],
        [-102, -6, 3.4],
        [-59, -2, 3],
        [-41, -3, 0.1],
      ],
      stock,
      0.59,
      0.34,
    );
    mark(
      [
        [6, -12, 0],
        [20, -12, 2.7],
        [31, -5, 0],
      ],
      stock,
      0.83,
      0.51,
    );
    for (let i = 0; i < 18; i++) {
      const x = -37 - Math.floor(i / 3) * 11,
        y = (i % 3) * 7 - 11;
      mark(
        [
          [x, y - 3, 0],
          [x - 4, y, 1],
          [x, y + 3, 0],
        ],
        stock,
        0.46,
        0.28,
      );
    }
    ctx.restore();
  }
  function swim(ctx, frame, p, bad) {
    const t = frame / 168,
      phase = turn * t;
    plate(ctx, 'pond', p, (c) => pond(c, p));
    const { s } = brush(ctx, p, 468);
    for (let j = 0; j < 5; j++) {
      const u = (t * 2 + j * 0.2) % 1,
        r = 57 + u * 154;
      const x = j % 2 ? 337 : 645,
        y = j % 2 ? 273 : 251;
      for (let k = 0; k < 2; k++) {
        const pts = [];
        for (let i = 0; i <= 12; i++) {
          const a = PI * (k + (0.63 * i) / 12) + j * 1.38;
          pts.push([x + cos(a) * r, y + sin(a) * r * 0.91, sin((PI * i) / 12) * 1.9]);
        }
        s(pts, '#386968', 0.29 * sin(PI * u), 0.49);
      }
    }
    fish(ctx, p, phase + PI, phase * 5 + 0.38, false, bad);
    fish(ctx, p, phase, phase * 5, true, bad);
    I.create(ctx).tooth(0.7);
  }
  globalThis.RezicsStudy = {
    id: 'ink',
    number: '10',
    name: 'Ink landscape',
    blurb: 'Wet ridges dissolve into mist as split bristles catch the nearest edge.',
    controls,
    clips: [
      {
        id: 'morning-ferry',
        title: 'Morning ferry',
        frames: 168,
        hero: 74,
        events: [14, 69, 126],
        note: 'A pole catches the river and the skiff leaves its bank of mist. Follow the three intervals of pale wash between the near pines and the sun.',
        fault: 'Equally dark peaks wall off the air behind the ferryman.',
        fix: 'Dilute each receding ridge and let its foot disappear into paper.',
        paint: crossing,
      },
      {
        id: 'winter-plum',
        title: 'Winter plum',
        frames: 144,
        hero: 36,
        events: [36, 72, 108],
        note: 'The magpie bows into a single open flower. Loaded petals give way to scattered buds along the bare twigs.',
        fault: 'Repeating one opaque flower stamp hides the turning branches.',
        fix: 'Vary petal load, foreshortening and the proportion of closed buds.',
        paint: plumWind,
      },
      {
        id: 'lotus-current',
        title: 'Lotus current',
        frames: 168,
        hero: 23,
        events: [23, 65, 107, 149],
        note: 'Two carp turn through the blank water. A bend runs from each painted flank to the last broken hairs of the fin.',
        fault: 'Straight bodies slide around the pool as rigid cutouts.',
        fix: 'Curve the pressure stroke around the swim path and delay the tail.',
        paint: swim,
      },
    ],
  };
})();
