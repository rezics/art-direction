// SPDX-License-Identifier: AGPL-3.0-only
// A pull-along sailor in a squall. The hand drives a two-link sleeve,
// the umbrella reverses on a horizontal pin, and both wheels roll on the table.
(() => {
  'use strict';

  const tau = 2 * Math.PI;
  const rad = Math.PI / 180;
  const cream = '#fff1c8',
    milk = '#fff8db',
    beech = '#e1a268';
  const navy = '#153d50',
    ink = '#0f2c3e',
    blue = '#205d6a';
  const red = '#dc3424',
    yolk = '#ffb129',
    ochre = '#eb8121';

  // Match the velocity through an intermediate stop unless the lever reverses.
  function track(t, keys) {
    const slope = (i) => (keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]);
    function speed(i) {
      if (i < 1 || i >= keys.length - 1) return 0;
      const a = slope(i - 1),
        b = slope(i);
      return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
    }
    for (let i = 0; i < keys.length - 1; i++) {
      const [s, a] = keys[i],
        [u, b] = keys[i + 1];
      if (t > u) continue;
      const r = Math.max(0, (t - s) / (u - s));
      return a + (b - a) * r * r * (3 - 2 * r) + (u - s) * r * (1 - r) * ((1 - r) * speed(i) - r * speed(i + 1));
    }
    return keys[keys.length - 1][1];
  }

  const project = (x, y, a, u, v) => [
    x + Math.cos(a) * u - Math.sin(a) * v,
    y + Math.sin(a) * u + Math.cos(a) * v,
  ];

  function movement(t) {
    const at = (...keys) => track(t, keys);
    const roll = at([22, 0], [29, 4], [47, -38], [55, -30], [78, -32], [91, -45], [111, 7], [128, 0]);
    const lean =
      rad *
      at([0, 0], [17, -1], [28, 3], [46, -17], [56, -12], [75, -14], [89, -19], [105, 4.5], [116, -2], [132, 0]);
    const look =
      rad *
      at(
        [0, -6],
        [16, -4],
        [25, -9],
        [39, -12],
        [51, -6],
        [70, -13],
        [83, -7],
        [91, 2],
        [102, -12],
        [116, -2],
        [132, -6],
      );
    const bill = rad * at([27, 0], [45, 18], [53, 10], [65, 14], [77, 0], [95, 0], [103, 9], [113, 0]);
    const ribbon =
      rad *
      at(
        [0, 0],
        [18, -3],
        [25, 17],
        [29, 9],
        [41, 32],
        [49, 21],
        [56, 28],
        [68, 9],
        [79, 14],
        [91, 4],
        [106, -6],
        [117, 5],
        [128, 0],
      );
    const lid = at(
      [9, 1],
      [11, 0],
      [12, 0],
      [14, 1],
      [74, 1],
      [77, 0],
      [80, 1],
      [84, 1],
      [87, 0],
      [96, 0],
      [99, 1],
      [115, 1],
      [119, 0],
      [121, 0],
      [124, 1],
    );
    const handX = at(
      [0, 515],
      [18, 512],
      [28, 520],
      [35, 512],
      [46, 483],
      [57, 492],
      [76, 487],
      [87, 483],
      [96, 505],
      [105, 522],
      [118, 514],
      [133, 515],
    );
    const handY = at(
      [0, 299],
      [18, 304],
      [30, 278],
      [35, 286],
      [44, 344],
      [52, 330],
      [64, 343],
      [70, 337],
      [80, 316],
      [87, 356],
      [97, 290],
      [101, 275],
      [112, 307],
      [121, 295],
      [136, 299],
    );
    const tilt =
      rad *
      at(
        [0, 21],
        [16, 22],
        [30, 25],
        [35, 21],
        [45, -5],
        [55, 4],
        [66, 1],
        [79, 0.4],
        [87, 8],
        [98, 29],
        [111, 20.8],
        [122, 22],
        [137, 21],
      );
    // The leeward half of the canopy follows the weather side by two frames.
    const flip = (k) =>
      Math.cos(
        rad *
          track(t - k, [
            [31, 0],
            [35, 17],
            [41, 169],
            [48, 137],
            [55, 149],
            [65, 146],
            [80, 144],
            [85, 141],
            [88, 129],
            [94, -25],
            [101, 12],
            [107, 0],
          ]),
      );
    return { roll, lean, look, bill, ribbon, lid, handX, handY, tilt, port: flip(2), starboard: flip(0) };
  }

  const finish = { grain: 0.78, edge: 1, lamp: -35 };
  const stock = new Map();

  // Reuse the studio and the fixed parts of the carriage across frames.
  // All rotating work is lit anew in the world frame on every paint.
  function layer(ctx, id, x, y, width, height, make) {
    const scale = Math.max(1, Math.ceil(ctx.getTransform().a));
    if (scale > 2) return make(ctx, globalThis.RezicsWood.bench(ctx, finish));
    let tile = stock.get(id);
    if (!tile || tile.width !== width * scale) {
      tile = document.createElement('canvas');
      tile.width = width * scale;
      tile.height = height * scale;
      const c = tile.getContext('2d');
      c.scale(scale, scale);
      c.translate(-x, -y);
      make(c, globalThis.RezicsWood.bench(c, finish));
      stock.set(id, tile);
    }
    ctx.drawImage(tile, x, y, width, height);
  }

  function paint(ctx, frame) {
    ctx.save();
    try {
      const w = globalThis.RezicsWood;
      const b = w.bench(ctx, finish);
      const { pose, panel, spot, bead, rivet, shade, line, paint: fill } = b;
      const m = movement(frame);
      const pin = { metal: true, bevel: 1.2, depth: 2 };
      const cut = (seed, depth = 6, bevel = 3, angle = 0, dome = 0.3, endgrain = '#b77746') => ({
        seed,
        depth,
        bevel,
        angle,
        dome,
        endgrain,
      });

      function wash(ctx, { studio }) {
        studio('#91b6b4', '#f3dfb7', 0.8);
        const pool = ctx.createRadialGradient(425, 202, 115, 425, 202, 575);
        pool.addColorStop(0, 'rgba(255,252,226,0.32)');
        pool.addColorStop(0.8, 'rgba(213,215,172,0.02)');
        pool.addColorStop(1, 'rgba(74,56,34,0.13)');
        ctx.fillStyle = pool;
        ctx.fillRect(0, 0, 960, 540);
        const table = ctx.createLinearGradient(0, 390, 0, 540);
        table.addColorStop(0, 'rgba(255,249,221,0)');
        table.addColorStop(0.48, 'rgba(255,249,221,0.38)');
        table.addColorStop(1, 'rgba(241,205,157,0.12)');
        ctx.fillStyle = table;
        ctx.fillRect(0, 390, 960, 150);
      }

      function gust() {
        // Small veneers thread the gap between the canopy and the floor.
        // Each cut has its own span, tumble, and path through the eddy.
        function leaf(start, end, path, size, color, speed, phase) {
          if (frame < start || frame > end) return;
          const t = (frame - start) / (end - start);
          const x = 1020 - 1080 * (t - 0.037 * Math.sin(t * tau));
          const y = track(frame, path);
          const a = speed * t + phase + 0.4 * Math.sin(t * 11 + phase);
          const fold = 0.25 + 0.75 * Math.abs(Math.cos(t * 7.2 + phase));
          shade(x + 22, 489, 58 * size, 8, Math.min(1, t * 10, (1 - t) * 10) * (0.04 + (0.05 * y) / 440));
          pose(
            x,
            y,
            a,
            () => {
              line('M16 1 Q26 8 36 3', '#8a5628', 2.6);
              panel(
                'M-33 0 Q-27 -1 -20 -8 Q-11 -15 -3 -10 L-6 -15 Q19 -11 23 3 Q19 12 -1 14 L1 10 Q-17 11 -33 0Z',
                [-33, -15, 56, 29],
                color,
                cut(start, 3, 1.6, 0, 0.56),
                () => {
                  fill('M-34 -1 Q-7 -5 31 5 L12 20 L-21 20Z', 'rgba(130,49,5,0.22)');
                  line('M-26 0 Q-7 -3 21 4 M-6 -1 L-16 -6 M5 1 L-4 -8 M0 0 L-9 6 M13 2 L4 8', cream, 1.3);
                },
              );
            },
            size,
            size * fold,
          );
        }
        leaf(
          18,
          54,
          [
            [18, 289],
            [24, 339],
            [31, 242],
            [38, 61],
            [43, 86],
            [47, 102],
            [54, 164],
          ],
          0.87,
          '#eda126',
          6.8,
          0.2,
        );
        leaf(
          23,
          47,
          [
            [23, 315],
            [29, 355],
            [38, 321],
            [44, 379],
            [47, 352],
          ],
          0.64,
          '#bb7622',
          -8.1,
          1.5,
        );
        leaf(
          26,
          62,
          [
            [26, 227],
            [34, 155],
            [38, 248],
            [45, 292],
            [50, 255],
            [58, 146],
            [62, 152],
          ],
          0.64,
          '#619991',
          -9.8,
          2.2,
        );
        leaf(
          35,
          73,
          [
            [35, 314],
            [43, 213],
            [51, 276],
            [59, 346],
            [68, 307],
            [73, 188],
          ],
          0.93,
          '#f3ad29',
          7.6,
          0.4,
        );
        leaf(
          40,
          82,
          [
            [40, 120],
            [47, 183],
            [55, 186],
            [64, 267],
            [74, 350],
            [82, 326],
          ],
          0.61,
          '#bc6c25',
          -9.5,
          2.3,
        );
      }

      // The wheel pins and the axle stay in the same yoke as the footboard.
      function cart(_, tools) {
        const { shade, pose, panel, bead, rivet, paint: fill, line } = tools;
        shade(465, 488, 353, 31, 0.2);
        shade(459, 487, 266, 15, 0.22);
        for (const x of [273, 615]) {
          shade(x + 8, 489, 59, 8, 0.47);
          shade(x + 2, 488, 34, 4, 0.58);
          bead(x + 9, 454, 31, 31, ink, cut(3, 2, 3, 0, 0.3, '#642d20'));
        }
        panel(
          'M203 424 H675 Q685 424 680 435 L666 454 Q663 460 653 460 H225 Q215 460 211 453 L197 434 Q193 424 203 424Z',
          [196, 424, 486, 36],
          navy,
          cut(14, 9, 3),
          () => {
            line('M195 433H684', cream, 2.2);
            line('M200 456H676', '#579995', 2);
            for (let x = 312; x < 586; x += 34) {
              pose(x, 445, 0, () => {
                fill(
                  'M-4 5 Q5 6 9 -1 Q16 -10 25 -3 Q16 -5 15 0 Q23 7 32 1 Q29 10 17 7 Q9 5 8 2 Q6 5 -4 5Z',
                  '#71b6ad',
                );
                line('M7 0 Q16 -10 23 -5', cream, 1.7);
              });
            }
          },
        );
        panel(
          'M197 419 H682 C693 419 692 431 682 431 H197 C188 431 188 419 197 419Z',
          [190, 419, 500, 12],
          beech,
          cut(5, 4, 2.7, 0, 0.58),
          () => {
            line('M189 427H691', '#a75027', 1.8);
          },
        );
        for (const x of [217, 660]) rivet(x, 443, 4.4, 0.6);
        boot(tools, 304, 71, true);
        boot(tools, 391, 74, false);
      }

      function wheels() {
        for (const x of [273, 615]) {
          pose(x, 454, m.roll / 31, () => {
            bead(0, 0, 31, 31, '#dc975e', cut(x, 5, 3, 0, 0.23, '#935025'), () => {
              line(w.oval(0, 0, 25), '#94522d', 1.6);
            });
            bead(0, 0, 23, 23, blue, cut(x + 1, 2, 2, 0, 0.33), () => {
              for (let i = 0; i < 8; i++)
                pose(0, 0, (tau * i) / 8, () => {
                  spot(0, -15, 1.6, 4.5, cream);
                });
            });
            bead(0, 0, 10, 10, yolk, cut(4, 3, 2, 0, 0.7));
          });
          rivet(x, 454, 5.4, 0.7);
        }
      }

      function boot({ pose, panel, rivet, shade, line }, x, seed, far) {
        shade(x + 19, 419, 59, 4, 0.6);
        pose(x, 401, 0, () => {
          panel(
            'M-15 -29 H12 L13 3 H-17 Z',
            [-17, -29, 30, 32],
            far ? '#af4f19' : ochre,
            cut(seed, 5, 3, Math.PI / 2),
          );
          panel(
            'M-20 -4 C-12 -11 5 -11 16 -6 L43 1 Q55 -2 61 6 Q75 7 72 14 Q70 18 61 18 H-19 C-36 17 -34 2 -20 -4Z',
            [-32, -10, 105, 28],
            far ? '#d7701e' : yolk,
            cut(seed + 1, 4, 3, 0, 0.64),
            () => {
              line('M-33 14 H75', ochre, 3.3);
              line('M61 6 L45 7 M46 0 L36 2', '#c4621a', 1.8);
            },
          );
          rivet(-9, 4, 4.2, -0.3);
        });
      }

      function uniform() {
        panel(
          'M320 302 C287 301 246 296 221 280 Q204 269 211 289 Q216 302 232 310 L217 308 Q209 305 214 316 Q241 350 289 354Z',
          [209, 277, 111, 77],
          cream,
          cut(18, 8, 4, 0.6, 0.54),
          () => {
            shade(282, 318, 29, 42, 0.22);
            line('M232 310 Q260 327 287 326', '#d3a669', 2.2);
          },
        );
        bead(363, 359, 84, 33, cream, cut(40, 7, 5, 0, 0.77));
        panel(
          'M294 272 Q344 255 395 281 Q437 294 451 340 L459 358 Q462 364 455 367 C428 387 323 391 255 356 Q251 353 256 350 Q273 344 278 316 Q283 288 294 272Z',
          [251, 267, 209, 121],
          navy,
          cut(51, 9, 5, 0.1, 0.59, '#77401e'),
          () => {
            shade(363, 316, 72, 45, 0.32);
            shade(435, 343, 54, 31, 0.27);
            fill('M371 266 Q413 302 418 388 L468 372 L456 310Z', blue);
            line('M372 270 Q413 309 418 390', '#103244', 2.5);
            line('M253 347 Q334 393 456 358', '#c0ddd1', 3);
            line('M253 342 Q337 387 456 353', '#51948e', 2);
          },
        );
        for (const [x, y] of [
          [401, 305],
          [410, 328],
          [416, 352],
        ])
          rivet(x, y, 4.8, null);
        panel(
          'M287 260 Q325 285 390 267 L422 292 L378 304 Q334 292 271 315 L280 281Z',
          [271, 260, 151, 55],
          '#286778',
          cut(12, 5, 3, 0, 0.24),
          () => {
            line('M273 307 Q332 286 378 298 L415 289', cream, 3.2);
            line('M276 301 Q332 280 378 292 L409 285', cream, 1.6);
          },
        );
      }

      function anchor(x, y, s) {
        pose(
          x,
          y,
          0,
          () => {
            line('M0 -4 V9 M-5 -1 H5 M-8 3 Q0 15 8 3', cream, 2.1);
            line(w.oval(0, -7, 2.6), cream, 1.9);
            fill('M-10 1 L-4 3 L-9 7Z M10 1 L4 3 L9 7Z', cream);
          },
          s,
        );
      }

      function cap() {
        for (const i of [0, 1]) {
          pose(
            -68,
            -46,
            m.ribbon * (i ? 2.12 : 1.69) - (i ? 0.58 : 0.19),
            () => {
              panel(
                'M-3 -6 Q-29 1 -67 -8 L-57 1 L-65 9 Q-30 16 -3 8Z',
                [-67, -8, 64, 22],
                i ? blue : navy,
                cut(9 + i, 3, 1.6),
                () => {
                  line('M-49 -9 L-51 13', cream, 2.2);
                  line('M-43 -9 L-45 13', cream, 1.2);
                },
              );
            },
            i ? 0.88 : 1,
            1,
          );
        }
        panel(
          'M-66 -46 C-94 -62 -100 -83 -68 -94 Q-24 -113 22 -94 C48 -82 44 -68 31 -51Z',
          [-91, -103, 132, 57],
          milk,
          cut(28, 7, 4, 0, 0.64),
          () => {
            line('M-82 -56 Q-27 -80 51 -67', '#71a196', 3.2);
            line('M-76 -52 Q-16 -75 46 -62', navy, 2.2);
            line('M-48 -99 Q-77 -82 -52 -65 M-35 -103 Q1 -92 6 -68', '#dcbd8a', 1.4);
          },
        );
        bead(-43, -99, 14.5, 13.5, red, cut(17, 4, 2, 0.2, 0.98));
        panel(
          'M-69 -57 Q-20 -71 36 -59 L35 -39 Q-16 -48 -66 -36Z',
          [-69, -65, 105, 29],
          navy,
          cut(35, 4, 2, 0, 0.4),
          () => {
            line('M-69 -41 Q-13 -53 38 -43', '#699f9c', 1.8);
            anchor(12, -53, 0.9);
          },
        );
      }

      function head() {
        panel(
          'M-71 -6 C-72 -56 -38 -78 -2 -71 C43 -68 59 -39 63 -12 Q68 30 42 48 C17 65 -41 53 -61 30 Q-77 14 -71 -6Z',
          [-72, -72, 136, 127],
          cream,
          cut(20, 9, 5, 0.03, 0.73),
          () => {
            pose(-10, -41, -0.2, () => shade(0, 0, 87, 24, 0.28));
            shade(56, 11, 23, 15, 0.21);
            spot(-11, 5, 15, 10.5, '#f1ac79', -0.1);
            for (const [x, y] of [
              [-19, 6],
              [-13, 2],
              [-7, 5],
            ])
              spot(x, y, 1.5, 1.5, milk);
          },
        );
        pose(42, 12, m.bill, () => {
          panel(
            'M2 -2 Q45 4 71 -8 Q77 8 57 13 Q21 25 1 10Z',
            [1, -8, 72, 26],
            ochre,
            cut(23, 5, 2, 0, 0.6),
            () => {
              fill('M-1 0 Q37 3 75 -10 L68 2 Q35 11 -1 7Z', '#7c371e');
            },
          );
        });
        panel(
          'M37 12 Q41 -16 53 -17 Q62 -18 75 -9 Q89 -6 111 -13 Q125 -17 125 -7 Q124 8 92 12 Q61 18 37 12Z',
          [37, -17, 88, 31],
          yolk,
          cut(22, 5, 2.6, 0, 0.64),
          () => {
            spot(66, -6, 4.2, 2.1, '#98501c', 0.18);
            line('M50 13 Q95 17 121 2', '#c36a18', 2);
          },
        );
        pose(20, -17, 0, () => {
          if (m.lid > 0.15) {
            pose(0, 0, 0, () => {
              if (m.lid < 1) {
                const aperture = new Path2D();
                aperture.ellipse(0, 0, 13.3, 13.3 * m.lid, 0, 0, tau);
                ctx.clip(aperture);
              }
              bead(0, 0, 10.8, 11.4, '#78452b', { cut: false, depth: 1.5, bevel: 1.4, dome: 0.25 });
              bead(0, -0.6, 9.3, 9.8, '#121e25', { cut: false, depth: 0, bevel: 1.2, dome: 0.87 });
              spot(-2.8, -4.6, 2.7, 2.6, '#fffde5');
              spot(4, 3.7, 1.2, 1.0, '#93c8cf');
            });
          } else {
            line('M-9 -1 Q0 6 9 -2', ink, 3);
          }
        });
        const brow = -33 - 7 * m.bill + 2 * (1 - m.lid);
        pose(18, brow, 0.08 - 1.1 * m.bill + 0.2 * (1 - m.lid), () => {
          line('M-6 1 Q0 -3 7 0', '#6c4328', 2.5);
        });
        pose(-6, -2, -8 * rad, cap);
      }

      function sleeve() {
        const [sx, sy] = project(353, 380, m.lean, 3, -77);
        const dx = m.handX - sx,
          dy = m.handY - sy,
          d = Math.hypot(dx, dy);
        const upper = 79,
          lower = 91;
        const cosine = (d * d + upper * upper - lower * lower) / (2 * d * upper);
        const a = Math.atan2(dy, dx) + Math.acos(Math.min(1, cosine));
        const [ex, ey] = project(sx, sy, a, upper, 0);
        const c = Math.atan2(m.handY - ey, m.handX - ex);
        pose(sx, sy, a, () => {
          panel(
            'M-28 -3 Q-26 -37 11 -31 L82 -22 Q110 -2 82 19 L7 29 Q-26 32 -28 -3Z',
            [-28, -31, 123, 61],
            blue,
            cut(36, 7, 4, 0, 0.63, '#874522'),
            () => {
              line('M-29 2 Q-16 37 35 19 L67 15', '#419192', 2.3);
              line('M35 -14 L43 0 L35 14 M43 -13 L50 0 L43 13', cream, 3);
            },
          );
          rivet(0, 0, 8, -1.3);
        });
        pose(ex, ey, c, () => {
          panel(
            'M-20 -2 Q-20 -21 -2 -22 L66 -18 L67 18 L-2 21 Q-20 19 -20 -2Z',
            [-20, -22, 87, 43],
            navy,
            cut(41, 7, 3, 0, 0.61, '#76401d'),
            () => {
              fill('M45 -24 H72 V24 H45Z', cream);
              line('M51 -21 V22 M59 -21 V22', blue, 2.7);
            },
          );
          rivet(0, 0, 6.2, 0.65);
          bead(75, 0, 17, 15, cream, cut(47, 2, 2, 0, 0.45));
        });
      }

      // Each half is a profile sawn from a single board. As it rolls through
      // edge-on, a narrow red timber edge remains between the brass tips.
      function canopy(side, height) {
        const q = Math.abs(height);
        pose(
          0,
          0,
          0,
          () => {
            const face = 'M-0.5 0 C72 -2 169 20 198 102 Q153 72 101 102 Q54 74 -0.5 102Z';
            const edge = 6 * Math.sqrt(1 - q * q);
            // Project the thickness in the same frame as the face, including
            // the instant when the brass axis and the board are level.
            if (q > 0.005) {
              for (let i = 1; i <= Math.ceil(edge); i++) {
                pose(0, i, 0, () => fill(face, '#883022'), 1, height);
              }
            }
            if (q > 0.005)
              pose(
                0,
                0,
                0,
                () => {
                  panel(face, [-1, 0, 199, 102], red, cut(6 + side, 6, 3.3, 0, 0.48, '#8c321d'), () => {
                    fill('M1 -3 C85 11 93 57 101 103 Q53 77 -2 105 L-3 -4Z', '#f3492c');
                    fill('M-2 0 C126 12 147 61 159 99 L210 113 L206 25Z', '#b92520');
                    line('M0 1 Q84 11 101 102', '#b92422', 2.4);
                    line('M6 2 Q81 12 98 99', '#fca769', 1.7);
                    line('M-4 96 Q52 65 101 93 Q152 64 198 95', cream, 3.5);
                    line('M-4 89 Q52 58 101 86 Q152 57 195 88', '#ffa34c', 1.7);
                    for (const [x, y] of [
                      [51, 57],
                      [146, 61],
                    ]) {
                      pose(
                        x,
                        y,
                        0,
                        () => {
                          for (let k = 0; k < 6; k++)
                            pose(0, 0, (k * tau) / 6, () => {
                              spot(0, -7.8, 2.3, 4.4, cream);
                            });
                          spot(0, 0, 3.2, 3.2, yolk);
                        },
                        x > 80 ? 0.78 : 1,
                      );
                    }
                  });
                },
                1,
                height,
              );
            if (q < 0.07) line('M0 3 L198 ' + (3 + 102 * height), '#8d281e', 5.4);
            for (const x of [101, 198]) bead(x, 102 * height, 4.7, 5.8, yolk, pin);
          },
          side,
          1,
        );
      }

      function umbrella() {
        panel(
          w.spindle([
            [-209, 2],
            [-204, 4],
            [-188, 4],
            [-184, 6],
            [-180, 5],
            [26, 5],
          ]),
          [-6, -209, 12, 235],
          '#814124',
          cut(6, 3, 2.1, Math.PI / 2, 0.86, '#652f22'),
        );
        // A sliding brass runner follows each batten. The pin on the
        // batten travels in a circle in YZ. Solve the fixed 128-unit strut
        // in that plane after subtracting its 100-unit transverse span.
        for (const side of [-1, 1]) {
          const h = side === 1 ? m.starboard : m.port;
          const y = -196 + 76 * h;
          const z2 = 76 ** 2 * (1 - h * h);
          const slider = y + Math.sqrt(128 ** 2 - 100 ** 2 - z2);
          const rod = 'M0 ' + slider + ' L' + side * 100 + ' ' + y;
          line(rod, '#703817', 5.7);
          line(rod, '#e2a450', 3.2);
          line(rod, '#ffdf8e', 1.0);
          pose(0, slider, 0, () => {
            panel(
              w.spindle([
                [-10, 7],
                [-7, 9],
                [0, 9],
                [4, 6],
                [11, 6],
                [12, 8],
                [14, 8],
                [15, 7],
              ]),
              [-9, -10, 18, 25],
              yolk,
              pin,
            );
            rivet(0, -4, 4, 0.6);
          });
        }
        pose(0, -196, 0, () => {
          canopy(1, m.starboard);
          canopy(-1, m.port);
          line('M0 2 V' + 100 * m.port, '#a71f1d', 2.6);
          bead(0, 102 * m.port, 4.8, 5.8, yolk, pin);
          bead(0, -11, 5.5, 9, yolk, pin);
          rivet(0, 0, 6.4, 0.45);
        });
        panel(
          'M-5 -24 H6 V26 C6 45 31 45 31 27 V20 H42 V27 C42 59 -5 58 -5 26Z',
          [-5, -24, 47, 76],
          '#a85729',
          cut(26, 4, 2.5, Math.PI / 2, 0.6, '#733c26'),
          () => {
            line('M-8 21 H11 M-8 -20 H11', yolk, 4.2);
          },
        );
        bead(36, 20, 6.6, 5.4, yolk, pin);
      }

      function grip() {
        panel(
          'M-23 -8 Q-18 -19 -9 -17 L8 -17 Q20 -16 13 -5 Q20 -1 13 6 Q17 18 3 18 H-8 Q-23 17 -22 -8Z',
          [-22, -17, 38, 35],
          cream,
          cut(46, 4, 2.7, 0, 0.62),
          () => {
            line('M13 -5 Q6 -2 -2 -5 M13 6 Q6 9 -3 6', '#bd8652', 1.7);
          },
        );
        panel(
          'M-23 -3 Q-23 -14 -13 -18 Q-4 -20 1 -10 Q3 -4 -4 -2 L-13 0 Q-16 5 -22 4Z',
          [-23, -18, 25, 22],
          cream,
          cut(47, 2.4, 2, 0, 0.77),
        );
      }

      layer(ctx, 'studio', 0, 0, 960, 540, wash);
      gust();
      pose(30 + m.roll, 0, 0, () => {
        layer(ctx, 'cart', 96, 360, 740, 164, cart);
        wheels();
        shade(m.handX + 14, 420, 36, 4, Math.max(0, (m.handY - 328) / 145));
        pose(353, 380, m.lean, () => {
          pose(-353, -380, 0, () => {
            uniform();
            pose(324, 235, m.look, head);
          });
        });
        sleeve();
        pose(m.handX, m.handY, m.tilt, () => {
          umbrella();
          grip();
        });
      });
    } finally {
      ctx.restore();
    }
  }

  globalThis.RezicsTransfer = {
    title: 'A Squall for the Skipper',
    frames: 144,
    hero: 47,
    events: [0, 22, 32, 38, 42, 47, 64, 80, 87, 91, 101, 120, 136],
    paint,
  };
})();
