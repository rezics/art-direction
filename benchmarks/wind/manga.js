// SPDX-License-Identifier: AGPL-3.0-only
// Crosswind. Six seconds of two-plate ink, timed at 24 drawings per second.
(() => {
  'use strict';
  const M = globalThis.RezicsManga;
  const { box, ellipse, split, key, expose } = M;
  const ink = '#131119',
    paper = '#fffbed',
    red = '#eb2234';
  const board = box(0, 0, 960, 540),
    border = box(14, 14, 932, 512);
  const { sin, cos } = Math,
    mix = (a, b, t) => a + (b - a) * t;

  // The wrist leads. The shoulder follows it, the ribs buckle in sequence,
  // and the tips of the fringe don't arrive until the coat has stopped.
  function pose(frame) {
    const f = (frame > 37 && frame < 58) || (frame > 81 && frame < 114) ? frame : expose(frame);
    const K = (...keys) => key(f, keys);
    const wx = K(
      [0, 496],
      [18, 489],
      [33, 453],
      [42, 473],
      [48, 449],
      [54, 412],
      [61, 420],
      [68, 420],
      [79, 412],
      [87, 388],
      [90, 422, 'in'],
      [95, 557, 'out'],
      [100, 573],
      [107, 540],
      [113, 498],
      [124, 486],
      [139, 496],
    );
    const wy = K(
      [0, 391],
      [18, 385],
      [34, 373],
      [42, 404],
      [50, 412],
      [54, 409],
      [61, 406],
      [69, 406],
      [79, 414],
      [87, 373],
      [90, 408, 'in'],
      [95, 464, 'out'],
      [100, 454],
      [106, 416],
      [113, 364],
      [123, 390],
      [130, 397],
      [141, 391],
    );
    const length = K(
      [0, 342],
      [26, 339],
      [36, 309],
      [42, 290],
      [46, 267],
      [53, 157],
      [61, 161],
      [72, 161],
      [87, 160],
      [90, 191],
      [95, 228],
      [100, 283],
      [106, 335],
      [113, 331],
      [122, 342],
    );
    const tilt = K(
      [0, -0.225],
      [17, -0.211],
      [32, -0.248],
      [42, -0.35],
      [47, -0.373],
      [54, -0.417],
      [61, -0.352],
      [69, -0.352],
      [79, -0.386],
      [87, -0.337],
      [90, -0.478, 'in'],
      [94, -0.72, 'out'],
      [99, -0.52],
      [107, -0.19],
      [112, -0.14],
      [121, -0.232],
      [133, -0.206],
      [142, -0.225],
    );
    const size = K(
      [0, 1],
      [27, 1],
      [41, 0.865],
      [53, 0.756],
      [60, 0.77],
      [70, 0.77],
      [87, 0.726],
      [96, 0.812],
      [104, 0.951],
      [111, 1.022],
      [123, 1],
    );
    const x = wx + length * sin(tilt),
      y = wy - length * cos(tilt);
    const turn = K(
      [0, 1],
      [27, 1],
      [35, 0.87],
      [40, 1.14],
      [44, 0.91],
      [46, 0.55],
      [49, -0.32, 'linear'],
      [53, -1.095, 'out'],
      [58, -0.944],
      [62, -1],
      [76, -1],
      [86, -0.81],
      [89, -1.1],
      [91, -0.915],
      [94, 0.1, 'linear'],
      [97, 1.06, 'out'],
      [101, 1.16],
      [108, 0.886],
      [115, 1.036],
      [124, 0.973],
      [136, 1],
    );
    const bend = K(
      [0, 0],
      [28, 0],
      [35, 0.12],
      [40, -0.12],
      [44, 0.21],
      [48, 0.57],
      [53, -0.096],
      [59, 0.047],
      [67, 0],
      [79, 0.04],
      [88, -0.115],
      [93, -0.41],
      [97, 0.123],
      [104, -0.061],
      [111, 0.03],
      [120, 0],
    );
    const wind = K(
      [0, 0],
      [17, 0],
      [26, 0.34],
      [33, 0.93],
      [40, 0.72],
      [49, 1.26],
      [56, 0.935],
      [64, 0.83],
      [72, 0.95],
      [82, 0.65],
      [94, 1.19],
      [103, 0.82],
      [117, 0.19],
      [125, 0.12],
      [137, 0],
    );
    const headX =
      21 +
      K(
        [0, 711],
        [20, 705],
        [32, 691],
        [42, 690],
        [48, 672],
        [55, 688],
        [62, 696],
        [70, 696],
        [86, 643],
        [91, 667, 'in'],
        [98, 762, 'out'],
        [106, 734],
        [113, 705],
        [125, 716],
        [140, 711],
      );
    const headY =
      9 +
      K(
        [0, 307],
        [20, 301],
        [33, 298],
        [42, 331],
        [48, 301],
        [55, 234],
        [62, 244],
        [69, 244],
        [86, 262],
        [92, 301, 'in'],
        [99, 352, 'out'],
        [106, 316],
        [112, 285],
        [124, 313],
        [139, 307],
      );
    const nod = K(
      [0, -0.053],
      [16, -0.028],
      [28, 0.036],
      [38, 0.145],
      [43, -0.055],
      [51, 0.167],
      [56, 0.285],
      [62, 0.211],
      [70, 0.211],
      [85, 0.023],
      [90, 0.038],
      [98, -0.328],
      [105, -0.15],
      [114, 0.118],
      [123, -0.103],
      [132, -0.043],
      [143, -0.053],
    );
    const zoom = K(
      [0, 1.09],
      [27, 1.09],
      [44, 0.95],
      [52, 1.065],
      [71, 1.065],
      [87, 1.016],
      [95, 0.983],
      [111, 1.11],
      [123, 1.09],
    );
    const shock = K(
      [0, 0],
      [20, 0],
      [26, 0.48],
      [35, 0.36],
      [43, 0.04],
      [51, 1],
      [66, 1],
      [75, 0.27],
      [81, 0],
      [113, 0],
      [116, 0.3],
      [129, 0],
    );
    const strain = K([0, 0], [31, 0], [42, 0.59], [49, 0], [71, 0], [81, 0.87], [92, 1], [102, 0.54], [114, 0]);
    const lid = K(
      [0, 0.72],
      [16, 0.75],
      [21, 0.7],
      [24, 0.52],
      [28, 1],
      [36, 0.91],
      [42, 0],
      [45, 0],
      [50, 1],
      [69, 1],
      [77, 0.71],
      [87, 0.55],
      [91, 0.22],
      [94, 0],
      [105, 0],
      [111, 0.29],
      [116, 0.95],
      [120, 0.7],
      [124, 0.03],
      [126, 0.02],
      [132, 0.65],
      [140, 0.72],
    );
    const gaze = K(
      [0, -0.1],
      [16, -0.1],
      [23, 0.32],
      [29, 0.12],
      [36, 0.49],
      [45, 0.1],
      [51, 0.69],
      [59, 0.55],
      [70, 0.54],
      [78, 0.08],
      [86, 0.36],
      [95, 0.06],
      [106, 0.17],
      [112, 0.72],
      [117, 0.51],
      [125, 0],
      [131, -0.14],
      [141, -0.1],
    );
    const sigh = K([0, 0], [117, 0], [124, 1], [128, 0.7], [136, 0]);
    const flutter = sin(f * 0.52 + 0.31) * wind;
    return {
      frame,
      f,
      wx,
      wy,
      length,
      tilt,
      size,
      x,
      y,
      turn,
      bend,
      wind,
      headX,
      headY,
      nod,
      zoom,
      shock,
      strain,
      lid,
      gaze,
      sigh,
      flutter,
    };
  }

  function draw(ctx, frame) {
    const m = M.page(ctx, { ink, paper, pitch: 5.7 });
    const { pen, fill, line, camera, tone, hatch, clip } = m;
    const s = pose(frame);
    const {
      f,
      wx,
      wy,
      length,
      tilt,
      size,
      x,
      y,
      turn,
      bend,
      wind,
      headX,
      headY,
      nod,
      zoom,
      shock,
      strain,
      lid,
      gaze,
      sigh,
      flutter,
    } = s;
    const spot = (x, y, r, c = ink) => fill(ellipse(x, y, r), c);
    const art = (x, y, angle, zoom, fn) => camera({ x: 0, y: 0, cx: x, cy: y, angle, zoom }, fn);
    const shape = (p, c = paper, w = 3) => {
      fill(p, c);
      line(p, w);
    };
    const cut = (points) => pen(points, paper);
    const glint = (x, y, w, h = w) =>
      art(x, y, 0.16, 1, () => {
        fill(`M0 ${-h}Q1 -1 ${w} 0Q1 1 0 ${h}Q-1 1 ${-w} 0Q-1 -1 0 ${-h}`, paper);
      });

    // One wet eye, redrawn for the large panel and for the profile.
    function expression(inset) {
      const rise = 24 * lid;
      const edge = `M-86 7 C-79 ${9 - rise * 1.38} -59 ${11 - rise * 1.57} -32 ${5 - rise * 0.52}`;
      const lower = `Q-57 ${3 + 19 * lid} -86 7`;
      const ball = edge + lower + 'Z';
      const ux = -68 - 2 * shock + 3 * strain,
        uy = 4 - 7 * gaze,
        r = 15.4 - 4.5 * shock;
      fill(ball, paper);
      clip(ball, () => {
        const iris = ellipse(ux, uy, r * 0.78, r * 1.25, 0.17);
        fill(iris);
        clip(iris, () => {
          fill(ellipse(ux + 2, uy + r * 0.5, r * 0.62, r * 0.64, 0.1), paper);
          tone(iris, 0.38);
          fill(ellipse(ux - 0.5, uy - 3, r * 0.55, r * 0.88, 0.12));
          pen([
            [ux - r, uy - 4, 5],
            [ux, uy - 1, 5],
            [ux + r, uy - 4, 4],
          ]);
        });
        tone(edge + `L-32 ${10 - rise * 0.29} Q-66 ${12 - rise * 1.17} -86 14Z`, 0.18);
        clip(iris, () => {
          if (inset) {
            const mirror = `M${ux - 8} ${uy + 1}Q${ux - 4} ${uy - 5} ${ux + 1} ${uy - 4}Q${ux + 6} ${uy - 4} ${ux + 9} ${uy + 3}Q${ux + 6} ${uy + 1} ${ux + 4} ${uy + 2}Q${ux + 1} ${uy} ${ux - 2} ${uy + 1}Q${ux - 5} ${uy} ${ux - 8} ${uy + 1}Z`;
            fill(mirror, red);
            pen(
              [
                [ux - 3, uy + 0.5, 0],
                [ux - 2, uy - 2, 0.58],
                [ux + 1, uy - 4, 0],
              ],
              paper,
            );
            pen(
              [
                [ux + 4, uy + 1, 0],
                [ux + 3, uy - 2, 0.34],
                [ux + 1, uy - 4, 0],
              ],
              paper,
            );
            pen(
              [
                [ux, uy + 1, 0.24],
                [ux - 0.7, uy + 4, 0.57],
                [ux - 1.3, uy + 8, 0],
              ],
              paper,
            );
            for (let i = 0; i < 9; i++) {
              const a = 0.17 + 0.33 * i;
              pen(
                [
                  [ux + 7 * cos(a), uy + 9 * sin(a), 0],
                  [ux + 9 * cos(a), uy + 12 * sin(a), 0.47],
                  [ux + 11 * cos(a), uy + 15 * sin(a), 0],
                ],
                paper,
              );
            }
          }
          spot(ux - 3, uy - r * 0.51, 3.55, paper);
          spot(ux + 2.3, uy - r * 0.69, 1.06, paper);
          spot(ux + 5, uy + 0.55 * r, 1.7, paper);
          cut([
            [ux + 3, uy + 5, 0],
            [ux + 7, uy + 2, 0.88],
            [ux + 8, uy - 4, 0],
          ]);
        });
      });
      fill(
        edge +
          `Q-28 ${2 - rise * 0.43} -24 ${-6 - rise * 0.6}
        Q-34 ${-2 - rise * 0.53} -39 ${-3 - rise * 0.7}
        C-57 ${2 - rise * 1.52} -78 ${7 - rise * 1.61} -87 ${2 - rise * 0.18} L-91 -1 Q-91 4 -86 7Z`,
      );
      pen([
        [-50, -1 - rise * 0.81, 4],
        [-33, -3 - rise * 0.5, 2.9],
        [-21, -12 - rise * 0.43, 0],
      ]);
      pen([
        [-43, 1 - rise * 0.71, 3],
        [-30, 1 - rise * 0.44, 1.9],
        [-20, -4 - rise * 0.32, 0],
      ]);
      pen([
        [-80, 8, 1.15],
        [-74, 8 + lid * 3, 1.3],
        [-60, 7 + lid * 6, 0.5],
        [-43, 5 + lid * 2, 0],
      ]);
      pen([
        [-81, -5 - rise * 0.33, 0],
        [-62, -9 - rise * 0.97, 1.35],
        [-43, -10 - rise * 0.73, 0],
      ]);
      const brow = -28 - shock * 15;
      pen([
        [-91, brow + 16 * strain, 0],
        [-81, brow + 9 * strain, 5.3],
        [-55, brow - 4 - 7 * strain, 4.1],
        [-28, brow + 6, 0],
      ]);
      pen([
        [-87, brow + 7 + 7 * strain, 0],
        [-77, brow + 5 * strain, 1.45],
        [-60, brow - 2, 0],
      ]);
      if (strain > 0.2) {
        pen([
          [-93, -16, 0],
          [-86, -12, 2 * strain],
          [-78, -10, 0],
        ]);
        pen([
          [-43, 8, 0],
          [-34, 10, 2.7 * strain],
          [-21, 14, 0],
        ]);
      }
      if (shock > 0.5) {
        pen([
          [-75, 17, 0],
          [-67, 20, 1.5],
          [-52, 20, 0],
        ]);
        pen([
          [-36, 7, 0],
          [-29, 8, 1.6],
          [-20, 7, 0],
        ]);
      }
      // A pair of beauty marks above the cheek hatching.
      spot(-26, 18, 1.65);
      spot(-20, 15, 0.92);
      for (let i = 0; i < 9; i++) {
        const a = -64 + i * 4,
          b = 24 + sin(i * 2.73) * 2;
        pen([
          [a, b, 0],
          [a - 3, b + 5, 1.25],
          [a - 6, b + 11 + (i % 3) * 1.2, 0],
        ]);
      }
    }

    function profile(inset) {
      const ease = key(f, [
        [0, 0],
        [123, 0],
        [130, 1],
        [142, 0],
      ]);
      const part = 13 * shock + 5 * strain + 6 * sigh;
      const chin = 112 + part * 0.55;
      // The neck and far side of the jaw turn into one pool of ink.
      const neck = 'M-17 74L57 36Q76 100 112 128L70 223L-71 189Q-7 152 -17 74Z';
      shape(neck);
      tone(neck, 0.32);
      fill('M-23 81L62 48Q63 120 13 136L-37 164Q-7 124 -23 81Z');
      cut([
        [31, 119, 0],
        [4, 136, 2.6],
        [-14, 150, 0],
      ]);
      const jaw = `M-91 -60 Q-103 -31 -93 -11Q-90 -4 -93 6
        L-115 38 Q-117 42 -112 44L-96 48L-96 58Q-98 62 -94 ${64 + part * 0.09}
        L-92 ${68 + part * 0.59} Q-95 ${76 + part * 0.65} -89 ${78 + part * 0.65}
        Q-83 ${81 + part * 0.67} -82 ${89 + part * 0.58}
        Q-79 ${chin + 4} -62 ${chin}Q-12 ${chin - 10} 35 66L75 -41L12 -117Z`;
      shape(jaw, paper, 3);
      clip(jaw, () => {
        tone(
          'M-120 -68L-14 -129L42 -30L38 66L-10 90L16 33L-2 0L-6 23L-26 -22L-36 -21L-34 -38L-84 -15L-85 -35L-111 -15Z',
          0.22,
        );
        tone(`M-121 39L-86 42L-96 59H-122ZM-106 ${64 + part}L-76 ${73 + part}L-91 ${84 + part}Z`, 0.29);
        tone(`M-95 97Q-78 ${chin + 1} -59 ${chin - 6}Q-26 ${chin - 13} 9 75L48 68L20 121L-83 140Z`, 0.28);
        hatch('M23 42L47 61L-27 105L-12 90Z', [-35, 25, 96, 95], { step: 4.2, width: 2.1, seed: 9 });
      });
      pen([
        [-94, -46, 0],
        [-98, -22, 3.4],
        [-92, 1, 2.8],
        [-103, 23, 1.5],
        [-115, 39, 0.4],
      ]);
      pen([
        [-115, 43, 2.4],
        [-107, 46, 3.5],
        [-94, 47, 0],
      ]);
      pen([
        [-89, 44, 0],
        [-83, 44, 2.1],
        [-79, 46, 0],
      ]);
      pen([
        [-79, chin - 14, 0],
        [-68, chin, 4.7],
        [-26, chin - 12, 3.9],
        [12, 85, 0],
      ]);
      expression(inset);
      // At rest her lips are a broken line. At impact they part on the intake.
      if (part < 1.15) {
        pen([
          [-95, 64, 2],
          [-86, 64, 2.25],
          [-78, 65 - 3 * ease, 0],
        ]);
        pen([
          [-80, 65 - 3 * ease, 0],
          [-71, 64 - 5 * ease, 1.7],
          [-64, 62 - 9 * ease, 0],
        ]);
      } else {
        const right = -75 + strain * 21 + shock * 4 - 7 * sigh;
        const mouth = `M-94 63 Q-87 ${61 - 4 * shock} ${right} ${64 + 3 * strain}Q${right - 8} ${64 + part * 1.24} -92 ${65 + part * 0.83}Z`;
        fill(mouth);
        line(mouth, 1.6);
        clip(mouth, () => {
          if (strain > 0.08) fill(`M-94 62L${right - 3} 66L${right - 8} 69L-95 ${62 + strain * 7}Z`, paper);
          if (shock > 0.56) fill(`M-92 ${64 + part}Q-81 ${55 + part} -77 ${65 + part}Z`, paper);
        });
        pen([
          [right - 1, 61, 0],
          [right + 2, 64, 1.9],
          [right + 2, 69, 0],
        ]);
      }
      pen([
        [-86, 81 + part * 0.63, 0],
        [-80, 81 + part * 0.66, 1.5],
        [-75, 79 + part * 0.67, 0],
      ]);
      if (shock + strain > 0.48) {
        const r = key(f, [
          [25, 0],
          [41, 1],
          [46, 0],
          [51, 1],
          [76, 0.65],
          [92, 1],
          [108, 0],
        ]);
        if (r > 0.01)
          art(-5, 30 + Math.max(0, f - 61) * 0.37, 0.12, r, () => {
            fill('M1 -4Q-8 9 -1 13Q7 14 1 -4Z', paper);
            pen([
              [0, -3, 0],
              [-4, 8, 1.6],
              [-1, 13, 1.75],
              [4, 11, 0.8],
              [3, 6, 0],
            ]);
          });
      }
    }

    function hairBack() {
      const drag = 29 * wind + 5 * flutter;
      const end = 45 - drag;
      fill(`M-90 -49 C-64 -138 83 -141 126 -52
        Q149 -8 133 51 Q127 94 159 111 Q133 109 121 92
        Q130 119 151 125 Q125 126 114 112
        Q98 147 ${end + 28} 146Q97 133 91 104
        Q81 167 ${end - 17} 151 Q53 143 46 110
        Q26 134 ${end - 104} 144 Q-13 133 -45 99Z`);
      cut([
        [136, 14, 0],
        [126, 57, 1.9],
        [128, 86, 3],
        [141, 102, 0],
      ]);
      cut([
        [118, 38, 0],
        [108, 77, 1.7],
        [99, 112, 3.3],
        [end + 40, 143, 0],
      ]);
      cut([
        [114, 71, 0],
        [113, 102, 1.9],
        [120, 122, 0],
      ]);
      cut([
        [91, 46, 0],
        [83, 109, 4.6],
        [48, 145, 0],
      ]);
      pen([
        [99, 20, 10],
        [92, 102, 9],
        [68, 139, 4],
        [end - 31, 166, 0],
      ]);
      pen([
        [128, 15, 2],
        [143, 89, 4.5],
        [166, 97, 0],
      ]);
    }

    function hairFront() {
      const gust = 44 * wind + 6 * flutter;
      const tip = -118 - gust,
        lift = wind * 34 - 6 * flutter;
      // The fringe crosses the silhouette at the brow and leaves the eye in paper.
      const cap = `M-111 -58 C-76 -121 -15 -150 55 -126
        Q128 -104 138 -26 Q149 23 116 57
        Q100 77 66 88 Q82 69 71 36 L41 27 Q17 -8 15 -46
        Q26 17 -3 77 Q3 28 -26 -23 L-24 -10
        Q-39 -27 -37 -65 Q-52 -32 -81 -21 L-68 -46
        Q-92 -17 ${tip} ${-5 - lift} Q-108 -23 -96 -51
        Q-117 -26 ${tip - 8} ${-10 - lift} Q-119 -34 -111 -58Z`;
      line('M-111 -58 C-76 -121 -15 -150 55 -126Q128 -104 138 -26Q149 23 116 57', 9, paper);
      fill(cap);
      pen([
        [65, -118, 0],
        [16, -138, 2.1],
        [-31, -133, 3.2],
        [-85, -102, 1.5],
        [-104, -76, 0],
      ]);
      pen([
        [13, -116, 4.7],
        [-65, -104, 13],
        [-105, -66, 9],
        [tip - 12, -39 - lift, 0],
      ]);
      pen([
        [-68, -97, 3],
        [-90, -71, 7],
        [-119, -52, 4.8],
        [tip - 25, -45 - lift, 0],
      ]);
      pen([
        [45, -118, 0],
        [106, -92, 3.1],
        [136, -48, 4],
        [155, -3, 0],
      ]);
      pen([
        [-37, -80, 5.7],
        [-62, -41, 3],
        [-104, -17 - lift * 0.32, 0],
      ]);
      pen([
        [-55, -85, 8],
        [-97, -44 - lift * 0.4, 1.8],
        [tip - 15, 2 - lift, 0],
      ]);
      pen([
        [-8, -65, 6],
        [-15, -34, 10],
        [-8, 1, 4.5],
        [-20, 25, 0],
      ]);
      cut([
        [-121, -40, 0],
        [-96, -62, 1.7],
        [-77, -96, 0],
      ]);
      cut([
        [-85, -55, 0],
        [-65, -83, 2.4],
        [-37, -109, 0],
      ]);
      cut([
        [-66, -54, 0],
        [-38, -86, 4.2],
        [-14, -119, 0],
      ]);
      cut([
        [-33, -46, 0],
        [-32, -71, 1.8],
        [-14, -103, 0],
      ]);
      cut([
        [-5, 31, 0],
        [-17, -37, 3.2],
        [-2, -91, 0],
      ]);
      cut([
        [9, 34, 0],
        [11, -13, 2],
        [7, -43, 0],
      ]);
      // A broken reflection band follows the shape of the skull.
      fill('M-107 -64L-84 -93L-87 -83L-60 -103L-70 -90L-54 -98L-68 -77L-65 -84L-88 -69L-81 -79Z', paper);
      fill(
        'M-50 -90L-25 -107L-39 -91L-38 -87L-56 -74Z M-15 -84L-9 -109L-5 -92L2 -103L-3 -80L-5 -88L-12 -76Z',
        paper,
      );
      fill('M12 -86L13 -101L23 -85L25 -93L39 -82L41 -87L68 -69L55 -72L61 -59L45 -69L49 -61L33 -79L35 -68Z', paper);
      cut([
        [23, -111, 0],
        [61, -101, 2.4],
        [86, -83, 0],
      ]);
      cut([
        [39, -111, 0],
        [93, -89, 4],
        [125, -39, 1.5],
        [137, -24, 0],
      ]);
      cut([
        [126, -27, 0],
        [130, 0, 3.3],
        [117, 40, 0],
      ]);
      for (let i = 0; i < 7; i++)
        cut([
          [88 + i * 5, -46 + i * 2, 0],
          [95 + i * 4, -32 + i * 3, 2.8 - i * 0.14],
          [100 + i * 3, -25 + i * 4, 0],
        ]);
      cut([
        [24, -69, 0],
        [47, -30, 2],
        [82, -8, 0],
      ]);
      cut([
        [72, 56, 0],
        [92, 4, 2],
        [85, -30, 0],
      ]);
      // Twin barrettes, a tiny loop and a four-point brass earring.
      for (let i = 0; i < 2; i++) {
        let a = 40 + 12 * i,
          b = 98 + 12 * i;
        const bar = `M${a} ${-8 + i * 12}L${b} ${-47 + i * 12}`;
        line(bar, 10);
        line(bar, 6, paper);
        line(bar, 1.7);
        spot(a, -8 + i * 12, 3, paper);
      }
      const ear = 'M31 26 C36 -1 70 -3 68 26Q67 38 51 47Q48 63 32 57L26 49';
      fill(ear, paper);
      line(ear, 3.4);
      tone('M32 35Q39 9 54 9Q67 14 57 32L51 37Q49 25 44 32Q40 40 32 35Z', 0.35);
      pen([
        [37, 29, 0],
        [50, 13, 2.2],
        [59, 15, 2.6],
        [59, 28, 0],
      ]);
      pen([
        [47, 22, 0],
        [42, 28, 3.2],
        [46, 34, 2.1],
        [38, 45, 0],
      ]);
      spot(41, 51, 5);
      spot(40, 50, 1.9, paper);
      art(40, 54, -nod + 0.42 * wind - 0.21 * flutter, 1, () => {
        line('M0 0L0 17', 5, paper);
        line('M0 0L0 17', 2.1);
        const star = 'M0 9Q2 24 13 25Q2 28 0 42Q-2 28 -13 25Q-2 24 0 9Z';
        shape(star, paper, 2.35);
        spot(0, 25, 2);
      });
      // This one cheek lock lashes forward long after the brow has lifted.
      const tail = -7 - gust * 0.43;
      fill(`M5 -56Q40 -3 28 38 Q20 74 ${tail} ${100 - lift}
        Q9 67 9 17L6 37Q5 6 -10 -18Z`);
      pen([
        [17, -9, 8],
        [14, 38, 6],
        [tail + 10, 86 - lift, 2],
        [tail - 20, 95 - lift, 0],
      ]);
      pen([
        [22, 2, 3],
        [26, 43, 3],
        [tail + 23, 98 - lift, 0],
      ]);
      cut([
        [22, 18, 0],
        [18, 47, 1.7],
        [tail + 18, 82 - lift, 0],
      ]);
    }
    function face() {
      hairBack();
      profile(true);
      hairFront();
    }

    // The shaft and all canopy construction share the grip's coordinate system.
    function umbrella() {
      art(x, y, tilt, size, () => {
        const len = length / size;
        const tape = Math.abs(turn);
        const radius = 342 + 18 * (1 - tape);
        const d = turn > 0 ? 35 : 37;
        const rib = (u, front) => {
          const x = u * radius,
            z = Math.sqrt(Math.max(0, 1 - u * u));
          const k = turn + u * bend;
          const y = k * (151 + Math.max(0, -turn) * 28) - (front ? 1 : -1) * d * z * turn;
          return { x, y, k, z };
        };
        const corners = [-1, -0.812, -0.316, 0.316, 0.812, 1];
        const tips = corners.map((a) => rib(a, true)),
          far = corners.map((a) => rib(a, false));
        // Each gore runs from the ferrule to a scallop, and folds back along a seam.
        const go = (a) => `C${a.x * 0.44} ${a.y * 0.06} ${a.x * 0.86} ${a.y * 0.36} ${a.x} ${a.y}`;
        const back = (a) => `C${a.x * 0.86} ${a.y * 0.36} ${a.x * 0.44} ${a.y * 0.06} 0 0`;
        const notch = (a, b, q = 1, drop = 0) => {
          const X = ((b.x + a.x) / 2) * q,
            Y = ((b.y + a.y) / 2 - turn * 27) * q + drop;
          return `Q${X} ${Y} ${b.x * q} ${b.y * q + drop}`;
        };
        const shell = (T) =>
          'M0 0' +
          go(T[0]) +
          T.slice(1)
            .map((t, i) => notch(T[i], t))
            .join('') +
          back(T[5]) +
          'Z';
        const farShell = shell(far),
          front = shell(tips);
        line(farShell, 19, paper);
        line(front, 15, paper);
        const shaft = `M0 0V${len + 16}`;
        line(shaft, 14, paper);
        line(shaft, 9);
        line(`M-1.4 0V${len}`, 2.5, paper);
        line(farShell, 6);
        fill(farShell);
        for (let i = 0; i < 5; i++) {
          const a = far[i],
            b = far[i + 1];
          const rear = 'M0 0' + go(a) + notch(a, b) + back(b) + 'Z';
          fill(rear);
          line(rear, 5.8);
          const c = 0.938;
          pen(
            [
              [a.x * c, a.y * c, 0],
              [(a.x + b.x) * 0.5 * c, ((a.y + b.y) * 0.5 - 11 * turn) * c, 2.3],
              [b.x * c, b.y * c, 0],
            ],
            paper,
          );
          pen(
            [
              [a.x * 0.39, a.y * 0.09, 0],
              [a.x * 0.81, a.y * 0.52, 2.1],
              [a.x, a.y - 1, 1.6],
            ],
            paper,
          );
          spot(a.x, a.y, 4.9);
        }
        const runner = 93 + 27 * Math.min(0, turn) + 8 * (1 - tape);
        function spokes() {
          for (const u of [-1, -0.58, 0.58, 1]) {
            const a = rib(u, true),
              bx = a.x * 0.575,
              by = a.y * 0.258;
            const arm = `M0 ${runner}L${bx} ${by}`;
            line(arm, 6);
            line(arm, 1.5, paper);
            spot(bx, by, 6.2);
            spot(bx, by, 2, paper);
            pen([
              [bx * 0.73, mix(runner, by, 0.73), 0],
              [bx * 0.946, mix(runner, by, 0.946), 8],
              [bx, by, 5],
            ]);
          }
          line(`M0 0V${runner + 18}`, 8);
          line(`M-1 0V${runner + 18}`, 2, paper);
          art(0, runner, 0, 1, () => {
            fill('M-13 -8L-4 -10L7 -10L13 -8L7 7L6 23L-6 23L-7 7Z');
            line('M-10 -5H10M-5 17H5M-3 6V14', 2, paper);
          });
        }
        if (turn >= 0) spokes();
        fill(front, red);
        for (let i = 0; i < 5; i++) {
          const a = tips[i],
            b = tips[i + 1];
          const gore = 'M0 0' + go(a) + notch(a, b) + back(b) + 'Z';
          clip(gore, () => {
            if (i === 0 || i === 4) tone(gore, 0.335);
            if (i === 3) tone(gore, 0.135);
            const q = i < 3 ? a : b,
              h = i < 3 ? b : a;
            // Hard, gathering folds. The screen stays pinned to the page.
            const fx = mix(q.x, h.x, i === 2 ? 0.13 : 0.27),
              fy = mix(q.y, h.y, 0.16);
            tone(`M0 0${go(q)} L${fx} ${fy + 6 * turn} Q${fx * 0.88} ${fy * 0.6} 0 0Z`, 0.23);
            fill(`M${q.x} ${q.y} Q${mix(q.x, h.x, 0.145)} ${q.y - 14 * turn} ${q.x * 0.63} ${q.y * 0.305}
              Q${mix(q.x, h.x, 0.263)} ${q.y - 18 * turn} ${mix(q.x, h.x, 0.23)} ${mix(q.y, h.y, 0.23) + 3 * turn}Z`);
            const band = `M${a.x * 0.985} ${a.y * 0.985 - 5 * turn}` + notch(a, b, 0.985, -5 * turn);
            line(band, 2.5, paper);
            if (i === 1 || i === 2) {
              const vx = mix(a.x, b.x, 0.29);
              pen(
                [
                  [vx * 0.16, 4 * turn, 0],
                  [vx * 0.52, 24 * turn, 6],
                  [vx * 0.75, 39 * turn, 0],
                ],
                paper,
              );
              pen(
                [
                  [vx * 0.19 + 8, 5 * turn, 0],
                  [vx * 0.54 + 8, 22 * turn, 2.3],
                  [vx * 0.69 + 6, 32 * turn, 0],
                ],
                paper,
              );
            }
          });
          line('M0 0' + go(a), i === 0 ? 6 : 3.1);
          line(`M${a.x} ${a.y}` + notch(a, b), 4);
          if (i === 4) line('M0 0' + go(b), 5.75);
        }
        if (turn < 0) spokes();
        for (const a of tips) {
          const dx = Math.sign(a.x) * 3;
          line(`M${a.x - dx} ${a.y - 5 * turn}l${dx * 2} ${10 * turn}`, 5.1);
          spot(a.x + dx, a.y + 5 * turn, 4);
          spot(a.x + dx - 1, a.y + 5 * turn - 1, 1.35, paper);
        }
        // Crown cap, tip, hollow chrome shaft and the hook all move as one.
        fill('M-23 1L-7 -6L-5 -25L-2 -32L3 -32L6 -25L7 -6L23 2Q-3 -1 -23 1Z');
        line('M-1 -26V-11M-6 -6H7', 2, paper);
        pen(
          [
            [-11, 0, 0],
            [-61, 6.5 * turn, 2.6],
            [-102, 17 * turn, 0],
          ],
          paper,
        );
      });
    }

    function raincoat() {
      // The hood piles up against the outside of the turn.
      art(headX, headY, nod * 0.4, zoom, () => {
        const hood =
          'M-31 139Q-8 111 34 106Q68 82 121 97C143 97 170 113 177 134Q211 129 231 159Q265 176 236 220L315 373L-141 426L-92 238Z';
        shape(hood, paper, 5);
        tone(hood, 0.17);
        fill('M98 103Q168 92 178 140Q209 125 226 162Q191 138 156 163L89 168Z');
        cut([
          [113, 117, 0],
          [152, 110, 3.3],
          [173, 133, 0],
        ]);
        fill('M-68 141Q-19 114 31 130L128 103Q99 125 124 166L160 167L246 334L-131 375Q-107 208 -68 141Z');
        const welt = 'M-71 150Q-77 133 -62 130L-19 143L119 105L101 135Q85 155 92 173L-31 191L-63 175Z';
        shape(welt, paper, 4.5);
        tone('M-71 150L-26 162L46 140L21 172L-31 191L-63 175Z', 0.31);
        fill('M-76 145L-28 158L95 119L22 153L-26 165Z');
        line('M-64 153L-32 168L44 148', 1.5);
        line('M-20 163L-4 201', 3);
        spot(-40, 147, 6);
        spot(-41, 145, 2.6, paper);
        pen([
          [126, 144, 0],
          [175, 140, 4.8],
          [207, 153, 3.6],
          [225, 189, 0],
        ]);
        pen([
          [159, 175, 0],
          [186, 167, 2.7],
          [224, 180, 0],
        ]);
        pen([
          [199, 190, 0],
          [223, 202, 7.7],
          [234, 248, 0],
        ]);
        hatch('M98 147L137 126L164 137L126 169Z', [66, 101, 151, 97], {
          step: 4,
          angle: -0.75,
          width: 3.1,
          seed: 3,
        });
        cut([
          [-50, 179, 0],
          [-68, 207, 4.5],
          [-78, 257, 0],
        ]);
        cut([
          [-30, 197, 0],
          [-64, 275, 3.4],
          [-56, 326, 0],
        ]);
      });
    }

    function arm() {
      const ax = wx + 33 * cos(tilt) - 29 * sin(tilt),
        ay = wy + 33 * sin(tilt) + 29 * cos(tilt);
      const bx = headX + 79 * zoom,
        by = headY + 201 * zoom;
      const elbowX = bx - 18,
        elbowY = by + 101;
      const length = Math.hypot(elbowX - ax, elbowY - ay);
      const angle = Math.atan2(elbowY - ay, elbowX - ax);
      // Shoulder. The elbow remains off the lower rail for most of the loop.
      art(bx, by, nod * 0.25, zoom, () => {
        const upper = 'M-85 26Q-85 -39 -28 -55Q34 -83 91 -27Q105 -11 127 45Q142 73 130 137L-83 181Z';
        shape(upper, paper, 5);
        tone('M15 -61Q92 -56 110 26L128 22L155 201H-63L-63 75L76 5L102 43Q70 -49 15 -61', 0.28);
        fill('M-77 78Q-8 7 15 -24Q-14 -1 -23 38L42 12L-47 95ZM89 -9Q101 1 108 29L118 19L125 57Z');
        pen([
          [-63, -30, 0],
          [-24, -55, 5],
          [10, -58, 0],
        ]);
        pen([
          [-63, 6, 0],
          [-30, -16, 4.2],
          [-2, -28, 0],
        ]);
        pen([
          [42, -38, 0],
          [84, -6, 3],
          [103, 33, 0],
        ]);
        line('M99 -8L118 -1L133 36L126 45', 4);
      });
      art(ax, ay, angle, 1, () => {
        const L = length,
          t = 20 * wind;
        const sleeve = `M-5 -23L35 -36L61 -37Q75 -53 93 -50
          Q${L * 0.52} -45 ${L * 0.66} -65L${L * 0.76} -57L${L * 0.87} -70Q${L + 52} -56 ${L + 49} -2L${L + 28} 66
          Q${L * 0.75} 84 ${L * 0.33} ${55 + t * 0.37}L63 48Q42 55 32 39L-5 21Z`;
        shape(sleeve, paper, 5);
        clip(sleeve, () => {
          tone(
            `M17 -35L52 7L90 33L118 25L99 15L${L * 0.77} 48L${L * 0.91} 33L${L * 0.71} 10L${L + 66} 33L${L + 65} 100L-16 93Z`,
            0.32,
          );
          fill(`M-1 -2L39 7L57 33L87 28L78 16L135 39L105 23L${L * 0.77} 54L${L + 52} 48V90H-5Z`);
          fill('M44 -45L95 -19L63 -22L105 -1L53 -12L33 -3ZM130 -52L110 -45L164 -13L142 -39L186 -57L143 -46Z');
          pen([
            [70, -30, 0],
            [115, -17, 4.3],
            [147, 5, 0],
          ]);
          pen([
            [87, -53, 0],
            [131, -44, 2.8],
            [157, -28, 0],
          ]);
          pen([
            [62, 4, 0],
            [106, 17, 2.7],
            [135, 30, 0],
          ]);
          pen([
            [L * 0.57, -18, 0],
            [L * 0.74, -42, 6],
            [L * 0.91, -41, 0],
          ]);
          hatch('M75 -13L112 -7L130 6L90 -2Z', [61, -27, 113, 48], { step: 3.9, width: 2.5, angle: 0.8 });
          cut([
            [82, 39, 0],
            [129, 50, 4],
            [222, 59, 0],
          ]);
        });
        const cuff = 'M1 -31L49 -38Q43 -19 56 27L46 47L-1 33Z';
        shape(cuff, ink);
        line('M8 -26L8 24L36 34M42 -31L42 -16', 2.6, paper);
        const tag = 'M26 -32L54 -36L56 -11L29 -6L19 -22Z';
        shape(tag, paper, 2);
        tone(tag, 0.14);
        spot(38, -21, 7);
        spot(36, -23, 2, paper);
      });
    }

    function grip() {
      const squeeze = 4 * strain;
      line('M-29 -24L-34 6L-23 29L-5 38H14L31 27L33 -8L10 -39L-19 -35Z', 18, paper);
      const hook = 'M0 -57V62C0 107 -57 105 -57 65';
      line(hook, 24, paper);
      line(hook, 20);
      line('M-3 -53V55Q-3 87 -30 87', 3.25, paper);
      cut([
        [-54, 67, 2.2],
        [-53, 79, 2.3],
        [-45, 87, 0],
      ]);
      line('M-9 -56H9M-9 -48H9M-65 67H-49', 2, paper);
      // The thumb curls behind the pole. Four foreshortened fingers overlap it.
      const palm = 'M5 -32Q25 -40 33 -22L42 -7Q55 1 67 9L53 48L32 44Q14 51 -14 37L-30 17L-25 -26Z';
      shape(palm, paper, 3.8);
      tone('M-17 -24L12 -1L51 21L61 8L74 23L57 53L22 44L-18 36Z', 0.32);
      fill('M45 10L56 4L64 42L44 45L23 38Q52 36 45 10Z');
      art(0, squeeze * 0.24, 0, 1, () => {
        const fist =
          'M-32 -26Q-29 -38 -16 -40L6 -41Q13 -42 24 -34L32 -24L33 -10Q34 6 26 31L12 42L-14 39Q-28 38 -28 27L-28 21Q-35 17 -34 4Q-39 -3 -36 -14Z';
        shape(fist, paper, 3.75);
        tone(
          'M-34 -3L-23 -15L-18 -4L-29 4L-19 1L-12 9L-25 18L-9 16L0 23L-13 30L10 28L25 16L23 38L12 42L-20 38L-29 26Z',
          0.24,
        );
        pen([
          [-36, -11, 2],
          [-25, -15, 3],
          [-18, -17, 1.9],
          [7, -19, 1.55],
          [22, -14 + squeeze, 0],
        ]);
        pen([
          [-33, 4, 3.1],
          [-24, 3, 2.7],
          [-12, 1, 1.2],
          [1, 0, 1.4],
          [19, 4 + squeeze, 0],
        ]);
        pen([
          [-28, 21, 3.2],
          [-17, 19, 2],
          [-4, 18, 1.7],
          [15, 23, 0],
        ]);
        pen([
          [-23, -36, 0],
          [-28, -30, 2.2],
          [-28, -23, 0],
        ]);
        pen([
          [22, -32, 0],
          [22, -27, 1.7],
          [25, -23, 0],
        ]);
        pen([
          [26, -10, 0],
          [21, -9, 1.7],
          [20, -4, 0],
        ]);
        pen([
          [26, 4, 0],
          [19, 7, 1.7],
          [18, 11, 0],
        ]);
        pen([
          [19, 23, 0],
          [14, 26, 1.6],
          [12, 29, 0],
        ]);
        for (let i = 0; i < 3; i++) {
          const v = 15 * i;
          pen([
            [-25 + 2 * i, -10 + v, 0],
            [-19 + 2 * i, -9 + v, 1.3],
            [-17 + 2 * i, -5 + v, 0],
          ]);
        }
        // A sliver of the thumbnail on the far edge of the fist.
        const thumb = 'M-27 -11Q-42 -27 -33 -33Q-27 -37 -21 -28L-16 -20L-17 -13Z';
        shape(thumb, paper, 2.5);
        line('M-34 -28Q-30 -32 -24 -28Q-25 -22 -30 -21L-34 -23', 1.1);
        pen([
          [-34, -21, 0],
          [-32, -19, 1.2],
          [-26, -18, 0],
        ]);
        pen([
          [1, -34, 0],
          [3, -38, 1.35],
          [9, -38, 0],
        ]);
        pen([
          [10, -31, 0],
          [12, -33, 1],
          [15, -34, 0],
        ]);
        pen([
          [14, 32, 0],
          [12, 35, 1.6],
          [6, 36, 0],
        ]);
        pen([
          [30, -13, 0],
          [40, -3, 2.3],
          [44, 16, 0],
        ]);
      });
    }

    // Printing the city in a light second impression leaves a paper channel
    // above the viaduct. Only the passing wires use the full key plate.
    function city() {
      const escape = key(frame, [
        [0, 0],
        [25, 0],
        [40, 0.21],
        [48, 1],
        [106, 1],
        [114, 0.44],
        [125, 0.13],
        [136, 0],
      ]);
      if (escape >= 1) return;
      art(-50 * escape, 209 * escape, 0, 1, () => {
        const houses =
          'M-20 385H17V353H33V325H68V336H83V363H135V344H182V353H210V380H240V355H262V365H276V353H316V333H354V344H367V372H389V350H429V366H473V318H525V336H555V364H605V581H-20Z';
        tone(houses, 0.083);
        const near =
          'M-20 408H34V384H68V404H99V391H146V397H176V367H214V376H242V413H281V398H319V422H372V420H423V386H498V415H598V568H-20Z';
        fill(near, paper);
        tone(near, 0.21);
        line('M176 372V361H215V375H244V397M165 399H182V380H241M321 420H346V407H382V426M42 382V371H54V382', 1.2);
        line('M197 363V341M191 347H208M361 411V397M365 400H354M293 400V386', 1.3);
        fill('M143 395V384H157V395ZM318 423V412H338V424ZM373 421V414H392V422Z');
        for (let i = 0; i < 14; i++) {
          const x = 185 + (i % 7) * 7;
          fill(box(x, 388 + Math.floor(i / 7) * 11, 4, 6), paper);
        }
        for (let i = 0; i < 11; i++) {
          fill(box(28 + i * 32, 416 + sin(i) * 6, 19, 2), paper);
          fill(box(31 + i * 32, 430 + sin(i) * 6, 6, 3));
        }
        // Three insulators, the crossarm and the sag of the return wires.
        art(157, 302, -0.07, 1, () => {
          fill('M-3 0L3 0L5 187H-6Z');
          line('M-32 18H34M-24 35H25', 4);
          line('M-25 18L0 43L24 18M-18 38L1 57L13 38', 1.1);
          for (let i of [-26, -12, 14, 29]) {
            fill(box(i - 2, 9, 4, 10));
            line(`M${i - 3} 12h6`, 2);
          }
          fill(box(-19, 51, 18, 37));
          line('M-16 53V83M-20 57H-2', 1.3, paper);
          line('M7 57H14V82H6M7 42L9 86L4 93', 2);
          line('M1 103V158', 0.95, paper);
        });
        for (const [a, b, h, t] of [
          [132, 315, 244, 425],
          [171, 312, 250, 414],
          [188, 311, 246, 395],
          [172, 335, 285, 428],
        ]) {
          line(`M-18 ${h}Q65 ${b - 9} ${a} ${b}Q${a + 152} ${t} 537 ${t - 9}`, 1.65);
        }
        // Rail and cut light under it.
        const rail = 'M-22 437L522 505V565H-22Z';
        fill(rail, paper);
        line('M-22 438L522 506', 5.5);
        line('M-22 444L522 512', 1.5);
        tone('M-22 462L504 522L522 577H-22Z', 0.39);
        for (let i = 0; i < 11; i++) {
          const X = 1 + i * 50,
            Y = 446 + i * 6.25;
          fill(`M${X} ${Y}l9 1v75h-12Z`);
        }
        fill('M0 483L473 535H0Z');
        cut([
          [5, 514, 0],
          [82, 517, 2.6],
          [191, 531, 0],
        ]);
        hatch('M-8 463L298 502L299 531L-20 509Z', [-22, 429, 361, 120], {
          seed: 29,
          angle: -1.22,
          width: 2.6,
          step: 7.2,
        });
      });
    }

    function weather() {
      const hit = key(frame, [
        [0, 0],
        [41, 0],
        [47, 0.3],
        [51, 1],
        [56, 0.935],
        [65, 0.64],
        [74, 0.29],
        [82, 0],
        [90, 0],
        [94, 1],
        [98, 0.92],
        [105, 0.47],
        [112, 0],
      ]);
      const streak = key(frame, [
        [0, 0],
        [19, 0],
        [24, 0.41],
        [32, 1],
        [40, 0.85],
        [46, 1],
        [53, 0.04],
        [59, 0],
        [72, 0],
        [81, 0.48],
        [89, 1],
        [94, 0.17],
        [99, 0.13],
        [105, 0.82],
        [114, 0.31],
        [121, 0],
      ]);
      if (hit > 0) {
        const focus = f < 80 ? [x + 1, y - 26] : [x, y + 30];
        const w = hit ** 0.78;
        const inner = 216 + (1 - w) * 124;
        m.rays(focus, { inner, outer: 815, count: 163, width: 7.2 * w, seed: 12 });
        m.rays(focus, { inner: inner + 45, outer: 850, count: 101, width: 21 * w, seed: 94 });
        m.rays(focus, { inner: inner - 31, outer: 821, count: 133, width: 2.1 * w, seed: 31 });
        m.rays(focus, { inner: inner + 106, outer: 797, count: 42, width: 39 * w, seed: 151 });
      }
      if (streak > 0) {
        m.streaks([-324, -294, 1599, 1192], {
          angle: 0.365,
          length: 387,
          count: 237,
          width: 5.9 * streak,
          travel: -frame * 48,
          seed: 8,
        });
        m.streaks([-324, -294, 1599, 1192], {
          angle: 0.335,
          length: 303,
          count: 183,
          width: 3.3 * streak,
          travel: -frame * 24,
          seed: 53,
        });
      }
      city();
      // Broken needles of rain. Their integer periods are divisors of the loop.
      const quiet = Math.max(0, 1 - hit * 1.6 - streak * 0.86);
      if (quiet > 0) {
        const drift = -151 * wind;
        for (let i = 0; i < 86; i++) {
          const u = (i * 83.791 + 115 + 71 * sin(i * 37.2) - (frame * 1152) / 144 + drift) % 1152;
          const X = ((u + 1152) % 1152) - 70,
            Y = ((i * 117.887 + 19 * sin(i * 71) + 20 + (frame * 648 * (i % 2 ? 4 : 6)) / 144) % 648) - 64;
          const l = 13 + 29 * (sin(i * 87) * 0.5 + 0.5);
          const j = l * (0.235 + wind * 0.5),
            k = l * (1 - 0.64 * wind);
          pen([
            [X, Y, 0],
            [X - j * 0.56, Y + k * 0.56, quiet * (0.7 + (i % 3) * 0.23)],
            [X - j, Y + k, 0],
          ]);
        }
      }
    }

    function gusts() {
      // Slices of the leading edge blow across the frame and break apart.
      const strength = key(frame, [
        [0, 0],
        [21, 0],
        [30, 0.95],
        [42, 0.73],
        [49, 0.89],
        [55, 0.12],
        [61, 0],
        [69, 0],
        [74, 0.13],
        [88, 0.58],
        [94, 0.53],
        [97, 0.92],
        [105, 0.54],
        [118, 0],
      ]);
      if (strength > 0) {
        for (let i = 0; i < 5; i++) {
          const q = (frame * 25 + i * 321) % 1510;
          const xx = 1120 - q,
            yy = 375 - q * 0.277 + sin(i * 41) * 218 + cos(i * 13 + 0.14 * frame) * 37;
          const a = 0.23 + 0.18 * sin(i * 3.1 + 0.35);
          art(xx, yy, a, 1, () => {
            const v = sin(i * 721) * 46;
            cut([
              [-22, 0, 0],
              [121, v, 6 * strength],
              [324, 3 * v, 0],
            ]);
            cut([
              [20, 10, 0],
              [63, v * 0.7 + 6, 3.5 * strength],
              [260, 2.4 * v + 2, 0],
            ]);
            pen([
              [27, -4, 0],
              [62, v * 0.7 - 1, 2 * strength],
              [226, v * 2.11 - 4, 0],
            ]);
          });
        }
      }
    }
    function leaves() {
      // Leaf silhouettes are a second clock for the gust.
      function leaf(u, v, a, scale) {
        art(u, v, a, scale, () => {
          const leaf = 'M-28 -4Q-2 -20 24 3Q-3 18 -28 -4Z';
          line(leaf, 5, paper);
          fill(leaf);
          cut([
            [-19, -5, 0],
            [1, -1, 1.8],
            [22, 3, 0],
          ]);
          pen([
            [17, 2, 2.7],
            [26, 5, 2.4],
            [34, 6, 0],
          ]);
        });
      }
      for (let i = 0; i < 7; i++) {
        const start = [18, 21, 28, 39, 74, 83, 97][i],
          t = (frame - start) / (18 + 4 * (i % 2));
        if (t <= 0 || t >= 1) continue;
        const X = 1054 - t * 1189;
        const Y = [131, 426, 516, 357, 231, 511, 230][i] - t * 239 + 39 * sin(7 * t + i);

        leaf(X, Y, 0.38 + 0.92 * sin(11 * t + i), (0.39 + 0.28 * (i % 3)) * (0.5 + 0.55 * Math.abs(sin(t * 16))));
      }
    }

    // Surface water belongs to the fabric until a drawing of the snap throws
    // it loose. Released beads keep their own trajectories under gravity.
    function drop(u, v, theta, z) {
      if (z < 0.08) return;
      art(u, v, theta, z, () => {
        const d = 'M0 -8C-1 -3 -5 2 -4 6C-3 11 4 10 4 5Q4 1 0 -8Z';
        shape(d, paper, 1.7);
        pen([
          [-2, 3, 0],
          [-2, 6, 1.9],
          [1, 8, 0],
        ]);
      });
    }
    function water() {
      const bead = key(frame, [
        [0, 1],
        [28, 1],
        [35, 0],
        [105, 0],
        [117, 1],
      ]);
      if (bead > 0)
        art(x, y, tilt, size, () => {
          for (const [u, delay] of [
            [-1, 4],
            [-0.812, 25],
            [-0.316, 13],
            [0.316, 29],
            [1, 18],
          ]) {
            const h = (frame + delay) % 36,
              z = Math.sqrt(1 - u * u);
            const tx = u * (342 + 18 * (1 - Math.abs(turn)));
            const ty = (turn + u * bend) * 151 - z * 35 * turn + 5 * turn;
            const v = Math.max(0, h - 17);
            const a = 0.147 + 0.88 * wind;
            const stretch = v * (3 + 0.78 * v);
            const r = Math.min(1, h / 17, (36 - h) / 5);
            drop(
              tx - sin(a - tilt) * (stretch + 6),
              ty + cos(a - tilt) * (stretch + 6),
              a - tilt,
              0.84 * r * bead,
            );
          }
        });
      for (const [release, side] of [
        [46, -1],
        [48, 1],
        [92, -1],
        [94, 1],
      ]) {
        const age = frame - release;
        if (age < 0 || age > 21) continue;
        const snap = pose(release);
        const u = side * snap.size * (342 + 18 * (1 - Math.abs(snap.turn)));
        const v = snap.size * (snap.turn + snap.bend * side) * (151 + Math.max(0, -snap.turn) * 28);
        const A = snap.x + u * cos(snap.tilt) - v * sin(snap.tilt);
        const B = snap.y + v * cos(snap.tilt) + u * sin(snap.tilt);
        for (let i = 0; i < 16; i++) {
          const angle = (side < 0 ? -0.61 : -0.07) + sin(i * 24.8) * 1.34;
          const velocity = 8 + 22 * (1 + sin(i * 84.7)) * 0.5;
          const velx = velocity * sin(angle) - 7.2,
            vely = -velocity * cos(angle);
          const px = A + velx * age,
            py = B + vely * age + 0.64 * age * age;
          const trail = (22 - age) / 22;
          const heading = Math.atan2(-velx, vely + 1.28 * age);
          const rad = trail * (0.38 + (i % 4) * 0.266);
          if (i % 3 === 0) drop(px, py, heading, rad);
          else {
            const tail = 1.23 + cos(i) * 0.36,
              dx = velx * tail,
              dy = (vely + 1.28 * age) * tail;
            const splash = M.stroke([
              [px - dx, py - dy, 0],
              [px - dx * 0.18, py - dy * 0.18, 5.5 * rad],
              [px, py, 0.5 * rad],
            ]);
            line(splash, 2 * rad, paper);
            fill(splash);
            spot(px + dx * 0.25, py + dy * 0.25, 1.35 * rad);
          }
        }
      }
    }

    function settlingBreath() {
      if (frame < 119 || frame > 135) return;
      const t = (frame - 119) / 16;
      const u = headX - 116 * zoom - 84 * t,
        v = headY + 75 * zoom + 24 * t;
      const weight = sin(t * Math.PI),
        gap = 3 + 5 * t;
      pen([
        [u + 19, v - 4, 0],
        [u, v - 4, 1.9 * weight],
        [u - 24, v - 14 * weight, 0],
      ]);
      pen([
        [u + 5, v + gap, 0],
        [u - 17, v + gap, 2 * weight],
        [u - 39, v + gap + 5, 0],
      ]);
      pen([
        [u - 12, v + gap * 2, 0],
        [u - 23, v + gap * 2, 1.3 * weight],
        [u - 37, v + gap * 3, 0],
      ]);
    }

    function page() {
      weather();
      leaves();
      art(headX, headY, nod, zoom, () => {
        hairBack();
        profile();
      });
      raincoat();
      art(headX, headY, nod, zoom, hairFront);
      arm();
      settlingBreath();
      umbrella();
      art(wx, wy, tilt, size * 0.33 + 0.75, grip);
      water();
      gusts();
    }
    // Two detail cuts. A held sloping gutter announces the stare, then
    // a low counter-diagonal gives all the weight back to her fingers.
    function eyePanel() {
      const snap = key(frame, [
        [17, 0],
        [22, 0.44],
        [29, 1],
        [35, 0.73],
        [43, 0.4],
      ]);
      const lens = 4.44 + 0.83 * snap;
      const pivotX = 786 - 36 * snap,
        pivotY = 248 + 27 * snap;
      art(pivotX, pivotY, -0.17 + nod * 0.47, lens, () => {
        ctx.translate(61, 0);
        face();
      });
      // A reflected cut of the streaking rain.
      cut([
        [542, 116, 0],
        [733, 157, 7 * wind],
        [972, 204, 0],
      ]);
      cut([
        [802, 181, 0],
        [894, 199, 3 * wind],
        [958, 213, 0],
      ]);
      pen([
        [637, 423, 0],
        [716, 438, 3.5 * wind],
        [962, 508, 0],
      ]);
      if (lid > 0.78) glint(pivotX - 56, pivotY - 26, 12 * snap, 20 * snap);
    }
    function handPanel() {
      const squeeze = key(frame, [
        [72, 0],
        [81, 0.41],
        [86, 1],
        [90, 0.8],
      ]);
      const R = 2.43 + 0.29 * squeeze;
      m.streaks([-150, 82, 1343, 617], {
        angle: 0.42,
        length: 265,
        count: 116,
        width: 6,
        seed: 2,
        travel: frame * 32,
      });
      m.rays([266, 429], { inner: 122, outer: 961, count: 124, width: 12, seed: 4 });
      art(251 + 28 * squeeze, 402 + 6 * squeeze, -0.31 + 0.18 * squeeze, R, () => {
        ctx.translate(-wx, -wy);
        arm();
        art(wx, wy, tilt, size * 0.33 + 0.75, () => {
          line('M0 -235V0', 15, paper);
          line('M0 -235V0', 9);
          line('M-1.5 -235V0', 2.5, paper);
          grip();
          for (let sign of [-1, 1]) {
            pen([
              [sign * 48, -18, 0],
              [sign * (51 + squeeze * 4), -31, 2.8],
              [sign * (49 + squeeze * 4), -51, 0],
            ]);
            pen([
              [sign * 57, -31, 0],
              [sign * (58 + squeeze * 4), -43, 1.8],
              [sign * (56 + squeeze * 4), -57, 0],
            ]);
          }
        });
      });
    }
    fill(board, paper);
    const eye = key(frame, [
      [0, 0],
      [17, 0],
      [23, 1, 'out'],
      [37, 1],
      [43, 0, 'in'],
    ]);
    const hand = key(frame, [
      [0, 0],
      [70, 0],
      [76, 1, 'out'],
      [86, 1],
      [91, 0, 'in'],
    ]);
    if (eye > 0) {
      const u = 1160 - eye * 507;
      const [stage, detail] = split(border, [u, 14], [u - 175, 526], 17);
      m.panel(stage, page);
      m.panel(detail, eyePanel);
    } else if (hand > 0) {
      const v = 558 - hand * 337;
      const [detail, stage] = split(border, [14, v], [946, v + 292], 17);
      m.panel(stage, page);
      m.panel(detail, handPanel);
    } else {
      m.panel(border, page);
      // Only the leading scallop overruns the page rule at the two releases.
      if ((frame >= 51 && frame <= 57) || (frame >= 92 && frame <= 103)) {
        clip(frame < 80 ? box(350, 0, 277, 17) : box(12, 523, 357, 17), umbrella);
      }
    }
  }
  globalThis.RezicsTransfer = {
    title: 'Crosswind',
    frames: 144,
    hero: 61,
    events: [0, 23, 40, 48, 54, 61, 76, 87, 94, 99, 113, 124],
    paint: draw,
  };
})();
