// SPDX-License-Identifier: AGPL-3.0-only
// A paper umbrella at the ford. All coordinates are in the 960 by 540 sheet.
(() => {
  'use strict';
  const { PI, cos, sin, sqrt } = Math;
  const tau = PI * 2,
    soot = '#142324',
    stone = '#536c70',
    pine = '#33494b';
  const paper = '#f6f1e4',
    face = '#eee1c9';
  const brush = (ctx, seed) => RezicsInk.create(ctx, seed);
  const dry = (color = soot, opacity = 0.7, dry = 0.38) => ({ color, opacity, dry, bleed: dry < 0.55 ? 0 : 0.21 });
  const wet = (color = soot, opacity = 0.78, edge = 0.7, bleed = 0.55) => ({ color, opacity, edge, bleed });
  function at(ctx, x, y, rotation, fn) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    fn();
    ctx.restore();
  }
  function ramp(ctx, x, y, u, v, stops) {
    const gradient = ctx.createLinearGradient(x, y, u, v);
    stops.forEach(([t, color]) => gradient.addColorStop(t, color));
    return gradient;
  }
  function track(n, keys) {
    for (let j = 1; j < keys.length; j++) {
      const [a, start] = keys[j - 1],
        [b, end] = keys[j];
      if (n <= b) {
        const u = Math.max(0, (n - a) / (b - a));
        return start + (end - start) * u * u * (3 - 2 * u);
      }
    }
    return keys.at(-1)[1];
  }

  // The cliff is dark at its crest and dissolves at the ford.
  function bluff(ctx, seed, x, base, width, height, alpha) {
    const rand = RezicsInk.random(seed);
    const b = brush(ctx, seed);
    const pigment = ramp(ctx, 0, base - height, 0, base, [
      [0, '#47666b'],
      [0.57, '#647e7ddc'],
      [0.96, '#98a6a521'],
      [1, '#bdc4bc00'],
    ]);
    const bank = [[x - width * 0.52, base]];
    for (let i = 0; i <= 48; i++) {
      const s = i / 48,
        d = Math.abs(s - 0.43);
      const top = Math.max(0, 1 - 1.4 * d - 2 * d * d) + 0.043 * sin(s * 19) + 0.086 * (rand() - 0.5);
      bank.push([x + width * (s - 0.5), base - height * top]);
    }
    bank.push([x + width * 0.52, base]);
    b.wash(bank, wet(pigment, alpha, 4.5, 4.2));
    for (let i = 0; i < 35; i++) {
      const j = 3 + Math.floor(rand() * 42),
        [u, v] = bank[j];
      const dx = (u - x) * 0.4 + width * 0.14 * (rand() - 0.5);
      b.stroke(
        [
          [u, v + 5, 0.6],
          [u + dx * 0.32, v + height * 0.14, 1 + 10 * rand()],
          [u + dx * 0.74, v + height * 0.24, 4 + rand() * 12],
          [u + dx, base - 5, 0],
        ],
        dry(pigment, alpha * (0.22 + 0.41 * rand()), 0.77),
      );
    }
    for (let j = 1; j < 9; j++) {
      const k = 4 + j * 5;
      const [u, v] = bank[k],
        [x1, y1] = bank[k - 2],
        [x2, y2] = bank[k + 1];
      const dr = (x1 < x ? -1 : 1) * width * 0.061;
      b.stroke(
        [
          [x1, y1 + 4, 0],
          [u, v + 4, 3 + 10 * rand()],
          [x2, y2 + 8, 4.1],
          [x2 + dr, y2 + height * 0.18, 0],
        ],
        dry(pigment, alpha * 0.95, 0.81),
      );
      b.wash(
        [
          [u, v],
          [u + dr * 0.35, v + height * 0.09],
          [u + dr, v + height * 0.24],
          [u + dr * 0.19, v + height * (0.36 + 0.22 * rand())],
          [u - dr * 0.14, v + height * 0.23],
        ],
        wet(pigment, alpha * 0.31, 6, 1.8),
      );
    }
    for (let j = 0; j < 60; j++) {
      const [u, v] = bank[3 + Math.floor(rand() * 41)];
      b.bloom(
        u + rand() * 15,
        v + rand() * 12 - 3,
        0.8 + rand() * 4,
        1.4 + rand() * 3,
        wet(pigment, alpha * 0.74, 1.7, 1.2),
      );
    }
  }

  function spit(ctx) {
    const b = brush(ctx, 175),
      rand = RezicsInk.random(92);
    b.wash(
      [
        [95, 453],
        [256, 444],
        [309, 451],
        [415, 439],
        [527, 436],
        [645, 425],
        [692, 431],
        [731, 420],
        [788, 424],
        [868, 398],
        [980, 408],
        [976, 539],
        [822, 534],
        [679, 492],
        [610, 482],
        [507, 485],
        [409, 471],
        [338, 478],
        [259, 461],
        [205, 468],
      ],
      wet('#485e60', 0.28, 6.5, 4.8),
    );
    b.stroke(
      [
        [96, 459, 0],
        [303, 455, 7],
        [452, 451, 11],
        [625, 440, 6],
        [788, 426, 24],
        [942, 418, 9],
        [981, 419, 0],
      ],
      dry(pine, 0.53, 0.65),
    );
    for (let j = 0; j < 20; j++) {
      const x = 182 + j * 43 + 37 * rand(),
        y = 461 - (x - 210) * 0.014 + 12 * rand();
      const r = 11 + rand() * 41;
      b.wash(
        [
          [x - r, y],
          [x - 0.6 * r, y - r * 0.22],
          [x + 0.39 * r, y - r * 0.14],
          [x + r, y + 5],
          [x + 0.31 * r, y + r * 0.27],
        ],
        wet(soot, 0.24 + 0.46 * rand(), 2.8, 1),
      );
      b.stroke(
        [
          [x - r * 1.2, y + 3, 0],
          [x - r * 0.6, y + 1, r * 0.08],
          [x + r, y + rand() * 6, 0],
        ],
        dry(paper, 0.84, 0.43),
      );
    }
    for (let i = 0; i < 110; i++) {
      const x = 290 + rand() * 744,
        y = 459 - 0.039 * (x - 420) + rand() * 24,
        r = rand() ** 3 * 4 + 0.3;
      b.bloom(x, y, r * 1.8, r, wet(soot, rand() * 0.62, 1.3, 0));
    }
    b.stroke(
      [
        [564, 475, 0],
        [720, 472, 11],
        [874, 481, 23],
        [988, 492, 9],
      ],
      dry(soot, 0.51, 0.79),
    );
    b.stroke(
      [
        [754, 433, 0],
        [861, 432, 7],
        [962, 430, 13],
      ],
      dry(soot, 0.66, 0.8),
    );
    b.stroke(
      [
        [343, 453, 0],
        [509, 443, 2.4],
        [661, 440, 4],
        [784, 436, 0],
      ],
      dry(soot, 0.65, 0.76),
    );
  }

  function ground(ctx) {
    const b = brush(ctx, 41),
      rand = RezicsInk.random(871);
    b.paper({ color: paper });
    bluff(ctx, 17, 282, 307, 472, 151, 0.19);
    bluff(ctx, 63, 92, 323, 408, 231, 0.37);
    bluff(ctx, 28, -40, 355, 488, 174, 0.58);
    bluff(ctx, 71, 919, 334, 403, 126, 0.24);
    b.wash(
      [
        [0, 327],
        [196, 331],
        [355, 328],
        [713, 327],
        [954, 314],
        [980, 541],
        [0, 540],
      ],
      wet(
        ramp(ctx, 0, 328, 0, 540, [
          [0, '#abcac512'],
          [0.57, '#9fafac5e'],
          [1, '#b8c7be0b'],
        ]),
        0.78,
        4,
        4,
      ),
    );
    for (let j = 0; j < 53; j++) {
      const x = rand() * 1050 - 40,
        y = 334 + rand() * 181,
        w = 6 + rand() ** 2 * 177;
      b.stroke(
        [
          [x - w / 2, y, 0],
          [x + 0.3 * w, y + rand() * 3 - 1, 0.4 + rand() * 1.8],
          [x + w, y, 0],
        ],
        dry('#638287', 0.13 + rand() * 0.27, 0.56),
      );
    }
    b.stroke(
      [
        [0, 329, 6],
        [63, 330, 2],
        [113, 331, 4],
        [222, 327, 0],
      ],
      dry(stone, 0.52, 0.67),
    );
    b.stroke(
      [
        [-12, 331, 10],
        [59, 328, 6],
        [141, 329, 1],
        [173, 329, 0],
      ],
      dry(pine, 0.61, 0.58),
    );
    for (let j = 0; j < 17; j++) {
      const u = rand() * 106;
      b.bloom(u, 321 + rand() * 8, 3 + rand() * 13, 2 + rand() * 10, wet(stone, 0.39, 2, 1.2));
    }
    b.wash(
      [
        [-4, 311],
        [20, 308],
        [43, 317],
        [57, 314],
        [71, 323],
        [77, 321],
        [89, 329],
        [-4, 330],
      ],
      wet(pine, 0.37, 2, 1.3),
    );
    for (const [x, h] of [
      [2, 41],
      [11, 35],
      [17, 51],
      [26, 30],
      [32, 31],
      [51, 22],
      [56, 27],
      [66, 16],
      [83, 13],
    ]) {
      const y = 328 - 3 * rand();
      b.stroke(
        [
          [x, y, 1.9],
          [x + 1, y - h * 0.4, 1.1],
          [x - 3, y - h, 0],
        ],
        dry(pine, 0.67, 0.44),
      );
      for (let k = 0; k < 6; k++) {
        const u = x - 3 + 0.52 * k,
          v = y - h + k * h * 0.13;
        const wing = (2 + k) * h * 0.036;
        b.stroke(
          [
            [u - wing, v + 3 + rand() * 4, 0],
            [u, v, 3.3],
            [u + wing * 1.13, v + 1 + rand() * 4, 0],
          ],
          dry(pine, 0.74, 0.44 + rand() * 0.2),
        );
      }
    }
    // A moored skiff measures the distance to the opposing bank.
    b.wash(
      [
        [184, 360],
        [203, 364],
        [244, 363],
        [257, 359],
        [248, 367],
        [201, 369],
      ],
      wet(pine, 0.7, 0.8, 0.38),
    );
    b.stroke(
      [
        [200, 364, 0],
        [208, 355, 2.3],
        [221, 355, 3],
        [229, 364, 1],
      ],
      dry(pine, 0.65, 0.26),
    );
    b.stroke(
      [
        [232, 365, 2],
        [234, 340, 1.3],
        [238, 321, 0],
      ],
      dry(pine, 0.69, 0.46),
    );
    b.stroke(
      [
        [229, 346, 0],
        [242, 341, 1],
        [250, 339, 0],
      ],
      dry(pine, 0.65, 0.36),
    );
    b.stroke(
      [
        [169, 370, 0],
        [221, 370, 3],
        [302, 371, 0],
      ],
      dry(pine, 0.48, 0.76),
    );
    b.stroke(
      [
        [196, 374, 0],
        [223, 376, 4],
        [264, 374, 0],
      ],
      dry(pine, 0.21, 0.61),
    );
    spit(ctx);
    boots(ctx);
    footing(ctx);
    for (let k = 0; k < 32; k++) {
      const x = 718 + 247 * rand(),
        y = 442 + 61 * rand();
      b.bloom(x, y, 7 + 26 * rand(), 1.1 + 6 * rand(), wet(pine, 0.32 * rand(), 4, 1.2));
    }
  }

  let settled;
  function background(ctx) {
    const density = ctx.getTransform().a;
    const width = Math.round(960 * density),
      height = Math.round(540 * density);
    if (!settled || settled.width !== width || settled.height !== height) {
      settled = document.createElement('canvas');
      settled.width = width;
      settled.height = height;
      const g = settled.getContext('2d');
      g.scale(width / 960, height / 540);
      ground(g);
    }
    ctx.drawImage(settled, 0, 0, 960, 540);
  }

  function shelter(ctx, s) {
    const b = brush(ctx, 110);
    const radius = 186 - 13 * s.fold + 6 * sin(PI * Math.min(1, s.fold));
    const rise = 67 - 145 * s.fold;
    const depth = 17 + 7 * s.fold;
    const count = 9;
    function silk(a, t, between = 0) {
      const arc = (1 - sqrt(1 - 0.92 * t * t)) / (1 - sqrt(0.08));
      const x = radius * t * cos(a);
      const lag = s.snap * (23 * cos(a) + 4 * cos(3 * a));
      const y =
        (rise + lag + 1.2 * cos(5 * a)) * arc +
        depth * t * sin(a) +
        (s.fold * 2 - 1) * 2.1 * between +
        sin(PI * t) * (s.fold * 4 - 2) * cos(a * 4);
      return [x, y];
    }
    // Stretchers hinge on the sliding runner. Cloth covers their upper ends.
    for (const fraction of [-0.86, -0.49, 0.43, 0.84]) {
      const side = Math.acos(fraction),
        end = silk(side, 0.74);
      b.stroke(
        [
          [0, s.slider, 2.6],
          [end[0] / 2, (end[1] + s.slider) / 2 + 1.6, 1.7],
          [...end, 1.5],
        ],
        dry('#654535', 0.92, 0.14),
      );
      b.bloom(...end, 2, 1.8, wet(soot, 0.9, 0.12, 0));
    }
    b.stroke(
      [
        [0, -12, 3.8],
        [0, 53, 4.8],
        [0, 151, 5.1],
        [0, 181, 5],
      ],
      dry('#261c19', 1, 0.02),
    );
    b.stroke(
      [
        [-1, 1, 0.4],
        [-1.6, 68, 1.6],
        [-1.4, 166, 1],
      ],
      dry('#b48a56', 0.92, 0.1),
    );
    b.stroke(
      [
        [0, 154, 7],
        [0, 177, 8],
        [3, 188, 8],
        [12, 194, 8],
        [22, 191, 6],
        [27, 181, 4],
      ],
      dry('#292220', 1, 0.02),
    );
    b.bloom(26.5, 181, 3, 3, wet('#35241e', 1, 0.25, 0.2));
    const f = s.fold;
    const palette = [
      '#ac2020',
      '#c92b20',
      '#e53b21',
      '#d6291b',
      '#ec3b20',
      '#d72f20',
      '#b2171a',
      '#d23021',
      '#a71d1a',
    ];
    const seam = '#671919';
    for (const side of [-1, 1]) {
      for (let i = 0; i < count; i++) {
        const ink = brush(ctx, 1003 + i + side * 155);
        const a = (side * i * PI) / count,
          d = (side * (i + 1) * PI) / count;
        const fan = [[0, 0]];
        for (let k = 1; k <= 13; k++) fan.push(silk(a, k / 13));
        for (let k = 1; k < 5; k++) fan.push(silk(a + ((d - a) * k) / 5, 1, sin((k * PI) / 5)));
        for (let k = 13; k > 0; k--) fan.push(silk(d, k / 13));
        const [u, v] = silk((a + d) / 2, 1);
        const gradient = ramp(ctx, 0, 0, u, v, [
          [0, '#9e1717'],
          [0.46, palette[i]],
          [1, '#f04021'],
        ]);
        ink.wash(fan, wet(gradient, 0.96, 0, 0));
        if (side === 1) {
          const under = ramp(ctx, 0, 0, u, v, [
            [0, '#6a1520'],
            [0.66, '#a41617'],
            [1, '#b93019'],
          ]);
          ink.wash(fan, wet(under, 0.47 * Math.max(0, f), 0, 0));
        }
        const shade = silk(a, 0.64);
        ink.stroke(
          [
            [1, 0, 0],
            [...silk(a, 0.37), 2],
            [...shade, 1.7],
            [...silk(a, 1), 1.3],
          ],
          dry(seam, side > 0 ? 0.81 : 0.49, 0.32),
        );
        const fiber = (a * 5 + d) / 6;
        ink.stroke(
          [
            [...silk(fiber, 0.1), 0],
            [...silk(fiber, 0.5), 3.8],
            [...silk(fiber, 0.99), 0],
          ],
          dry('#ff9964', 0.42, 0.02),
        );
        if (side > 0) {
          ink.stroke(
            [
              [...silk(a, 0.73), 0],
              [...silk(a, 0.81), 1.4],
              [...silk(a, 1), 0.5],
            ],
            dry('#faca96', 0.75, 0.25),
          );
        }
        ink.stroke(
          [
            [...silk(a, 1), 1.4],
            [u, v + 2.2 * (2 * f - 1), 1.05],
            [...silk(d, 1), 1.2],
          ],
          dry(seam, 0.74, 0.18),
        );
        const mid = (a + d) * 0.5;
        ink.stroke(
          [
            [...silk(a, 0.865), 0.65],
            [...silk(mid, 0.865), 1.3],
            [...silk(d, 0.865), 0.7],
          ],
          dry('#f7c69c', 0.8, 0.33),
        );
        ink.stroke(
          [
            [...silk(a, 0.9), 0.6],
            [...silk(mid, 0.9), 0.83],
            [...silk(d, 0.9), 0.32],
          ],
          dry('#7c1a15', 0.62, 0.36),
        );
        for (let k = 0; k < 2; k++) {
          const hair = a + (d - a) * (0.14 + k * 0.25);
          ink.stroke(
            [
              [...silk(hair, 0.28), 0],
              [...silk(hair, 0.64), 2.7],
              [...silk(hair, 0.84), 0],
            ],
            dry(k === 1 ? '#fdb27a' : '#871a19', 0.25, 0.82),
          );
        }
        ink.stroke(
          [
            [...silk(a, 0.975), 1.6],
            [...silk(a, 1.019), 1.8],
          ],
          dry(soot, 0.92, 0.1),
        );
      }
    }
    b.stroke(
      [
        [0, -17, 1],
        [0, -11, 5],
        [0, -3, 4.2],
        [0, 1, 4],
      ],
      dry(soot, 1, 0.06),
    );
    b.stroke(
      [
        [-10, 0, 0],
        [-2, -1, 5],
        [5, -1, 3],
        [10, 0, 0],
      ],
      dry(soot, 0.9, 0.31),
    );
    b.bloom(0, s.slider, 5.8, 5.2, wet('#523524', 0.97, 0.33, 0.35));
    b.stroke(
      [
        [-5, s.slider - 2, 1.8],
        [0, s.slider - 3, 2],
        [5, s.slider - 2, 0.5],
      ],
      dry('#d1a572', 0.88, 0.04),
    );
  }

  function hand(ctx, y, top) {
    const b = brush(ctx, top ? 327 : 328);
    const edge = top ? -1 : 1;
    b.wash(
      [
        [-6, y - 8],
        [-1, y - 10],
        [8, y - 9],
        [15, y - 4],
        [19, y + 3],
        [13, y + 9],
        [6, y + 8],
        [-4, y + 10],
        [-8, y + 7],
      ],
      wet('#eed1af', 1, 0.4, 0),
    );
    b.stroke(
      [
        [15, y + 9, 0],
        [7, y + 7, 1.8],
        [-4, y + 10, 1.2],
        [-8, y + 7, 0.8],
        [-8, y - 6, 1.3],
        [-4, y - 10, 0.2],
      ],
      dry('#4f3429', 0.91, 0.25),
    );
    for (let i = 0; i < 3; i++) {
      const v = y - 5 + i * 4.3;
      b.stroke(
        [
          [-7, v, 1.15],
          [-1, v + edge * 0.42, 0.88],
          [2, v - 1, 0],
        ],
        dry('#87583d', 0.91, 0.13),
      );
    }
    b.stroke(
      [
        [12, y, 0.8],
        [7, y - 6, 2],
        [1, y - 5, 2.1],
        [-1, y - 2, 0],
      ],
      dry('#ab6b4b', 0.75, 0.25),
    );
  }

  function profile(ctx, s) {
    const b = brush(ctx, 37);
    const flow = 34 * s.wind,
      billow = 10 * sin(s.time * 2) * s.wind;
    // The knot, flyaways and little pin keep the gaze legible at a distance.
    b.bloom(23, -21, 14, 12, wet(soot, 1, 1.1, 0.86));
    b.bloom(25, -26, 10, 7, wet('#102022', 0.82, 0.6, 0.4));
    b.stroke(
      [
        [13, -27, 0],
        [19, -24, 2],
        [24, -21, 1.2],
        [31, -9, 0],
      ],
      dry('#c39a67', 0.79, 0.21),
    );
    b.stroke(
      [
        [10, -21, 0],
        [24, -21, 2.5],
        [46, -19, 1],
      ],
      dry(soot, 0.87, 0.26),
    );
    b.bloom(46, -19, 2.3, 2.1, wet(soot, 0.81, 0.17, 0));
    for (let i = 0; i < 4; i++) {
      b.stroke(
        [
          [23, -18, 1.8],
          [35 + flow * 0.2, -9 + i * 2, 2.1],
          [40 + flow, 15 + i * 3 - flow + billow, 1.2],
          [43 + flow * 1.4, 24 + i * 5 - flow * 1.55 + billow, 0],
        ],
        dry(pine, 0.7, 0.35),
      );
    }
    b.wash(
      [
        [-19, -12],
        [0, -22],
        [15, -11],
        [20, 13],
        [18, 20],
        [22, 31],
        [7, 42],
        [0, 30],
        [-16, 24],
        [-19, 18],
        [-25, 15],
        [-24, 10],
        [-30, 8],
        [-23, 1],
      ],
      wet(face, 1, 0.48, 0),
    );
    b.stroke(
      [
        [-17, -14, 3],
        [-23, 0, 1.1],
        [-30, 8, 1.4],
        [-24, 10, 1],
        [-22, 18, 0.8],
        [-17, 24, 1.2],
        [-3, 27, 0],
      ],
      dry('#4d382b', 0.91, 0.13),
    );
    b.wash(
      [
        [-24, -4],
        [-22, -18],
        [-11, -28],
        [1, -30],
        [17, -22],
        [24, -8],
        [24, 9],
        [18, 23],
        [11, 25],
        [3, 16],
        [0, 2],
        [-9, -9],
      ],
      wet('#142323', 0.99, 0.93, 0),
    );
    b.stroke(
      [
        [-29, 0, 0],
        [-14, -14, 5],
        [3, -18, 6],
        [18, -14, 0],
      ],
      dry(soot, 0.93, 0.75),
    );
    b.stroke(
      [
        [-16, -23, 0],
        [-2, -25, 2.1],
        [15, -21, 0],
      ],
      dry('#a4ada2', 0.7, 0.53),
    );
    b.bloom(2, 9, 5.2, 7, wet('#d4ab86', 0.95, 0.23, 0.2));
    b.stroke(
      [
        [-22, -3, 0.7],
        [-18, -5, 2.1],
        [-9, -4, 0.5],
      ],
      dry(soot, 0.89, 0.08),
    );
    b.stroke(
      [
        [-23, 1, 0],
        [-18, 1, 1.7],
        [-12, 1.1, 0],
      ],
      dry(soot, 1, 0.02),
    );
    b.bloom(-19, 1.5, 1.4, 1.7, wet(soot, 1, 0.16, 0));
    b.bloom(-12, 10, 6, 3.7, wet('#ad644a', 0.34, 0.84, 0.6));
    b.stroke(
      [
        [-23, 14, 1.3],
        [-18, 14, 0.85],
        [-14, 15, 0],
      ],
      dry('#87503a', 0.94, 0.08),
    );
  }

  function boots(ctx) {
    const b = brush(ctx, 48);
    b.stroke(
      [
        [457, 447, 0],
        [530, 444, 4.3],
        [603, 442, 7],
        [715, 436, 0],
      ],
      dry(soot, 0.49, 0.73),
    );
    b.wash(
      [
        [559, 349],
        [599, 366],
        [559, 408],
        [548, 440],
        [520, 441],
        [534, 397],
      ],
      wet('#566a6a', 0.91, 1.6, 0.84),
    );
    b.wash(
      [
        [582, 344],
        [620, 350],
        [628, 390],
        [664, 423],
        [646, 438],
        [617, 412],
        [592, 394],
      ],
      wet('#394c4e', 0.98, 1.3, 0.76),
    );
    b.stroke(
      [
        [601, 373, 17],
        [626, 406, 12],
        [653, 429, 2],
      ],
      dry(soot, 0.84, 0.55),
    );
    b.stroke(
      [
        [531, 435, 15],
        [541, 402, 12],
        [565, 376, 1],
      ],
      dry(soot, 0.73, 0.39),
    );
    b.stroke(
      [
        [499, 440, 1],
        [512, 440, 9],
        [531, 437, 12],
        [543, 439, 7],
      ],
      dry(soot, 1, 0.12),
    );
    b.stroke(
      [
        [625, 438, 1],
        [637, 436, 7],
        [654, 431, 14],
        [666, 426, 6],
      ],
      dry(soot, 1, 0.09),
    );
    for (let i = 0; i < 3; i++) {
      b.stroke(
        [
          [525 + i * 2, 425 - i * 6, 0],
          [534 + i * 2, 427 - i * 6, 2],
          [550 + i * 2, 427 - i * 6, 0],
        ],
        dry(paper, 0.79, 0.38),
      );
      b.stroke(
        [
          [637 - i * 4, 424 - i * 5, 0],
          [644 - i * 4, 416 - i * 5, 2],
          [651 - i * 4, 413 - i * 5, 0],
        ],
        dry(paper, 0.74, 0.3),
      );
    }
  }

  function traveller(ctx, s) {
    const { cx, cy, gx, gy, tilt, slider, wind, time, hx, hy } = s;
    const b = brush(ctx, 48);
    const front = [cx - (slider + 8) * sin(tilt), cy + (slider + 8) * cos(tilt)];
    const shoulder = [hx + 10, hy + 46];
    const hem = 23 * wind,
      flutter = 10 * sin(time * 4 - 0.87) * wind;
    const waist = 589 + 16 * wind;
    const fabric = ramp(ctx, 530, 289, 691, 375, [
      [0, '#283b3e'],
      [0.46, '#142529'],
      [1, '#5e7371'],
    ]);
    // The coat lifts at the hem several frames after the canopy snaps.
    b.wash(
      [
        [hx - 10, hy + 21],
        [hx + 28, hy + 23],
        [hx + 54, hy + 59],
        [waist + 63, 344],
        [691 + hem, 375 + flutter - hem],
        [647, 383 - hem * 0.31],
        [684 + hem, 398 + flutter - hem],
        [627, 390],
        [617, 403],
        [574, 396],
        [555, 384],
        [520, 387],
        [533, 352],
        [hx - 29, hy + 68],
      ],
      wet(fabric, 0.97, 1.67, 0),
    );
    b.stroke(
      [
        [hx + 28, hy + 43, 0],
        [623, 313, 15],
        [658 + hem, 356 - hem, 26],
        [715 + hem, 375 + flutter - hem, 0],
      ],
      dry(pine, 0.93, 0.64),
    );
    b.stroke(
      [
        [hx - 15, hy + 64, 1],
        [548, 359, 22],
        [530, 385, 0],
      ],
      dry('#162523', 0.91, 0.62),
    );
    b.stroke(
      [
        [569, 338, 2],
        [579, 372, 13],
        [620, 404, 0],
      ],
      dry(soot, 0.87, 0.79),
    );
    b.stroke(
      [
        [585, 343, 0],
        [602, 376, 8],
        [651, 394 - hem * 0.26, 0],
      ],
      dry('#96a6a3', 0.59, 0.72),
    );
    b.stroke(
      [
        [621, 332, 1],
        [654 + hem, 349 - hem, 4],
        [696 + hem, 360 - hem, 0],
      ],
      dry('#a6aca4', 0.7, 0.61),
    );
    b.stroke(
      [
        [538, 348, 3],
        [563, 350, 9],
        [603, 342, 13],
        [631, 341, 0],
      ],
      dry('#0b1919', 0.96, 0.33),
    );
    b.stroke(
      [
        [536, 346, 0],
        [559, 348, 1.5],
        [590, 342, 0],
      ],
      dry(paper, 0.68, 0.31),
    );
    b.wash(
      [
        [hx - 15, hy + 26],
        [hx + 5, hy + 14],
        [hx + 30, hy + 22],
        [hx + 9, hy + 36],
        [hx - 17, hy + 62],
      ],
      wet('#ede5ce', 0.94, 0.61, 0.24),
    );
    b.stroke(
      [
        [hx + 28, hy + 26, 3],
        [hx - 6, hy + 50, 6],
        [hx - 25, hy + 81, 0],
      ],
      dry('#909b88', 0.91, 0.63),
    );

    b.stroke(
      [
        [hx + 11, hy + 38, 1],
        [hx + 33, hy + 41, 5],
        [625, 320, 0],
      ],
      dry(soot, 0.8, 0.62),
    );
    b.stroke(
      [
        [564, 351, 0],
        [572, 369, 4],
        [586, 386, 1],
      ],
      dry('#91a69f', 0.54, 0.56),
    );
    b.stroke(
      [
        [649, 362 - hem * 0.55, 1],
        [659 + hem, 371 - hem * 0.54, 5],
        [701 + hem, 394 - hem, 0],
      ],
      dry(soot, 0.79, 0.73),
    );
    b.stroke(
      [
        [627, 363, 0],
        [650 + hem, 383 - hem * 0.29, 3],
        [663 + hem, 405 - hem, 0],
      ],
      dry(pine, 0.81, 0.72),
    );
    const loose = wind * 72;
    const scarf = [
      [hx + 11, hy + 28, 7],
      [hx + 50, hy + 35, 19],
      [hx + 90 + loose * 0.21, hy + 49 - loose * 0.57, 12],
      [hx + 115 + loose * 0.49, hy + 97 - loose + flutter, 8],
      [hx + 126 + loose * 0.81, hy + 109 - loose * 1.5, 0],
    ];
    b.stroke(scarf, dry('#152525', 0.95, 0.02));
    b.stroke(
      scarf.map(([x, y, w]) => [x, y + w * 0.28, w * 0.15]),
      dry('#94a29a', 0.64, 0.57),
    );
    b.stroke(
      [
        [hx + 30, hy + 36, 0],
        [hx + 72, hy + 48 - loose * 0.32, 5],
        [hx + 98 + loose * 0.61, hy + 92 - loose + flutter, 7],
        [hx + 122 + loose * 0.78, hy + 137 - loose * 1.58, 0],
      ],
      dry(pine, 0.82, 0.5),
    );

    // Lower hand holds the hooked grip throughout. The other follows the runner.
    const farX = hx - 29,
      farY = hy + 94;
    b.wash(
      [
        [hx - 5, hy + 48],
        [farX, farY - 15],
        [gx + 9, gy - 13],
        [gx + 5, gy + 12],
        [gx + 30, gy + 32],
        [farX, farY + 7],
        [farX + 36, farY - 40],
      ],
      wet('#3d5456', 0.95, 1.3, 0),
    );
    b.stroke(
      [
        [gx + 10, gy - 9, 4],
        [gx + 15, gy + 8, 7],
        [gx + 16, gy + 25, 1],
      ],
      dry(paper, 0.91, 0.14),
    );
    b.stroke(
      [
        [gx + 23, gy - 9, 0],
        [gx + 32, gy + 14, 5.2],
        [gx + 40, gy + 22, 0],
      ],
      dry(soot, 0.66, 0.51),
    );
    b.stroke(
      [
        [gx + 14, gy + 2, 0],
        [gx + 42, gy + 12, 4],
        [farX + 2, farY + 1, 0],
      ],
      dry('#91a29b', 0.48, 0.57),
    );
    at(ctx, hx, hy, s.look, () => profile(ctx, s));
    at(ctx, cx, cy, tilt, () => shelter(ctx, s));

    const [ux, uy] = front,
      [sx, sy] = shoulder;
    b.wash(
      [
        [sx - 11, sy - 6],
        [sx + 6, sy - 21],
        [sx + 25, sy + 3],
        [sx + 16, sy + 52],
        [ux + 49, uy + 64],
        [ux + 28, uy + 54],
        [ux + 3, uy + 12],
        [ux + 13, uy - 14],
        [ux + 31, uy - 7],
        [sx - 17, sy + 5],
      ],
      wet('#293b3e', 0.99, 1.4, 0),
    );
    b.stroke(
      [
        [sx + 5, sy - 17, 1],
        [sx + 21, sy + 8, 8],
        [sx + 12, sy + 35, 2],
        [sx - 3, sy + 59, 0],
      ],
      dry('#738483', 0.84, 0.5),
    );
    b.stroke(
      [
        [ux + 32, uy + 52, 2],
        [ux + 60, uy + 48, 9],
        [sx + 7, sy + 14, 0],
      ],
      dry(soot, 0.74, 0.73),
    );
    b.stroke(
      [
        [ux + 13, uy - 11, 4],
        [ux + 9, uy + 4, 7],
        [ux + 14, uy + 21, 1],
      ],
      dry('#e6d9b9', 0.91, 0.18),
    );
    b.stroke(
      [
        [ux + 24, uy - 8, 0],
        [ux + 17, uy + 8, 2],
        [ux + 26, uy + 26, 0],
      ],
      dry('#b0b7a6', 0.85, 0.28),
    );
    b.stroke(
      [
        [sx - 15, sy + 11, 0],
        [ux + 35, uy + 2, 4],
        [ux + 24, uy - 9, 0],
      ],
      dry('#91a19b', 0.82, 0.5),
    );
    b.stroke(
      [
        [ux + 15, uy + 12, 0],
        [ux + 34, uy + 36, 5],
        [ux + 54, uy + 47, 0],
      ],
      dry('#a4b1a6', 0.53, 0.76),
    );
    b.stroke(
      [
        [ux + 19, uy + 9, 0],
        [ux + (sx - ux) * 0.46, uy + 17 + (sy - uy) * 0.29, 1.6],
        [ux + (sx - ux) * 0.7, uy + (sy - uy) * 0.62, 0],
      ],
      dry('#81938a', 0.69, 0.4),
    );
    at(ctx, cx, cy, tilt, () => {
      hand(ctx, 166, false);
      hand(ctx, slider + 8, true);
    });
  }

  function grass(ctx, s, x, y, size, seed, alpha) {
    const b = brush(ctx, seed),
      random = RezicsInk.random(seed);
    const air = s.wind * size * 0.57;
    for (let j = 0; j < 14; j++) {
      const dx = (random() - 0.45) * size * 1.09,
        dy = -size * (0.26 + random() * 0.73);
      const x0 = x + size * (random() - 0.5) * 0.47;
      const breeze = air * (0.61 + 0.41 * random()) + 6 * sin(s.time + seed + j);
      b.stroke(
        [
          [x0, y, 0],
          [x0 + dx * 0.23 + breeze * 0.21, y + dy * 0.52, 1.8 + random() * 4.1],
          [x0 + dx * 0.75 + breeze * 0.7, y + dy + 0.12 * breeze, 1.1 + random()],
          [x0 + dx + breeze, y + dy + 0.2 * breeze + size * 0.03, 0],
        ],
        dry(j % 3 ? soot : pine, alpha * (0.62 + 0.33 * random()), (j % 7 === 0 ? 0.41 : 0) + 0.022 * random()),
      );
    }
    for (let j = 0; j < 4; j++) {
      const dx = size * (0.6 * random() - 0.18);
      const top = y - size * (0.77 + 0.4 * random()) + air * 0.27;
      const tip = x + dx + air + 4 * cos(s.time + j);
      b.stroke(
        [
          [x, y, 3.1],
          [x + dx * 0.2 + air * 0.21, y - size * 0.45, 1.5],
          [tip, top, 0.7],
        ],
        dry(soot, alpha, 0.02),
      );
      b.stroke(
        [
          [tip, top, 1],
          [tip + air * 0.22 + 8, top - 9, 6],
          [tip + air * 0.49 + 23, top - 11 + air * 0.054, 0],
        ],
        dry(pine, alpha, j % 3 ? 0.02 : 0.56),
      );
    }
  }

  function river(ctx, s) {
    const b = brush(ctx, 654),
      r = RezicsInk.random(254);
    for (let i = 0; i < 25; i++) {
      const u = 37 + r() * 738,
        v = 352 + 79 * r() + 82 * (i % 3 === 2 ? 1 : 0);
      const age = (i * 0.236 + s.time / PI) % 1;
      const width = (6 + 27 * r()) * (0.15 + 0.85 * age);
      const shade = sin(age * PI) * (0.19 + 0.24 * s.wind);
      b.stroke(
        [
          [u - width, v, 0],
          [u - 3, v + 1.8, 1.4],
          [u + width, v, 0],
        ],
        dry(stone, shade, 0.35),
      );
      b.stroke(
        [
          [u - width * 0.5, v - 0.7, 0],
          [u - 1, v - 1, 0.8],
          [u + width * 0.6, v - 1.2, 0],
        ],
        dry(soot, shade, 0.5),
      );
    }
  }

  function footing(ctx) {
    const b = brush(ctx, 321),
      r = RezicsInk.random(55);
    b.stroke(
      [
        [684, 482, 0],
        [776, 467, 7],
        [871, 484, 17],
        [952, 502, 11],
        [970, 520, 8],
      ],
      dry(soot, 0.79, 0.52),
    );
    b.stroke(
      [
        [812, 493, 0],
        [857, 493, 4],
        [913, 508, 11],
        [986, 511, 0],
      ],
      dry(soot, 0.65, 0.84),
    );
    for (let j = 0; j < 40; j++) {
      const x = 736 + 247 * r(),
        y = 466 + 0.146 * (x - 742) + 12 * r(),
        w = r() ** 2 * 12;
      b.bloom(x, y, 1 + w, 0.8 + w * 0.34, wet(soot, 0.28 + 0.56 * r(), 1.7, 0.1));
    }
    b.stroke(
      [
        [724, 469, 0],
        [797, 475, 1.5],
        [854, 478, 0],
      ],
      dry(paper, 0.71, 0.51),
    );
  }

  function weather(ctx, s) {
    const b = brush(ctx, 787),
      r = RezicsInk.random(318);
    for (let i = 0; i < 59; i++) {
      const u = r() * 1070 - 46,
        v = 38 + r() * 381;
      const distance = (1.3 + r() * 0.67) * s.wind;
      const time = (s.travel + r()) % 1;
      const x = ((u + time * 1250) % 1250) - 100,
        y = v + 23 * sin(tau * time + i);
      b.stroke(
        [
          [x - 96 * distance, y + 32 - 7 * distance, 0],
          [x - 32 * distance, y + 13, 0.86 + r() * 0.55],
          [x, y, 0],
        ],
        dry(pine, (0.06 + 0.24 * s.wind) * sin(PI * time) ** 2, 0.57),
      );
    }
    for (let j = 0; j < 8; j++) {
      const t = (s.travel * 1.34 + r()) % 1;
      const x = -120 + 1230 * t;
      const y = 94 + r() * 237 + 64 * cos(t * 9 + j);
      at(ctx, x, y, tau * t * 1.9 + j, () => {
        b.stroke(
          [
            [-13, 4, 0],
            [-4, 0, 4.1],
            [3, -2, 6],
            [12, -2, 0],
          ],
          dry(pine, s.wind * 0.67, 0.02),
        );
      });
    }
  }

  function pose(n) {
    const time = (n * tau) / 144;
    const wind = track(n, [
      [0, 0],
      [16, 0],
      [28, 0.44],
      [36, 0.32],
      [44, 1],
      [57, 0.8],
      [65, 0.91],
      [79, 0.55],
      [91, 0.37],
      [105, 0.12],
      [118, 0],
      [144, 0],
    ]);
    const fold = track(n, [
      [0, 0],
      [34, 0],
      [40, 0.18],
      [46, 1.075],
      [51, 0.91],
      [57, 1],
      [69, 0.98],
      [79, 0.9],
      [83, 0.69],
      [88, -0.12],
      [94, 0.06],
      [102, 0],
      [144, 0],
    ]);
    const snap = track(n, [
      [0, 0],
      [30, 0],
      [40, 1.2],
      [48, -0.28],
      [57, 0.05],
      [68, 0.18],
      [78, 0.09],
      [85, -0.89],
      [92, 0.16],
      [100, 0],
      [144, 0],
    ]);
    const tilt =
      track(n, [
        [0, -0.19],
        [20, -0.18],
        [32, -0.34],
        [40, -0.14],
        [50, 0.24],
        [56, 0.15],
        [64, 0.2],
        [74, 0.06],
        [82, -0.34],
        [90, -0.45],
        [99, -0.15],
        [112, -0.22],
        [135, -0.19],
        [144, -0.19],
      ]) +
      0.015 * sin(time);
    const gx = track(n, [
      [0, 475],
      [25, 472],
      [35, 452],
      [46, 481],
      [54, 496],
      [66, 491],
      [76, 465],
      [86, 456],
      [94, 476],
      [110, 480],
      [130, 475],
      [144, 475],
    ]);
    const gy =
      track(n, [
        [0, 308],
        [21, 307],
        [34, 298],
        [45, 340],
        [52, 331],
        [68, 333],
        [79, 347],
        [88, 327],
        [94, 295],
        [105, 306],
        [120, 308],
        [144, 308],
      ]) +
      1.7 * sin(time * 2);
    const slider = track(n, [
      [0, 96],
      [36, 96],
      [43, 83],
      [51, 67],
      [62, 68],
      [69, 57],
      [76, 83],
      [85, 136],
      [88, 124],
      [97, 94],
      [111, 96],
      [144, 96],
    ]);
    const hx = track(n, [
      [0, 565],
      [25, 563],
      [34, 553],
      [47, 594],
      [56, 593],
      [66, 587],
      [79, 554],
      [86, 550],
      [92, 560],
      [104, 575],
      [119, 565],
      [144, 565],
    ]);
    const hy =
      track(n, [
        [0, 237],
        [25, 236],
        [34, 244],
        [46, 253],
        [57, 247],
        [68, 245],
        [81, 272],
        [88, 260],
        [96, 223],
        [108, 241],
        [126, 237],
        [144, 237],
      ]) +
      1.6 * sin(time * 2);
    return {
      time,
      wind,
      fold,
      snap,
      tilt,
      gx,
      gy,
      hx,
      hy,
      slider,
      cx: gx + 166 * sin(tilt),
      cy: gy - 166 * cos(tilt),
      look: track(n, [
        [0, 0.02],
        [25, 0],
        [38, 0.17],
        [46, 0.33],
        [60, 0.24],
        [71, 0.08],
        [83, -0.18],
        [98, 0.21],
        [114, -0.045],
        [133, 0.02],
        [144, 0.02],
      ]),
      travel:
        (n / 144) * 0.13 +
        track(n, [
          [0, 0],
          [21, 0.02],
          [46, 0.36],
          [75, 0.71],
          [99, 0.85],
          [130, 0.87],
          [144, 0.87],
        ]),
    };
  }

  function paint(ctx, n) {
    const s = pose(n);
    background(ctx);
    river(ctx, s);
    weather(ctx, s);
    traveller(ctx, s);
    grass(ctx, s, 834, 477, 148, 18, 0.74);
    grass(ctx, s, 910, 497, 211, 48, 0.97);
    grass(ctx, s, 776, 459, 67, 81, 0.87);
    grass(ctx, s, 42, 557, 118, 88, 0.73);
    grass(ctx, s, 150, 574, 77, 12, 0.59);
    brush(ctx, 1).tooth(0.84);
  }
  globalThis.RezicsTransfer = {
    title: 'Borrowed shelter',
    frames: 144,
    hero: 57,
    events: [19, 40, 46, 69, 87, 105],
    paint,
  };
})();
