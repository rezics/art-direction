// SPDX-License-Identifier: AGPL-3.0-only
// Painted wood, illustrated side elevations. Each scene runs at 24 fps.
(() => {
  'use strict';
  const W = globalThis.RezicsWood;
  const { PI, cos, sin } = Math,
    TAU = 2 * PI;
  const ink = '#123d49',
    teal = '#0b7181',
    mint = '#83d6bf',
    cream = '#fff1cb',
    egg = '#f7b429',
    coral = '#ea512b',
    red = '#bd332b',
    brass = '#f7b34c',
    black = '#281923';

  function ease(n, keys) {
    for (let i = 1; i < keys.length; i++) {
      const [end, b] = keys[i],
        [start, a] = keys[i - 1];
      if (n <= end) {
        const t = Math.max(0, (n - start) / (end - start));
        return a + (b - a) * t * t * (3 - 2 * t);
      }
    }
    return keys.at(-1)[1];
  }

  function daisy(b, x, y, r, petals, pigment, heart) {
    b.pose(x, y, 0, () => {
      for (let i = 0; i < petals; i++) {
        const a = (TAU * i) / petals + 0.14;
        b.spot(0.67 * r * cos(a), 0.67 * r * sin(a), 0.31 * r, 0.15 * r, pigment, a);
      }
      b.spot(0, 0, r * 0.3, r * 0.3, heart);
    });
  }

  function brightEye(b, x, y, r) {
    b.bead(x, y, r, r * 1.06, black, { bevel: 1, depth: 1, cut: false }, () => {
      b.spot(x - r * 0.33, y - r * 0.36, r * 0.22, r * 0.22, cream);
    });
  }

  function windUp(b, angle) {
    const bow = new Path2D(
      'M0 -21 C-14 -20 -14 -33 -33 -33 C-77 -33 -77 34 -33 34 C-14 34 -13 20 0 20 C13 20 14 34 33 34 C77 34 77 -33 33 -33 C14 -33 14 -20 0 -21Z',
    );
    bow.addPath(W.oval(-32, 0, 17));
    bow.addPath(W.oval(32, 0, 17));
    const shaft = W.spindle([
      [-109, 8],
      [-87, 9],
      [-82, 14],
      [-78, 14],
      [-74, 10],
      [-69, 12],
      [-64, 8],
      [-35, 8],
      [-31, 12],
      [-26, 13],
      [-23, 16],
      [-11, 16],
      [-9, 22],
      [7, 22],
    ]);
    b.panel(shaft, [-22, -109, 44, 116], brass, { depth: 4, metal: true, bevel: 3 });
    b.pose(
      0,
      -108,
      0,
      () => {
        b.panel(bow, [-66, -33, 132, 67], brass, { depth: 7, metal: true, bevel: 3.9 });
      },
      Math.max(0.16, Math.abs(cos(angle))),
      1,
    );
  }

  function apple(b, tilt) {
    b.shade(194, 471, 62, 10, 0.37);
    b.pose(194, 469, tilt, () => {
      b.bead(0, -35, 35, 34, red, { depth: 3, seed: 17, angle: 0.09 }, () => {
        for (const [x, y] of [
          [-16, -47],
          [-21, -37],
          [-9, -38],
        ])
          b.spot(x, y, 2, 2, '#ffe292');
      });
      b.line('M-4 -62 Q-7 -88 -24 -95', '#713b2b', 5);
      b.panel(
        'M-9 -77 Q-27 -104 -63 -77 Q-37 -53 -9 -77Z',
        [-63, -92, 54, 32],
        teal,
        { depth: 4, bevel: 2 },
        () => {
          b.line('M-15 -77 L-45 -77', mint, 2.2);
        },
      );
    });
  }

  function finch(ctx, n, p, bad) {
    const b = W.bench(ctx, { ...p, flat: bad });
    const outward = W.hop(n, 15, 29, -76, 31 * p.throw);
    const back = W.hop(n, 76, 91, 76, 29 * p.throw);
    const x = 545 + outward.x + back.x,
      ground = 471,
      lift = outward.y + back.y;
    const crouch = ease(n, [
      [0, 0],
      [12, 14],
      [15, 0],
      [29, 0],
      [32, 15],
      [37, 0],
      [45, 8],
      [55, -5],
      [63, 0],
      [73, 13],
      [76, 0],
      [91, 0],
      [94, 15],
      [101, 0],
      [120, 0],
    ]);
    const lean = ease(n, [
      [0, -0.035],
      [12, -0.16],
      [17, 0.054],
      [29, -0.025],
      [32, -0.16],
      [37, 0.016],
      [40, -0.07],
      [45, -0.755],
      [47, -0.745],
      [54, 0.099],
      [67, 0.02],
      [73, -0.132],
      [79, -0.047],
      [88, 0.062],
      [94, -0.134],
      [101, 0.023],
      [111, -0.035],
    ]);
    const flap =
      p.throw *
      ease(n, [
        [0, 0],
        [13, 0.16],
        [19, -0.42],
        [24, 0.17],
        [29, -0.21],
        [33, 0.18],
        [37, 0],
        [45, -0.13],
        [55, 0.13],
        [63, 0],
        [72, 0.1],
        [78, -0.49],
        [85, 0.12],
        [91, -0.23],
        [95, 0.11],
        [104, 0],
      ]);
    const wind = ease(n, [
      [0, 0],
      [12, 0.38],
      [15, 0.39],
      [25, 0.92],
      [31, 1],
      [63, 1],
      [72, 1.42],
      [76, 1.45],
      [90, 1.96],
      [97, 2],
    ]);
    const bill = ease(n, [
      [0, 0],
      [41, 0],
      [45, -0.1],
      [49, 0],
      [53, 0],
      [57, -0.32],
      [61, 0],
      [64, -0.25],
      [68, 0],
      [120, 0],
    ]);
    const tilt = ease(n, [
      [0, 0],
      [45, 0],
      [49, -0.217],
      [54, 0.101],
      [59, -0.047],
      [64, 0],
    ]);
    b.studio('#83beb8', '#c8e1cf');
    apple(b, tilt);
    b.shade(x + 13, ground + 1, 174 - lift, 21 - lift * 0.15, 0.32 + lift * 0.004);
    for (const [offset, dy] of [
      [-52, -10],
      [34, 0],
    ]) {
      b.shade(x + offset, ground + dy, 59, 7, Math.max(0, 0.44 + lift / 54));
      b.pose(x + offset, ground + dy + lift, 0, () => {
        b.panel(
          W.spindle([
            [-93, 10],
            [-59, 10],
            [-54, 7],
            [-39, 7],
            [-35, 11],
            [-25, 11],
          ]),
          [-11, -93, 22, 68],
          brass,
          { depth: 3, metal: true, bevel: 2 },
        );
        b.panel(
          'M-58 -15 Q-56 -31 -17 -32 Q21 -43 35 -23 Q49 -4 22 -4 L-42 -4 Q-61 -4 -58 -15Z',
          [-58, -37, 100, 33],
          egg,
          { depth: 5, dome: 0.82, bevel: 3, seed: 9 },
        );
      });
    }

    b.pose(x, ground + lift * 0.79 - 128 + crouch, lean, () => {
      for (let i = 0; i < 3; i++)
        b.pose(94, -36, -0.52 + i * 0.189 + flap * 0.21, () => {
          b.panel(
            'M0 -16 L168 -25 C219 -25 219 25 168 25 L0 17Z',
            [0, -25, 206, 50],
            i === 1 ? teal : ink,
            { depth: 8, bevel: 4, dome: 0.76, seed: i * 3 },
            () => {
              b.line('M130 -29V30', egg, 4);
              b.line('M145 -30V30', cream, 10);
            },
          );
        });
      b.pose(76, -96, 0.63, () => windUp(b, wind * PI));
      b.bead(0, -43, 151, 112, coral, { depth: 8, bevel: 5, seed: 7, angle: -0.07 }, () => {
        b.spot(-117, -34, 76, 105, egg);
        for (let row = 0; row < 3; row++)
          for (let j = 0; j < 4 - row; j++) {
            b.spot(-130 + 23 * j + 10 * row, -48 + 24 * row, 5, 8, cream, -0.28);
          }
      });
      b.pose(16, -38, flap, () => {
        b.panel(
          'M-65 -9 C-62 -52 -15 -71 36 -58 C96 -41 120 -25 181 -22 C226 -18 193 17 164 20 C179 41 149 54 120 49 C130 67 90 78 54 64 C-12 57 -69 43 -65 -9Z',
          [-65, -61, 270, 130],
          '#0a6069',
          { depth: 12, bevel: 5.4, seed: 4, angle: 0.115 },
          () => {
            daisy(b, 0, 0, 52, 8, cream, egg);
            b.spot(128, 0, 39, 6, mint, 0.11);
            b.spot(105, 23, 31, 5, cream, 0.19);
            b.spot(82, 43, 21, 4, mint, 0.21);
            for (let j = 0; j < 4; j++) b.spot(58 + j * 11, -31 + j * 4, 3.2, 3.2, egg);
          },
        );
        b.rivet(0, 0, 11, null);
      });
      b.pose(-77, -168, 0, () => {
        for (const [u, v, a, col] of [
          [-17, -89, 0.32, coral],
          [21, -90, 0.78, egg],
        ]) {
          b.pose(u, v, a, () =>
            b.panel('M-9 1 C-24 -23 -7 -44 5 -41 C21 -33 11 -11 8 1Z', [-12, -47, 28, 49], col, {
              depth: 4,
              bevel: 2,
              dome: 0.6,
              angle: 1.2,
            }),
          );
        }
        b.bead(0, 0, 107, 95, cream, { depth: 6, seed: 8, angle: 0.04 }, () => {
          b.paint('M-120 1 Q-96 -5 -59 -45 Q-42 -64 -17 -48 Q22 -17 48 33 Q78 74 122 59 L122 -114 H-124Z', ink);
          for (let i = 0; i < 3; i++) b.spot(50 + 16 * i, -36 + 6 * i, 5, 12 - i * 2, i === 2 ? egg : mint, -0.61);
          b.spot(7, 19, 18, 16, '#fc704d');
          for (const [u, v] of [
            [2, 13],
            [11, 15],
            [5, 22],
          ])
            b.spot(u, v, 1.7, 1.7, cream);
        });
        brightEye(b, -33, -8, 13);
        b.pose(-101, 14, bill, () => {
          b.panel('M0 0 L3 16 Q-13 26 -45 5 L-48 1Z', [-48, 0, 52, 21], '#e87722', {
            depth: 3,
            bevel: 2,
            dome: 0.76,
          });
        });
        b.panel('M-97 -12 Q-128 -15 -154 15 Q-141 19 -96 15 Q-90 0 -97 -12Z', [-154, -13, 62, 32], egg, {
          depth: 3,
          bevel: 2,
          dome: 0.9,
        });
      });
    });
  }

  function star(x, y, r, points = 5) {
    const shape = new Path2D();
    for (let i = 0; i < points * 2; i++) {
      const a = (i * PI) / points - PI / 2,
        d = r * (i % 2 ? 0.51 : 1);
      shape.lineTo(x + d * cos(a), y + d * sin(a));
    }
    shape.closePath();
    return shape;
  }

  function mobile(b, x, y, a, moon) {
    b.pose(x, -10, a, () => {
      const cord = new Path2D();
      cord.moveTo(0, 0);
      cord.lineTo(0, y - 26);
      b.line(cord, '#d6b884', 2);
      b.pose(0, y, 0, () => {
        b.bead(0, -48, 7, 7, '#e77758', { depth: 2, bevel: 2 });
        if (moon) {
          b.panel(
            'M-8 -37 C44 -42 57 23 12 40 C-2 46 -20 43 -30 29 C12 31 22 -8 -8 -37Z',
            [-30, -38, 70, 81],
            egg,
            { depth: 6, bevel: 3, seed: 12 },
            () => {
              b.line('M17 1 Q22 6 27 1', '#643827', 2.2);
              b.spot(24, 11, 4, 3, '#f76c46');
            },
          );
        } else {
          b.panel(star(0, 0, 32), [-32, -32, 64, 64], egg, { depth: 5, bevel: 3, seed: 7 });
        }
      });
    });
  }

  function rocker(ctx, n, p, bad) {
    const b = W.bench(ctx, p);
    const t = (TAU * n) / 120,
      phase = 2 * t - 0.176 * sin(t);
    const a = 0.239 * sin(phase) * p.throw,
      r = 301;
    const { dx } = W.roll(a, r);
    const lead = 0.093 * sin(phase - 0.44);
    const navy = '#233972',
      iris = '#475aac',
      pink = '#ee897e';
    b.studio('#1e2c57', '#9299b7', 0.84);
    mobile(b, 186, 183, 0.114 * sin(phase - 0.74), false);
    mobile(b, 750, 125, -0.092 * sin(phase - 0.39), true);
    b.shade(466 + dx, 467, 188, 24, 0.49);
    const arc = (radius, extent) => {
      const shape = new Path2D();
      shape.arc(0, 0, radius, PI / 2 - extent, PI / 2 + extent);
      return shape;
    };
    const rail = arc(r, 0.881);
    rail.arc(0, 0, 248, PI / 2 + 0.881, PI / 2 - 0.881, true);
    rail.closePath();
    b.pose(466 + (bad ? 0 : dx), 159 + (bad ? 35 * Math.abs(sin(phase)) : 0), a, () => {
      b.bead(106, 181, 36, 36, cream, { angle: 0.2, seed: 6 });
      b.panel(
        'M-108 214 C-127 156 -85 93 -17 98 C62 100 114 164 100 217 Q90 263 23 271 Q-82 278 -108 214Z',
        [-114, 101, 220, 163],
        iris,
        { depth: 12, dome: 0.82, seed: 8, angle: -0.21 },
        () => {
          for (let i = 0; i < 4; i++) {
            daisy(b, 14 + i * 23, 139 + i * 17, 11, 5, cream, egg);
          }
          b.line('M-96 160 Q-101 202 -42 232', mint, 5);
          for (let j = 0; j < 3; j++) b.spot(-89 + j * 9, 170 + j * 20, 4, 4, egg);
        },
      );
      b.bead(-86, 234, 56, 27, cream, { seed: 4, bevel: 3 }, () => {
        b.line('M-118 207 Q-132 219 -121 229 M-106 208 Q-119 218 -107 228', '#c77e5d', 3);
      });
      b.bead(43, 210, 59, 51, cream, { angle: -0.12 });
      b.bead(14, 241, 68, 26, cream, { seed: 3, bevel: 3 }, () => {
        b.line('M-29 214 Q-43 228 -33 238 M-16 215 Q-29 228 -20 238', '#c77e5d', 3);
      });
      // The long ears and the scarf follow the change of direction at different rates.
      b.pose(-62, 70, 0.058 * cos(phase - 0.31), () => {
        for (const [u, v, angle] of [
          [-31, -42, -0.016],
          [17, -48, 0.493],
        ]) {
          b.pose(u, v, angle + lead, () => {
            b.panel(
              'M-17 11 C-58 -49 -22 -141 3 -138 C39 -134 37 -46 19 11Z',
              [-34, -138, 70, 151],
              cream,
              { depth: 8, dome: 0.57, angle: 1.57, seed: 11 },
              () => {
                b.spot(-1, -66, 14, 54, pink, 0.02);
              },
            );
          });
        }
        b.panel(
          'M-99 7 C-99 -31 -67 -78 -9 -78 C48 -79 90 -42 89 9 C88 58 49 83 -21 79 C-79 77 -124 43 -99 7Z',
          [-106, -78, 195, 157],
          cream,
          { depth: 10, dome: 1, angle: 0.08, seed: 7 },
          () => {
            b.spot(-2, 27, 19, 15, pink, -0.12);
            b.line('M-95 18 Q-85 43 -67 28', '#895039', 3.4);
            for (let j = 0; j < 3; j++) b.spot(-73 + j * 9, 12 + (j % 2) * 7, 1.9, 1.9, '#af6d54');
          },
        );
        b.bead(-102, 9, 10, 7, '#9d473e', { depth: 2 });
        brightEye(b, -34, -4, 11.2);
      });
      b.pose(-9, 146, lead - 0.083, () => {
        b.panel(
          'M-76 -20 Q-29 1 49 -19 Q67 -3 58 10 C25 29 -49 22 -82 2 Q-88 -11 -76 -20Z',
          [-78, -22, 142, 44],
          coral,
          { depth: 5, dome: 0.68, bevel: 3 },
          () => {
            b.line('M-52 -37 L-61 18 M-35 -26 L-44 32', cream, 5);
          },
        );
        b.panel(
          'M41 -3 Q105 -29 132 -12 L121 3 L137 15 Q87 9 48 17Z',
          [41, -18, 98, 36],
          coral,
          { depth: 5, bevel: 3 },
          () => {
            b.line('M110 -29 L105 24 M101 -29 L96 24', cream, 3);
          },
        );
      });
      b.pose(-24, 178, -0.33 + lead, () => {
        b.bead(-21, 5, 44, 22, cream, { depth: 4, bevel: 3 });
        b.rivet(3, 5, 9, 0.4);
      });
      b.panel(rail, [-233, 154, 466, 147], navy, { depth: 8, angle: 0.16, bevel: 5, seed: 13 }, () => {
        b.line(arc(259, 0.89), egg, 4);
        b.line(arc(290, 0.89), pink, 3);
        for (let j = -6; j <= 6; j++) {
          const u = j * 0.125;
          b.paint(star(274 * sin(u), 274 * cos(u), j % 2 ? 7 : 11), j % 2 ? cream : egg);
        }
      });
      for (const side of [-1, 1]) b.rivet(side * 198, 190, 10, 0.46 + a);
    });
  }

  function tide(ctx, n, p, bad) {
    const b = W.bench(ctx, p);
    const t = (TAU * n) / 96;
    const a = 2 * t + 0.29 * sin(t),
      radius = 30 * p.throw;
    const pin = W.crank(a, radius, 286);
    const slide = 411 + pin.slider;
    const water = '#35babf',
      ocean = '#275c91',
      umber = '#753b33';
    b.studio('#f3bd7c', '#ffe7be', 0.85);
    b.shade(494, 474, 352, 28, 0.32);
    for (const x of [289, 671]) {
      b.shade(x, 473, 67, 10, 0.44);
      b.bead(x, 457, 43, 16, umber, { depth: 3, bevel: 3 });
    }
    b.panel(
      'M224 356 H736 Q750 356 750 372 V439 Q750 456 736 456 H224 Q210 456 210 439 V372 Q210 356 224 356Z',
      [210, 356, 540, 100],
      coral,
      { depth: 10, bevel: 5, angle: -0.02, seed: 7 },
      () => {
        for (let j = 0; j < 11; j++) {
          const x = 230 + j * 49;
          b.pose(x, 401, 0, () => {
            b.line('M-24 12 Q-13 13 0 -2 Q12 13 25 12', cream, 5);
            b.spot(0, 22, 3, 3, egg);
          });
        }
        b.line('M205 439 H759', umber, 3);
      },
    );
    b.panel(
      'M208 334 H752 Q764 334 764 352 Q764 368 750 368 H208 Q197 368 197 351 Q197 334 208 334Z',
      [197, 334, 567, 34],
      ink,
      { depth: 8, bevel: 4, seed: 16 },
    );
    b.panel(
      'M209 335 L209 304 Q234 320 260 284 Q276 311 309 302 L652 305 Q675 322 710 283 Q713 304 745 302 L745 335Z',
      [209, 283, 536, 52],
      water,
      { depth: 5, bevel: 3 },
      () => {
        for (const x of [210, 659])
          b.pose(x, 300, 0, () => {
            b.line('M-6 10 Q21 24 48 -5 Q62 14 82 11', cream, 5);
            b.spot(36, 22, 3, 3, cream);
            b.spot(47, 16, 2, 2, cream);
          });
      },
    );
    b.bead(454, 411, 65, 65, umber, { depth: 3, bevel: 5, seed: 14 });
    b.pose(454, 411, a, () => {
      b.bead(0, 0, 57, 57, egg, { depth: 4, bevel: 5, angle: 0.09 }, () => {
        for (let i = 0; i < 8; i++) b.spot(46 * cos((i * PI) / 4), 46 * sin((i * PI) / 4), 3.2, 3.2, umber);
      });
      b.rivet(0, 0, 8, 0);
    });
    const crankX = 454 + pin.x,
      crankY = 411 + pin.y;
    const startX = bad ? 454 - pin.x : crankX;
    const rod = new Path2D();
    rod.moveTo(startX, crankY);
    rod.lineTo(454, slide);
    b.line(rod, umber, 18);
    b.line(rod, brass, 12);
    b.rivet(crankX, crankY, 10, a);
    b.pose(454, slide, 0, () => {
      b.panel(
        'M-13 8 C-28 -36 -60 -14 -65 -31 C-66 -52 -25 -53 -15 -27 C-26 -79 18 -79 14 -25 C27 -60 74 -61 72 -34 C70 -14 34 -38 13 9Z',
        [-66, -65, 139, 77],
        water,
        { depth: 7, bevel: 3.5, angle: 1.4 },
        () => {
          b.line('M-4 -32 Q-8 -56 -3 -56 M20 -17 Q35 -45 51 -41 M-31 -27 Q-41 -39 -54 -34', cream, 4);
        },
      );
      b.bead(0, 4, 14, 7, brass, { metal: true, depth: 3, bevel: 2 });
    });
    for (const side of [-1, 1]) {
      const wave = (n / 48 + (side === 1 ? 0.23 : 0.6)) % 1;
      b.pose(
        454 + side * (74 + 68 * wave),
        slide - 25 - 26 * sin(PI * wave) + 74 * wave * wave,
        side * wave * 2.7,
        () => {
          b.panel('M0 -18 Q22 14 0 14 Q-22 14 0 -18Z', [-11, -18, 22, 32], water, {
            depth: 3,
            bevel: 2,
            dome: 0.7,
          });
        },
        Math.max(0.001, sin(wave * PI)),
      );
    }
    b.pose(573, 250, 0.17 * sin(a - 0.58), () => {
      b.panel(
        'M-52 -19 Q86 0 103 -45 C89 -55 46 -70 43 -113 C85 -121 120 -95 130 -68 Q156 -133 224 -128 C217 -62 177 -43 144 -39 Q102 32 -7 49Z',
        [-36, -130, 260, 185],
        ocean,
        { depth: 11, bevel: 5, seed: 13, angle: -0.42 },
        () => {
          b.line('M123 -51 Q109 -85 71 -101 M144 -59 Q173 -96 197 -105', mint, 5);
          b.spot(94, -9, 12, 4, mint, -0.67);
          b.spot(74, 5, 9, 4, mint, -0.61);
        },
      );
    });
    b.panel(
      'M263 248 C261 180 333 144 422 149 C509 151 559 194 620 232 Q663 254 612 285 C553 324 450 349 362 331 Q263 313 263 248Z',
      [263, 148, 371, 188],
      ocean,
      { depth: 10, bevel: 5, dome: 0.88, seed: 2, angle: 0.065 },
      () => {
        b.paint('M249 247 Q296 274 347 251 Q452 329 630 265 L622 380 H241Z', cream);
        for (let j = 0; j < 9; j++) {
          b.pose(299 + j * 22, 274 + j * 4, 0, () => {
            b.line('M0 0 Q1 35 29 70', '#dda86c', 2.6);
          });
        }
        for (const [x, y, r] of [
          [444, 192, 7],
          [469, 186, 5],
          [459, 204, 4],
          [481, 199, 6],
          [492, 215, 4],
        ])
          b.spot(x, y, r, r, mint);
        b.line('M254 249 Q295 276 348 251 M344 245 L353 254', ink, 4);
        b.spot(379, 237, 19, 12, '#ef8069');
        for (const x of [371, 378, 385]) b.spot(x, 235, 1.6, 1.6, cream);
      },
    );
    brightEye(b, 348, 212, 12);
    b.pose(477, 263, 0.22 + 0.26 * sin(a + 0.79), () => {
      b.panel(
        'M-21 3 Q-25 -45 38 -26 Q70 -17 98 10 C45 39 -15 43 -21 3Z',
        [-22, -33, 120, 67],
        '#153f65',
        { depth: 8, bevel: 4 },
        () => {
          b.spot(44, -1, 22, 4, mint, 0.25);
          b.spot(41, 11, 15, 3, cream, 0.12);
        },
      );
      b.rivet(0, 0, 10, 0.3);
    });
  }

  globalThis.RezicsStudy = {
    id: 'wood',
    number: '08',
    name: 'Painted wood',
    blurb: 'A cut edge reveals the timber beneath a moving coat of colour.',
    controls: [
      { id: 'throw', label: 'Travel', min: 0.45, max: 1.15, value: 1, step: 0.05, unit: '×' },
      { id: 'grain', label: 'Grain', min: 0, max: 1, value: 0.72, step: 0.02, unit: '' },
      { id: 'edge', label: 'Edge depth', min: 0.1, max: 1.6, value: 1, step: 0.05, unit: '×' },
      { id: 'lamp', label: 'Light angle', min: -65, max: 65, value: -35, step: 5, unit: '°' },
    ],
    clips: [
      {
        id: 'orchard',
        title: 'One bite of autumn',
        frames: 120,
        hero: 36,
        events: [15, 29, 45, 57, 76, 91],
        note: 'An illustrated side view of the wind-up finch. Follow the grain through each hop and watch for the raw rim under the wing.',
        fault: 'Uniform flat colour hides the thickness of the boards and the turn of the brass.',
        fix: 'Lay grain in local coordinates and catch light along a narrow bevel.',
        paint: finch,
      },
      {
        id: 'rocker',
        title: 'Half a lullaby',
        frames: 120,
        hero: 15,
        events: [16, 46, 74, 104],
        note: 'The hare rocks on a circular runner. Track the moving point where the painted edge meets its shadow.',
        fault: 'A fixed pivot drives the runner through the floor.',
        fix: 'Move the centre by the arc length and hold its height at one radius.',
        paint: rocker,
      },
      {
        id: 'tide',
        title: 'High water at noon',
        frames: 96,
        hero: 45,
        events: [11, 34, 61, 85],
        note: 'An eccentric brass pin drives the fountain above a little blue whale. Scrub slowly to see the rod lean across the wheel.',
        fault: 'The rod slides up and down without meeting the crank pin.',
        fix: 'Draw the pin first and solve the slider height from the fixed rod length.',
        paint: tide,
      },
    ],
  };
})();
