// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const P = globalThis.RezicsPaper;
  const { sin, cos, PI, min, max } = Math,
    tau = 2 * PI;
  const controls = [
    { id: 'spacing', label: 'Layer spacing', min: 0.25, max: 1.8, value: 1, step: 0.05, unit: '×' },
    { id: 'light', label: 'Cast angle', min: 15, max: 165, value: 65, step: 5, unit: '°' },
    { id: 'edge', label: 'Cut thickness', min: 0, max: 3, value: 1.25, step: 0.25, unit: 'px' },
    { id: 'grain', label: 'Pulp texture', min: 0, max: 0.6, value: 0.2, step: 0.02, unit: '' },
  ];
  const path = (p) => (typeof p === 'string' ? new Path2D(p) : p);
  function oval(x, y, rx, ry = rx, a = 0) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, a, 0, tau);
    return p;
  }
  function rect(x, y, w, h, r = 0) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    return p;
  }
  function ease(x, a, b) {
    const t = max(0, min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  const beat = (x, a, b, c, d) => ease(x, a, b) * (1 - ease(x, c, d));
  function tools(ctx, params) {
    const angle = (params.light * PI) / 180;
    const screen = ctx.getTransform();
    function direction(strength = 0.89) {
      const m = ctx.getTransform().inverse().multiply(screen);
      const dx = m.a * cos(angle) + m.c * sin(angle);
      const dy = m.b * cos(angle) + m.d * sin(angle);
      const k = strength / Math.hypot(dx, dy);
      return [dx * k, dy * k];
    }
    function stock(seed = 7) {
      return {
        seed,
        direction: direction(),
        texture: params.grain,
        thickness: params.edge,
        shade: '#111e3078',
        softness: 0.78,
      };
    }
    function grad(x1, y1, x2, y2, ...stops) {
      const g = ctx.createLinearGradient(x1, y1, x2, y2);
      stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
      return g;
    }
    function at(x, y, a, draw, sx = 1, sy = sx) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.scale(sx, sy);
      try {
        draw();
      } finally {
        ctx.restore();
      }
    }
    function clip(p, draw) {
      ctx.save();
      ctx.clip(path(p));
      try {
        draw();
      } finally {
        ctx.restore();
      }
    }
    function fill(p, color) {
      ctx.fillStyle = color;
      ctx.fill(path(p));
    }
    function dot(x, y, r, color, h = r, a = 0) {
      fill(oval(x, y, r, h, a), color);
    }
    function stroke(p, color, width = 1) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke(path(p));
    }
    function cut(p, color, gap, inside, seed = 7, opt = {}) {
      P.cut(ctx, path(p), color, { ...stock(seed), gap: gap * params.spacing, ...opt }, inside);
    }
    function paste(p, color, gap = 2) {
      cut(p, color, gap, null, 0, { texture: 0, thickness: 0.63 * params.edge });
    }
    function base(color) {
      ctx.lineJoin = ctx.lineCap = 'round';
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 960, 540);
      P.fibre(ctx, params.grain, 128);
    }
    return { ctx, params, direction, stock, grad, at, clip, fill, dot, stroke, cut, paste, base };
  }

  // Gilded swallowtail. One continuous dark skeleton carries the colored
  // inlays. The outermost windows are punched through the entire assembly.
  const fore = path(
    'M0 -22C32 -86 88 -135 164 -167C211 -187 299 -214 321 -195C344 -175 309 -119 305 -95Q301 -83 303 -66Q303 -47 288 -40Q297 -14 274 0Q278 25 252 32Q249 57 224 59C210 79 185 72 166 65C99 66 31 47 0 13Z',
  );
  const aft = path(
    'M0 -8C63 -27 179 -10 219 28Q256 54 232 86Q237 103 219 113Q220 134 193 140C178 148 170 174 167 207Q164 232 151 225C135 218 158 178 136 163Q113 181 95 164Q69 178 54 152Q29 154 25 124Q9 114 13 87Q-1 63 0 -8Z',
  );
  const border = [
    [309, -177, 9, 4, -0.7],
    [307, -155, 10, 4, -0.94],
    [300, -131, 10, 4, -1.18],
    [291, -105, 8, 4, -1.25],
    [288, -70, 12, 5, -1.22],
    [274, -24, 11, 5, -1.12],
    [255, 12, 10, 5, -0.87],
    [230, 42, 10, 5, -0.67],
    [198, 56, 8, 3, -0.3],
  ];
  const foreCut = P.pierce(fore, ...border.map(([x, y]) => oval(x, y, 2.1)));
  const palette = { ink: '#182138', trim: '#462338', ivory: '#fff2bd', orange: '#ed5326', gold: '#ffbf3b' };
  function hindInlay(d) {
    const { grad, fill, dot, stroke, paste } = d;
    const { ink, trim, ivory, gold } = palette;
    paste(
      'M5 8Q156 -22 217 55Q222 72 200 89Q206 105 182 112Q180 133 153 126Q128 159 106 142Q75 156 66 130Q40 129 42 105Q18 94 25 75Q6 48 5 8Z',
      grad(102, 3, 128, 149, '#ae2c34', '#f95c28', '#fca52b'),
      3.5,
    );
    fill('M6 12Q37 44 62 130Q37 59 6 12M5 11Q69 48 106 143Q59 63 5 11M6 12Q141 47 180 124Q121 54 6 12', trim);
    fill('M9 14Q55 43 91 125Q85 89 9 14M9 14Q79 38 118 100Q92 40 9 14', '#ffc65d');
    for (const [x, y, r, a] of [
      [31, 100, 7, 0.94],
      [54, 137, 9, 0.6],
      [87, 153, 10, 0.18],
      [120, 156, 10, -0.28],
      [186, 128, 9, -0.42],
      [211, 103, 8, -0.8],
      [222, 76, 6, -0.82],
    ]) {
      dot(x, y, r, '#88d1bb', r * 0.42, a);
      dot(x + 3, y + 7, 2, ivory);
    }
    fill('M154 151Q176 141 166 167Q159 193 157 213Q150 200 156 184Q161 160 154 151', gold);
    paste(oval(146, 96, 42, 40, -0.38), '#ffd55c', 3.4);
    fill(oval(145, 95, 36, 34, -0.38), ink);
    fill(oval(145, 94, 29, 27, -0.38), '#4bc4b0');
    fill(oval(146, 89, 24, 23, -0.38), ink);
    fill('M128 86Q151 61 166 88Q149 79 132 93Z', ivory);
    stroke('M130 115Q151 129 165 108', '#f9ecad', 2);
    dot(151, 96, 5.8, '#ff9a34');
    dot(158, 91, 2.7, ivory);
  }
  function foreInlay(d) {
    const { grad, fill, dot, stroke, paste } = d;
    const { trim, ivory, gold } = palette;
    paste(
      'M9 -15Q92 -153 277 -185C260 -157 274 -132 255 -108Q268 -86 253 -66Q265 -36 236 -22Q240 0 216 8Q205 43 176 38Q151 58 116 45Q30 32 9 11Z',
      grad(120, -166, 165, 46, '#ffcb41', '#ff8d2c', '#f34027', '#bf2836'),
      3,
    );
    fill('M7 -10Q95 -128 257 -176Q117 -124 47 -19Q24 -2 7 -10Z', '#ffdb54');
    fill('M0 6Q84 -129 282 -183Q202 -147 148 -51Q85 -7 0 6Z', '#fc7332');
    fill('M6 -2Q59 -109 226 -167Q174 -131 162 -108Q92 -83 6 -2Z', '#ffad32');
    fill('M19 -8Q110 -114 180 -123Q131 -78 110 -60Q64 -13 19 -8Z', '#ffca45');
    // The long tapered veins end under the margin stock.
    for (const p of [
      'M4 -7Q139 -109 264 -115Q159 -118 4 -7',
      'M5 0Q124 -62 265 -67Q143 -73 5 0',
      'M6 7Q134 -28 245 -22Q166 -38 6 7',
      'M7 7Q100 21 221 8Q174 24 7 7',
      'M5 8Q57 23 182 41Q97 39 5 8',
      'M6 -5Q86 -118 278 -184Q119 -126 6 -5',
      'M38 -26Q116 -43 150 -119Q134 -64 38 -26',
    ])
      fill(p, trim);
    fill('M5 9Q27 -31 133 -87Q83 -49 66 -14Q100 -24 141 -22Q114 -19 95 -11Q50 12 5 9', '#ae2934');
    fill('M9 5Q41 -31 85 -46Q62 -33 39 -4L9 10Z', gold);
    fill('M6 17Q79 11 164 48Q96 37 6 17Z', '#ff782b');
    // An oblique band of ivory inlays, each registered to its own cell.
    for (const p of [
      'M188 -121Q215 -158 253 -168Q233 -151 231 -124Q204 -125 188 -121Z',
      'M177 -105Q192 -112 222 -110Q204 -97 205 -78Q183 -79 156 -71Z',
      'M151 -61Q174 -68 198 -65Q186 -56 186 -36Q170 -35 144 -33Z',
      'M141 -21Q160 -27 182 -21Q170 -15 172 2Q152 4 133 3Z',
      'M130 13L164 17Q153 26 151 33L129 26Z',
    ])
      paste(p, ivory, 1.8);
    for (const [x, y, r, h, a] of border) {
      dot(x, y, r + 3, '#ffca52', h + 0.1, a);
    }
    for (const [x, y, r, h, a] of [
      [286, -166, 13, 5, -1.12],
      [275, -125, 11, 4, -1.42],
      [274, -87, 9, 5, -1.39],
      [264, -46, 13, 6, -1.28],
      [245, -10, 11, 5, -1.1],
      [218, 22, 10, 5, -0.75],
      [184, 40, 9, 4, -0.44],
    ]) {
      dot(x, y, r, '#8ed1b6', h, a);
    }
    for (const [x, y] of [
      [272, -177],
      [265, -148],
      [284, -141],
      [271, -104],
      [276, -65],
      [257, -24],
      [233, 10],
      [204, 36],
      [164, 50],
      [145, 44],
    ]) {
      dot(x, y, 3, ivory);
    }
    stroke('M11 16Q66 53 152 55', '#ffae32', 2);
    fill('M11 17Q42 42 88 44Q39 27 11 17', '#6ed0b7');
  }
  function butterfly(d, frame, bad) {
    const { ctx, grad, at, fill, dot, cut, paste, stock, direction, params } = d;
    const wave = (tau * frame) / 120;
    const wing = (t) =>
      0.16 +
      1.12 * (1 - beat(t, 2, 35, 91, 118)) +
      0.35 * beat(t, 38, 50, 51, 63) +
      0.77 * beat(t, 64, 73, 74, 89);
    const { ink, gold, ivory } = palette;
    at(484, 268, -0.075, () => {
      for (const s of [-1, 1])
        at(
          7 * s,
          0,
          0,
          () => {
            const front = wing(frame) + s * 0.033 * sin(wave * 2);
            const rear = 0.18 + 0.71 * wing(frame - 2) - 0.04 * s;
            // Deliberately separate the pin from the body in the faulty take.
            const drift = bad ? 49 * cos(front) : 0;
            for (const lower of [true, false]) {
              const tilt = lower ? rear : front;
              const settings = {
                ...stock(lower ? 46 : 99),
                x: drift,
                y: lower ? 4 : -4,
                lift: tilt,
                angle: lower ? 0.06 * sin(wave + 0.4) : -0.04 * sin(wave * 2),
                gap: 8 * params.spacing,
                direction: direction(0.31 * params.spacing),
                shade: '#31203270',
                blur: 3.8 + 5 * sin(tilt),
                rule: lower ? 'nonzero' : 'evenodd',
              };
              P.hinge(ctx, lower ? aft : foreCut, ink, settings, () => {
                if (lower) hindInlay(d);
                else foreInlay(d);
                const shade = s > 0 ? '#ffeeae' : '#3b1536';
                fill(
                  lower ? aft : fore,
                  grad(
                    0,
                    0,
                    262,
                    0,
                    '#0c213758',
                    '#11223900',
                    shade +
                      Math.round(76 * sin(tilt))
                        .toString(16)
                        .padStart(2, '0'),
                  ),
                );
              });
            }
          },
          s,
          1,
        );
      for (const s of [-1, 1])
        at(
          0,
          -39,
          0.13 * s * sin(wave * 2),
          () => {
            paste('M3 0C14 -37 33 -80 66 -98C34 -74 22 -50 7 4Z', ink, 4);
            paste(oval(67, -99, 12, 4.5, -0.72), ink, 3);
            dot(72, -103, 5.3, gold, 2.3, -0.7);
          },
          s,
          1,
        );
      cut(
        'M0 133C-10 117 -14 75 -11 35L-18 -8Q-19 -32 0 -40Q19 -32 18 -8L11 35C14 75 10 117 0 133Z',
        grad(-15, 0, 15, 0, '#315565', '#18263c', '#171731'),
        6,
        () => {
          for (let i = 0; i < 7; i++)
            at(0, 28 + i * 14, 0, () => {
              fill('M-13 0Q0 8 13 0L12 4Q0 12 -12 4Z', i % 3 ? '#58b0a4' : gold);
            });
          fill('M-8 16Q-18 -27 0 -29Q-8 -16 -8 16', '#7cccb6');
          dot(0, -8, 3.4, ivory, 10);
        },
      );
      paste(oval(0, -38, 14, 12), ink, 5);
      for (const s of [-1, 1]) {
        dot(11 * s, -40, 4, '#70c7ae', 7);
        dot(11 * s, -43, 2, ivory);
        dot(9 * s, 8, 2.4, gold, 6);
      }
    });
  }

  // A leaf has a long score, a broad lit facet and a tiny torn notch.
  const blade = path(
    'M0 0C-28 -5 -51 -55 -38 -88L-29 -84L-36 -96Q-23 -126 4 -155Q5 -132 26 -101Q38 -79 35 -65L28 -60L35 -61Q33 -19 0 0Z',
  );
  function leaf(d, x, y, angle, size, stock, tilt, gap = 6) {
    const { ctx, at, fill, cut, stroke } = d;
    at(
      x,
      y,
      angle,
      () => {
        cut(
          blade,
          stock,
          gap,
          () => {
            fill('M4 -155C-14 -108 -8 -46 0 0L69 9L62 -165Z', tilt ? '#0317323f' : '#f4ffbb33');
            stroke('M0 2C-13 -66 -9 -120 4 -153', tilt ? '#fdf5ad92' : '#08282d54', 1.6);
            for (let j = 0; j < 3; j++)
              at(-6 - j, -30 - 24 * j, -0.065, () => {
                fill(
                  'M0 0Q17 -14 32 -40Q23 -13 0 0M-2 7Q-20 -10 -30 -34Q-27 -11 -2 7',
                  tilt ? '#fcffdb73' : '#102b3045',
                );
              });
            P.crease(ctx, [-4, -4], [-9, -70], { width: 3, ridge: '#fff6c236', valley: '#14382c21' });
          },
          tilt ? 193 : 23,
        );
      },
      size,
    );
  }
  function blossom(d, x, y, a, size) {
    const { at, cut, fill, dot, paste } = d;
    at(
      x,
      y,
      a,
      () => {
        for (let i = 0; i < 5; i++)
          at(0, 0, (tau * i) / 5, () => {
            cut(
              'M0 0C-38 -16 -27 -54 -10 -53L0 -49Q16 -60 25 -37Q27 -13 0 0Z',
              i % 2 ? '#e76a44' : '#ed8451',
              4,
              () => {
                fill('M-5 -2Q-19 -21 -11 -39Q-12 -19 -5 -2M-1 -4Q19 -27 10 -42Q13 -20 -1 -4', '#b63c36');
              },
            );
          });
        paste(oval(0, 0, 17), '#dd4926', 3);
        for (let i = 0; i < 9; i++) dot(13 * cos((tau * i) / 9), 13 * sin((tau * i) / 9), 2.8, '#ffd152');
        dot(0, 0, 8, '#ffcb4a');
        dot(1, -1, 4.6, '#ffeb96');
      },
      size,
    );
  }
  // Keep one full-resolution backing at a time. A different sheet, size,
  // transform or material setting invalidates it, independently of seek order.
  let backing;
  function background(ctx, params, draw) {
    const { width, height } = ctx.canvas;
    const transform = ctx.getTransform();
    const key = [width, height, ...transform.toFloat64Array(), ...controls.map((c) => params[c.id])].join(',');
    if (!backing || backing.draw !== draw || backing.key !== key) {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const g = canvas.getContext('2d');
      g.setTransform(transform);
      draw(tools(g, params));
      backing = { key, draw, canvas };
    }
    ctx.save();
    ctx.resetTransform();
    ctx.drawImage(backing.canvas, 0, 0);
    ctx.restore();
  }
  function gardenBorder(d) {
    const { grad, base, cut, at, fill, dot } = d;
    base(grad(30, 0, 915, 515, '#adceb2', '#ede7b2', '#acd2b0'));
    // Clipped sprays around the edge leave a quiet field under the wings.
    const sprays = [
      [-18, 331, 0.76, 1.25, '#438d73'],
      [-16, 265, 0.22, 1.34, '#266e5b'],
      [-34, 179, 0.85, 1.06, '#126359'],
      [106, -34, 2.36, 1.29, '#368772'],
      [235, -14, 1.7, 0.84, '#5e9c69'],
      [964, -25, 4.37, 1.18, '#397f68'],
      [958, 40, 3.67, 0.98, '#326851'],
      [947, 328, -0.59, 1.25, '#26836c'],
      [989, 246, -0.68, 0.91, '#4c946c'],
      [988, 443, -0.67, 1.24, '#366f57'],
      [862, 574, -1.12, 1.27, '#4d9870'],
      [808, 598, -0.5, 1.02, '#367557'],
      [185, 584, 0.35, 1.2, '#5d9465'],
      [89, 560, 0.71, 1.35, '#006459'],
      [71, 585, 0.04, 1.62, '#33815b'],
      [-8, 436, 0.72, 0.87, '#74a263'],
    ];
    for (const [i, [x, y, a, k, col]] of sprays.entries()) leaf(d, x, y, a, k, col, i % 3, 8);
    for (const [x, y, a, size] of [
      [10, 338, 1.18, 0.73],
      [714, 573, 0.82, 0.93],
      [819, -37, 4.32, 0.87],
      [42, 86, 1.03, 0.72],
    ]) {
      at(
        x,
        y,
        a,
        () => {
          cut('M-1 0Q17 -89 3 -173Q23 -87 2 0', '#22634b', 4);
          for (let i = 0; i < 4; i++)
            at(8, -57 - i * 29, 0, () => {
              for (const s of [1, -1])
                at(
                  0,
                  0,
                  s * 0.92,
                  () => {
                    cut('M0 1Q-25 -29 2 -47Q19 -16 0 1', i % 2 ? '#479269' : '#216850', 5);
                    fill('M1 2L-3 -21L2 -43Z', '#cee388');
                  },
                  1 - i * 0.11,
                );
            });
          dot(4, -175, 7, '#d96036');
        },
        size,
      );
    }
    for (const [x, y, a, k] of [
      [74, 85, 0.4, 0.92],
      [97, 40, -0.25, 0.52],
      [897, 425, 0.2, 1.18],
      [849, 478, 0.69, 0.71],
      [55, 483, 0.33, 0.67],
    ]) {
      blossom(d, x, y, a, k);
    }
    for (const [i, [x, y, a, k]] of [
      [-38, 92, 0.67, 1.17],
      [153, -32, 2.64, 0.68],
      [-20, 566, 0.76, 1.27],
      [94, 600, 0.98, 1.49],
      [952, 564, -0.8, 1.14],
      [902, 587, 0.07, 1.04],
      [996, 155, -0.47, 1.48],
      [989, -26, 4.33, 1.13],
    ].entries()) {
      leaf(d, x, y, a, k, i % 2 ? '#103f40' : '#144f4b', i % 2, 12);
    }
  }
  function garden(ctx, frame, params, bad) {
    background(ctx, params, gardenBorder);
    butterfly(tools(ctx, params), frame, bad);
  }

  // The book. All page patterns start on the gutter, with positive x toward
  // the fore edge. The cover turns through pi before the diorama settles.
  const cloth = path('M0 190Q88 118 366 154L445 472Q170 434 36 499Q0 519 -3 497Z');
  const block = path('M0 199Q103 133 352 168L420 456Q126 424 0 494Z');
  const page = path('M0 200Q76 130 347 164L407 425Q150 388 0 469Z');
  const bookBlue = '#10304b',
    pageCream = '#fff2cc',
    vermilion = '#ed492b';
  function bookTable(d) {
    d.base(d.grad(44, -66, 754, 650, '#ffac54', '#f77b3f', '#cc4233'));
  }
  function printPage(d) {
    const { stroke, fill, at } = d;
    fill('M0 189Q92 120 365 152L355 183Q104 145 0 219Z', '#fffcdd9f');
    stroke('M14 214Q111 148 331 180L382 407Q163 377 14 442', '#c6a466', 1.3);
    stroke('M16 224Q116 158 326 186L373 398Q168 371 16 434', '#d4b774', 1);
    for (let i = 0; i < 6; i++)
      at(0, 4 * i, 0, () => {
        stroke('M19 395Q170 354 331 369', '#c3986445', 1.3);
      });
    fill('M0 174L0 490L43 443L37 179Z', d.grad(0, 0, 43, 0, '#8858397e', '#b6955318', '#fff0bd00'));
  }
  function bookHalf(d) {
    const { cut, grad, fill, stroke, at } = d;
    cut(
      cloth,
      bookBlue,
      13,
      () => {
        fill('M0 484Q148 401 450 460V482Q155 463 0 510Z', '#163f5b');
        stroke('M7 501Q113 424 441 468', '#eba64c', 2.4);
      },
      34,
    );
    cut(block, grad(0, 390, 0, 478, '#f8c373', '#e9ac63', '#bc6c3b'), 4, () => {
      for (const y of [3, 6, 11, 14, 19, 22])
        at(0, y, 0, () => {
          stroke('M0 469Q150 388 415 426', '#fff0b39e', 1.6);
        });
      fill('M347 164L359 167L426 462L405 432Z', '#cf904a');
      stroke('M350 162L411 439', '#ffe5aa', 2.4);
    });
    cut(page, grad(0, 293, 381, 223, '#efc579', '#fff3ce', '#fff6db', '#ffe8ae'), 4, () => printPage(d), 147);
  }
  function coverPrint(d) {
    const { stroke, fill, at, dot, paste } = d;
    const foil = '#ffd375';
    stroke('M21 212Q134 144 341 181L403 437Q160 408 21 474Z', foil, 2.5);
    stroke('M28 217Q130 153 337 188L394 428Q193 401 28 464Z', foil, 1);
    stroke('M57 196L68 448', foil, 1.6);
    at(
      214,
      288,
      -0.1,
      () => {
        for (const r of [112, 104, 73]) stroke(oval(0, 0, r), foil, 1.6);
        for (let i = 0; i < 36; i++)
          at(0, 0, (i * tau) / 36, () => {
            stroke(i % 3 ? 'M0 -96V-102' : 'M0 -89V-102', foil, 2);
          });
        for (let i = 0; i < 8; i++)
          at(0, 0, (PI * i) / 4, () => {
            const p = i % 2 ? 'M0 -69L19 -10L0 0L-19 -10Z' : 'M0 -101L22 -7L0 2L-22 -7Z';
            fill(p, foil);
            fill(i % 2 ? 'M0 -69L0 0L19 -10Z' : 'M0 -101L0 2L22 -7Z', '#df7847');
          });
        paste(oval(0, 0, 17), bookBlue);
        dot(0, 0, 9, foil);
      },
      1,
      0.9,
    );
    for (let i = 0; i < 4; i++)
      at(0, 6 * i, 0, () => {
        stroke(
          'M113 399Q123 390 134 396T155 395T176 394T197 393T218 392T239 391T260 390T281 389T302 388',
          foil,
          2,
        );
      });
    for (const [x, y] of [
      [99, 221],
      [329, 211],
      [348, 379],
      [95, 397],
    ])
      at(x, y, 0, () => {
        fill('M0 -16L3 -3L12 0L3 4L0 16L-4 4L-12 0L-4 -3Z', foil);
      });
  }
  function binding(d, open) {
    const { ctx, params, stock, direction, at, cut, fill } = d;
    const turn = PI * open;
    const pose = {
      lift: turn,
      ...stock(72),
      gap: 5 * params.spacing,
      shade: '#67233667',
      direction: direction(0.28 * params.spacing),
      blur: 5 + 6 * sin(turn),
    };
    P.hinge(ctx, cloth, bookBlue, pose, () => {
      if (open > 0.5) bookHalf(d);
      else coverPrint(d);
    });
    if (open > 0.5) {
      P.crease(ctx, [0, 200], [0, 468], { width: 9, valley: '#61302252', ridge: '#acca8b22' });
      at(
        0,
        0,
        0,
        () => {
          cut('M198 428Q224 424 243 425L272 522L245 507L226 528Z', '#be3028', 6, () => {
            fill('M203 424L209 424L239 531L231 532Z', '#ef8848');
            fill('M230 420L234 420L265 527L258 525Z', '#ef8848');
            fill('M189 424L249 420L249 433L189 437Z', '#6b233064');
          });
        },
        cos(turn),
        1,
      );
    }
  }

  // A scored card rises behind the next card. Its fixed half sits on the
  // right page. The left half follows the book as it swings around the spine.
  function popPanel(d, profile, stock, y, turn, raise, art, seed) {
    const { ctx, at, params, direction } = d;
    const height = 0.34 + 0.66 * raise;
    at(0, y, 0, () => {
      const fold = PI * (1 - turn);
      const side = cos(fold);
      const base = path(profile);
      // Compress a second copy into the page plane for the foot shadow.
      for (const s of [1, -1]) {
        if (s < 0 && side < 0.01) continue;
        at(
          0,
          0,
          0,
          () => {
            ctx.beginPath();
            ctx.rect(s < 0 ? -450 : 0, -480, 450, 520);
            ctx.clip();
            ctx.transform(1, 0, -0.16 * raise * cos((params.light * PI) / 180), 0.38 - raise * 0.45, 0, 0);
            ctx.fillStyle = '#3c24445a';
            ctx.fill(base);
          },
          s < 0 ? side : 1,
          1,
        );
      }
      at(
        0,
        0,
        0,
        () => {
          P.fold(
            ctx,
            base,
            stock,
            {
              ...d.stock(seed),
              from: [0, 0],
              to: [0, -335],
              lift: fold,
              shade: null,
              direction: direction(0.33),
              width: 5,
              thickness: params.edge * 1.22,
            },
            (_, surface) => {
              art(surface);
              if (surface !== 'fixed') {
                ctx.fillStyle = surface === 'back' ? '#1539549e' : '#fffae325';
                ctx.fillRect(-460, -390, 460, 400);
              }
            },
          );
        },
        1,
        height,
      );
    });
  }
  function cloud(d, x, y, size, flip = 1) {
    const { at, cut, fill } = d;
    at(
      x,
      y,
      0,
      () => {
        cut(
          'M-74 7Q-64 -6 -48 -3Q-35 -27 -18 -19Q-7 -50 23 -47Q51 -44 53 -17Q76 -13 82 4L96 6Q68 11 -74 7Z',
          '#fffae6',
          4,
          () => {
            fill('M-73 6Q9 3 85 4L76 13H-74Z', '#c1e6df');
          },
        );
      },
      size * flip,
      size,
    );
  }
  function gull(d, x, y, scale, flap) {
    const { at, paste } = d;
    at(
      x,
      y,
      0,
      () => {
        for (const sign of [-1, 1])
          at(
            0,
            0,
            sign * flap,
            () => {
              paste('M-2 -2Q13 -29 41 -13Q20 -18 1 8Z', '#fffdec', 2.7);
            },
            sign,
            1,
          );
      },
      scale,
    );
  }
  function skyPanel(d, frame, open, rise) {
    const { grad, cut, fill, dot, stroke } = d;
    const sky =
      'M-304 0L-304 -84Q-301 -117 -271 -124C-253 -213 -202 -246 -132 -246Q-88 -266 -26 -246C62 -265 172 -242 194 -181Q257 -172 270 -117Q304 -111 312 -78V0Z';
    popPanel(
      d,
      sky,
      grad(0, -248, 0, -9, '#2b9fac', '#91d3c1', '#fff0bb'),
      298,
      open,
      rise,
      () => {
        for (const y of [-207, -188, -177, -139, -111, -72]) {
          stroke('M-329 ' + y + 'H327', '#fffadd4a', 2);
        }
        cut(oval(-106, -135, 88), '#ffb534', 4, () => {
          fill('M-227 -141H18V-27H-227Z', grad(0, -142, 0, -47, '#ffb534', '#fc7230'));
          for (const y of [-125, -104, -84, -66]) stroke('M-211 ' + y + 'H8', '#fff1a8', 4);
        });
        cloud(d, -217, -109, 0.65);
        cloud(d, -4, -150, 0.44);
        cloud(d, 198, -88, 0.89, -1);
        fill(
          'M-360 6V-23L-291 -46L-263 -35L-229 -62L-192 -43L-157 -54L-117 -31L-64 -64L-28 -40L35 -50L105 -27L185 -62L246 -46L283 -64L331 -46V6Z',
          '#57a697',
        );
        fill('M-361 -10L-233 -25L-158 -15L-12 -41L90 -25L200 -41L314 -13V8H-361Z', '#307b83');
        for (const [x, y, k] of [
          [-172, -181, 0.44],
          [-133, -155, 0.66],
          [164, -155, 0.53],
        ]) {
          gull(d, x + 6 * sin((tau * frame) / 168), y, k, 0.23 * sin((tau * frame) / 42 + x));
        }
        dot(-65, -181, 3, '#ffcf48');
      },
      54,
    );
  }
  function beacon(d, frame, rise) {
    const { at, cut, fill, stroke, grad, paste, dot, clip } = d;
    const flash = 0.5 - 0.5 * cos((tau * frame) / 56);
    at(78, -84, 0, () => {
      // The lens, catwalk and roof are separate pieces cut from dark stock.
      if (rise > 0.05) {
        clip('M0 -175L-147 -101V-264Z', () => {
          at(0, -176, -0.33 + 0.46 * flash, () => {
            fill('M0 0L-145 -27V26Z', grad(-135, 0, 0, 0, '#fff7b100', '#fff0a278', '#ffed96ca'));
          });
        });
      }
      cut('M-28 -156V-193H28V-156L22 -137H-22Z', bookBlue, 4, () => {
        fill(rect(-21, -189, 42, 29), '#f89f34');
        for (const x of [-13, 0, 13]) fill(rect(x - 5, -188, 10, 25), '#ffe785');
        dot(0, -175, 6 + 7 * flash, '#fff9d4');
      });
      paste('M-39 -191Q-24 -207 -5 -213L0 -224L6 -213Q27 -206 39 -191Z', vermilion, 3);
      fill('M0 -223Q0 -199 22 -191H39Q16 -210 6 -213Z', '#a22c31');
      dot(0, -222, 3, bookBlue);
      paste(rect(-39, -194, 78, 5), bookBlue);
      cut('M-29 -146L27 -146L45 17H-47Z', pageCream, 6, () => {
        for (const y of [-99, -36])
          at(0, y, 0, () => {
            fill('M-59 -9L56 -62V-31L-59 22Z', vermilion);
          });
        fill('M8 -153L22 24H48L34 -152Z', '#6c344332');
        fill('M21 -151L36 14H48L34 -152Z', '#72223236');
        fill('M-25 -135L-42 14H-33L-21 -135Z', '#fff7cf98');
        for (const [x, y] of [
          [-2, -109],
          [0, -49],
        ]) {
          paste(rect(x - 5, y, 10, 17, 4), bookBlue, 1.5);
          fill(rect(x - 3, y + 2, 3, 12, 1), '#72b0af');
        }
        paste(rect(-10, -18, 20, 33, 10), bookBlue);
        dot(4, -3, 1.8, '#ffca4a');
      });
      paste(rect(-43, -158, 86, 6), '#11324a');
      paste('M-40 -155H40L28 -139H-27Z', bookBlue);
      stroke('M-41 -157V-171H-28M41 -157V-171H28M-35 -171V-156M35 -171V-156', bookBlue, 2);
      fill(rect(-35, -154, 70, 1.6), '#75b7a8');
      paste(rect(-54, 9, 108, 11), bookBlue);
    });
  }
  function keeper(d) {
    const { at, paste, fill, stroke } = d;
    at(179, -75, 0, () => {
      paste(rect(17, -58, 12, 35), '#fbe0ae');
      paste('M-46 0V-34H-14L7 -56L43 -32V4Z', '#ffe6ba', 4);
      fill('M-42 -31H-9V8H-42Z', '#ce964b');
      paste('M-57 -27L-36 -52H10L-8 -26Z', vermilion, 4);
      stroke('M-11 -29L8 -55L50 -29', '#982d33', 6.8);
      fill(rect(10, -17, 13, 23), '#235167');
      for (const x of [-33, -20, 0, 31]) fill(rect(x - 3, -21, 6, 11), '#225268');
    });
  }
  function headland(d, frame, rise) {
    const { ctx, at, cut, fill, grad, paste } = d;
    const rock =
      'M-14 0L3 -34L14 -43L15 -62L42 -83L85 -78L123 -86L155 -76L193 -81L226 -72L240 -56L243 -34L274 -17L282 0Z';
    at(0, 337, 0, () => {
      at(
        0,
        0,
        0,
        () => {
          fill('M-14 4Q107 21 282 3L265 9Q124 33 11 16Z', '#1b405759');
          beacon(d, frame, rise);
          keeper(d);
          cut(
            rock,
            grad(0, -100, 38, 0, '#526a69', '#243b50'),
            6,
            () => {
              for (const [x, y, size] of [
                [24, -62, 1],
                [57, -67, 0.9],
                [94, -68, 1.14],
                [168, -74, 1.2],
                [219, -52, 0.89],
              ]) {
                at(
                  x,
                  y,
                  0,
                  () => {
                    fill('M8 -6L2 12L21 31L6 74L-10 86L-5 29L-16 22L-8 4Z', '#192f48');
                    fill('M11 -12L-1 13L15 30L-4 56L0 31L-10 13Z', '#8a8b69');
                  },
                  size,
                );
              }
              paste(
                'M5 -48L51 -67L67 -59L114 -71L142 -61L160 -68L184 -57L207 -64L245 -47L250 -107H4Z',
                '#67883b',
                3,
              );
              fill('M28 -52L41 -72L62 -68L87 -71L118 -76L130 -67L160 -70L181 -62L158 -88H53Z', '#d1b938');
            },
            55,
          );
          for (const [x, y] of [
            [34, -82],
            [135, -83],
            [213, -78],
          ])
            at(x, y, 0, () => {
              paste('M0 6L-12 -10L-3 -7L-3 -18L4 -7L11 -9L6 5Z', '#608142', 2.5);
            });
        },
        1,
        0.34 + 0.66 * rise,
      );
      P.crease(ctx, [8, 0], [271, 0], { width: 4 });
    });
  }
  const sea = [
    'M-340 1V-68Q-302 -35 -262 -67C-223 -58 -217 -45 -159 -57Q-123 -70 -101 -51Q-69 -29 -26 -56Q1 -69 35 -45Q78 -29 98 -57Q142 -43 178 -53Q198 -30 239 -55Q275 -74 296 -66L338 -75L338 1Z',
    'M-347 0V-88Q-293 -29 -252 -52Q-213 -16 -150 -37Q-127 -22 -91 -34Q-61 -21 -36 -45Q-8 -54 22 -33Q44 -15 82 -43Q109 -72 139 -59Q118 -62 109 -42Q143 -18 181 -48Q213 -21 247 -51Q289 -51 303 -66L344 -84V0Z',
  ];
  function foam(d, x, y, a, scale) {
    d.at(
      x,
      y,
      a,
      () => {
        d.paste('M-58 -4Q-28 15 -4 -8C14 -28 32 -17 34 -10Q24 -15 16 -6Q4 16 -23 11Q-44 9 -58 -4', '#fffcde', 2);
        d.dot(42, -15, 3.2, '#fffcde');
        d.dot(33, -25, 2, '#fffcde');
      },
      scale,
    );
  }
  function breaker(d, tier, open, rise, phase) {
    const { at, paste, stroke, grad } = d;
    const y = tier ? 404 : 355;
    const seaColor = tier
      ? grad(0, -61, 0, -3, '#289b9c', '#156584', '#12466b')
      : grad(0, -70, 0, 2, '#67c5ad', '#2a9eab', '#147599');
    popPanel(
      d,
      sea[tier],
      seaColor,
      y,
      open,
      rise,
      () => {
        for (const [x, q, size] of tier
          ? [
              [-297, -49, 0.73],
              [-211, -31, 0.51],
              [-47, -23, 0.74],
              [81, -38, 0.8],
              [221, -33, 0.62],
              [308, -55, 0.69],
            ]
          : [
              [-288, -51, 0.75],
              [-64, -46, 0.68],
              [47, -42, 0.6],
              [162, -41, 0.65],
              [257, -44, 0.94],
            ]) {
          foam(d, x + 5 * sin(phase + x), q, -0.13, size);
        }
        // Keep the rough edge in pattern coordinates so the waves can stand up.
        const line = new Path2D();
        for (const p of P.tear([-353, -11], [357, -11], { spacing: 3, roughness: 2.2, seed: 9 + tier })) {
          line.lineTo(...p);
        }
        line.lineTo(357, -7);
        line.lineTo(-353, -7);
        line.closePath();
        paste(line, tier ? '#3eb4b5' : '#a5ecce', 1);
        stroke('M-353 -2H361', '#0e344357', 4);
        for (let i = 0; i < 9; i++)
          at(i * 78 - 318, -18, 0, () => {
            stroke('M-9 0Q0 -5 11 -1', '#a3e1cf', 1.5);
          });
      },
      37 + tier,
    );
  }
  function cutter(d, frame, open, rise) {
    const { at, paste, cut, fill, dot, stroke } = d;
    const swing = (tau * frame) / 168;
    const pull = -cos(open * PI);
    if (pull < 0.01) return;
    at(
      0,
      0,
      0,
      () => {
        at(
          -156 - 24 * sin(swing),
          366 + 4 * sin(4 * swing),
          0.05 * sin(5 * swing),
          () => {
            paste('M-6 -148H-1L2 -20H-4Z', bookBlue, 2);
            paste('M-5 -146Q-34 -164 -49 -143L-39 -139L-51 -126Q-14 -142 -5 -135Z', '#ef422c');
            stroke('M-76 -19L-5 -133L78 -20', bookBlue, 1.9);
            cut(
              'M-15 -136Q-37 -82 -78 -47L-12 -42Z',
              pageCream,
              5,
              () => {
                fill('M-54 -102L-2 -112V-93L-66 -79Z', '#ec532d');
                fill('M-17 -120L-15 -56L-74 -47Q-34 -58 -17 -120Z', '#edba76');
              },
              127,
            );
            cut(
              'M5 -140Q58 -86 73 -43L11 -45Z',
              '#fff4cd',
              6,
              () => {
                fill('M0 -144Q46 -105 53 -29L85 -36L47 -118Z', '#e9bf79');
                fill('M6 -66L73 -64L75 -49H5Z', vermilion);
                fill(
                  'M10 -106L21 -101L20 -114L29 -102L37 -109L35 -98L45 -94L32 -90L33 -79L23 -87L13 -80L16 -91L7 -94L18 -97Z',
                  '#e68a32',
                );
              },
              49,
            );
            paste(rect(-29, -37, 58, 24, 3), '#f3b845');
            for (const x of [-17, 0, 17]) fill(rect(x - 5, -33, 10, 9), bookBlue);
            cut('M-88 -29L82 -24L58 -2Q-4 17 -63 -2Z', vermilion, 5, () => {
              fill('M-83 -24L84 -20L73 -13H-78Z', bookBlue);
              for (const x of [-54, -33, -12, 9, 30, 51]) dot(x, -18, 2.5, pageCream);
            });
          },
          1,
          0.28 + 0.72 * rise,
        );
      },
      pull,
      1,
    );
  }
  function book(ctx, frame, params, bad) {
    const d = tools(ctx, params);
    background(ctx, params, bookTable);
    const open = beat(frame, 6, 43, 123, 161);
    const rise = (offset) => beat(frame, 24 + offset, 49 + offset, 114 - offset, 143 - offset) * (bad ? 0.035 : 1);
    const phase = (tau * frame) / 168;
    d.at(480 - 193 * (1 - open), -33 * (1 - open), 0.014 * sin(phase), () => {
      bookHalf(d);
      if (open > 0.5) binding(d, open);
      if (open > 0.01) {
        const left = min(0, cos(open * PI) * 445);
        d.clip(rect(left, 0, 450 - left, 475), () => {
          skyPanel(d, frame, open, rise(0));
          headland(d, frame, rise(4));
          breaker(d, 0, open, rise(6), phase * 2);
          cutter(d, frame, open, rise(9));
          breaker(d, 1, open, rise(10), phase * 2);
        });
      }
      if (open <= 0.5) binding(d, open);
    });
  }

  // Lantern wood. A distant moon and torn ridges stay still while successive
  // pairs of trees slide apart. Lanterns belong to individual depth planes.
  function pine(d, x, y, size, color) {
    d.at(
      x,
      y,
      0,
      () => {
        d.fill(
          'M-5 8L-4 -24L-47 -19L-22 -53L-39 -47L-17 -75L-29 -72L-11 -99L-20 -95L0 -148L17 -94L10 -97L28 -69L17 -75L41 -45L24 -54L45 -20L3 -24L6 8Z',
          color,
        );
      },
      size,
    );
  }
  function night(d) {
    const { base, grad, cut, fill, dot, at, stroke } = d;
    base(grad(0, 0, 0, 342, '#51448a', '#af88bb', '#ecac9a', '#e9c89e'));
    for (let i = 0; i < 56; i++) {
      const x = 485 + 278 * sin(i * 78.154),
        y = 134 + 119 * sin(i * 3.654);
      if (i % 6) dot(x, y, 1 + (i % 4) * 0.34, '#ffe7b4');
      else
        at(
          x,
          y,
          0,
          () => {
            fill('M0 -8L1.6 -2L6 0L1.6 1.5L0 9L-1 2L-6 0L-1 -2Z', '#fff9bb');
          },
          0.72 + (i % 4) * 0.16,
        );
    }
    cut(
      oval(493, 164, 124),
      grad(523, 54, 523, 282, '#fff9cb', '#ffe49f', '#f9a45e'),
      5,
      () => {
        dot(446, 178, 18, '#eb945332');
        dot(574, 130, 15, '#ecb55029');
        dot(604, 103, 9, '#ecb5502a');
        dot(591, 114, 4, '#ecb55045');
      },
      72,
    );
    for (const [x, y, k] of [
      [330, 151, 0.85],
      [635, 114, 0.55],
      [591, 191, 0.81],
    ])
      at(
        x,
        y,
        0,
        () => {
          cut('M-129 1Q-89 -7 -63 -4Q-46 -26 -7 -10Q12 -23 34 -7L127 0Q1 13 -129 1Z', '#ffd6b2', 3);
        },
        k,
      );
    for (let j = 0; j < 3; j++) {
      const y = 217 + j * 65;
      const color = ['#ad7894', '#6a598c', '#304775'][j];
      at(0, y, 0, () => {
        const p = new Path2D('M100 44');
        for (const [x, q] of P.tear([100, 0], [860, 0], { roughness: 5, spacing: 10, seed: 33 + j })) {
          p.lineTo(x, q + 26 * sin(0.012 * x + j));
        }
        p.lineTo(860, 138);
        p.lineTo(100, 138);
        p.closePath();
        fill(p, color);
      });
      for (let i = 0; i < 22; i++) {
        const x = 172 + 29 * i + 8 * sin(i * 2 + j);
        if (j === 0 && x > 447 && x < 612) continue;
        pine(d, x, y + 34 + 21 * sin(0.012 * x + j), 0.39 + 0.24 * sin(11 * i + j) + 0.12 * j, color);
      }
    }
    cut(
      'M70 399Q164 324 328 350Q437 358 495 367C700 301 772 332 890 379V570H81Z',
      grad(0, 337, 0, 535, '#3a747c', '#1c405e', '#152846'),
      8,
    );
    for (const [x, y, k] of [
      [287, 311, 0.77],
      [365, 300, 0.81],
      [617, 334, 0.37],
      [671, 301, 0.65],
      [711, 351, 0.79],
    ]) {
      pine(d, x, y, k, '#25415f');
    }
    for (let i = 0; i < 49; i++) {
      const x = 480 + 267 * sin(i * 1.8119),
        y = 401 + 38 * sin(i * 4.487);
      stroke('M' + x + ' ' + y + 'l' + (8 + (i % 7) * 4) + ' -2', '#9cc6a868', 1.8 + (i % 3));
    }
  }

  const foxInk = '#322038',
    foxCream = '#ffedbb';
  function foxBody(d, breath, tuck) {
    const { at, cut, grad, fill, dot, paste, stroke } = d;
    at(485, 332, 0, () => {
      dot(-2, 79, 169, '#0c243d73', 23);
      at(
        0,
        23,
        0,
        () => {
          cut(
            'M-132 34Q-180 -10 -132 -100Q-107 -134 -52 -137Q-5 -140 24 -111Q88 -99 92 -40L67 58Q-18 84 -132 34Z',
            grad(0, -140, 20, 10, '#ff912b', '#f45321', '#bf2b2a'),
            12,
            () => {
              fill('M-112 -77Q-61 -123 -16 -67Q-48 -127 -112 -77', '#fda639');
              fill('M-114 -77Q-61 -90 -31 -55Q-60 -106 -114 -77', '#e34528');
              fill('M-81 -37C-63 -40 -57 -14 -86 -2Q-75 -19 -81 -37', '#cf3529');
              fill('M-59 -37Q-48 -26 -59 -14Q-54 -29 -59 -37', '#fd7a30');
            },
            37,
          );
          cut(
            'M-6 -121Q-36 -66 -24 -36L-10 -50Q-26 -4 15 33L78 35Q102 -12 83 -63L63 -98Z',
            grad(-26, -37, 35, 0, '#ef9439', '#ffd28c', '#ffeabb'),
            5,
            () => {
              fill('M-22 -60L19 -27L7 -49L39 -39L22 -65Z', '#d17c3b');
            },
          );
          for (const x of [7, 44]) {
            paste(oval(x, 17, 17, 29, -0.4), foxInk, 3);
            stroke('M' + x + ' -12l4 12', '#b35134', 2);
          }
        },
        1,
        1 + 0.025 * breath,
      );
      at(-130, -50, 0.05 * tuck, () => {
        at(130, 50, 0, () => {
          cut(
            'M-123 -74C-213 -62 -215 54 -124 88C-45 117 98 108 161 -9L130 0L139 -11Q87 23 32 10C-30 -3 -99 35 -126 -7C-142 -34 -111 -57 -103 -62Z',
            grad(0, -13, -12, 93, '#ff922b', '#fa5224', '#d73327'),
            10,
            () => {
              fill('M-174 -17Q-119 58 28 34Q-137 89 -174 -17', '#e54623');
              fill('M-142 46Q-41 92 62 38Q-24 109 -142 46', '#b82c30');
              fill('M-187 -13Q-154 75 -13 83Q-132 93 -185 37Z', '#aa2e322c');
              fill('M-107 30Q-60 45 -23 27Q-72 63 -107 30', '#ff9b36');
              paste('M22 -3L44 33L24 35L58 51L40 65L70 74L38 109L176 30V-29Z', foxCream, 3);
              fill('M59 78Q133 41 157 -6L177 6L93 90L59 88Z', '#ffc97e');
            },
            228,
          );
        });
      });
    });
  }

  function foxHead(d, frame, lean, breath) {
    const { at, cut, fill, dot, grad, paste, stroke } = d;
    const x = 518,
      y = 289 - 3 * breath - 10 * lean;
    const angle = 0.105 - 0.268 * lean + 0.02 * breath;
    const eye = lean * (1 - beat(frame, 89, 92, 94, 98));
    at(x, y, angle, () => {
      at(38, -72, 0.11 * sin((tau * frame) / 42), () => {
        cut('M-32 6Q-30 -28 20 -78Q42 -55 34 17Z', foxInk, 6, () => {
          fill('M-27 -21L30 -52L38 19L-33 27Z', '#c93324');
          fill('M-18 -11L21 -57L26 10Z', '#6b2440');
        });
      });
      cut(
        'M-70 -71Q-13 -118 38 -87Q63 -72 69 -48Q94 -19 124 -16Q111 20 54 30L8 47L-37 35L-32 30L-74 17L-62 12L-98 -5L-79 -11L-95 -24Q-88 -50 -70 -71Z',
        grad(-36, -93, 42, 32, '#ffb52c', '#ff7123', '#e94324'),
        9,
        () => {
          fill('M13 -90Q58 -81 68 -47L55 -57L57 -49Q31 -71 13 -90', '#ffdb62');
          fill('M-91 -61Q-36 -71 -17 -30L-27 -35L-16 -17L-66 -24L-58 -31L-100 -12Z', '#de3228');
          paste(
            'M-105 -8Q-48 -24 -1 -8L-5 -17L22 -8L19 -20Q34 -11 52 -13Q93 -22 127 -14L123 44L3 63L-98 18Z',
            foxCream,
            2,
          );
          fill('M-50 -3Q-11 -2 19 23L0 16L4 25L-17 17L-14 24Z', '#ffcd8a');
          stroke('M56 3Q75 13 111 -5', foxInk, 2.5);
          for (const [q, r] of [
            [78, -5],
            [88, -8],
            [84, 1],
          ])
            dot(q, r, 1.5, '#b55532');
          dot(5, -24, 12, '#ed4b2b', 5, 0.12);
          for (const [q, r] of [
            [10, -25],
            [1, -29],
            [7, -31],
            [-2, -23],
          ])
            dot(q, r, 1.7, '#ffd05e');
          if (eye > 0.12) {
            at(
              31,
              -40,
              0,
              () => {
                paste(oval(0, 0, 13, 16), foxInk, 1.5);
                dot(2, 1, 9, '#ffb739', 12);
                dot(5, 1, 6.5, foxInk, 10);
                dot(7, -3, 3.3, '#fffce9');
                dot(1, 6, 1.3, '#fffce9');
              },
              1,
              eye,
            );
          } else stroke('M16 -43Q30 -31 44 -42', foxInk, 4.5);
          fill('M15 -61Q19 -71 33 -68Q25 -62 15 -61', foxCream);
        },
        12,
      );
      // The ear pivots at its broad attachment and follows the eye by a beat.
      at(-46, -62, 0.08 * sin((tau * frame) / 56) - 0.13 * beat(frame, 64, 67, 71, 78), () => {
        cut(
          'M-28 17Q-64 -46 -44 -93Q-22 -89 26 -13L1 18Z',
          foxInk,
          4,
          () => {
            fill('M-55 -64Q-21 -63 -17 -77L33 -21L6 24L-39 15Z', '#ee5b21');
            paste('M-34 -68Q-46 -27 -21 7L-8 -1L3 6Q-3 -32 -34 -68Z', '#793045', 2);
            fill('M-29 -10L-18 -17L-18 -3L-7 -10L1 6L-21 11Z', '#ffcb7e');
          },
          45,
        );
      });
      paste('M104 -17Q109 -25 126 -20Q132 -12 115 -3Q105 -7 104 -17Z', foxInk, 2.6);
      dot(117, -17, 5.1, '#9e624f', 2.1, -0.02);
    });
    return [x + 120 * cos(angle) + 18 * sin(angle), y + 120 * sin(angle) - 18 * cos(angle)];
  }

  const birches = path(
    'M-270 -90H556V-16Q510 42 458 37Q428 76 380 65Q327 98 277 87L267 144Q306 147 349 118Q339 141 310 149L329 155Q308 158 281 154L269 164Q252 236 263 297Q296 309 313 341L351 337Q305 375 326 461H-270Z',
  );
  const oak = path(
    'M-260 -70H490Q487 6 445 24Q383 44 325 41Q299 72 252 83Q227 105 219 141L215 193Q261 180 299 151Q292 171 240 197L214 216C184 276 212 309 228 340Q276 349 279 378Q322 366 352 412L334 487H-260Z',
  );
  const trunk = path(
    'M-290 -120H483Q448 29 364 22Q327 4 277 28C230 40 174 66 155 99Q138 148 151 193Q172 227 226 223Q215 238 155 223Q128 256 160 325Q161 344 192 329Q178 353 165 365L200 405Q257 388 282 435Q347 421 398 465L467 530H-290Z',
  );
  const perforated = P.pierce(
    trunk,
    path('M121 318Q69 260 107 191Q83 255 121 318Z'),
    path('M126 77Q154 28 208 25Q153 41 126 77Z'),
    path('M93 370Q55 357 56 317Q75 347 93 370Z'),
  );
  function branch(d, x, y, angle, length, color, sizes) {
    const { at, fill, stroke } = d;
    at(
      x,
      y,
      angle,
      () => {
        stroke('M0 0Q10 -67 0 -142', color, 3.2);
        for (let j = 0; j < 4; j++)
          at(5, -24 - j * 26, 0, () => {
            for (const s of [-1, 1])
              at(
                0,
                s * 5,
                0.62 * s,
                () => {
                  fill('M0 0Q-31 -26 -3 -59Q21 -25 0 0Z', color);
                  fill('M0 0Q6 -33 -3 -59Q14 -22 0 0Z', sizes ? '#f3ee9763' : '#11133464');
                },
                1 - j * 0.12,
              );
          });
        fill('M0 -119Q-20 -138 -1 -167Q16 -148 0 -119Z', color);
      },
      length,
    );
  }
  function canopy(d, side, level, closed) {
    const { at, cut, grad, fill, stroke, dot, paste } = d;
    const dx = closed * [82, 149, 246][level];
    const shift = side > 0 ? 0 : level === 0 ? 23 : -12;
    const colors = ['#315275', '#183d5c', '#0f203f'];
    at(
      side > 0 ? dx : 960 - dx,
      shift,
      0,
      () => {
        if (level === 0) {
          cut(
            birches,
            grad(137, 8, 301, 443, '#414780', '#336087', '#407984'),
            10,
            () => {
              fill('M243 52Q258 201 233 307Q237 147 243 52', '#77a898');
              for (const y of [153, 208, 259, 287])
                at(227, y, 0, () => {
                  fill('M1 0Q26 6 45 -5L42 -1L19 8Z', '#263d6a');
                });
            },
            122,
          );
          branch(d, 278, 89, 1.24, side > 0 ? 0.45 : 0.64, colors[0], false);
          branch(d, 186, 345, 0.85, 0.83, '#3e8190', false);
        } else if (level === 1) {
          cut(
            oak,
            grad(75, 0, 220, 409, '#122d52', '#205674', '#1c5468'),
            13,
            () => {
              fill('M228 95Q187 170 196 281Q213 318 205 347Q170 231 188 163Z', '#419297');
              for (const p of [
                'M197 324Q161 283 184 254Q168 292 197 324',
                'M173 182Q163 69 257 61Q194 85 173 182',
                'M205 112Q217 178 196 199Q205 178 205 112',
              ])
                fill(p, '#10304d');
            },
            64,
          );
          branch(d, 188, 218, side > 0 ? 0.96 : 0.58, side > 0 ? 0.81 : 0.68, '#195667', true);
          branch(d, 216, 93, 0.8, 0.8, '#245976', false);
          branch(d, 156, 367, side > 0 ? 0.8 : 0.42, 0.96, '#19616b', true);
          if (side > 0) branch(d, 245, 368, 0.47, 0.52, '#5d9f91', false);
        } else {
          cut(
            perforated,
            grad(37, -12, 224, 493, '#181c46', '#102545', '#0f1936'),
            17,
            () => {
              for (const p of [
                'M155 76C64 147 178 195 82 223Q107 180 101 159Q94 99 155 76',
                'M150 387Q66 345 99 301Q67 319 87 355Q114 374 150 387',
                'M113 348Q91 229 137 168Q108 241 113 348',
                'M137 416Q126 356 62 376Q119 357 137 416',
                'M113 67Q134 32 188 24Q132 33 98 52Z',
              ])
                fill(p, '#315078');
              stroke('M80 372C134 375 64 493 140 441Q186 389 91 366', '#27506c', 3);
              stroke('M41 111Q79 146 33 281', '#27506c', 3);
              for (const j of [-3, -2, -1])
                at(j * 91, 0, 0, () => {
                  fill('M14 -6C88 93 -54 172 9 285Q-12 197 36 104Q52 71 40 -10', '#1b3153');
                  fill('M-8 444C109 354 -7 247 49 146C-29 226 76 344 -8 444', '#1a2f52');
                  stroke('M53 -11Q74 42 46 89Q-2 172 21 256', '#254168', 2.1);
                  branch(d, 4, 391, 0.18 * -j, 0.82, '#193855', false);
                });
              dot(103, 415, 9, '#1a5368', 21, -0.33);
              dot(102, 419, 4, '#0c213d', 13, -0.33);
            },
            43,
            { rule: 'evenodd' },
          );
          branch(d, 111, 116, 0.52, 0.88, '#19576a', true);
          branch(d, 73, 404, -0.22, 0.89, '#22546a', false);
          branch(d, 132, 389, 0.35, 0.71, '#1c666a', true);
          branch(d, 90, 438, 0.87, 0.85, '#54a087', false);
          branch(d, 63, 131, 2.32, 0.65, '#235869', true);
          branch(d, 195, 54, 1.37, 0.77, '#10364e', true);
          // A small cluster of seed pods suspended under the arch.
          for (let i = 0; i < 3; i++)
            at(224 + 29 * i, 45 - 8 * i, 0, () => {
              stroke('M0 0Q-13 32 8 42', '#244868', 3);
              paste(oval(7, 42, 7, 10, -0.16), i === 1 ? '#ea8151' : '#d45661', 3);
              dot(4, 41, 2, '#ffc178');
            });
        }
      },
      side,
      1,
    );
  }
  function toadstool(d, x, y, scale, angle) {
    const { at, cut, grad, fill, dot, paste } = d;
    at(
      x,
      y,
      angle,
      () => {
        cut('M-12 2Q1 -22 -4 -44H6Q8 -26 7 3Z', foxCream, 4, () => {
          fill('M-7 -38H11V-24H-8Z', '#d8845c');
        });
        paste(oval(0, -40, 34, 7), '#f49b53');
        cut(
          'M-35 -38Q-36 -59 -12 -71C10 -82 34 -59 35 -39Q0 -44 -35 -38Z',
          grad(0, -74, 0, -36, '#ffac4a', '#ed5033', '#d2413b'),
          4,
          () => {
            for (const [x, y, r] of [
              [-20, -53, 5],
              [-2, -66, 4.5],
              [11, -54, 6],
              [26, -49, 3],
              [-6, -48, 2.5],
            ])
              dot(x, y, r, foxCream);
          },
        );
      },
      scale,
    );
  }
  function forestFloor(d) {
    const { cut, grad } = d;
    cut(
      'M-34 433Q28 386 127 434Q188 425 237 446Q281 423 356 451Q413 465 489 449Q538 456 588 439Q686 404 730 443Q862 395 976 444V566H-43Z',
      grad(0, 424, 0, 540, '#23576b', '#11233f'),
      12,
    );
    for (const [x, y, size, angle] of [
      [215, 456, 0.71, -0.35],
      [257, 448, 1.1, 0.12],
      [708, 445, 0.76, 0.26],
      [672, 448, 0.49, -0.15],
    ])
      toadstool(d, x, y, size, angle);
    for (const [i, [x, y, a, k]] of [
      [16, 548, 0.62, 0.98],
      [181, 510, -0.42, 0.78],
      [304, 530, -0.16, 0.59],
      [368, 530, 0.67, 0.57],
      [553, 529, -0.74, 0.59],
      [596, 503, 0.44, 0.64],
      [785, 492, -0.02, 0.83],
      [880, 521, 0.37, 1.12],
    ].entries()) {
      branch(d, x, y, a, k, i % 2 ? '#1f6a73' : '#398887', i % 3);
    }
    cut(
      'M-31 446Q53 404 117 458Q168 462 226 501Q278 484 368 499Q453 473 521 506Q572 494 638 485Q677 452 773 467Q857 431 987 431V576H-38Z',
      '#101a35',
      9,
    );
    for (const [x, y, a, k] of [
      [7, 541, 1.2, 0.84],
      [93, 558, 0.73, 0.62],
      [256, 553, -0.89, 0.55],
      [737, 550, -0.65, 0.56],
      [834, 561, 0.82, 0.77],
      [964, 548, -0.72, 0.8],
    ]) {
      branch(d, x, y, a, k, '#1a4658', false);
    }
  }
  function firefly(d, x, y, phase, size) {
    const { ctx, at, fill, dot, paste } = d;
    at(
      x,
      y,
      0,
      () => {
        const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 40);
        glow.addColorStop(0, '#fffb8d87');
        glow.addColorStop(0.54, '#fee45035');
        glow.addColorStop(1, '#ffbd2000');
        dot(0, 0, 40, glow);
        for (const s of [-1, 1])
          at(
            0,
            -4,
            s * (0.76 + 0.48 * sin(phase * 21)),
            () => {
              paste('M0 0Q-10 -13 -5 -18Q4 -25 5 -14Q7 -6 0 0Z', '#fff4bd', 2);
            },
            s,
            1,
          );
        dot(0, -8, 4, foxInk);
        dot(0, 0, 7.4, '#fca12c');
        dot(0, 0, 5.5, '#fff77c');
        dot(-1, 1, 3.3, '#fffae0');
        fill('M-2 -9L-9 -13L-5 -8M2 -9L9 -13L5 -8', foxInk);
      },
      size,
    );
  }
  function wood(ctx, frame, params, bad) {
    const d = tools(ctx, params);
    background(ctx, params, night);
    const phase = (tau * frame) / 168;
    const breath = sin(phase * 3);
    const lean = beat(frame, 48, 73, 100, 122);
    const land = beat(frame, 56, 81, 91, 112);
    const shut = (k) => 1 - beat(frame, 8 + k, 43 + k, 124 - k, 158 - k);
    const panel = (level) => {
      const closed = shut(level * 4);
      for (const s of [-1, 1]) canopy(d, s, level, bad ? 0.72 + 0.28 * closed : closed);
    };
    panel(0);
    panel(1);
    foxBody(d, breath, sin(phase * 2 + 0.43));
    const nose = foxHead(d, frame, lean, breath);
    const bugX = 546 + 135 * sin(phase - 1.1),
      bugY = 144 + 64 * cos(phase * 2 - 0.46);
    firefly(d, bugX * (1 - land) + (nose[0] + 1) * land, bugY * (1 - land) + (nose[1] - 12) * land, phase, 1.08);
    panel(2);
    forestFloor(d);
    for (const [i, [x, y, r]] of [
      [153, 216, 0.42],
      [302, 157, 0.66],
      [767, 236, 0.49],
      [239, 348, 0.35],
      [846, 118, 0.33],
      [737, 373, 0.62],
      [119, 339, 0.72],
      [457, 478, 0.39],
    ].entries()) {
      firefly(
        d,
        x + 18 * sin(phase * 2 + i),
        y + 21 * cos(phase + i * 5),
        phase + i,
        r * (1 + 0.21 * sin(phase * 3 + i)),
      );
    }
  }
  globalThis.RezicsStudy = {
    id: 'paper',
    number: '07',
    name: 'Cut paper',
    blurb: 'Lift a wing, turn a book and draw back a forest, one sheet at a time.',
    controls,
    clips: [
      {
        id: 'swallowtail',
        title: 'Gilded swallowtail',
        frames: 120,
        hero: 39,
        events: [12, 35, 51, 74, 89],
        note: 'Follow the cut windows along the orange wings. Each tip throws a longer shadow as it lifts, while the narrow root stays pinned beneath the thorax.',
        fault: 'The wing roots slide away from the body as the wings unfold.',
        fix: 'Pivot each wing around its inner edge and project its shadow from the same pin.',
        paint: garden,
      },
      {
        id: 'harbor',
        title: 'A harbor in the fold',
        frames: 168,
        hero: 81,
        events: [24, 43, 59, 84, 130],
        note: 'Watch the compass cover clear the spine. The sky, beacon and two rows of waves rise in succession to give the little cutter room to sail.',
        fault: 'The scenery stays pressed flat against the pages when the cover opens.',
        fix: 'Raise the scored panels from separate feet, beginning with the sky.',
        paint: book,
      },
      {
        id: 'lantern',
        title: 'Lantern wood',
        frames: 168,
        hero: 80,
        events: [20, 50, 81, 112, 145],
        note: 'The woodland opens in three stages. A fox wakes just in time for a firefly to land on its nose.',
        fault: 'The opening stops short, cutting across the fox’s face and hiding the visitor.',
        fix: 'Slide the nearest trees farther apart until the muzzle clears the aperture.',
        paint: wood,
      },
    ],
  };
})();
