// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const G = globalThis.RezicsGraphite,
    { PI, sin, cos } = Math,
    turn = PI * 2;
  const carbon = '#252629',
    stock = '#f4f1ea';
  const controls = [
    { id: 'pressure', label: 'Pressure', min: 0.5, max: 1.3, value: 1, step: 0.05, unit: '' },
    { id: 'spacing', label: 'Hatch spacing', min: 0.6, max: 1.8, value: 1, step: 0.1, unit: '×' },
    { id: 'lift', label: 'Eraser lift', min: 0, max: 1, value: 0.92, step: 0.04, unit: '' },
    { id: 'grain', label: 'Paper tooth', min: 0, max: 1, value: 0.56, step: 0.04, unit: '' },
  ];
  const clamp = (t) => Math.min(1, Math.max(0, t));
  const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
  const lerp = (a, b, t) => a + (b - a) * t;
  function ellipse(x, y, w, h, n = 32, offset = 0) {
    return Array.from({ length: n }, (_, i) => {
      const a = (i * turn) / n + offset;
      return [x + w * cos(a), y + h * sin(a)];
    });
  }
  function fill(ctx, points, opacity, color = carbon) {
    ctx.save();
    ctx.globalAlpha *= clamp(opacity);
    ctx.fillStyle = color;
    ctx.fill(G.outline(points));
    ctx.restore();
  }
  function layout(ctx, x, y, a) {
    ctx.translate(x, y);
    ctx.rotate(a);
  }
  let current;
  function cache(ctx, id, p, build, variant = false) {
    const key = [ctx.canvas.width, id, p.pressure, p.spacing, p.lift].join('/');
    if (current?.key !== key) current = { key, layers: [] };
    return (current.layers[+variant] ??= build(ctx.canvas.width / 960));
  }
  function page(ctx) {
    G.create(ctx).paper({ color: stock, tooth: 0 });
  }
  function show(ctx, sheet) {
    ctx.drawImage(sheet.canvas, 0, 0, 960, 540);
  }
  function finish(ctx, p) {
    G.create(ctx).grainOver(p.grain);
  }

  // Group marks by the part of the drawing being worked on. Retain only completed marks,
  // replaying from a clean layer when the playhead moves before the last completed mark.
  function score() {
    const marks = [];
    let start = 0;
    function stage(end, draw) {
      let cost = 0;
      const begin = marks.length;
      draw((fn, duration = 1) => {
        marks.push({ fn, from: cost, to: cost + duration });
        cost += duration;
      });
      for (let i = begin; i < marks.length; i++) {
        marks[i].from = lerp(start, end, marks[i].from / cost);
        marks[i].to = lerp(start, end, marks[i].to / cost);
      }
      start = end;
    }
    return { stage, marks };
  }
  function drafts(ctx, p, seed = 1) {
    const g = G.create(ctx, seed);
    return {
      line: (points, width = 1, opacity = 0.7, opts = {}) =>
        g.line(points, { width, opacity: opacity * p.pressure, color: carbon, ...opts }),
      hatch: (polygon, angle, spacing, opacity, width = 0.8, bend = 0, opts = {}) =>
        g.hatch(polygon, {
          angle,
          spacing: spacing * p.spacing,
          width,
          opacity: opacity * p.pressure,
          bend,
          color: carbon,
          ...opts,
        }),
      shade: (x, y, rx, ry, opacity, angle = 0) =>
        g.shade(x, y, rx, ry, { opacity: opacity * p.pressure, angle, color: carbon }),
      lift: (points, width, opacity = 1, opts = {}) =>
        g.lift(points, { width, opacity: opacity * p.lift, ...opts }),
      smudge: g.smudge,
    };
  }
  function owlScore(p, bad) {
    const { stage, marks } = score(),
      r = G.random(926),
      pressure = bad ? 0.24 : 1;
    const rim = [
      [0, -101],
      [15, -123],
      [44, -150],
      [85, -166],
      [119, -163],
      [150, -144],
      [179, -109],
      [195, -56],
      [193, -7],
      [179, 43],
      [151, 91],
      [111, 131],
      [63, 163],
      [25, 179],
      [0, 181],
    ];
    const hood = [
      [0, -207],
      [57, -207],
      [117, -187],
      [168, -151],
      [202, -104],
      [217, -36],
      [217, 14],
      [202, 76],
      [180, 121],
      [169, 158],
      [122, 176],
      [65, 189],
      [0, 193],
    ];
    function at(points, t) {
      const z = clamp(t) * (points.length - 1),
        i = Math.min(Math.floor(z), points.length - 2);
      return [lerp(points[i][0], points[i + 1][0], z - i), lerp(points[i][1], points[i + 1][1], z - i)];
    }
    function paint(end, fn, pace = {}) {
      stage(end, (add) => {
        let side = 1;
        const flip = (x) => (side = x);
        const reflect = (pts) => pts.map(([x, y, w]) => [x * side, y, w]);
        const line = (points, width = 1, opacity = 0.7, cost = 1, rough = 0.46) => {
          const ps = reflect(points);
          add((d, t) => d.line(ps, width, opacity, { progress: t, rough }), cost);
        };
        const hatch = (points, angle, spacing, opacity, width = 0.85, bend = 0, cost = 9) => {
          const ps = reflect(points),
            deg = angle * side;
          add(
            (d, t) => d.hatch(ps, deg, spacing, opacity * pressure, width, bend, { progress: t }),
            cost * (pace.hatch ?? 1),
          );
        };
        const shade = (x, y, w, h, opacity, deg = 0) => {
          const xx = x * side,
            a = side * deg;
          add((d, t) => d.shade(xx, y, w, h, t * opacity * pressure, a), pace.shade ?? 1);
        };
        const lift = (pts, w, opacity = 1, cost = 1) => {
          const ps = reflect(pts);
          add((d, t) => d.lift(ps, w, opacity * pressure, { progress: t }), cost);
        };
        const mass = (points, opacity) => {
          const ps = reflect(points);
          add((d, t, c) => fill(c, ps, t * p.pressure * opacity * pressure));
        };
        const rub = (points, width, dx, dy, blur = 4) => {
          const ps = reflect(points),
            drag = [dx * side, dy];
          add((d) => d.smudge(ps, { width, drag, blur, opacity: 0.71 * pressure }), 2);
        };
        fn({ flip, line, hatch, shade, lift, mass, rub });
      });
    }
    paint(22, ({ flip, line }) => {
      for (const side of [-1, 1]) {
        flip(side);
        line(
          hood.map(([x, y]) => [x + r() * 6, y + r() * 5, 0.28 + r()]),
          1.23,
          0.56,
          13,
        );
        line(
          rim.map(([x, y]) => [x, y, 0.43 + r()]),
          1.2,
          0.67,
          12,
        );
        line(
          [
            [0, -103, 0.1],
            [20, -143, 0.6],
            [82, -171, 1],
            [129, -157, 0.4],
            [177, -123, 0],
          ],
          1.4,
          0.52,
          6,
        );
        line(
          [
            [183, 110, 0.3],
            [213, 155, 0.8],
            [230, 240, 1],
            [225, 375, 0.1],
          ],
          1.45,
          0.59,
          8,
        );
        line(
          [
            [169, 123, 0.3],
            [203, 211, 0.8],
            [197, 299, 0.3],
          ],
          1,
          0.38,
          4,
        );
        line(
          [
            [22, 10, 0.1],
            [39, -49, 0.5],
            [78, -67, 1],
            [120, -51, 0.65],
            [128, -18, 0.13],
          ],
          1.5,
          0.41,
          4,
        );
        line(
          [
            [4, -89, 0.1],
            [26, -39, 1],
            [17, 0, 0.45],
            [11, 26, 0.1],
          ],
          1,
          0.57,
          4,
        );
      }
    });
    // The irises are built up in crossing passes. Only the eraser opens their glints.
    for (const side of [-1, 1])
      paint(side < 0 ? 36 : 50, ({ flip, line, hatch, shade, mass, lift, rub }) => {
        flip(side);
        const x = 81 + (side < 0 ? -2 : 1),
          y = -17 + (side < 0 ? 3 : -1);
        const orbit = [
          [43, -43],
          [61, -58],
          [88, -61],
          [107, -53],
          [119, -37],
          [117, -9],
          [103, 17],
          [81, 27],
          [61, 18],
          [48, -5],
        ];
        shade(x + 1, y + 1, 82, 96, 0.57, 19);
        shade(x + 4, y, 54, 63, 0.8);
        hatch(ellipse(82, -22, 52, 58), -50, 2.31, 0.5, 1, 9);
        mass(ellipse(x, y, 36, 42), 0.69);
        hatch(orbit, 54, 1.25, 0.96, 1.43, 4);
        hatch(orbit, -68, 1.12, 0.82, 1.45, -4);
        const iris = ellipse(x, y, 31, 37);
        mass(iris, 0.91);
        line([...iris, ...iris.slice(0, 2)], 2.7, 0.98, 5);
        for (let j = 0; j < 41; j++) {
          const a = turn * r();
          line(
            [
              [x + 24 * cos(a), y + 32 * sin(a), 0.2],
              [x + 34 * cos(a), y + 41 * sin(a), 1],
            ],
            1.7,
            0.74,
          );
        }
        line(
          [
            [38, -32, 0],
            [50, -57, 0.7],
            [84, -64, 1],
            [115, -52, 0.78],
            [132, -26, 0.1],
          ],
          4.2,
          0.94,
          3,
        );
        line(
          [
            [48, -24, 0],
            [53, 8, 0.9],
            [78, 29, 1],
            [105, 19, 0.7],
            [128, -14, 0],
          ],
          2.5,
          0.98,
          4,
        );
        line(
          [
            [39, -27, 0.1],
            [60, -56, 1],
            [92, -60, 0.4],
            [117, -39, 0.1],
          ],
          3,
          0.82,
          2,
        );
        shade(x - 5, y - 4, 28, 35, 0.92);
        rub(
          [
            [58, 20],
            [85, 31],
            [120, 9],
          ],
          17,
          3,
          4,
        );
        lift(
          [
            [x - 23, y + 2, 0],
            [x - 17, y + 21, 0.66],
            [x + 4, y + 29, 1],
            [x + 22, y + 14, 0],
          ],
          1.5,
          0.31,
          3,
        );
        for (let j = 0; j < 36; j++) {
          const angle = 0.21 + r() * 2.63;
          lift(
            [
              [x + 21 * cos(angle), y + 25 * sin(angle), 0],
              [x + 28 * cos(angle), y + 34 * sin(angle), 1],
              [x + 31 * cos(angle), y + 38 * sin(angle), 0.2],
            ],
            1.05,
            0.46,
          );
        }
        for (let j = 0; j < 5; j++) {
          const y0 = y - 20 + j * 1.7;
          lift(
            [
              [x - side * 18, y0, 0.28],
              [x - side * 13, y0 - 1, 1],
              [x - side * (6 + j * 0.25), y0, 0.66],
            ],
            2.45,
            0.96,
          );
        }
        lift(
          [
            [x + side * 2, y - 15, 0.65],
            [x + side * 5, y - 14, 0.86],
          ],
          3.47,
          0.93,
        );
      });
    paint(60, ({ flip, line, hatch, shade, rub }) => {
      shade(2, 53, 50, 74, 0.41);
      for (const side of [-1, 1]) {
        flip(side);
        shade(13, 48, 16, 68, 0.67, 6);
        line(
          [
            [33, -33, 0],
            [22, 4, 0.5],
            [13, 22, 0.91],
            [10, 57, 0.64],
            [1, 99, 0.1],
          ],
          2.35,
          0.92,
          4,
        );
        line(
          [
            [27, -83, 0.1],
            [29, -34, 0.56],
            [19, -2, 0.8],
            [9, 5, 0.1],
          ],
          1.26,
          0.74,
          3,
        );
        hatch(
          [
            [26, 10],
            [9, 29],
            [7, 74],
            [1, 100],
            [23, 70],
            [33, 48],
          ],
          -63,
          1.36,
          0.86,
          1.38,
          4,
        );
        for (let j = 0; j < 27; j++) {
          const y = 18 + r() * 60;
          line(
            [
              [5 + r() * 9, y - 14, 0],
              [15 + r() * 9, y, 0.8],
              [9 + r() * 27, y + 19, 0.1],
            ],
            1.47,
            0.69,
          );
        }
        rub(
          [
            [18, 19],
            [17, 68],
            [2, 94],
          ],
          11,
          2,
          3,
        );
      }
      shade(8, 46, 12, 54, 0.53, 5);
      line(
        [
          [5, 21, 0],
          [6, 62, 1],
          [0, 101, 0.32],
        ],
        1.8,
        0.7,
        3,
      );
    });
    paint(
      83,
      ({ flip, line, shade, hatch, rub }) => {
        for (const side of [-1, 1]) {
          flip(side);
          shade(137, 22, 84, 139, 0.22, 28);
          shade(81, 54, 71, 65, 0.21);
          shade(19, -71, 29, 91, 0.24, -3);
          hatch(
            [
              [82, -151],
              [137, -145],
              [170, -100],
              [187, -54],
              [151, -77],
              [102, -99],
              [24, -79],
            ],
            60,
            3.4,
            0.25,
            1.16,
            16,
          );
          // Short vanes point into the heart-shaped facial disc, closing up near each eye.
          for (let j = 0; j < 625; j++) {
            const t = r(),
              [x, y] = at(rim, t),
              f = 0.12 + 0.86 * r(),
              ex = 82,
              ey = -18;
            const u = lerp(ex, x, f) + r() * 13 - 6,
              v = lerp(ey, y, f) + r() * 11 - 5;
            const a = Math.atan2(y - ey, x - ex) + r() * 0.24 - 0.12;
            const len = 6 + r() * 24;
            if (Math.hypot(u - ex, (v - ey) * 0.87) < 33 || u < 13) continue;
            const k = (t > 0.59 ? -1 : 1) * (r() * 3.8);
            const ink = 0.11 + r() * 0.19 + (f < 0.38 ? 0.27 : 0);
            line(
              [
                [u, v, 0.02],
                [u + cos(a) * len * 0.42 - sin(a) * k, v + sin(a) * len * 0.42 + cos(a) * k, 0.9],
                [u + cos(a) * len, v + sin(a) * len, 0.02],
              ],
              0.55 + r() * 0.94,
              ink * pressure,
            );
          }
          for (let j = 0; j < 115; j++) {
            const a = r() * turn,
              x = 81 + 36 * cos(a),
              y = -17 + 44 * sin(a),
              len = 5 + r() * 17;
            line(
              [
                [x, y, 0.68],
                [x + cos(a) * len * 0.44 + 1, y + sin(a) * len * 0.55, 1],
                [x + cos(a) * len + 4, y + sin(a) * len, 0],
              ],
              0.6 + r() * 1.55,
              0.31 + r() * 0.44,
            );
          }
          for (let j = 0; j < 67; j++) {
            const y = -94 + r() * 122,
              u = r() * 13 + 5;
            line(
              [
                [u + 7, y - 11, 0.1],
                [u, y, 0.65],
                [u - 5, y + 17, 0.01],
              ],
              1 + r() * 0.56,
              0.49 * pressure,
            );
          }
          rub(
            [
              [123, -61],
              [136, -16],
              [114, 39],
            ],
            22,
            5,
            6,
          );
        }
      },
      { shade: 36, hatch: 7 },
    );
    paint(
      111,
      ({ flip, line, hatch, shade, rub }) => {
        for (const side of [-1, 1]) {
          flip(side);
          const crown = [...hood, ...rim.slice().reverse()];
          shade(138, -145, 115, 46, 0.48, 35);
          shade(189, -24, 45, 144, 0.38, 4);
          shade(120, 134, 39, 101, 0.41, 46);
          shade(31, -154, 91, 60, 0.33, 0);
          hatch(crown, 49, 1.74, 0.72, 1.23, 19, 50);
          hatch(crown, -72, 2.3, 0.67, 1.04, -6, 50);
          for (let j = 0; j < 1030; j++) {
            const t = r(),
              [x, y] = at(rim, t),
              [q, v] = at(hood, t);
            const f = r(),
              u = lerp(x, q, f) + r() * 11 - 6,
              z = lerp(y, v, f) + r() * 12 - 6;
            const a = Math.atan2(z - 16, u - 56) + 0.89 + (r() - 0.5) * 0.7,
              len = 3 + 9 * r();
            line(
              [
                [u, z, 0.2],
                [u + cos(a) * len * 0.6 - 1, z + sin(a) * len * 0.6, 1],
                [u + cos(a) * len, z + sin(a) * len, 0],
              ],
              1 + r() * 2.8,
              pressure * (0.34 + 0.59 * r()),
            );
          }
          for (let j = 0; j < 360; j++) {
            const t = j / 359,
              [x, y] = at(rim, t),
              u = x + (r() - 0.5) * 12,
              v = y + (r() - 0.5) * 10;
            const a = Math.atan2(v + 37, u - 75) + 0.3 * r(),
              len = 8 + 17 * r();
            line(
              [
                [u + cos(a) * len, v + sin(a) * len, 0.2],
                [u, v, 1],
                [u - cos(a) * len * 0.48, v - sin(a) * len * 0.48, 0],
              ],
              0.9 + r() * 2.2,
              0.64 + r() * 0.36,
            );
          }
          for (let j = 0; j < 42; j++) {
            const t = r(),
              [x, y] = at(rim, t),
              [u, v] = at(rim, Math.min(1, t + 0.02 + r() * 0.05));
            line(
              [
                [x, y, 0.02],
                [(x + u) / 2 + r() * 6, (y + v) / 2, 1],
                [u, v, 0.12],
              ],
              1 + r() * 1.3,
              0.72,
            );
          }
          rub(
            [
              [47, -159],
              [92, -179],
              [146, -155],
            ],
            16,
            -1,
            5,
          );
        }
      },
      { shade: 90, hatch: 10 },
    );
    paint(
      132,
      ({ flip, line, hatch, shade, rub }) => {
        for (const side of [-1, 1]) {
          flip(side);
          const wing = [
            [121, 168],
            [166, 123],
            [199, 146],
            [224, 211],
            [238, 369],
            [99, 378],
            [119, 234],
          ];
          shade(86, 174, 164, 49, 0.47, -19);
          shade(178, 237, 76, 146, 0.44, -9);
          hatch(wing, 72, 2, 0.64, 1.17, 14, 26);
          hatch(wing, -47, 3, 0.61, 1, 3, 19);
          for (let j = 0; j < 280; j++) {
            const x = r() * 204,
              y = 187 - Math.pow(x / 190, 2) * 56 + r() * 157;
            const len = 13 + r() * 36;
            line(
              [
                [x, y, 0.06],
                [x + 7, y + len * 0.61, 0.83],
                [x + 6 + r() * 6, y + len, 0.05],
              ],
              0.75 + r() * 2,
              0.15 + r() * 0.43,
            );
          }
          for (let j = 0; j < 28; j++) {
            const x = r() * 182,
              y = 198 - (x * x) / 550 + r() * 102;
            for (let k = 0; k < 4; k++) {
              line(
                [
                  [x - 4 + r() * 4, y - 5, 0.12],
                  [x + k, y, 1],
                  [x + 4 + k, y - 8, 0],
                ],
                1.7,
                0.81 * pressure,
              );
            }
          }
          for (let j = 0; j < 128; j++) {
            const x = 132 + r() * 91,
              y = 162 + r() * 147;
            line(
              [
                [x - 8, y - 8, 0],
                [x, y, 0.9],
                [x - 1, y + 23, 1],
                [x + 8, y + 40, 0],
              ],
              1.2 + r() * 3,
              0.49 * pressure,
            );
          }
          rub(
            [
              [110, 166],
              [62, 189],
              [7, 199],
            ],
            26,
            2,
            4,
          );
        }
      },
      { shade: 31, hatch: 4 },
    );
    paint(151, ({ flip, lift, line }) => {
      for (const side of [-1, 1]) {
        flip(side);
        for (let j = 0; j < 135; j++) {
          const t = r(),
            [x, y] = at(rim, t),
            [q, v] = at(hood, t),
            f = 0.18 + r() * 0.78;
          const u = lerp(x, q, f),
            z = lerp(y, v, f);
          lift(
            [
              [u - 3, z - 2, 0.26],
              [u, z, 1],
              [u + 5, z + 1, 0.3],
            ],
            1.07 + r() * 2.9,
            0.77,
          );
        }
        for (let j = 0; j < 112; j++) {
          const x = r() * 94 + 122,
            y = r() * 163 + 174 - (x - 122) * 0.23;
          lift(
            [
              [x - 4, y - 4, 0],
              [x, y, 0.82],
              [x + 2, y + 12, 0],
            ],
            1.5 + r() * 3.1,
            0.78,
          );
          if (j % 3 === 0)
            lift(
              [
                [x - 3, y, 0.5],
                [x + 2, y + 1, 1],
                [x + 5, y + 1, 0.12],
              ],
              3.2,
              0.83,
            );
        }
        for (let j = 0; j < 57; j++) {
          const x = 24 + r() * 131,
            y = 127 - (x - 45) * 0.46 + r() * 43;
          lift(
            [
              [x, y, 0.2],
              [x - 5, y + 6, 1],
              [x - 10, y + 16, 0],
            ],
            1.5 + r() * 2,
            0.57,
          );
        }
        lift(
          [
            [3, -39, 0],
            [3, 6, 0.58],
            [1, 29, 1],
            [0, 78, 0.13],
          ],
          9,
          0.85,
          20,
        );
        lift(
          [
            [39, -21, 0],
            [59, 21, 0.4],
            [93, 31, 1],
            [115, 15, 0.15],
          ],
          2,
          0.7,
          16,
        );
        line(
          [
            [54, -23, 0],
            [70, -53, 1],
            [93, -55, 0.5],
            [112, -32, 0.1],
          ],
          2.4,
          0.91,
          7,
        );
      }
    });
    return marks;
  }
  const pose = (c) => layout(c, 478, 244, -0.11);
  function construction(c, p) {
    pose(c);
    const d = drafts(c, p, 99),
      r = G.random(361);
    for (const [x, y, rx, ry] of [
      [-4, -17, 221, 193],
      [8, -19, 211, 201],
      [-80, -15, 52, 59],
      [81, -17, 50, 60],
    ]) {
      const ring = ellipse(x, y, rx, ry, 42).map(([u, v]) => [u + (r() - 0.5) * 5, v + r() * 3, 0.29 + r()]);
      d.line([...ring, ...ring.slice(0, 4)], 1.04, 0.36);
    }
    for (let i = 0; i < 4; i++) {
      const y = r() * 14 - 7;
      d.line(
        [
          [-342, -13 + y, 0.01],
          [-158, -11 + y, 0.88],
          [114, -16 + y, 0.56],
          [324, -21 + y, 0],
        ],
        0.88,
        0.29,
      );
    }
    for (const y of [-201, 179, 87])
      d.line(
        [
          [-287, y + 6, 0],
          [-104, y, 0.66],
          [198, y - 2, 0.83],
          [296, y + 8, 0],
        ],
        0.94,
        0.39,
      );
    for (const x of [-214, 1, 217])
      d.line(
        [
          [x - 8, -265, 0.02],
          [x, -186, 0.56],
          [x - 4, 133, 0.76],
          [x + 9, 304, 0.04],
        ],
        1,
        0.32,
      );
    d.line(
      [
        [-161, -94, 0],
        [-70, 9, 0.63],
        [1, 94, 1],
        [79, -16, 0.49],
        [148, -133, 0],
      ],
      1,
      0.34,
    );
  }
  function owl(ctx, frame, p, bad) {
    const work = cache(
      ctx,
      'owl',
      p,
      (scale) => {
        const trace = G.sheet(960, 540, scale),
          under = G.sheet(960, 540, scale);
        construction(under, p);
        pose(trace);
        return { trace, under, marks: owlScore(p, bad), at: 0 };
      },
      bad,
    );
    const { trace, under, marks } = work;
    const previewLayer = () => {
      const layer = (work.preview ??= G.sheet(960, 540, ctx.canvas.width / 960));
      layer.clearRect(0, 0, 960, 540);
      show(layer, trace);
      return layer;
    };
    if (work.at && marks[work.at - 1].to > frame) {
      trace.save();
      trace.resetTransform();
      trace.clearRect(0, 0, trace.canvas.width, trace.canvas.height);
      trace.restore();
      work.at = 0;
    }
    while (work.at < marks.length && marks[work.at].to <= frame) {
      marks[work.at].fn(drafts(trace, p, work.at + 6), 1, trace);
      work.at++;
    }
    page(ctx, p);
    show(ctx, under);
    if (frame < 151) {
      const next = marks[work.at];
      const t = next ? (frame - next.from) / (next.to - next.from) : 0;
      if (next && t > 0.001) {
        const preview = previewLayer();
        preview.save();
        pose(preview);
        next.fn(drafts(preview, p, work.at + 6), t, preview);
        preview.restore();
        show(ctx, preview);
      } else show(ctx, trace);
    } else if (frame < 162) show(ctx, trace);
    else {
      const rubbed = previewLayer();
      const left = 955 - 1070 * ease((frame - 162) / 29);
      const d = drafts(rubbed, { ...p, lift: 1 }, 182);
      rubbed.save();
      rubbed.globalCompositeOperation = 'destination-out';
      fill(
        rubbed,
        [
          [left + 55, -30],
          [1100, -30],
          [1100, 560],
          [left + 124, 560],
        ],
        1,
      );
      rubbed.restore();
      for (let i = 0; i < 5; i++) {
        const x = left + i * 23;
        d.lift(
          [
            [x, -60],
            [x + 24, 136],
            [x + 41, 389],
            [x + 91, 609],
          ],
          46,
          0.58 + i * 0.09,
        );
      }
      show(ctx, rubbed);
    }
    finish(ctx, p);
  }
  function crane(ctx, frame, p, bad) {
    const phase = (turn * frame) / 144,
      flight = 0.5 - 0.5 * cos(phase),
      beat = phase * 3;
    const sweep = 1.01 - (0.55 + flight * 0.84) * (0.5 - 0.5 * cos(beat));
    const x = 488 - 55 * flight + 9 * sin(phase),
      y = 335 - 98 * flight - 9 * sin(beat) * (flight + 0.25);
    page(ctx, p);
    const ground = cache(ctx, 'floor', p, (scale) => {
      const c = G.sheet(960, 540, scale),
        d = drafts(c, p, 152),
        r = G.random(179);
      for (let j = 0; j < 19; j++) {
        const x = 224 + r() * 480,
          y = 424 + r() * 25;
        d.line(
          [
            [x - 132, y + 4, 0],
            [x, y, 0.63],
            [x + 171, y - 7, 0.05],
          ],
          0.7 + r() * 0.55,
          0.38,
        );
      }
      d.line(
        [
          [191, 472, 0.1],
          [460, 428, 0.58],
          [802, 375, 0.01],
        ],
        1.3,
        0.31,
      );
      d.line(
        [
          [136, 317, 0.05],
          [459, 414, 0.7],
          [628, 474, 0.01],
        ],
        1.1,
        0.32,
      );
      return { c, patches: [], layer: G.sheet(960, 540, scale) };
    });
    show(ctx, ground.c);
    const shadow = drafts(ctx, p, 624);
    shadow.shade(x + 26 + 61 * flight, 424, 235, 28 + 19 * flight, 0.57 - 0.38 * flight, -3);
    shadow.shade(x + 9, 420, 125, 10, 0.63 - 0.55 * flight, -1);
    shadow.hatch(ellipse(x + 32, 425, 171, 9 + flight * 9), -17, 2, 0.53 - 0.38 * flight, 1.32, 4);
    const c = ground.layer;
    c.save();
    c.clearRect(0, 0, 960, 540);
    layout(c, x, y, -0.036 + 0.05 * sin(phase) - 0.044 * sin(beat - 0.32));
    c.scale(1.12, 1.12);
    const r = G.random(164);
    // Map a small piece of hatched stock onto each triangle. Its creases stay attached
    // to the moving fold even as the visible area contracts to an edge.
    let index = 0;
    function face(a, b, d, tone, angle, seed, turnShade = 0) {
      const h = drafts(c, p, seed + 45),
        ps = [a, b, d];
      fill(c, ps, 1, stock);
      if (!bad) {
        const id = index++;
        const u = [(b[0] - a[0]) / 210, (b[1] - a[1]) / 210],
          v = [(d[0] - a[0]) / 164, (d[1] - a[1]) / 164];
        if (Math.abs(u[0] * v[1] - u[1] * v[0]) > 0.002) {
          if (!ground.patches[id]) {
            const piece = G.sheet(216, 170, ctx.canvas.width / 960);
            piece.translate(3, 3);
            const grain = drafts(piece, p, seed + 45),
              patch = [
                [0, 0],
                [210, 0],
                [0, 164],
              ];
            fill(piece, patch, tone * 0.45 * p.pressure);
            grain.hatch(patch, angle, 2.46, clamp(tone * 1.68), 1.5, 3);
            if (tone > 0.4) grain.hatch(patch, angle + 68, 3.45, tone, 1.27, -6);
            grain.hatch(
              [
                [0, 0],
                [210, 0],
                [7, 15],
                [0, 85],
              ],
              -32,
              2.4,
              tone * 1.43,
              1.27,
              5,
            );
            grain.lift(
              [
                [3, 1, 0.4],
                [28, 2, 1],
                [186, 2, 0.2],
              ],
              3.6,
              0.91,
            );
            ground.patches[id] = piece.canvas;
          }
          if (turnShade > 0) fill(c, ps, turnShade * p.pressure);
          c.save();
          c.transform(u[0], u[1], v[0], v[1], a[0], a[1]);
          c.drawImage(ground.patches[id], -3, -3, 216, 170);
          c.restore();
        }
      }
      const points = ps.map(([x, y]) => [x, y, 0.52 + r() * 0.63]);
      h.line([...points, points[0]], 0.74 + r() * 0.81, 0.81, { straight: true, rough: 0.39 });
      const dx = d[0] - a[0],
        dy = d[1] - a[1];
      h.line(
        [
          [a[0] - 0.09 * dx, a[1] - 0.09 * dy, 0],
          [a[0] + 0.13 * dx, a[1] + 0.13 * dy, 0.62],
          [d[0] + 0.075 * dx, d[1] + 0.075 * dy, 0.06],
        ],
        1.2,
        0.56,
        { rough: 0.56 },
      );
    }
    const A = [-92, 7],
      B = [90, 7],
      C = [4, 73],
      D = [-4, -31],
      E = [-6, 17];
    const tip = (dir, angle) => [13 + dir * 173 * cos(angle), -202 * sin(angle) + dir * 60 * cos(angle) - 8];
    const far = tip(-1, sweep + 0.105),
      near = tip(1, sweep - 0.062);
    const H = [-221, -139 + 9 * sin(beat - 0.6)],
      K = [-191, -127 + 9 * sin(beat - 0.6)],
      N = [-296, -78 + 11 * sin(beat - 0.59)];
    const T = [285, -126 + 11 * cos(beat - 0.28)];
    const peak = [-33, -63];
    const guides = drafts(c, p, 54);
    for (const [a, b] of [
      [A, H],
      [A, B],
      [D, T],
      [A, far],
      [C, T],
      [D, C],
      [N, K],
    ]) {
      const dx = b[0] - a[0],
        dy = b[1] - a[1];
      guides.line(
        [[a[0] - dx * 0.26, a[1] - dy * 0.26, 0.1], a, b, [b[0] + dx * 0.24, b[1] + dy * 0.24, 0]],
        1.1,
        0.43,
        { straight: true, rough: 0.71 },
      );
    }
    // Back wing, tail, neck, then the four planes of the near fold.
    face(A, far, peak, 0.56, 3, 81);
    face(peak, far, B, 0.28, -24, 54);
    face(A, peak, B, 0.87, 70, 16);
    face(B, T, D, 0.39, -18, 68);
    face(B, T, [63, 28], 0.77, 2, 40);
    face(A, H, K, 0.35, 17, 33);
    face(A, K, D, 0.74, -7, 35);
    face(H, N, K, 0.76, 13, 69);
    face(H, N, [-222, H[1] + 19], 0.26, 78, 66);
    face(D, A, C, 0.53, -47, 33);
    face(D, B, C, 0.79, -17, 38);
    face(C, B, E, 0.54, -6, 48);
    face(A, D, E, 0.18, 5, 50);
    const fold = [5, -14 + 13 * (1 - sin(sweep))];
    face(A, near, fold, 0.115, 4, 51, (0.5 - 0.5 * sin(sweep)) * 0.27);
    face(fold, near, B, 0.48, -24, 52, 0.09 * cos(sweep));
    face(A, fold, E, 0.29, 17, 62);
    face(E, fold, B, 0.74, 51, 56);
    const fore = drafts(c, p, 761);
    if (near[1] < 7)
      fore.line([[A[0] - 15, A[1] - 6, 0], A, [C[0], C[1], 1.44], [B[0] + 8, B[1] - 5, 0.1]], 1.99, 0.85, {
        straight: true,
      });
    fore.line([[H[0] - 6, H[1] - 9, 0.1], H, A, [D[0], D[1], 0.2]], 1.48, 0.82, { straight: true });
    fore.lift(
      [
        [fold[0] + 4, fold[1] - 0.5, 1],
        [near[0], near[1], 0.28],
      ],
      3.4,
      0.91,
    );
    if (near[1] < 7)
      fore.lift(
        [
          [C[0], C[1] - 3, 0.3],
          [B[0] - 5, B[1], 0.7],
        ],
        2.1,
        0.88,
      );
    if (bad) {
      c.save();
      c.globalCompositeOperation = 'source-atop';
      fore.hatch(
        [
          [-311, -224],
          [290, -224],
          [290, 178],
          [-311, 178],
        ],
        -56,
        2.4,
        0.73,
        1.14,
      );
      c.restore();
    }
    c.restore();
    show(ctx, c);
    finish(ctx, p);
  }
  function maker(c, p, bad) {
    const { hatch, line, lift, smudge } = drafts(c, p, 905),
      r = G.random(3527);
    const edge = (ps, w = 1.5, a = 0.84) => line(ps, w, a, { straight: true, rough: 0.39 });
    const seam = (a, b, w = 1.4, alpha = 0.87) => {
      const dx = b[0] - a[0],
        dy = b[1] - a[1];
      edge(
        [
          [a[0] - dx * 0.06, a[1] - dy * 0.06, 0.05],
          [a[0] + dx * 0.16, a[1] + dy * 0.16, 0.85],
          [b[0], b[1], 1],
          [b[0] + dx * 0.07, b[1] + dy * 0.07, 0],
        ],
        w,
        alpha,
      );
    };
    const plane = (pts, tone, angle = 68, second = null) => {
      fill(c, pts, 1, stock);
      fill(c, pts, p.pressure * tone * 0.43);
      hatch(pts, angle, 1.72, tone * 1.1, 1.09, 2);
      if (second !== null) hatch(pts, second, 2.32, tone * 1.04, 1.08, 1);
      edge([...pts, pts[0]], 1.28, 0.79);
    };
    const glint = (pts, w, a = 1) => {
      if (!bad) lift(pts, w, a, { straight: true });
    };
    // Recessed handle. The grip has two laminations and a cut beneath the hinge.
    const loop = [
      [99, -129],
      [128, -141],
      [194, -129],
      [224, -110],
      [234, -84],
      [224, -31],
      [202, 27],
      [170, 76],
      [146, 63],
      [157, 16],
      [178, -53],
      [164, -79],
      [116, -82],
      [99, -96],
    ];
    plane(loop, 0.98, 61, -42);
    const grip = [
      [116, -117],
      [139, -125],
      [195, -114],
      [213, -93],
      [214, -64],
      [193, 5],
      [162, 66],
      [149, 63],
      [178, -51],
      [164, -79],
      [111, -82],
    ];
    plane(grip, 0.92, 115, 32);
    edge(
      [
        [156, 66, 0.1],
        [168, 10, 1],
        [189, -60, 1],
        [179, -82, 0.5],
        [128, -93, 0],
      ],
      4.6,
      0.81,
    );
    line(
      [
        [131, -130, 0],
        [195, -121, 1],
        [225, -96, 0.62],
        [222, -66, 0.1],
      ],
      3.7,
      0.84,
    );
    glint(
      [
        [128, -136, 0.1],
        [185, -127, 0.7],
        [218, -107, 1],
        [226, -86, 0.15],
      ],
      3.48,
    );
    glint(
      [
        [213, -84, 0.3],
        [213, -60, 0.83],
        [188, 9, 0.01],
      ],
      2,
      0.7,
    );
    smudge(
      [
        [168, 42],
        [195, -31],
        [203, -94],
      ],
      18,
      [3, 1],
      2,
    );
    const lid = [
      [-110, -122],
      [-74, -112],
      [0, -107],
      [73, -111],
      [111, -121],
    ];
    const neck = [
      [-82, 19],
      [-55, 27],
      [1, 30],
      [56, 27],
      [82, 20],
    ];
    const throat = [
      [-82, 43],
      [-56, 50],
      [0, 53],
      [55, 50],
      [82, 42],
    ];
    const floor = [
      [-110, 171],
      [-73, 183],
      [2, 189],
      [76, 183],
      [109, 171],
    ];
    function casting(top, base, tones, angles) {
      for (let i = 0; i < 4; i++) {
        const a = top[i],
          b = top[i + 1],
          d = base[i + 1],
          e = base[i];
        const tint = bad ? 0.49 : tones[i];
        plane([a, b, d, e], tint, angles[i], tint > 0.52 ? -46 : null);
        if (!bad) {
          // Dark return inside each corner, with an uneven narrow strip of light.
          const shadow = [
            [a[0], a[1]],
            [lerp(a[0], b[0], 0.15), a[1] + 1],
            [lerp(e[0], d[0], 0.24), d[1]],
            [e[0], e[1]],
          ];
          hatch(shadow, angles[i] + 5, 1.18, 0.51, 1.38, 2);
          for (let j = 0; j < 7; j++) {
            const t = 0.03 + r() * 0.3;
            const x = lerp(a[0], b[0], t),
              u = lerp(e[0], d[0], t);
            line(
              [
                [x, a[1] + r() * 34, 0],
                [lerp(x, u, 0.5), lerp(a[1], e[1], 0.48), 1],
                [u, e[1] - r() * 21, 0.1],
              ],
              r() * 3,
              0.46,
            );
          }
          glint(
            [
              [a[0] + 1, a[1] + 2, 0.18],
              [e[0] + 2, e[1] - 3, 1],
            ],
            3.9,
            0.88,
          );
        }
        seam(a, e, 1.3 + r() * 1.14);
      }
      seam(top[4], base[4], 2.43);
      edge(top, 2.51);
      edge(base, 2.7);
    }
    casting(throat, floor, [0.62, 0.25, 0.75, 0.37], [102, 93, 84, 73]);
    casting(lid, neck, [0.68, 0.16, 0.59, 0.89], [79, 84, 98, 107]);
    plane(
      [
        [-110, 171],
        [-73, 181],
        [0, 187],
        [76, 181],
        [109, 171],
        [101, 181],
        [66, 192],
        [0, 197],
        [-66, 192],
        [-101, 181],
      ],
      0.86,
      52,
      -22,
    );
    glint(
      [
        [-98, 177, 0.05],
        [-67, 186, 0.9],
        [1, 192, 0.69],
        [74, 186, 0.2],
      ],
      2.7,
    );
    // Turned collar and safety valve.
    plane(
      [
        [-84, 18],
        [-58, 26],
        [0, 29],
        [59, 26],
        [84, 18],
        [88, 27],
        [86, 43],
        [52, 52],
        [0, 55],
        [-53, 52],
        [-86, 42],
        [-87, 28],
      ],
      0.81,
      87,
      24,
    );
    line(
      [
        [-84, 28, 0.3],
        [-51, 36, 0.94],
        [1, 39, 1],
        [46, 37, 0.96],
        [86, 29, 0.4],
      ],
      4.5,
      0.96,
    );
    glint(
      [
        [-85, 24, 0.32],
        [-52, 32, 0.99],
        [0, 36, 0.68],
        [47, 33, 0.92],
        [84, 25, 0.26],
      ],
      3.65,
    );
    glint(
      [
        [-84, 37, 0.4],
        [-41, 49, 0.86],
        [4, 51, 0.33],
      ],
      3.3,
    );
    glint(
      [
        [-55, 29, 0.5],
        [-53, 49, 1],
      ],
      13,
      0.77,
    );
    const screw = ellipse(28, 78, 10, 8, 14);
    plane(screw, 0.76, 32, 76);
    edge(
      [
        [20, 80],
        [33, 75],
      ],
      2.94,
    );
    glint(
      [
        [20, 77],
        [25, 72],
        [31, 72],
      ],
      2.3,
    );
    // Hinged lid, folded pouring lip and grip.
    plane(
      [
        [-109, -122],
        [-71, -142],
        [1, -153],
        [66, -143],
        [111, -121],
        [74, -112],
        [0, -107],
        [-74, -112],
      ],
      0.36,
      24,
    );
    plane(
      [
        [-107, -122],
        [-71, -141],
        [3, -150],
        [-72, -112],
      ],
      0.24,
      -44,
    );
    plane(
      [
        [0, -107],
        [2, -150],
        [68, -143],
        [111, -121],
        [74, -112],
      ],
      0.69,
      -23,
      49,
    );
    edge(lid, 4, 0.99);
    glint(
      [
        [-107, -128, 0.1],
        [-74, -115, 0.91],
        [0, -110, 0.95],
        [75, -114, 0.3],
      ],
      3.8,
    );
    plane(
      [
        [-111, -121],
        [-156, -142],
        [-124, -100],
        [-86, -65],
        [-73, -112],
      ],
      0.48,
      49,
    );
    plane(
      [
        [-156, -142],
        [-109, -123],
        [-73, -112],
        [-120, -104],
      ],
      0.84,
      25,
      97,
    );
    seam([-157, -142], [-82, -65], 2.19);
    glint(
      [
        [-148, -136, 0.35],
        [-118, -101, 1],
        [-86, -69, 0.15],
      ],
      3,
    );
    plane(
      [
        [99, -132],
        [113, -135],
        [132, -128],
        [135, -98],
        [103, -94],
      ],
      0.63,
      89,
      32,
    );
    plane(ellipse(115, -117, 8.1, 8.8, 18), 0.82, 18, -33);
    glint(
      [
        [109, -118, 0.2],
        [119, -123, 1],
      ],
      3,
    );
    plane(
      [
        [-16, -145],
        [-25, -175],
        [0, -181],
        [23, -176],
        [17, -145],
        [1, -140],
      ],
      0.97,
      78,
      -49,
    );
    plane(
      [
        [-25, -175],
        [-12, -183],
        [14, -183],
        [23, -176],
        [7, -171],
        [-13, -171],
      ],
      0.67,
      -17,
    );
    glint(
      [
        [-21, -174, 0.1],
        [-15, -169, 0.81],
        [-9, -145, 0.56],
      ],
      3,
    );
    glint(
      [
        [-12, -181, 0.3],
        [5, -181, 0.86],
        [19, -177, 0.45],
      ],
      2.5,
    );
    for (const [a, b] of [
      [
        [-110, -122],
        [-82, 19],
      ],
      [
        [111, -121],
        [82, 20],
      ],
      [
        [-82, 43],
        [-110, 171],
      ],
      [
        [0, 53],
        [2, 189],
      ],
    ]) {
      const [u, v] = a,
        [x, y] = b;
      line(
        [
          [u - (x - u) * 0.3, v - 34, 0],
          [u + 2, v - 12, 0.55],
          [x + 4, y, 0.58],
          [x - 3, y + 36, 0],
        ],
        1.07,
        0.51,
      );
    }
  }
  function cup(c, p) {
    const { line, hatch, shade, lift, smudge } = drafts(c, p, 774),
      r = G.random(371);
    const cx = 279,
      cy = 358;
    layout(c, cx, cy, 0);
    shade(24, 112, 212, 23, 0.5, -2);
    shade(18, 113, 113, 12, 0.76, 1);
    const saucer = ellipse(0, 100, 151, 24);
    fill(c, saucer, 1, stock);
    hatch(saucer, -22, 2.71, 0.45, 0.83);
    line([...saucer, ...saucer.slice(0, 2)], 1.53, 0.79);
    line(
      [
        [-154, 97, 0],
        [-116, 121, 0.77],
        [-9, 131, 1],
        [105, 123, 0.61],
        [154, 102, 0.01],
      ],
      2.7,
      0.86,
    );
    lift(
      [
        [-140, 104, 0],
        [-62, 121, 0.82],
        [71, 122, 1],
        [140, 104, 0],
      ],
      4,
      0.97,
    );
    shade(14, 103, 123, 12, 0.87, 2);
    const loop = [
      [-69, 15],
      [-101, 8],
      [-120, 15],
      [-125, 31],
      [-117, 51],
      [-93, 67],
      [-65, 72],
    ];
    const inside = [
      [-70, 58],
      [-89, 53],
      [-107, 37],
      [-108, 25],
      [-97, 19],
      [-72, 29],
    ];
    const grip = [...loop, ...inside];
    fill(c, grip, 1, stock);
    hatch(grip, 38, 1.8, 0.74, 1);
    line(loop, 2.45, 0.89);
    line(inside, 2, 0.84);
    lift(
      [
        [-75, 18, 0.1],
        [-108, 13, 0.85],
        [-119, 27, 1],
        [-113, 48, 0],
      ],
      4.4,
      0.92,
    );
    const bowl = [
      [-86, 0],
      [-83, 36],
      [-72, 69],
      [-50, 91],
      [-46, 103],
      [0, 110],
      [47, 103],
      [54, 93],
      [76, 65],
      [83, 37],
      [86, 0],
    ];
    fill(c, bowl, 1, stock);
    hatch(bowl, 68, 2.5, 0.49, 0.88, 7);
    line(bowl, 2.4, 0.87);
    shade(4, 87, 67, 28, 0.41);
    const dark = [
      [11, 10],
      [86, 0],
      [80, 48],
      [65, 79],
      [43, 99],
      [22, 101],
      [30, 71],
    ];
    hatch(dark, 105, 1.7, 0.82, 1.09, 9);
    hatch(dark, -38, 2.05, 0.59, 0.93, -3);
    shade(55, 48, 23, 62, 0.41, 10);
    smudge(
      [
        [65, 1],
        [62, 45],
        [46, 83],
      ],
      22,
      [-5, 4],
      3,
    );
    line(
      [
        [-81, 38, 0.01],
        [-62, 79, 0.41],
        [-26, 99, 0.72],
        [31, 98, 1],
        [64, 81, 0.1],
      ],
      2.1,
      0.83,
    );
    const rim = ellipse(0, 0, 86, 17, 49);
    fill(c, rim, 1, stock);
    line([...rim, ...rim.slice(0, 2)], 2.1, 0.94);
    const pool = ellipse(0, 4, 77, 10, 51);
    fill(c, pool, 0.79);
    hatch(pool, -14, 1.2, 0.88, 1.36);
    line([...pool, ...pool.slice(0, 2)], 1.72, 0.8);
    lift(
      [
        [-77, 12, 0],
        [-44, 19, 0.7],
        [8, 22, 1],
        [77, 11, 0.34],
      ],
      3.5,
    );
    lift(
      [
        [-62, 20, 0.5],
        [-59, 51, 1],
        [-43, 75, 0],
      ],
      9,
      0.87,
    );
    for (let j = 0; j < 11; j++) {
      const x = r() * 93 - 58;
      lift(
        [
          [x - 4, 6 + r() * 3, 0.3],
          [x + 2, 7, 0.88],
        ],
        r() * 1.73,
        0.77,
      );
    }
  }
  function coffee(ctx, frame, p, bad) {
    const t = frame / 168,
      phase = turn * t;
    const rise = ease((t - 0.03) / 0.19) * (1 - ease((t - 0.71) / 0.24));
    const pour = ease((t - 0.16) / 0.15) * (1 - ease((t - 0.65) / 0.19));
    const a = -0.88 * pour,
      x = 587 - rise * 66,
      y = 295 - rise * 65 + 3 * pour * sin(phase * 3);
    const work = cache(
      ctx,
      'cup',
      p,
      (scale) => {
        const pot = G.sheet(400, 420, scale);
        pot.translate(160, 202);
        maker(pot, p, bad);
        const under = G.sheet(960, 540, scale);
        const base = drafts(under, p, 334),
          r = G.random(263);
        for (let i = 0; i < 27; i++) {
          const u = 113 + r() * 722,
            v = 441 + r() * 54;
          base.line(
            [
              [u - 153, v + 3, 0],
              [u, v, 0.72],
              [u + 143, v - 4, 0.04],
            ],
            1.27,
            0.52,
          );
        }
        for (let j = 0; j < 5; j++) {
          const u = 247 + r() * 102;
          base.line(
            [
              [u, 329, 0.02],
              [u - 2, 391, 0.6],
              [u - 6, 458, 0.38],
              [u - 5, 515, 0],
            ],
            1.02,
            0.44,
          );
        }
        base.line(
          [
            [89, 360, 0.02],
            [273, 357, 0.9],
            [441, 356, 0.11],
          ],
          1.12,
          0.44,
        );
        cup(under, p);
        return { pot, under, reflect: G.sheet(400, 420, scale) };
      },
      bad,
    );
    page(ctx, p);
    const floor = drafts(ctx, p, 779);
    floor.shade(x + 92, 464, 241, 19 + rise * 22, 0.57 - rise * 0.36, -3);
    floor.shade(x + 21, 460, 127, 14, 0.92 - 0.72 * rise);
    floor.hatch(ellipse(x + 44, 462, 158, 12), -23, 1.54, 0.79 - rise * 0.52, 1.23, 2);
    show(ctx, work.under);
    const metal = work.reflect;
    metal.clearRect(0, 0, 400, 420);
    metal.drawImage(work.pot.canvas, 0, 0, 400, 420);
    if (!bad) {
      metal.save();
      metal.translate(160, 202);
      const shine = drafts(metal, p, 665),
        z = -43 + 21 * pour;
      for (const u of [z, z + 6, z + 22, z + 72]) {
        shine.lift(
          [
            [u - 5, -104, 0.35],
            [u + 2, -9, 1],
            [u + 1, 25, 0.3],
          ],
          u === z ? 11 : 3,
          0.95,
        );
        shine.lift(
          [
            [u + 1, 53, 0.25],
            [u - 1, 124, 1],
            [u - 6, 181, 0.71],
          ],
          u === z ? 12 : 3.2,
          0.94,
        );
      }
      shine.lift(
        [
          [57, -93, 0.02],
          [61, -41, 1],
          [42, 25, 0.2],
        ],
        8.7,
        0.66,
      );
      shine.lift(
        [
          [75, 56, 0.3],
          [87, 119, 1],
          [94, 172, 0.21],
        ],
        6.5,
        0.85,
      );
      metal.restore();
    }
    ctx.save();
    layout(ctx, x, y, a);
    ctx.scale(0.86, 0.86);
    ctx.drawImage(metal.canvas, -160, -202, 400, 420);
    ctx.restore();
    // Draw the stream in world space. The last drop leaves the spout before it reaches the cup.
    const begin = ease((t - 0.65) / 0.082),
      end = ease((t - 0.278) / 0.074);
    const sx = x + 0.86 * (-156 * cos(a) + 142 * sin(a)),
      sy = y + 0.86 * (-156 * sin(a) - 142 * cos(a));
    const fluid = drafts(ctx, p, 754);
    if (begin < end) {
      const stream = [];
      for (let i = 0; i <= 17; i++) {
        const k = lerp(begin, end, i / 17);
        stream.push([
          lerp(sx, 291, k) + k * (1 - k) * (-49 + sin(phase * 5) * 9),
          lerp(sy, 361, k * k * 0.66 + k * 0.34),
          0.7 + 0.25 * k + 0.09 * cos(k * 9 + phase * 5),
        ]);
      }
      fluid.line(stream, 6.3, 0.98, { rough: 0.47 });
      fluid.line(
        stream.map(([x, y, w]) => [x + 2.9, y, w]),
        2.14,
        0.92,
      );
      fluid.line(
        stream.map(([x, y, w]) => [x - 1.3, y, w]),
        1.13,
        0.83,
        { color: stock, rough: 0.15 },
      );
    }
    const impact = ease((t - 0.344) / 0.035) * (1 - ease((t - 0.736) / 0.057));
    for (let j = 0; j < 3; j++) {
      const q = (t * 13 + j * 0.333) % 1;
      const ring = ellipse(291, 361, q * 51, q * 7, 26);
      fluid.line([...ring, ring[0]], 1.41, impact * (1 - q), { color: stock });
    }
    for (let j = 0; j < 6; j++) {
      const q = (t * 8 + j * 0.31) % 1;
      const u = 290 + (j % 2 ? 1 : -1) * (6 + (13 + j * 3) * q);
      const v = 360 - (6 + j * 2) * 4 * q * (1 - q);
      fluid.line(
        [
          [u, v, 0.25],
          [u + 1, v + 2, 1],
        ],
        2.2,
        impact,
      );
    }
    const steam = drafts(ctx, p, 137);
    for (let j = 0; j < 5; j++) {
      const path = [];
      for (let i = 0; i <= 23; i++) {
        const f = i / 23,
          swirl = sin(f * 7 - phase * 2 + j * 0.9);
        path.push([
          232 + j * 8 + swirl * (7 + 19 * f) - 23 * f * f,
          337 - f * (99 + j * 19),
          sin(PI * f) * (0.75 + 0.24 * cos(f * 13 + phase)),
        ]);
      }
      steam.line(path, 3.4, 0.14);
      steam.line(
        path.map(([x, y, w]) => [x + 4, y, w]),
        1.54,
        0.21,
      );
    }
    finish(ctx, p);
  }
  globalThis.RezicsStudy = {
    id: 'graphite',
    number: '11',
    name: 'Graphite',
    blurb: 'Pencil pressure builds a dark mass, then the eraser pulls light back through it.',
    controls,
    clips: [
      {
        id: 'owl-study',
        title: 'The barn owl',
        frames: 192,
        hero: 155,
        events: [22, 50, 83, 132, 151, 162],
        note: 'Construction circles locate the eyes. Follow the strokes as they turn around the facial disc and a kneaded eraser opens the last flecks of light.',
        fault: 'A timid second pass leaves the eyes and hood the same grey as the guides.',
        fix: 'Build the sockets with crossing strokes before lifting the glints.',
        paint: owl,
      },
      {
        id: 'paper-flight',
        title: 'Paper flight',
        frames: 144,
        hero: 10,
        events: [24, 48, 72, 96, 120],
        note: 'The folded crane rises from its pencil shadow. Each field of hatching turns with one plane of the wing.',
        fault: 'One screen of parallel hatching runs through all the folds.',
        fix: 'Anchor the hatch to each moving facet and vary density across the crease.',
        paint: crane,
      },
      {
        id: 'first-pour',
        title: 'First pour',
        frames: 168,
        hero: 84,
        events: [32, 59, 109, 124, 160],
        note: 'A rubbed shadow stays on the table while the pot tips. Thin erased reflections travel across the cast metal until the last drop lands.',
        fault: 'Even midtones make the metal read like matte cardboard.',
        fix: 'Deepen alternate planes and lift narrow stripes across the turning metal.',
        paint: coffee,
      },
    ],
  };
})();
