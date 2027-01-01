// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const D = globalThis.RezicsDryInk;
  const { key, expose, planes, band, mount, stroke, drag, rail } = D;
  const ink = '#102532',
    wool = '#215161',
    teal = '#397878',
    jade = '#6da69b';
  const bone = '#fff2d6',
    paper = '#fbedd1',
    sea = '#a2cabe',
    mist = '#d0ddc8';
  const scarlet = '#e93b24',
    red = '#bc2127',
    claret = '#751b28';
  const skin = '#ffdfad',
    sun = '#e6a475',
    russet = '#a9503a';
  const lerp = (a, b, t) => a + (b - a) * t;
  const gap = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const add = (p, x, y) => [p[0] + x, p[1] + y];
  const between = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  const clamp = (t) => Math.max(0, Math.min(1, t));
  const inked = (c, line, width, seed, color = ink, spans, pressure, dry = 0.68) =>
    stroke(c, line, { color, width, seed, spans, pressure, dry });
  function oval(c, pt, w, h, color, rot = 0) {
    const path = new Path2D();
    path.ellipse(...pt, w, h, rot, 0, Math.PI * 2);
    planes(c, path, color);
  }

  // Layout in world space, with a separate exposure for the flying cloth.
  const canopyKeys = [
    [0, [298, 85, -0.334, 132, 250, 116]],
    [14, [294, 81, -0.345, 131, 251, 116]],
    [25, [298, 87, -0.312, 137, 244, 116]],
    [32, [274, 113, -0.451, 122, 256, 103], 'in'],
    [37, [290, 130, -0.374, 86, 263, 78], 'in'],
    [41, [345, 177, -0.211, -38, 275, 52], 'out'],
    [45, [369, 205, -0.164, -125, 228, 42]],
    [48, [369, 205, -0.164, -125, 228, 42]],
    [53, [347, 211, -0.253, -98, 246, 46]],
    [59, [360, 204, -0.202, -113, 234, 44]],
    [66, [348, 208, -0.246, -108, 239, 45]],
    [73, [362, 202, -0.17, -98, 234, 82], 'in'],
    [80, [355, 212, -0.31, -87, 208, 145], 'in'],
    [83, [342, 207, -0.401, -36, 225, 165], 'in'],
    [86, [322, 170, -0.488, 128, 227, 168], 'hold'],
    [88, [322, 170, -0.488, 128, 227, 168]],
    [91, [295, 144, -0.515, 173, 204, 157]],
    [94, [305, 136, -0.449, 144, 219, 153], 'in'],
    [100, [299, 64, -0.342, 111, 265, 108]],
    [105, [302, 91, -0.306, 142, 245, 116]],
    [111, [294, 80, -0.346, 129, 252, 116]],
    [123, [299, 87, -0.324, 134, 248, 116]],
    [144, [298, 85, -0.334, 132, 250, 116]],
  ];
  const headKeys = [
    [0, [657, 285, 0.17]],
    [16, [654, 281, 0.16]],
    [26, [652, 289, 0.094]],
    [33, [632, 312, -0.063], 'in'],
    [40, [668, 305, 0.235], 'out'],
    [46, [698, 313, 0.417]],
    [51, [698, 313, 0.417]],
    [59, [665, 309, 0.34]],
    [66, [649, 303, 0.38]],
    [72, [639, 312, 0.227], 'in'],
    [82, [649, 344, 0.056]],
    [86, [655, 351, -0.124]],
    [92, [656, 342, -0.073], 'in'],
    [102, [650, 273, 0.16]],
    [109, [662, 289, 0.282]],
    [116, [662, 284, 0.208]],
    [125, [657, 291, 0.152]],
    [144, [657, 285, 0.17]],
  ];
  const load = (t) =>
    expose(t, {
      loop: 144,
      ones: [
        [31, 44],
        [49, 54],
        [74, 105],
      ],
      holds: [
        [45, 48],
        [86, 88],
      ],
    });
  const loose = (t) =>
    expose(t, {
      loop: 144,
      ones: [
        [25, 61],
        [78, 112],
      ],
    });
  function parasol(t) {
    const f = load(t);
    const [x, y, a, h, r, slide] = key(f, canopyKeys);
    const place = mount([x, y], [0, 0], a);
    const grip = place.point([0, 269]),
      runner = place.point([0, slide + 24]);
    return { f, a, h, r, slide, place, grip, runner };
  }
  function pose(t) {
    const u = parasol(t);
    const f = expose(t, {
      loop: 144,
      ones: [
        [30, 46],
        [50, 63],
        [78, 109],
      ],
      holds: [[47, 50]],
    });
    const [x, y, a] = key(f, headKeys);
    const face = mount([x, y], [0, 0], a);
    const gust = key(loose(t), [
      [0, 0.04],
      [18, 0.11],
      [24, 0.03],
      [39, 1],
      [55, 0.78],
      [69, 0.81],
      [83, 0.59],
      [102, 0.13],
      [114, 0.24],
      [134, 0.01],
      [144, 0.04],
    ]);
    const lift = key(f, [
      [0, 0],
      [44, 0],
      [50, 0.16, 'out'],
      [61, 1],
      [101, 1],
      [112, 0.16],
      [118, 0],
    ]);
    const high = between([514, 634], u.runner, lift);
    high[0] += Math.sin(lift * Math.PI) * (f < 80 ? 32 : 56);
    const far = mount(high, [0, 0], u.a + 0.55 * (1 - lift));
    return { t, f, u, x, y, a, face, gust, lift, far };
  }
  // Wind off the point. The headland barely separates from the sky.
  function background(c, p) {
    c.fillStyle = paper;
    c.fillRect(0, 0, 960, 540);
    const { gust, t } = p;
    const sway = Math.sin((t * Math.PI) / 72);
    mount([0, sway * 3 - 8 * gust]).draw(c, (c) => {
      planes(c, 'M-20 -40H990V46L706 79L767 68L478 108L634 81L164 126L294 100L0 148Z', mist);
      inked(
        c,
        [
          [-20, 190],
          [198, 140],
          [358, 114],
          [594, 93],
        ],
        17,
        800,
        mist,
        [
          [0.02, 0.09],
          [0.17, 0.25],
          [0.33, 0.76],
        ],
        undefined,
        0.96,
      );
      inked(
        c,
        [
          [624, 93],
          [734, 76],
          [981, 55],
        ],
        9,
        802,
        mist,
        [
          [0.12, 0.36],
          [0.4, 0.93],
        ],
        undefined,
        0.91,
      );
      inked(
        c,
        [
          [694, 63],
          [867, 33],
          [967, 21],
        ],
        13,
        804,
        paper,
        [
          [0, 0.18],
          [0.27, 0.91],
        ],
        undefined,
        0.84,
      );
      inked(
        c,
        [
          [-17, 78],
          [115, 68],
          [272, 34],
        ],
        17,
        805,
        paper,
        [
          [0.01, 0.35],
          [0.37, 0.92],
        ],
        undefined,
        0.9,
      );
    });
    planes(
      c,
      'M0 354L57 372L76 369L93 379L124 379L153 392L194 392L209 398L242 398L269 410L291 416L358 433L504 442H0Z',
      mist,
    );
    planes(c, 'M0 387L29 384L39 396L67 399L96 416L119 416L153 430L220 442H0Z', sea);
    inked(
      c,
      [
        [-6, 383],
        [35, 391],
        [77, 408],
        [131, 420],
      ],
      5.4,
      810,
      sea,
      [
        [0, 0.24],
        [0.27, 0.46],
        [0.57, 0.96],
      ],
    );
    inked(
      c,
      [
        [113, 433],
        [136, 433],
        [227, 443],
      ],
      5,
      811,
      sea,
    );
    planes(c, 'M0 434L275 435L369 431L464 433H975V571H0Z', sea, [
      [mist, 'M0 435H492L318 442L438 449L255 448L297 451L0 456Z'],
    ]);
    const phase = (t * Math.PI) / 72;
    inked(
      c,
      [
        [76, 443],
        [164, 442 + sway],
        [274, 442],
        [376, 440],
      ],
      4.1,
      815,
      paper,
      [
        [0.02, 0.37],
        [0.42, 0.48],
        [0.56, 0.94],
      ],
    );
    inked(
      c,
      [
        [253, 432],
        [314, 431],
        [411, 431],
      ],
      3,
      816,
      sea,
      [
        [0, 0.41],
        [0.5, 0.96],
      ],
    );
    inked(
      c,
      [
        [32, 467 + sway * 2],
        [139, 467],
        [375, 453],
      ],
      4,
      817,
      paper,
      [
        [0, 0.16],
        [0.18, 0.34],
        [0.71, 0.9],
      ],
    );
    for (let i = 0; i < 3; i++) {
      const x = [83, 188, 337][i] + [31, 16, 23][i] * Math.sin(phase + i * 0.99);
      const y = [464, 496, 512][i] + 6 * Math.cos(phase * 2 + i * 1.14);
      const height = [3, 18, 6][i] + gust * (i === 1 ? 17 : 9) + Math.sin(phase * 3 + i * 1.8) * 6;
      mount([x, y], [0, 0], 0, [[1.4, 1, 0.68][i], 0.56 + height / 22]).draw(c, (c) => {
        planes(
          c,
          'M-192 37L-105 11L-45 6L14 -8L86 10L112 12L219 6L144 32L62 41L-179 55Z',
          i === 0 ? '#81b7af' : jade,
        );
        planes(c, 'M-134 21L-63 6L-11 -7L12 -12L43 -11L26 -8L49 -3L61 4L35 0L60 12L14 0L0 4L-11 2L-28 7Z', bone);
        inked(
          c,
          [
            [-82, 18],
            [-27, 1],
            [14, -8],
            [42, -6],
            [72, -3],
          ],
          7.1,
          820 + i,
          bone,
          [
            [0.04, 0.57],
            [0.64, 0.89],
          ],
          undefined,
          0.76,
        );
        inked(
          c,
          [
            [-95, 32],
            [-21, 14],
            [48, 13],
            [111, 22],
          ],
          5.3,
          826 + i,
          teal,
          [
            [0, 0.39],
            [0.44, 0.54],
            [0.59, 0.96],
          ],
          undefined,
          0.87,
        );
        inked(
          c,
          [
            [38, -11],
            [88, -12 - 6 * gust],
            [151, -18 - 12 * gust],
          ],
          5.6,
          830 + i,
          bone,
          [
            [0, 0.26],
            [0.32, 0.43],
            [0.57, 0.86],
          ],
          undefined,
          0.9,
        );
      });
    }
    planes(c, 'M0 507L44 514L61 509L140 521L155 526L181 523L303 547H0Z', teal);
    inked(
      c,
      [
        [-19, 501],
        [92, 513],
        [160, 517],
        [226, 531],
      ],
      8,
      837,
      teal,
      [
        [0.03, 0.37],
        [0.46, 0.76],
        [0.81, 0.98],
      ],
    );
    inked(
      c,
      [
        [17, 529],
        [109, 531],
        [198, 537],
      ],
      5,
      838,
      wool,
      [
        [0.05, 0.39],
        [0.41, 0.86],
      ],
    );
    // Two shearwaters bank above the headland.
    for (const [i, x, y, s] of [
      [0, 151, 344, 1],
      [1, 214, 365, 0.69],
    ]) {
      const bank = Math.sin(phase * 4 + i * 3);
      const veer = key(t, [
        [0, 0],
        [52, 0],
        [83, 1],
        [90, 1],
        [112, 0],
      ]);
      const flap = 9 + 8 * bank;
      mount(
        [x + 42 * sway + 50 * gust - 123 * veer, y + 16 * Math.cos(phase + i) - 60 * gust + 23 * veer],
        [0, 0],
        -0.19 - 0.4 * gust + 0.2 * bank,
        s,
      ).draw(c, (c) => {
        band(
          c,
          [
            [-22, -flap],
            [-9, -flap * 0.85],
            [0, 0],
            [13, -flap * 0.8],
            [32, -flap * 1.11],
          ],
          { color: teal, width: 3.85, pressure: [0, 0.42, 0.95, 0.49, 0] },
        );
        inked(
          c,
          [
            [-7, -3],
            [1, -1],
            [13, 1],
          ],
          3.1,
          842 + i,
          teal,
        );
      });
    }
  }

  function gustLines(c, p, near) {
    const f = loose(p.t);
    const runs = near
      ? [
          [
            29,
            17,
            [
              [-99, 436],
              [124, 382],
              [301, 304],
              [502, 237],
            ],
            12,
            bone,
          ],
          [
            32,
            18,
            [
              [-142, 455],
              [13, 398],
              [289, 305],
              [417, 252],
            ],
            4,
            jade,
          ],
          [
            38,
            16,
            [
              [267, 561],
              [416, 501],
              [751, 406],
              [1031, 308],
            ],
            8,
            bone,
          ],
          [
            42,
            17,
            [
              [286, 566],
              [519, 474],
              [768, 415],
              [1080, 332],
            ],
            3,
            paper,
          ],
          [
            56,
            22,
            [
              [-94, 553],
              [160, 488],
              [410, 343],
              [504, 298],
            ],
            3,
            bone,
          ],
          [
            84,
            16,
            [
              [48, 555],
              [437, 513],
              [735, 471],
              [1056, 426],
            ],
            5,
            bone,
          ],
        ]
      : [
          [
            19,
            21,
            [
              [-191, 414],
              [8, 342],
              [201, 248],
              [363, 134],
              [602, 96],
            ],
            11,
            sea,
          ],
          [
            21,
            23,
            [
              [-156, 475],
              [57, 370],
              [180, 329],
              [360, 246],
              [617, 166],
            ],
            5,
            mist,
          ],
          [
            26,
            22,
            [
              [-229, 440],
              [4, 388],
              [195, 302],
              [457, 160],
              [729, 123],
            ],
            17,
            sea,
          ],
          [
            34,
            21,
            [
              [-213, 471],
              [36, 410],
              [280, 313],
              [515, 229],
              [775, 151],
              [1035, 130],
            ],
            7,
            sea,
          ],
          [
            38,
            21,
            [
              [-210, 476],
              [33, 452],
              [194, 395],
              [295, 371],
              [546, 288],
              [880, 148],
            ],
            5,
            sea,
          ],
          [
            53,
            18,
            [
              [-142, 489],
              [142, 362],
              [384, 354],
              [750, 277],
            ],
            6,
            sea,
          ],
          [
            66,
            20,
            [
              [-164, 461],
              [82, 420],
              [268, 352],
              [615, 293],
              [1025, 231],
            ],
            3,
            sea,
          ],
          [
            79,
            20,
            [
              [-147, 484],
              [75, 440],
              [214, 396],
              [489, 299],
              [813, 258],
            ],
            5,
            mist,
          ],
        ];
    for (const [i, [start, duration, line, width, color]] of runs.entries()) {
      const d = (f - start) / duration;
      if (d <= 0 || d >= 1) continue;
      const from = clamp(1.72 * d - 0.72),
        to = clamp(1.72 * d);
      drag(c, line, {
        width,
        color,
        from,
        to,
        spread: near ? 14 : 25,
        count: near ? 5 : 8,
        dry: 0.86,
        seed: 854 + i * 3,
      });
    }
  }

  function follow(c, p) {
    const t = p.t;
    if (!((t >= 36 && t < 49) || (t >= 81 && t < 94))) return;
    const recovering = t > 80;
    const duration = recovering ? 4 : 6;
    const route = [];
    for (let i = duration; i >= 0; i--) {
      const u = parasol(t - i),
        front = ribs(u, true);
      route.push(front.map((rb) => u.place.point(rb.tip)));
    }
    for (const i of [0, 1, 3, 5]) {
      // Let go of the earlier path when the rib reverses direction.
      const points = route.map((row) => row[i]);
      if (recovering) {
        for (let j = points.length - 2; j > 0; j--) {
          const [a, b, d] = [points[j - 1], points[j], points[j + 1]];
          if ((b[0] - a[0]) * (d[0] - b[0]) + (b[1] - a[1]) * (d[1] - b[1]) < 0) {
            points.splice(0, j);
            break;
          }
        }
      }
      const path = rail(points);
      if (path.length < 23) continue;
      const weight = Math.min(1, path.length / 115);
      drag(c, path, {
        color: i === 1 ? '#ef5731' : i === 3 ? red : scarlet,
        width: weight * [23, 8, 0, 9, 0, 18][i],
        spread: weight * 27,
        count: i === 0 ? 9 : 5,
        seed: 890 + i,
        dry: 0.85,
        to: 0.98,
      });
      if (i === 0 || i === 5)
        stroke(c, path, {
          color: claret,
          width: weight * 5,
          dry: 0.73,
          offset: i === 0 ? -4 : 5,
          spans: [
            [0.21, 0.42],
            [0.49, 0.97],
          ],
          seed: 897 + i,
        });
    }
  }
  // A pair of projected fans. Each rib carries two adjacent scallops and
  // a metal shoe. The leading rib folds first as wind gets under the rim.
  function ribs(u, front) {
    const { r, h, f } = u;
    const flip = clamp((40 - h) / 110);
    const bias = key(f, [
      [0, -1],
      [23, 1],
      [34, 13],
      [40, 71],
      [44, 8],
      [48, 8],
      [53, -3],
      [62, 6],
      [75, -4],
      [82, -16],
      [85, -65],
      [88, -39],
      [91, -5],
      [96, 2],
      [101, 14],
      [107, -2],
      [123, 1],
      [144, -1],
    ]);
    const side = front ? -1 : 1;
    const radii = front ? [-1, -0.73, -0.145, 0.526, 0.913, 1] : [-1, -0.9, -0.51, 0.16, 0.736, 1];
    return radii.map((x, i) => {
      const d = side * Math.sqrt(1 - x * x);
      const wave = front ? [0, 4, -4, 2, -5, 0][i] * flip : 0;
      const tip = [r * x, h + 35 * d + bias * x + wave];
      const first = [x * r * 0.51, h * 0.031 + d * 11];
      const last = [x * r * (0.832 - 0.025 * flip), h * (0.28 + 0.19 * flip) + d * 23 + bias * x * 0.48 + wave];
      const at = (t) =>
        [0, 1].map((k) => 3 * t * (1 - t) * ((1 - t) * first[k] + t * last[k]) + t * t * t * tip[k]);
      const curve = (path, back = false) => {
        if (back) path.bezierCurveTo(...last, ...first, 0, 0);
        else path.bezierCurveTo(...first, ...last, ...tip);
      };
      return { tip, curve, at, x };
    });
  }
  function panel(c, u, front) {
    const ribsOnSide = ribs(u, front);
    const { h, r } = u;
    const flip = clamp((35 - h) / 80);
    const sag = lerp(-17, 22, flip);
    const folded = clamp((u.slide - 92) / 74);
    function scallop(path, i) {
      const a = ribsOnSide[i],
        b = ribsOnSide[i + 1];
      const ctl = add(
        between(a.tip, b.tip, 0.51),
        -6 * folded,
        sag * (1.05 + folded * 0.31) * Math.sqrt((b.x - a.x) * 2),
      );
      path.quadraticCurveTo(...ctl, ...b.tip);
    }
    const shell = new Path2D();
    shell.moveTo(0, 0);
    ribsOnSide[0].curve(shell);
    for (let i = 0; i < 5; i++) scallop(shell, i);
    ribsOnSide[5].curve(shell, true);
    planes(c, shell, front ? scarlet : claret);
    c.save();
    c.clip(shell);
    for (let i = 0; i < 5; i++) {
      const seam = new Path2D();
      seam.moveTo(0, 0);
      const a = ribsOnSide[i],
        b = ribsOnSide[i + 1];
      a.curve(seam);
      scallop(seam, i);
      b.curve(seam, true);
      const face = ['#fc542a', '#fb4821', scarlet, '#d52a21', '#a21f26'];
      const reverse = [red, '#ea3121', '#e53924', '#b72027', '#791e28'];
      const lining = ['#aa2329', claret, '#671e2a', '#8c1e2b', claret];
      if (i !== 2 || front) planes(c, seam, !front ? lining[i] : h >= 0 ? face[i] : reverse[i]);
    }
    if (front) {
      // A single broken shadow cut crosses the right two gores.
      const cut = new Path2D();
      cut.moveTo(-8, -1);
      cut.bezierCurveTo(r * 0.55, h * 0.023, r * 0.68, h * 0.56, r * 0.72, h * 0.93);
      cut.lineTo(r * 0.92, h * 1.2);
      cut.lineTo(r * 1.35, h * 1.3);
      cut.lineTo(r * 1.35, -Math.sign(h) * 97);
      cut.lineTo(0, -Math.sign(h) * 84);
      planes(c, cut, h > 0 ? '#bc1f23' : '#921d28');
      const before = ribsOnSide[1],
        middle = ribsOnSide[2];
      if (h > 0) {
        const leading = ribsOnSide[0];
        inked(
          c,
          [leading.at(0.13), leading.at(0.29), leading.at(0.45), leading.at(0.61)],
          5.3,
          565,
          bone,
          [
            [0.14, 0.36],
            [0.4, 0.51],
            [0.8, 0.96],
          ],
          [0.03, 0.9, 0.85, 0.18],
          0.81,
        );
        inked(
          c,
          [leading.at(0.23), add(leading.at(0.47), 4, 4), add(leading.at(0.67), 5, 6)],
          8,
          567,
          '#ff9d55',
          [
            [0.02, 0.41],
            [0.46, 0.64],
            [0.69, 0.96],
          ],
          undefined,
          0.94,
        );
      }
      // The stiff ridges catch light only at one end.
      for (const [i, rb] of ribsOnSide.entries()) {
        if (i === 0 || i === 5) continue;
        const line = [0, 0.23, 0.48, 0.73, 0.9, 1].map(rb.at);
        const dark = i < 3 ? red : claret;
        inked(
          c,
          line,
          i === 2 ? 2.6 : 3.7,
          501 + i,
          dark,
          [
            [0, 0.16],
            [0.45, 0.57],
            [0.64, 0.98],
          ],
          [0.7, 0.35, 0.6, 0.98, 0.09],
        );
        stroke(c, line, {
          color: i <= 2 ? '#ff9352' : scarlet,
          offset: -3,
          width: 3,
          spans: [
            [0.17, 0.55],
            [0.61, 0.72],
          ],
          seed: 506 + i,
        });
        const root = rb.at(1);
        const fold = add(rb.at(0.74), i === 1 ? 19 : -18, 0);
        const dir = i % 2 === 1 ? 1 : -1;
        const foldPath = new Path2D();
        foldPath.moveTo(...root);
        foldPath.lineTo(...add(rb.at(0.88), 8 * dir, 0));
        foldPath.lineTo(...fold);
        planes(c, foldPath, dark);
        inked(c, [root, add(rb.at(0.92), -10 * dir, 0), add(rb.at(0.73), -27 * dir, 0)], 3, 510 + i, dark, [
          [0, 0.47],
          [0.55, 0.9],
        ]);
      }
      if (h > 0) {
        inked(
          c,
          [before.at(0.27), add(before.at(0.47), -6, -2), add(before.at(0.77), -12, -11)],
          7,
          516,
          '#ff7a39',
          [
            [0, 0.16],
            [0.18, 0.39],
            [0.51, 0.97],
          ],
          [0.36, 1, 0.25],
          0.91,
        );
        inked(
          c,
          [add(middle.at(0.46), -51, -4), add(middle.at(0.68), -57, -7), add(middle.at(0.91), -68, -4)],
          8,
          517,
          '#ff6733',
          [
            [0.21, 0.66],
            [0.72, 1],
          ],
          undefined,
          0.94,
        );
      }
    }
    c.restore();
    for (let i = 0; i < 5; i++) {
      const a = ribsOnSide[i],
        b = ribsOnSide[i + 1];
      const center = add(
        between(a.tip, b.tip, 0.5),
        -3 * folded,
        0.5 * sag * (1.05 + folded * 0.31) * Math.sqrt((b.x - a.x) * 2),
      );
      inked(
        c,
        [a.tip, center, b.tip],
        front ? 4.8 : 3.2,
        520 + i,
        front ? claret : ink,
        i % 2
          ? [
              [0, 0.32],
              [0.41, 0.48],
              [0.82, 1],
            ]
          : [
              [0, 0.22],
              [0.76, 0.84],
              [0.88, 1],
            ],
        [1, 0.6, 0.1, 0.5, 0.93],
      );
      if (i > 0) {
        const shoe = add(a.tip, 3 * a.x, Math.sign(h) * 5);
        inked(c, [a.at(0.953), shoe], 4.8, 526 + i, ink, undefined, [0.22, 1, 0.84]);
        oval(c, shoe, 2.2, 2.1, ink);
      }
    }
    return ribsOnSide;
  }
  function spokes(c, u, side) {
    for (const [i, rb] of side.entries()) {
      const socket = add(rb.at(0.52), 0, 1.8);
      const outer = i === 0 || i === 5;
      const line = [socket, rb.at(0.76), rb.at(0.9), rb.tip];
      band(c, line, { color: outer ? claret : ink, width: outer ? 3.8 : 2.7, pressure: [0.46, 1, 0.79, 0.88] });
      inked(c, line, 3.2, 544 + i, ink, [
        [0.01, 0.14],
        [0.47, 0.55],
        [0.71, 1],
      ]);
      const foot = [0, u.slide - 4];
      const stem = [foot, socket];
      band(c, stem, { color: ink, width: outer ? 4 : 2.7, pressure: [1, 0.83] });
      stroke(c, stem, {
        color: sun,
        width: 1.7,
        offset: -0.85,
        spans: [
          [0.11, 0.42],
          [0.65, 0.88],
        ],
        seed: 551 + i,
      });
      oval(c, socket, 3.2, 3.2, ink);
      oval(c, add(socket, -0.4, -1), 1.6, 1.3, sun);
    }
  }
  function fabric(c, p) {
    const u = p.u;
    const front = panel(c, u, true);
    if (u.h < 0) spokes(c, u, front);
    for (const i of [0, 5]) {
      const rb = front[i];
      const shoe = add(rb.tip, 5 * rb.x, Math.sign(u.h) * 6);
      inked(
        c,
        [rb.at(0.68), rb.at(0.82), rb.tip, shoe],
        6,
        570 + i,
        ink,
        [
          [0.1, 0.29],
          [0.42, 0.53],
          [0.61, 0.995],
        ],
        [0.13, 0.62, 0.99, 0.31],
      );
      oval(c, shoe, 3.3, 3.1, ink);
      inked(c, [rb.at(0.28), rb.at(0.43), rb.at(0.71), rb.at(0.94)], 5.2, 580 + i, i ? claret : red, [
        [0.01, 0.23],
        [0.32, 0.49],
        [0.67, 0.96],
      ]);
    }
    if (u.h > 0) {
      planes(c, 'M-2 -24H2L4 -6L11 0L-13 1L-4 -6Z', ink);
      oval(c, [0, -24], 2.2, 2.1, ink);
      inked(
        c,
        [
          [-1, -17],
          [-1, -7],
        ],
        1.7,
        571,
        sun,
      );
      inked(
        c,
        [
          [-27, 2],
          [-6, -1],
          [12, 1],
          [38, 5],
        ],
        5,
        572,
        claret,
      );
    } else {
      planes(c, 'M-13 -5L0 -9L14 -5L6 4L-9 3Z', ink);
      inked(
        c,
        [
          [-29, -2],
          [-7, 1],
          [12, 1],
          [33, -4],
        ],
        5,
        574,
        claret,
      );
      oval(c, [0, -3], 3, 2.2, sun);
    }
  }
  function scarf(c, p) {
    const f = loose(p.t);
    const air = (s) =>
      key(loose(s), [
        [0, 0],
        [19, 0.05],
        [30, 0.83],
        [42, 1],
        [58, 0.77],
        [77, 0.64],
        [88, 0.86],
        [105, 0.28],
        [124, 0.05],
        [144, 0],
      ]);
    for (let i = 1; i >= 0; i--) {
      const far = air(f - 4 * i),
        mid = air(f - 4 - 3 * i),
        slow = air(f - 9 - 2 * i);
      const wave = Math.sin(((f + 10 * i) * Math.PI) / 18 - 0.42);
      const shape = rail([
        [55, 111],
        [121, 109 - 37 * slow + 26 * i],
        [204, 135 - 99 * mid + 21 * i + 14 * wave],
        [290, 168 - 150 * far + 44 * i - 21 * wave],
        [356, 183 - 198 * far + i * 27 - 7 * wave],
      ]);
      const color = i ? claret : scarlet;
      band(c, shape, { width: 54, color, pressure: [1.25, 0.78, 1.03, 0.96, 0.35] });
      band(c, shape, { width: 27, offset: 11, color: i ? ink : red, pressure: [0.7, 0.44, 0.94, 0.3, 0] });
      if (!i) {
        inked(
          c,
          shape,
          5,
          17,
          claret,
          [
            [0, 0.23],
            [0.32, 0.53],
            [0.67, 0.81],
          ],
          [0.9, 0.55, 0.9, 0.1],
        );
        inked(
          c,
          shape,
          10,
          18,
          red,
          [
            [0.35, 0.43],
            [0.53, 0.85],
          ],
          [1, 0.1, 1, 0],
          0.95,
        );
        const mark = shape.at(0.58, -2);
        mount(mark, [0, 0], shape.angle(0.58)).draw(c, (c) => {
          planes(c, 'M-23 -25L-7 -25L10 18L-2 23Z M0 -25L6 -25L22 16L17 18Z', bone);
        });
      }
      stroke(c, shape, {
        color: i ? claret : red,
        width: 6,
        offset: -19,
        seed: 26,
        dry: 0.84,
        spans: [
          [0.1, 0.19],
          [0.58, 0.92],
        ],
      });
    }
  }
  function body(c, p) {
    const { x, y, face } = p;
    mount([x, y]).draw(c, (c) => {
      scarf(c, p);
      // Sailor's coat. A short stand collar turns away from the mouth.
      planes(
        c,
        'M-11 69L67 48L107 92L129 108L187 150L236 175L217 171L353 270H-118L-100 187L-58 146L-68 114Z',
        wool,
        [
          [ink, 'M-80 86L-9 135L117 109L78 154L151 140L320 250L297 268L-130 268Z'],
          [teal, 'M75 85L194 151L303 215L251 210L174 164L188 177L133 147L83 144Z'],
        ],
      );
      planes(c, 'M-41 33L44 13L75 93L-1 117Z', sun, [[russet, 'M-32 43L41 12L35 50L6 89L-30 81Z']]);
      planes(c, 'M-49 97Q-19 86 -5 78Q44 77 76 49L119 88L85 118L41 130L2 150Z', red, [
        [scarlet, 'M-41 85L77 47L98 74L76 80L103 83L21 110L-58 101Z'],
        [claret, 'M-46 109L19 116L78 94L49 115L113 103L99 140L-17 158Z'],
      ]);
      inked(
        c,
        [
          [29, 120],
          [87, 94],
          [101, 77],
        ],
        5,
        217,
        ink,
        [
          [0.05, 0.69],
          [0.77, 1],
        ],
      );
      inked(
        c,
        [
          [-25, 99],
          [17, 94],
          [43, 85],
        ],
        3,
        221,
        bone,
      );
      planes(c, 'M-56 98L1 146L-35 209L-50 182L-70 155L-72 139Z', teal, [
        [ink, 'M-57 101L-36 144L-47 158L-22 156L-24 184L9 144Z'],
      ]);
      planes(c, 'M-47 208Q-9 134 33 127L110 92L141 98L120 114L94 143L74 145L100 157L56 187L-34 237Z', teal, [
        [wool, 'M-44 219L35 136L146 88L99 157L112 164L-39 245Z'],
        [ink, 'M-27 210L48 152L32 151L95 121L121 109L65 148L84 153L44 162L68 165Z'],
      ]);
      inked(
        c,
        [
          [125, 95],
          [81, 110],
          [20, 134],
          [-30, 192],
        ],
        8,
        144,
        ink,
        [
          [0, 0.49],
          [0.54, 0.72],
          [0.8, 0.94],
        ],
        [0.3, 1, 0.62, 0.16],
      );
      inked(
        c,
        [
          [100, 106],
          [54, 127],
          [30, 138],
        ],
        3,
        145,
        jade,
      );
      inked(
        c,
        [
          [109, 118],
          [90, 143],
          [59, 153],
        ],
        5,
        147,
      );
      inked(
        c,
        [
          [100, 159],
          [69, 178],
          [29, 204],
        ],
        5,
        148,
      );
      inked(
        c,
        [
          [158, 135],
          [199, 155],
          [246, 186],
          [292, 197],
        ],
        8,
        149,
        teal,
        [
          [0, 0.21],
          [0.3, 0.89],
        ],
      );
      inked(
        c,
        [
          [122, 117],
          [148, 127],
          [230, 184],
        ],
        5,
        151,
        ink,
        [
          [0.1, 0.19],
          [0.23, 0.71],
          [0.8, 1],
        ],
      );
      oval(c, [45, 161], 5, 4, jade);
      oval(c, [46, 162], 4, 3, ink);
    });
    face.draw(c, (c) => portrait(c, p));
  }

  function portrait(c, p) {
    const { gust, f, a } = p;
    const lift = key(f, [
      [0, 0],
      [20, 0],
      [31, -1],
      [39, 0.22],
      [44, 1],
      [55, 0.91],
      [67, 0.1],
      [74, -0.83],
      [86, -1],
      [94, -0.53],
      [103, -0.1],
      [111, 0.38],
      [122, -0.13],
      [136, 0],
    ]);
    const eyes = key(f, [
      [0, 0.77],
      [10, 0.79, 'in'],
      [12, 0, 'out'],
      [16, 0.8],
      [24, 0.7],
      [31, 0.19],
      [35, 0.22],
      [42, 1],
      [56, 0.97],
      [64, 0.78],
      [72, 0.52],
      [82, 0.4, 'in'],
      [85, 0],
      [90, 0],
      [95, 0.36],
      [103, 0.85],
      [116, 0.8],
      [120, 0],
      [125, 0.6],
      [131, 0.74],
      [144, 0.77],
    ]);
    const open = key(f, [
      [0, 0],
      [28, 0],
      [37, 0.11],
      [43, 0.94],
      [55, 0.77],
      [65, 0.38],
      [70, 0],
      [80, -0.9],
      [88, -1],
      [95, -0.11],
      [106, 0.03],
      [116, 0.12],
      [121, 0.59],
      [132, 0],
    ]);
    const breeze = Math.cos((loose(p.t) * Math.PI) / 12);
    const hairLine = -a * 0.9 - 0.15 * gust;
    // Far flyaways, red ribbon and tied hair.
    mount([67, -35], [0, 0], hairLine, [0.96 + 0.19 * gust, 1]).draw(c, (c) => {
      const end = 103 - 122 * gust + 12 * breeze;
      planes(
        c,
        `M-17 5Q16 -47 48 -30C100 -8 146 ${end - 58} 242 ${end - 54}
        Q212 ${end - 37} 171 ${end - 39}Q187 ${end - 20} 244 ${end - 26}
        C185 ${end + 16} 87 ${end - 14} 57 32Q43 19 13 50Z`,
        ink,
      );
      planes(
        c,
        `M38 4Q63 -15 103 ${end - 44}Q143 ${end - 30} 173 ${end - 30}
        Q144 ${end - 23} 121 ${end - 27}L141 ${end - 17}Q72 ${end - 28} 38 4`,
        wool,
      );
      inked(
        c,
        [
          [54, -28],
          [108, end - 62],
          [164, end - 58],
          [212, end - 80],
        ],
        6,
        200,
        ink,
        [
          [0, 0.55],
          [0.6, 1],
        ],
      );
      inked(
        c,
        [
          [63, -28],
          [125, end - 67],
          [206, end - 73],
          [253, end - 106],
        ],
        3,
        201,
      );
      inked(
        c,
        [
          [76, 16],
          [123, end - 8],
          [182, end + 4],
          [231, end - 8],
        ],
        6,
        202,
      );
      inked(
        c,
        [
          [45, 14],
          [78, 30],
          [143, end + 6],
          [207, end + 7],
        ],
        3,
        203,
      );
      inked(
        c,
        [
          [92, 0],
          [149, end - 28],
          [255, end - 49],
        ],
        6,
        204,
        wool,
      );
    });
    planes(c, 'M45 -45Q52 -74 86 -66L110 -35L84 -4L52 -9Z', scarlet);
    inked(
      c,
      [
        [72, -63],
        [96, -32],
        [88, -13],
      ],
      6,
      207,
      red,
    );
    // Bridge, philtrum and chin share one deliberately open silhouette.
    planes(
      c,
      'M-81 -67Q-109 -44 -99 -20L-96 -11Q-98 -5 -115 10Q-119 14 -112 16L-102 19L-101 27L-104 30L-99 34L-101 38L-96 42L-92 57Q-90 70 -77 71Q-49 69 -15 52L16 25L21 -64Z',
      skin,
      [
        [sun, 'M-109 -36L-85 -14L-78 -31L-53 -20L-42 6L-33 -5L-30 29L-57 56L-92 68L-85 81L11 63L29 -69L-79 -81Z'],
        [russet, 'M-39 -13L-16 0L-11 23L9 8L-2 -29Z'],
        [sun, 'M-120 13L-103 12L-95 10L-101 17L-98 21L-112 22Z'],
      ],
    );
    inked(
      c,
      [
        [-100, -10],
        [-105, 0],
        [-116, 13],
        [-104, 18],
      ],
      2.9,
      45,
      ink,
      [
        [0.2, 0.74],
        [0.79, 0.96],
      ],
    );
    inked(
      c,
      [
        [-99, 13],
        [-95, 14],
      ],
      2.7,
      49,
    );
    inked(
      c,
      [
        [-98, 41],
        [-93, 57],
        [-88, 68],
        [-77, 71],
        [-57, 67],
        [-27, 57],
      ],
      4.2,
      44,
      ink,
      [
        [0, 0.23],
        [0.28, 0.7],
        [0.81, 0.97],
      ],
      [0.24, 0.58, 1, 0.78, 0],
    );
    // Lower lip stretches across a closed jaw, then rounds on surprise.
    const mouth = Math.max(open * 13, -open * 8);
    planes(
      c,
      `M-102 29Q-95 ${27 + 3 * open} -83 28Q-77 28 -83 ${31 + mouth * 0.76}L-96 ${31 + mouth}L-100 35Z`,
      claret,
    );
    if (open < -0.09) planes(c, `M-100 31L-82 29L-85 ${29 + mouth * 0.67}L-98 ${30 + mouth * 0.78}Z`, bone);
    const smile = key(f, [
      [0, 0.2],
      [21, 0],
      [113, 0],
      [128, 1],
      [144, 0.2],
    ]);
    inked(
      c,
      [
        [-104, 30],
        [-97, 30],
        [-83, 28],
        [-78 + 3 * smile, 29 - 6 * smile],
      ],
      2.8,
      50,
    );
    inked(
      c,
      [
        [-98, 36 + mouth],
        [-91, 36 + mouth],
        [-87, 34 + mouth],
      ],
      2.1,
      51,
      russet,
    );
    // One small hard accent in the eye. The lower lid stays registered.
    const lid = -9 - 17 * eyes;
    if (eyes > 0.09) {
      const white = new Path2D(`M-91 -9Q-89 ${lid - 4} -65 ${lid}L-60 ${lid + 3}Q-72 -4 -85 -7Z`);
      planes(c, white, bone);
      c.save();
      c.clip(white);
      const look = key(f, [
        [0, 0],
        [26, 0],
        [39, -1],
        [56, -1],
        [64, 0.8],
        [86, 0.8],
        [95, -0.2],
        [104, -1],
        [121, 0],
      ]);
      const pupil = [-82 + look, -17 + look * 2.8];
      oval(c, pupil, 7.8, 12.5, ink, -0.16);
      oval(c, add(pupil, 0, 5), 4.9, 3.4, teal);
      oval(c, add(pupil, 2.5, -0.8), 1.9, 1.9, bone);
      c.restore();
    }
    inked(
      c,
      [
        [-93, -9],
        [-84, lid + 3],
        [-65, lid],
        [-56, lid - 3],
      ],
      4.2,
      54,
      ink,
      undefined,
      [0.2, 0.62, 1, 0],
      0.23,
    );
    inked(
      c,
      [
        [-80, -6],
        [-72, -6],
        [-67, -9],
      ],
      1.6,
      55,
    );
    inked(
      c,
      [
        [-67, lid],
        [-58, lid + 1],
      ],
      2.1,
      56,
    );
    inked(
      c,
      [
        [-94, -28 - 5 * lift],
        [-74, -35 - 2 * lift],
        [-56, -32 - lift],
      ],
      5.3,
      57,
      ink,
      undefined,
      [0.26, 1, 0.65, 0],
      0.34,
    );
    inked(
      c,
      [
        [-72, 8],
        [-57, 4],
      ],
      5.7,
      58,
      '#df855f',
      undefined,
      [0.3, 1, 0],
      0.9,
    );
    for (const [x, y] of [
      [-78, 5],
      [-69, 2],
      [-65, 9],
      [-57, 4],
    ])
      oval(c, [x, y], 1.25, 1.05, russet);

    // A sweep of hair falls across the ear and breaks into windblown fibres.
    planes(
      c,
      'M-128 -27Q-114 -75 -66 -93Q-40 -114 -6 -108Q56 -108 79 -55Q90 -31 76 -6Q83 32 36 52L43 45Q26 57 6 55L24 47L1 48L-13 6L-50 -44Q-46 -21 -35 -12Q-62 -26 -63 -51Q-89 -36 -120 -40L-94 -50L-127 -43L-108 -42Z',
      ink,
      [
        [wool, 'M-120 -64L-28 -123L44 -93L-12 -85L8 -83L-45 -71L-32 -81L-87 -56Z'],
        [teal, 'M-128 -56L-63 -92L-29 -105L-52 -86L-36 -91L-65 -75L-61 -85Z'],
        [wool, 'M47 -73Q77 -50 58 -4L58 -25L43 12L45 2L24 24Q60 -35 47 -73Z'],
      ],
    );
    inked(
      c,
      [
        [-106, -52],
        [-68, -88],
        [-3, -111],
        [44, -93],
      ],
      6.8,
      60,
      ink,
      [
        [0, 0.14],
        [0.18, 0.34],
        [0.56, 0.96],
      ],
    );
    inked(
      c,
      [
        [-87, -63],
        [-65, -80],
        [-32, -91],
        [18, -93],
      ],
      4,
      61,
      jade,
      [
        [0.08, 0.22],
        [0.27, 0.46],
        [0.53, 0.95],
      ],
    );
    inked(
      c,
      [
        [-67, -68],
        [-52, -79],
        [-11, -90],
      ],
      3,
      62,
      teal,
    );
    inked(
      c,
      [
        [-42, -61],
        [-9, -76],
        [25, -61],
      ],
      4,
      63,
      wool,
    );
    inked(
      c,
      [
        [-61, -60],
        [-41, -19],
        [-19, 2],
      ],
      4,
      65,
    );
    inked(
      c,
      [
        [-44, -44],
        [-49, -7],
        [-24, 27],
      ],
      3,
      66,
    );
    inked(
      c,
      [
        [42, -64],
        [57, -33],
        [51, -9],
      ],
      3,
      67,
      teal,
    );
    const top = -102 - 24 * gust + 6 * breeze;
    inked(
      c,
      [
        [-87, -72],
        [-50, -101],
        [5, top],
        [50, top + 12],
        [105, top + 3],
      ],
      3.7,
      68,
    );
    inked(
      c,
      [
        [-40, -95],
        [23, top - 5],
        [78, top + 1],
        [122, top - 17],
      ],
      2.2,
      69,
    );
    inked(
      c,
      [
        [-123, -55],
        [-84, -82],
        [-14, -93],
      ],
      2.3,
      70,
    );
    inked(
      c,
      [
        [-122, -36],
        [-102, -35],
        [-81, -42],
      ],
      2,
      71,
    );
    planes(c, 'M-22 -4Q-10 -18 0 -9Q9 1 -5 18Q-16 33 -25 19Z', sun, [
      [skin, 'M-25 26Q5 1 -21 -1L-13 -16L7 -10L2 16Z'],
    ]);
    inked(
      c,
      [
        [-25, -1],
        [-10, -13],
        [0, -8],
        [1, 6],
      ],
      3.9,
      72,
    );
    inked(
      c,
      [
        [-18, 4],
        [-10, -3],
        [-7, 4],
        [-15, 14],
      ],
      2.9,
      73,
      russet,
    );
    oval(c, [-17, 25], 5.5, 5.8, claret);
    oval(c, [-18, 23], 4, 4, scarlet);
    oval(c, [-19, 22], 1.5, 1.5, bone);
    inked(
      c,
      [
        [19, 33],
        [53, 58],
        [103, 49],
        [138, 24 - 17 * gust],
      ],
      4.3,
      75,
    );
    inked(
      c,
      [
        [17, 39],
        [63, 65],
        [112, 52],
      ],
      2.1,
      76,
    );
  }
  function sleeve(c, p, near, behind = false) {
    const wrist = near ? p.u.place.point([38, 302]) : p.far.point([37, 25]);
    const shoulder = [p.x + (near ? 48 : 27), p.y + (near ? 166 : 181)];
    const elbow = near
      ? [lerp(wrist[0], shoulder[0], 0.44), Math.max(wrist[1] + 103, shoulder[1] + 66)]
      : [lerp(wrist[0], shoulder[0], 0.45), Math.max(wrist[1] + 114, shoulder[1] + 7)];
    const width = gap(shoulder, elbow);
    const shade = near ? wool : ink,
      lit = near ? teal : wool;
    const turn = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (near || behind)
      mount(elbow, [0, 0], turn(elbow, shoulder), [width / 180, near ? 1 : 0.84]).draw(c, (c) => {
        planes(
          c,
          'M-33 -24L6 -58L38 -52L58 -59L83 -56L115 -64Q170 -83 197 -62Q243 -40 253 7L255 63L165 86L85 68L40 72L11 61L-23 54Z',
          shade,
          [
            [ink, 'M-40 -35L29 -21L19 -3L73 -27L63 -10L117 -28L101 -8Q157 -33 213 -16L180 -15L247 6L270 97H-61Z'],
            [lit, 'M18 -38L62 -66L95 -65L68 -47L121 -65L188 -77L151 -62L223 -54L160 -54L120 -50L78 -33L88 -47Z'],
          ],
        );
        inked(
          c,
          [
            [57, -54],
            [64, -57],
            [96, -60],
            [147, -69],
            [174, -68],
          ],
          6,
          179,
          ink,
          [
            [0, 0.2],
            [0.28, 0.59],
            [0.8, 1],
          ],
        );
        inked(
          c,
          [
            [179, -68],
            [202, -59],
            [224, -43],
            [243, -26],
          ],
          5.5,
          181,
        );
        inked(
          c,
          [
            [199, -59],
            [224, -36],
            [231, -27],
            [239, 4],
          ],
          3.9,
          182,
          ink,
          [
            [0.07, 0.32],
            [0.38, 0.89],
          ],
        );
        inked(
          c,
          [
            [52, 32],
            [81, 7],
            [143, -26],
          ],
          6,
          183,
          ink,
        );
        inked(
          c,
          [
            [92, -33],
            [130, -54],
            [179, -60],
          ],
          4,
          184,
          near ? jade : teal,
        );
        inked(
          c,
          [
            [82, 45],
            [131, 17],
            [189, 8],
          ],
          4,
          185,
          wool,
        );
      });
    if (behind) return;
    const length = gap(wrist, elbow);
    const fore = mount(wrist, [0, 0], turn(wrist, elbow));
    fore.draw(c, (c) => {
      mount([0, 0], [0, 0], 0, [length / 169, near ? 1 : 0.84]).draw(c, (c) => {
        planes(
          c,
          'M-7 -30L28 -34L44 -45L64 -43L73 -48L115 -44L149 -64L138 -46L171 -54L190 -33L199 28L183 55L152 68L139 63L110 61L81 50L61 56L50 41L8 29Z',
          shade,
          [
            [lit, 'M11 -53L146 -66L162 -41L118 -27L143 -32L92 -6L99 -14L51 -10L63 -27L7 -12Z'],
            [ink, 'M0 32L43 14L68 -27L59 0L107 -24L79 -1L157 22L124 25L182 49L222 10L192 74H0Z'],
          ],
        );
        inked(
          c,
          [
            [42, -42],
            [61, -42],
            [72, -49],
            [104, -46],
            [131, -54],
          ],
          5.7,
          156,
          ink,
          [
            [0, 0.17],
            [0.25, 0.65],
            [0.78, 1],
          ],
        );
        inked(
          c,
          [
            [129, -63],
            [107, -36],
            [84, -15],
          ],
          6.4,
          157,
        );
        inked(
          c,
          [
            [72, -26],
            [54, 14],
            [53, 47],
          ],
          5,
          158,
        );
        inked(
          c,
          [
            [73, 45],
            [119, 50],
            [159, 67],
            [193, 43],
          ],
          7.2,
          159,
          ink,
          [
            [0.04, 0.73],
            [0.77, 0.99],
          ],
        );
        inked(
          c,
          [
            [135, 44],
            [164, 54],
            [184, 40],
          ],
          3,
          160,
          wool,
        );
        inked(
          c,
          [
            [65, -29],
            [82, -36],
            [123, -40],
          ],
          3,
          162,
          near ? jade : teal,
        );
        inked(
          c,
          [
            [146, -30],
            [180, -54],
            [198, -72],
          ],
          5,
          163,
        );
      });
      // Cuff and its brass snap.
      planes(c, 'M-9 -33L26 -40L48 -34L35 -26L42 33L0 39L-8 27Z', near ? teal : wool, [
        [ink, 'M-13 1L20 13L34 -13L51 0L50 51L-21 47Z'],
        [jade, 'M-10 -31L30 -39L37 -35L-11 -26Z'],
      ]);
      inked(
        c,
        [
          [-7, -32],
          [9, -36],
          [32, -36],
          [40, -31],
        ],
        5,
        166,
        ink,
        [
          [0.01, 0.45],
          [0.6, 0.99],
        ],
      );
      inked(
        c,
        [
          [33, -34],
          [35, -2],
          [39, 29],
        ],
        5.1,
        167,
      );
      inked(
        c,
        [
          [-7, -29],
          [-5, 4],
          [-3, 32],
        ],
        6.5,
        168,
      );
      oval(c, [18, -7], 6.2, 6.5, ink);
      oval(c, [18, -8], 4.5, 4.6, sun);
      oval(c, [19, -9], 2.1, 2.5, bone);
    });
  }
  function hand(c, p, near) {
    const at = near ? mount(p.u.grip, [0, 0], p.u.a) : p.far;
    const reach = near
      ? 0
      : key(p.f, [
          [0, 1],
          [57, 1],
          [61, 0.62, 'in'],
          [64, 0],
          [99, 0],
          [104, 1],
          [144, 1],
        ]);
    at.draw(c, (c) => {
      // The heel of the palm meets the cuff, snapped to the staff.
      planes(c, 'M2 -18Q21 -23 25 -10L31 4L48 7L47 36L30 43L12 27L-7 22L-10 -5Z', skin, [
        [sun, 'M-12 -20L13 -21L14 1L30 23L53 28L28 49L-12 20Z'],
        [russet, 'M-12 -6L13 3L9 17L29 38L-14 22Z'],
      ]);
      if (near) {
        // The left hand shows the back of the knuckles.
        planes(
          c,
          'M-17 -17Q-26 -24 -16 -31Q-12 -34 -4 -33L15 -28L23 -18L32 9L24 25L5 27L-15 23L-20 15L-19 9L-24 2L-22 -5L-25 -10L-24 -15Z',
          skin,
          [
            [
              sun,
              'M-27 -11L-16 -20L-12 -13L3 -14L-10 -9L-12 -4L2 -2L-10 0L-13 6L14 14L-2 12L-8 18L31 22L23 37L-34 28Z',
            ],
            [russet, 'M-29 -26L-15 -13L-19 6L-10 17L-14 22L-18 16L-18 28L-29 24Z'],
          ],
        );
        inked(
          c,
          [
            [-22, -22],
            [-17, -31],
            [-5, -33],
            [14, -28],
            [22, -19],
          ],
          3.6,
          301,
          ink,
          [
            [0, 0.68],
            [0.78, 0.97],
          ],
        );
        inked(
          c,
          [
            [-16, -19],
            [-24, -14],
            [-22, -5],
            [-12, -2],
            [3, -3],
          ],
          3.1,
          302,
        );
        inked(
          c,
          [
            [-22, -5],
            [-24, 2],
            [-19, 9],
            [-3, 10],
          ],
          3.2,
          303,
        );
        inked(
          c,
          [
            [-19, 9],
            [-18, 18],
            [-11, 24],
            [3, 26],
            [14, 30],
            [25, 41],
          ],
          3.7,
          305,
          ink,
          [
            [0.06, 0.58],
            [0.6, 0.95],
          ],
        );
        inked(
          c,
          [
            [-17, -19],
            [-5, -17],
            [5, -12],
          ],
          2.3,
          306,
          russet,
        );
        inked(
          c,
          [
            [7, -21],
            [13, -18],
            [19, -8],
          ],
          2.5,
          307,
          sun,
        );
        inked(
          c,
          [
            [-19, -24],
            [-11, -27],
            [-3, -26],
          ],
          2.7,
          314,
          bone,
        );
        inked(
          c,
          [
            [-11, -7],
            [-4, -6],
            [3, -7],
          ],
          2.3,
          315,
          bone,
        );
        inked(
          c,
          [
            [7, 5],
            [17, 8],
            [21, 7],
          ],
          2,
          308,
          sun,
        );
        inked(
          c,
          [
            [21, -21],
            [28, -4],
            [32, 2],
            [45, 7],
          ],
          3.6,
          309,
          ink,
          [
            [0, 0.36],
            [0.5, 1],
          ],
        );
      } else {
        // The outer fingers roll onto the runner in succession.
        for (let i = 3; i >= 0; i--) {
          const curl = clamp(reach * (1 + i * 0.17));
          const y = -20 + 12 * i;
          const point = [-16 - 20 * curl + i, y - (24 - 9 * i) * curl];
          const pad = add(point, 5 - 7 * curl, 5 - 6 * curl);
          const finger = rail([[14, y + 3], [-4, y - 2], point, pad]);
          const color = i > 1 ? sun : skin;
          band(c, finger, { color: russet, width: 16, pressure: [0.75, 1, 0.87, 0.54] });
          band(c, finger, { color, width: 14, pressure: [0.85, 0.95, 0.91, 0.71], offset: 1.2 });
          oval(c, point, 5.6, 5.3, color);
          stroke(c, finger, {
            color: ink,
            width: 2.3,
            seed: 314 + i,
            offset: 7,
            spans: [
              [0, 0.44],
              [0.48, 0.72],
            ],
          });
          inked(c, [add(point, -5, 2), add(point, -2, 6), add(point, 8, 7)], 2.6, 310 + i, ink, [[0.02, 0.82]]);
        }
        planes(c, 'M26 -9Q20 -18 7 -21L-7 -15Q-14 -9 -9 -6L2 -7Q5 8 16 12L27 14Z', skin);
        inked(
          c,
          [
            [31, 1],
            [21, -13],
            [9, -21],
            [-6, -16],
            [-10, -10],
            [-5, -6],
            [1, -7],
          ],
          3.1,
          325,
        );
        inked(
          c,
          [
            [-5, -6],
            [1, -7],
            [5, 4],
            [14, 10],
          ],
          3.1,
          327,
          russet,
        );
        inked(
          c,
          [
            [-8, 21],
            [8, 26],
            [26, 36],
          ],
          3.1,
          328,
        );
        inked(
          c,
          [
            [-7, -15],
            [-6, -11],
            [1, -12],
          ],
          2,
          329,
          sun,
        );
      }
    });
    sleeve(c, p, near);
  }
  function staff(c, p) {
    const { slide } = p.u;
    planes(c, 'M-3 -6H3V300H-3Z', ink, [[jade, 'M-2 19H-.4V225H-2Z']]);
    planes(c, 'M-7 235H7V306H-7Z', claret);
    const hook = rail([
      [0, 275],
      [0, 304],
      [-5, 318],
      [-18, 325],
      [-32, 321],
      [-38, 310],
      [-38, 301],
    ]);
    band(c, hook, { color: ink, width: 14, pressure: [1, 1, 1, 0.86, 0.94] });
    band(c, hook, { color: claret, width: 10, pressure: [1, 0.93, 0.96, 0.76, 0.97] });
    stroke(c, hook, {
      color: scarlet,
      width: 4,
      seed: 410,
      offset: -3,
      spans: [
        [0.07, 0.3],
        [0.41, 0.63],
        [0.7, 0.98],
      ],
    });
    oval(c, [-38, 301], 7.2, 6, ink);
    inked(
      c,
      [
        [-41, 299],
        [-38, 297],
        [-32, 303],
      ],
      3,
      411,
      sun,
    );
    planes(c, 'M-9 232L8 232L8 242H-9Z', ink, [[sun, 'M-8 235H6V239H-8Z']]);
    mount([0, slide]).draw(c, (c) => {
      planes(c, 'M-9 -8L9 -8L9 4L6 8L6 38L-6 38L-6 8L-9 4Z', ink, [
        [sun, 'M-9 1H9V4H-9Z'],
        [jade, 'M-5 8H-2V37H-5Z'],
      ]);
    });
  }
  function paint(c, t) {
    const p = pose(t);
    c.save();
    background(c, p);
    gustLines(c, p, false);
    follow(c, p);
    if (p.lift > 0.01) sleeve(c, p, false, true);
    body(c, p);
    p.u.place.draw(c, (c) => {
      const lining = panel(c, p.u, false);
      if (p.u.h >= 0) spokes(c, p.u, lining);
      staff(c, p);
    });
    if (p.lift > 0.01) hand(c, p, false);
    p.u.place.draw(c, (c) => fabric(c, p));
    hand(c, p, true);
    gustLines(c, p, true);
    c.restore();
  }
  globalThis.RezicsTransfer = {
    title: 'Gale Warning',
    frames: 144,
    hero: 44,
    events: [0, 31, 40, 44, 64, 80, 86, 100, 124],
    paint,
  };
})();
