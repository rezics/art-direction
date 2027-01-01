// SPDX-License-Identifier: AGPL-3.0-only
// A walker catches a crosswind on the wet track above a lighthouse.
// Amber light from a rent over the headland breaks on water and slate.
// Pale sky behind the red silk, a cooler sea, a single connected dark bank.
(() => {
  'use strict';

  const G = globalThis.RezicsGouache;
  const { sin, cos, PI, floor, sqrt, hypot, abs, min, max, atan2 } = Math;
  const TAU = 2 * PI;
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (x) => max(0, min(1, x));
  const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const step = (a, b, v) => ease((v - a) / (b - a));
  const bell = (a, b, c, d, f) => step(a, b, f) * step(d, c, f);
  const at = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  function key(f, ...v) {
    for (let i = 2; i < v.length; i += 2) {
      if (f <= v[i]) return mix(v[i - 1], v[i + 1], step(v[i - 2], v[i], f));
    }
    return v[v.length - 1];
  }
  function shape(c, col, d) {
    const path = typeof d === 'string' ? new Path2D(d) : d;
    c.fillStyle = col;
    c.fill(path);
    return path;
  }
  function polygon(c, col, points) {
    const d = new Path2D();
    d.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) d.lineTo(...points[i]);
    d.closePath();
    return shape(c, col, d);
  }
  function line(c, col, w, d) {
    c.lineJoin = c.lineCap = 'round';
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke(typeof d === 'string' ? new Path2D(d) : d);
  }
  function oval(c, col, x, y, rx, ry = rx, angle = 0) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, rx, ry, angle, 0, TAU);
    c.fill();
  }
  function tint(c, k, draw) {
    c.save();
    c.globalAlpha *= k;
    draw();
    c.restore();
  }
  function patch(c, col, d, draw) {
    c.save();
    c.clip(shape(c, col, d));
    draw();
    c.restore();
  }
  const rect = (a, b, x, y) => [
    [a, b],
    [x, b],
    [x, y],
    [a, y],
  ];
  // Keep the same bristles and paint load even as a moving stroke changes length.
  function movingBrush(ctx, seed, tooth = 0.75) {
    let index = 0;
    function pull(x, y, u, v, width, col, opt) {
      const p = G.brush(ctx, seed + Math.imul(++index, 299993), tooth);
      const len = hypot(u - x, v - y);
      if (len < 0.001) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(atan2(v - y, u - x));
      ctx.scale(len / 34, 1);
      p.pull(0, 0, 34, 0, width, col, opt);
      ctx.restore();
    }
    return { ctx, pull };
  }
  function canvas(scale, paint, seed, y, bottom, margin = 32) {
    const w = 960 + 2 * margin,
      h = bottom - y;
    const image = G.plate(
      w,
      h,
      scale,
      (p) => {
        p.ctx.translate(margin, -y);
        paint(p);
      },
      seed,
    );
    return { image, w, h, y, left: -margin };
  }
  function place(c, plate, x = 0, y = 0) {
    c.drawImage(plate.image, plate.left + x, plate.y + y, plate.w, plate.h);
  }
  function sky(p) {
    const { ctx: c, random: r, pick, pull, wash } = p;
    wash(rect(-50, -40, 1020, 321), ['#568da8', '#87bcc4', '#c7d9cc', '#ffe4b8', '#fff3cf'], {
      size: 38,
      grain: 0.05,
      angle: -0.06,
      dry: 1.1,
    });
    // Layers of low, wind-combed cloud with a lit western edge.
    function cloud(x, y, w, h, colors) {
      const bank = [[x, y]],
        cuts = [];
      let s = 0;
      while (s < 1) {
        const t = min(1, s + r(0.06, 0.23)),
          height = h * r(0.55, 1.1) * sin((PI * (t + s)) / 2) ** 0.73;
        for (let j = 0; j < 6; j++) {
          const a = mix(s, t, j / 6);
          const l = height * (0.74 + 0.26 * sin((PI * j) / 6) + 0.04 * sin(14 * j + s * 27));
          bank.push([x + a * w - l * 0.44, y - l]);
          if (j === 2 || j === 4) cuts.push([x + a * w - l * 0.44, y - l, w * (t - s) * 0.6]);
        }
        s = t;
      }
      bank.push(
        [x + w, y - 2],
        [x + w * 0.84, y + 4],
        [x + w * 0.63, y + 1],
        [x + w * 0.59, y + 6],
        [x + w * 0.34, y + 4],
      );
      wash(bank, colors, { size: 13, grain: 0.045, angle: -0.055, edge: 2.2, dry: 1.4 });
      for (const [u, v, z] of cuts) {
        pull(u - 8, v + 4, u + z * r(0.4, 1), v - 3, r(3, 13), G.mix(colors[0], colors[1], r(0, 0.3)), {
          dry: 1.8,
          bow: -2,
          tip: 0.12,
        });
      }
      for (let i = 0; i < 14; i++) {
        const u = x + w * r(-0.1, 1),
          v = y + r(-7, 7);
        pull(u, v, u + w * r(0.06, 0.28), v - r(0, 5), r(1.4, 6), G.mix(colors.at(-1), colors[1], r(0, 0.54)), {
          dry: 1.6,
          tip: 0.15,
        });
      }
    }
    cloud(-116, 70, 456, 107, ['#ffe3ac', '#ffe7bf', '#c7c9bd', '#aebec1']);
    cloud(-204, 83, 423, 96, ['#edd2ab', '#c5b9af', '#b5b9b2']);
    cloud(709, 164, 505, 126, ['#fff2ca', '#f9e3bd', '#cfcdc0', '#a6bcc0']);
    cloud(821, 130, 440, 156, ['#ffefc8', '#f5d6ad', '#bcc4be', '#abbabf']);
    cloud(598, 216, 506, 42, ['#fee6be', '#ffdbad', '#edcfb3']);
    cloud(-160, 196, 361, 54, ['#fbd8a4', '#f5cca2', '#e6c4a8']);
    for (let i = 0; i < 55; i++) {
      const x = r(-130, 992),
        y = r(180, 283);
      pull(x, y, x + r(28, 194), y - r(0, 5), r(1, 5), G.mix('#ebbea3', '#fff3d1', r(0.23, 1)), {
        dry: 1.4,
        tip: 0.08,
      });
    }
    const bloom = c.createRadialGradient(353, 180, 8, 353, 180, 341);
    bloom.addColorStop(0, '#ffffdbf0');
    bloom.addColorStop(0.27, '#fff6ccac');
    bloom.addColorStop(0.65, '#ffebc54a');
    bloom.addColorStop(1, '#ffecaa00');
    c.fillStyle = bloom;
    c.fillRect(-44, -40, 1094, 400);
    p.shaft(238, -45, 408, 353, 70, '#fff3c5', 0.25, 2.5);
    p.shaft(175, -45, 285, 353, 14, '#fff1c1', 0.23, 2.8);
    for (let i = 0; i < 40; i++) {
      const x = r(-136, 956),
        y = r(-32, 62);
      tint(c, r(0.14, 0.54), () =>
        pull(x, y, x + r(24, 156), y - r(12, 30), r(2, 12), pick(['#ffeecf', '#b9d9d2']), {
          dry: 1.5,
          tip: 0.07,
          bow: 3,
        }),
      );
    }
    // A distant rain squall creeping past the next cape.
    wash(
      [
        [489, 290],
        [559, 276],
        [663, 270],
        [690, 253],
        [749, 251],
        [788, 235],
        [825, 232],
        [855, 243],
        [939, 218],
        [1006, 208],
        [1007, 293],
      ],
      ['#aac3c3', '#d9d2bc'],
      { size: 17, grain: 0.03, edge: 1.1 },
    );
    wash(
      [
        [556, 287],
        [683, 273],
        [710, 261],
        [746, 263],
        [785, 252],
        [813, 252],
        [817, 248],
        [909, 244],
        [932, 237],
        [1011, 236],
        [1008, 305],
      ],
      ['#83a3ae', '#aec2bd'],
      { size: 10, edge: 1.2 },
    );
    wash(
      [
        [-50, 283],
        [-51, 236],
        [84, 215],
        [118, 218],
        [225, 240],
        [245, 252],
        [291, 257],
        [325, 271],
        [426, 284],
        [455, 297],
      ],
      ['#9db3b0', '#d5ccb4'],
      { size: 14, edge: 1 },
    );
    for (let i = 0; i < 28; i++) {
      const x = r(701, 998),
        y = r(269, 286);
      pull(x, y, x + r(7, 46), y - 1, r(1, 3.5), pick(['#a2b9bc', '#cacebd', '#c7c2ac']), { dry: 1.7, tip: 0.2 });
    }
  }
  function sea(p) {
    const { ctx: c, random: r, pick, pull, wash } = p;
    const tints = ['#9ebeb9', '#78aeaf', '#4e9b9d', '#307f88', '#296775', '#213f5b'];
    wash(rect(-44, 284, 1006, 518), tints, { size: 14, angle: -0.012, edge: 0.45, grain: 0.083, dry: 1.6 });
    for (let i = 0; i < 420; i++) {
      const x = r(-68, 988),
        t = r(),
        y = 285 + t * 197,
        w = r(13, 125) * (0.6 + t);
      const col = G.mix(
        G.ramp(tints, (y - 289) / 231),
        pick(['#153864', '#bde2cb', '#f0d49a', '#51cec0']),
        r(0.04, 0.44),
      );
      pull(x, y, x + w, y - r(-1, 5), r(1, 3 + 6 * t), col, { dry: 1.48, bow: r(-1, 2.6), tip: 0.18 });
    }
    // The gap in the sky leaves a staircase of gold across the chop.
    const sun = c.createLinearGradient(175, 0, 635, 0);
    sun.addColorStop(0, '#ffdc8900');
    sun.addColorStop(0.46, '#ffe8b284');
    sun.addColorStop(1, '#ffdfac00');
    c.fillStyle = sun;
    c.fillRect(175, 284, 460, 191);
    for (let i = 0; i < 378; i++) {
      const t = r(),
        x = 391 + (r() + r() - 1) * r(94, 266),
        y = 285 + t * 169;
      const v = clamp(1.22 - abs(x - 382) / 180 + r(-0.3, 0.1) - t * 0.16);
      const col = G.mix(G.ramp(tints, t * 0.87), pick(['#ffefbb', '#fff8d2', '#ffdc92', '#ffe9bc']), v);
      pull(x, y, x + r(4, 60), y - r(-1, 2), r(0.4, 3 + t * 2.4), col, { heel: 0.32, tip: 0.08, dry: 1.7 });
    }
    for (let i = 0; i < 155; i++) {
      const x = r(-30, 995),
        y = r(303, 445);
      const size = (r(0.4, 1) * (y - 228)) / 154;
      const col = pick(['#c7e4d2', '#9dd4ca', '#d0e1c9', '#fff5d5']);
      pull(x, y + 1, x + size * 41, y - 2, 2.3 * size, col, { dry: 1.9, bow: -2.4, tip: 0 });
      pull(x + 5, y, x - 17 * size, y + 1, 1.4 * size, col, { dry: 1.6, tip: 0 });
    }
    pull(-48, 285, 989, 283, 1.4, '#ffe9bf', { dry: 1.55, heel: 0.42, tip: 0.2 });
  }
  function spindrift(p, x, y, w, h) {
    const { random: r, pick, pull } = p;
    for (let i = 0; i < 4; i++) {
      pull(
        x + r(-0.45, -0.26) * w,
        y + r(1, 6),
        x + r(0.32, 0.62) * w,
        y + r(-3, 4),
        r(3, 7),
        pick(['#b2d5c6', '#d9e1c9', '#97cec5']),
        { tip: 0, dry: 1.5, bow: -4 },
      );
    }
    for (let i = 0; i < 18; i++) {
      const dx = w * r(-0.36, 0.36);
      const u = x + dx,
        v = y - h * (0.66 - abs(dx) / w) * r(0.28, 1.37);
      pull(u - r(8, 19), y + 2, u + r(-6, 15), v, r(3, 11), pick(['#def0d7', '#e5ecd1', '#f8f0d4', '#afdacc']), {
        dry: 1.6,
        tip: r(0.12, 0.47),
        bow: r(-1, -6),
      });
    }
    const foam = G.brush(p.ctx, 682 + x);
    for (let i = 0; i < 23; i++) {
      const u = x + foam.random(-0.61, 0.32) * w,
        v = y + foam.random(-1, 5);
      const bright = foam.pick(['#f7f5d9', '#ceeddb', '#b2dbd0', '#f0eec7']);
      foam.pull(u, v, u + w * foam.random(0.086, 0.36), v + foam.random(-2, 2), foam.random(0.9, 4.5), bright, {
        tip: 0.08,
        dry: 1.75,
        bow: foam.random(-3, 1),
      });
    }
    for (let i = 0; i < 25; i++) {
      const u = x + r(-0.42, 0.58) * w,
        v = y - r(0.3, 1) * h;
      pull(u, v, u + r(0.7, 4), v - 1, r(0.4, 1.6), '#fff4cd', { tip: 0.12 });
    }
  }
  function island(p) {
    const { ctx: c, random: r, pick, pull, line: stroke, wash } = p;
    // Green turf over overlapping plates of violet shale.
    const crag = [
      [-50, 161],
      [1, 182],
      [51, 192],
      [117, 207],
      [158, 204],
      [203, 212],
      [219, 228],
      [239, 233],
      [252, 263],
      [277, 276],
      [284, 292],
      [304, 295],
      [331, 323],
      [282, 320],
      [251, 329],
      [160, 336],
      [73, 355],
      [-48, 365],
    ];
    wash(crag, ['#6e826e', '#445d66', '#324867', '#467480'], { size: 12, angle: 1.18, dry: 1.5, edge: 1.55 });
    function facet(x, y, w, h, sun, shade) {
      wash(
        [
          [x, y],
          [x + 0.34 * w, y - h * 0.06],
          [x + w, y + h * 0.05],
          [x + w * 1.19, y + h * 0.71],
          [x + w * 1.6, y + h],
          [x + w * 0.5, y + h * 0.98],
        ],
        [shade, '#456576'],
        { size: 8, angle: 1.24, grain: 0.088, edge: 1.3 },
      );
      wash(
        [
          [x + 0.76 * w, y],
          [x + w, y + h * 0.05],
          [x + w * 1.19, y + h * 0.71],
          [x + w * 1.6, y + h],
          [x + w * 0.98, y + h * 0.84],
        ],
        [sun, shade],
        { size: 7, angle: 1.14, grain: 0.105, edge: 1.3 },
      );
      for (let i = 0; i < 8; i++) {
        const u = x + w * r(0.03, 1),
          v = y + h * r(0.04, 0.64);
        pull(u, v, u + r(0.04, 0.21) * h, v + h * r(0.13, 0.37), r(1.4, 6.2), G.mix(sun, shade, r(0.35, 1)), {
          dry: 1.8,
          tip: 0.08,
        });
      }
      pull(x - 0.04 * w, y, x + w * 0.88, y + 1, 5.2, '#bea26c', { dry: 1.5, tip: 0.22 });
    }
    facet(259, 289, 33, 30, '#aa9c80', '#5c7182');
    facet(217, 258, 38, 63, '#b2916b', '#52596b');
    facet(187, 221, 34, 92, '#caa165', '#464f65');
    facet(127, 227, 57, 101, '#ba8c5c', '#384966');
    facet(98, 248, 45, 81, '#968762', '#374967');
    facet(13, 224, 65, 121, '#b49864', '#354763');
    facet(-62, 252, 88, 96, '#806c5d', '#233b52');
    wash(
      [
        [-52, 164],
        [59, 190],
        [119, 202],
        [157, 201],
        [206, 211],
        [224, 227],
        [237, 232],
        [246, 249],
        [221, 239],
        [209, 226],
        [189, 222],
        [149, 224],
        [135, 239],
        [103, 243],
        [93, 268],
        [60, 251],
        [45, 260],
        [-44, 234],
      ],
      ['#ac995b', '#7c8753', '#476355'],
      { size: 9, dry: 1.58, angle: 0.21, edge: 1.4 },
    );
    for (let i = 0; i < 97; i++) {
      const x = r(-30, 193),
        y = 181 + x * 0.15 + r(4, 24);
      pull(
        x,
        y,
        x + r(7, 39),
        y + r(0, 9),
        r(1, 7),
        pick(['#65734f', '#74865d', '#a1a063', '#b1a05f', '#d8b36a']),
        { tip: 0.06, dry: 1.7 },
      );
    }
    stroke(
      [
        [-30, 229],
        [56, 230],
        [82, 222],
        [57, 216],
        [145, 207],
      ],
      2.9,
      '#ffcf79',
      1,
      1.5,
    );
    // Keeper's cottage.
    function cottage(x, y, s) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      wash(
        [
          [-29, -15],
          [8, -14],
          [18, -23],
          [27, -15],
          [27, 0],
          [-28, 0],
        ],
        ['#fce3ad', '#ecbb81'],
        { size: 6 },
      );
      wash(
        [
          [-29, -15],
          [9, -14],
          [9, 0],
          [-28, 0],
        ],
        ['#667889', '#a5a096'],
        { size: 6 },
      );
      polygon(c, '#774c44', [
        [-35, -14],
        [-25, -26],
        [18, -26],
        [9, -14],
      ]);
      pull(-24, -25, 17, -25, 3, '#de8e59', { dry: 1.25 });
      stroke(
        [
          [6, -13],
          [17, -25],
          [29, -13],
        ],
        2.6,
        '#784d45',
      );
      pull(-15, -20, -15, -33, 4, '#435369');
      for (let i = 0; i < 3; i++) pull(-22 + 11 * i, -11, -22 + 11 * i, -5, 3.2, '#394560');
      pull(17, -12, 17, -1, 5.2, '#554754');
      c.restore();
    }
    cottage(67, 201, 0.78);
    cottage(103, 206, 0.61);
    cottage(169, 211, 0.5);
    // Lantern, balcony and the bolt of light down the tower.
    c.save();
    c.translate(143, 206);
    wash(
      [
        [-13, 0],
        [-7, -67],
        [7, -67],
        [13, 0],
      ],
      ['#f9e7b9', '#fff1c5', '#f3c98f'],
      { size: 7, angle: -1.43, edge: 0.4 },
    );
    wash(
      [
        [-13, 0],
        [-7, -67],
        [0.4, -67],
        [0.7, 0],
      ],
      ['#415a72', '#687886', '#95918a'],
      { size: 6, angle: 1.49, edge: 0.4 },
    );
    pull(6, -65, 11, -2, 2.6, '#fff7c8', { dry: 1.55 });
    for (const y of [-53, -33, -16]) pull(2, y, 2, y + 5, 2.2, '#304158');
    pull(-1, -11, -1, -0.6, 5.3, '#413e51');
    polygon(c, '#39445a', [
      [-11, -69],
      [11, -69],
      [6, -62],
      [-6, -62],
    ]);
    shape(c, '#35495c', 'M-7 -86H7V-70H-7Z M-10 -85L-1 -94L10 -85Z');
    pull(-1, -94, 9, -85, 2.8, '#bb7055');
    pull(0, -93, 0, -101, 1.1, '#38465a');
    polygon(c, '#ffd17f', [
      [-5, -83],
      [6, -83],
      [6, -75],
      [-5, -75],
    ]);
    pull(-1, -83, -1, -75, 1.1, '#8d674b');
    for (let i = -3; i < 4; i++) pull(4 * i, -77, 4 * i, -70, 0.96, '#374456');
    pull(-13, -77, 13, -77, 1, '#3d4554');
    pull(-13, -69, 13, -69, 3, '#303c50');
    pull(4, -69, 13, -69, 1.4, '#d4945a');
    oval(c, '#fff7cf', 3, -79, 2.2);
    c.restore();
    for (let i = 0; i < 58; i++) {
      const x = r(18, 224),
        y = 198 + x * 0.053 + abs(x - 141) * 0.06 + r(-1, 8);
      pull(x, y, x + r(4, 18), y + r(-1, 3), r(1.1, 4.1), pick(['#7a7a4d', '#8a8b50', '#c4ac62', '#f2ce78']), {
        tip: 0.18,
        dry: 1.62,
      });
    }
    // Broken seams across the cliff make a second, quieter ridge line.
    const rock = G.brush(c, 1185, 1.28);
    for (let i = 0; i < 12; i++) {
      const x = rock.random(16, 194);
      const y = rock.random(252, 311) + 0.055 * x;
      const w = rock.random(3, 21);
      rock.pull(
        x,
        y,
        x + w,
        y - rock.random(-3, 5),
        rock.random(1, 4),
        rock.pick(['#415267', '#273f5b', '#626465', '#867663']),
        { tip: 0.11, dry: 1.3 },
      );
      rock.pull(
        x,
        y,
        x + w * 0.42,
        y + rock.random(7, 20),
        rock.random(1, 4),
        rock.pick(['#405875', '#425467', '#46556c']),
        { tip: 0.16, dry: 1.46 },
      );
    }
    for (let i = 0; i < 17; i++) {
      const x = rock.random(20, 218),
        y = 194 + x * 0.13 + rock.random(5, 24);
      rock.fan(x, y, -0.74, rock.random(3.2, 8.5), 2.6, ['#a79758', '#908452', '#ecbd61', '#596f46'], {
        count: 5,
        spread: 1.7,
        dry: 1.58,
      });
    }
    spindrift(p, 257, 324, 98, 20);
    spindrift(p, 329, 326, 51, 13);
    spindrift(p, 101, 348, 122, 27);
    spindrift(p, 29, 364, 103, 18);
    wash(
      [
        [729, 370],
        [746, 357],
        [773, 358],
        [789, 347],
        [812, 349],
        [821, 341],
        [879, 346],
        [903, 333],
        [933, 317],
        [968, 323],
        [1006, 303],
        [1006, 383],
        [795, 374],
      ],
      ['#586b70', '#354f62'],
      { size: 8, angle: 0.27, grain: 0.11, edge: 2.1 },
    );
    for (let i = 0; i < 60; i++) {
      const x = r(774, 989),
        y = 351 - (x - 784) * 0.12 + r(1, 22);
      pull(x, y, x + r(8, 27), y + r(2, 11), r(1.4, 8), pick(['#344a5b', '#535562', '#667479', '#3a5869']), {
        tip: 0.08,
        dry: 1.6,
      });
    }
    spindrift(p, 784, 374, 114, 22);
    spindrift(p, 927, 383, 172, 39);
  }

  function track(p) {
    const { wash, pull, line: stroke, random: r, pick, fan } = p;
    wash(
      [
        [-52, 405],
        [59, 410],
        [92, 423],
        [195, 422],
        [286, 442],
        [339, 437],
        [386, 446],
        [423, 440],
        [459, 449],
        [536, 444],
        [622, 446],
        [749, 432],
        [830, 425],
        [908, 405],
        [1014, 397],
        [1009, 580],
        [-45, 580],
      ],
      ['#727652', '#a49b59', '#3b523f', '#0e343e'],
      { size: 13, angle: -0.02, edge: 2, grain: 0.14, dry: 1.48 },
    );
    const loam = ['#9d7756', '#dab77b', '#efd295', '#977459', '#644e4b'];
    wash(
      [
        [-39, 455],
        [309, 457],
        [423, 452],
        [571, 450],
        [639, 454],
        [883, 435],
        [994, 444],
        [1018, 496],
        [810, 497],
        [660, 508],
        [542, 505],
        [473, 520],
        [388, 507],
        [263, 534],
        [-41, 549],
      ],
      loam,
      { size: 11, angle: -0.029, grain: 0.1, dry: 1.4, edge: 1.6 },
    );
    for (let i = 0; i < 220; i++) {
      const x = r(-40, 965),
        y = r(454, 508);
      const col = G.mix(
        G.ramp(loam, (y - 447) / 67),
        pick(['#523f42', '#e9e9bc', '#f3ca86', '#739290']),
        r(0.11, 0.68),
      );
      pull(x, y, x + r(2, 58), y - r(-1, 3), r(0.8, 5), col, { dry: 1.8, tip: 0.38 });
    }
    // Broken rock plates and puddles left by the shower.
    wash(
      [
        [287, 491],
        [316, 481],
        [423, 480],
        [452, 474],
        [497, 475],
        [521, 482],
        [675, 478],
        [734, 486],
        [604, 495],
        [427, 498],
      ],
      ['#76696a', '#83a29b', '#dec68d'],
      { size: 5, grain: 0.16, dry: 1.6 },
    );
    for (let i = 0; i < 35; i++) {
      const x = r(341, 637),
        y = r(483, 494);
      pull(
        x,
        y,
        x + r(6, 76),
        y - r(0, 1.7),
        r(0.4, 3),
        pick(['#eef2c1', '#ccc198', '#ffdaa0', '#fff8c5', '#93c1b8']),
        { dry: 1.7, tip: 0.04 },
      );
    }
    for (let i = 0; i < 69; i++) {
      const x = r(34, 937),
        y = r(451, 510),
        w = r(1, 11);
      pull(x - 3, y, x + w * 2, y - 1, w * 0.31, '#76574c', { tip: 0.08, bow: 1.1 });
      pull(x - w * 0.37, y - 1, x + w, y - 2, w * 0.44, pick(['#503f41', '#7b5c50', '#574648', '#615255']), {
        dry: 1.55,
        bow: -1.3,
      });
      pull(x - w * 0.51, y - 0.8 * w * 0.38, x + w * 0.59, y - 0.52 * w, w * 0.19, '#f7ce87', { tip: 0.16 });
    }
    function boulder(x, y, w, h, glint, rock) {
      wash(
        [
          [x, y],
          [x + 0.21 * w, y - h * 0.75],
          [x + 0.45 * w, y - h],
          [x + 0.89 * w, y - h * 0.85],
          [x + w, y],
          [x + w * 0.5, y + h * 0.15],
        ],
        [rock, '#172c34'],
        { size: 8, angle: -0.19, edge: 1.7, grain: 0.12 },
      );
      wash(
        [
          [x + 0.21 * w, y - h * 0.75],
          [x + 0.45 * w, y - h],
          [x + 0.89 * w, y - h * 0.85],
          [x + 0.72 * w, y - h * 0.72],
          [x + 0.48 * w, y - h * 0.65],
          [x + 0.13 * w, y - h * 0.5],
        ],
        [glint, rock],
        { size: 6, angle: -0.17, dry: 1.6 },
      );
      pull(x + 0.19 * w, y - h * 0.77, x + 0.62 * w, y - h * 0.93, 2.3, glint, { dry: 1.6, tip: 0.26 });
      stroke(
        [
          [x + 0.34 * w, y - h * 0.72],
          [x + 0.13 * w, y - h * 0.5],
          [x, y],
        ],
        4,
        glint,
        0.6,
        1.6,
      );
    }
    boulder(774, 446, 108, 28, '#dcb970', '#39464a');
    boulder(825, 454, 149, 45, '#9b915e', '#30434a');
    boulder(666, 450, 48, 11, '#eec575', '#53544d');
    boulder(340, 454, 61, 13, '#ffd08b', '#736349');
    boulder(151, 464, 113, 28, '#dbac66', '#4e4b43');
    boulder(-23, 460, 164, 54, '#987550', '#21363c');
    // The path is bounded by two dark banks of thrift.
    wash(
      [
        [-55, 390],
        [21, 396],
        [39, 412],
        [132, 448],
        [146, 464],
        [199, 452],
        [249, 490],
        [323, 497],
        [334, 510],
        [416, 503],
        [442, 520],
        [641, 516],
        [733, 495],
        [758, 472],
        [814, 459],
        [839, 424],
        [943, 402],
        [1001, 394],
        [1009, 590],
        [-48, 589],
      ],
      ['#616e3f', '#324f40', '#163b3b', '#112538'],
      { size: 16, angle: -0.12, dry: 1.5, edge: 3.2, grain: 0.12 },
    );
    for (let i = 0; i < 116; i++) {
      const x = r(-40, 1003),
        y = 513 - abs(x - 480) ** 2 * 0.00049 + r(3, 58);
      const v = clamp((y - 450) / 95);
      fan(
        x,
        y,
        r(-1.4, -0.58),
        r(10, 39),
        r(2, 9),
        [G.mix('#9e9144', '#173538', v), G.mix('#536344', '#172a32', v), G.mix('#b19650', '#2e5243', v)],
        { count: 7, dry: 1.6, spread: 1.44 },
      );
    }
    boulder(783, 525, 139, 41, '#776a44', '#283539');
    boulder(812, 555, 154, 52, '#485340', '#1f3139');
    boulder(159, 550, 134, 44, '#6e694b', '#1d393e');
    boulder(337, 566, 167, 47, '#686849', '#223435');
    boulder(61, 538, 104, 42, '#796847', '#173237');
  }
  function grassBed(p, index) {
    const { ctx: c, pull, fan, random: r, pick } = p;
    const far = index === 0;
    const reeds = far
      ? ['#a08d43', '#71793e', '#ac9948', '#505d3d']
      : ['#263f32', '#123536', '#315345', '#52633d', '#7b7c3d'];
    const tips = far ? ['#eebe62', '#d2a967', '#9d8e4d'] : ['#b09e51', '#777b43', '#c9a14b', '#627644'];
    const bases = far
      ? [
          [71, 155],
          [822, 149],
        ]
      : index === 1
        ? [
            [107, 205],
            [883, 161],
            [364, 61],
          ]
        : [
            [-7, 124],
            [898, 148],
            [643, 95],
            [241, 79],
          ];
    for (const [x0, width] of bases) {
      for (let i = 0; i < 42; i++) {
        const x = x0 + r(-width, width),
          y = (far ? 445 : 563) - (x - 493) ** 2 * (far ? 0.00016 : 0.00026) + r(-12, 15);
        const weight = clamp(abs(x - 490) / 460);
        const h = r(12, far ? 49 : 91) * (0.4 + 0.78 * weight),
          a = r(-1.78, -0.42);
        fan(x, y, a, h, r(2, far ? 4 : 7.9), reeds, { spread: r(0.2, 1.12), count: 5, dry: 1.6 });
        if (i % 3 === 0) {
          const k = h * r(0.99, 1.53);
          const u = x + cos(a) * k,
            v = y + sin(a) * k;
          const col = pick(tips);
          pull(x, y, u, v, r(1, 2.4), col, { bow: -k * 0.12, dry: 1.22, tip: 0.19 });
          pull(
            u,
            v,
            u + cos(a + 0.33) * k * 0.27,
            v + sin(a + 0.33) * k * 0.27,
            far ? 2.2 : 3.7,
            pick(['#e9b85f', '#ffd980', '#cc9e4d', '#e8bc7a']),
            { tip: 0, dry: 1.86, heel: 0.57, bow: -1 },
          );
        }
      }
    }
    if (far) return;
    const clusters =
      index === 1
        ? [
            [201, 519, 75, 9],
            [906, 517, 110, 9],
            [733, 545, 74, 6],
            [64, 465, 79, 6],
          ]
        : [
            [312, 541, 53, 6],
            [143, 552, 104, 7],
            [830, 530, 64, 9],
            [48, 530, 92, 11],
            [942, 481, 72, 7],
          ];
    for (const [x, y, h, n] of clusters) {
      for (let i = 0; i < n; i++) {
        const d = r(0, TAU),
          k = r(0.51, 1.15) * h;
        const u = x + cos(d) * 0.48 * h,
          v = y - k;
        const col = pick(['#73914b', '#516338', '#9e8b40']);
        pull(x + r(-8, 8), y, u, v, 2, col, { bow: -9, tip: 0.27, dry: 1.24 });
        pull(x, y, u - 19, v + 22, 5, pick(reeds), { bow: -7, tip: 0 });
        const radius = r(2.4, 6.3);
        const pink = i % 4 !== 1;
        const shade = pink ? '#883f4b' : '#875836';
        const petals = pink ? ['#f28871', '#db6459', '#ffb08a'] : ['#ffebae', '#f8e6b7', '#fff5cc'];
        oval(c, shade, u, v + 0.6, radius * 0.92, radius * 0.82);
        for (let j = 0; j < 8; j++) {
          const a = r(-3.25, 0.14);
          pull(u, v + 1, u + radius * cos(a), v + radius * sin(a), radius * 0.62, pick(petals), {
            tip: 0.67,
            dry: 1.76,
          });
        }
        pull(u - 0.89 * radius, v - 2, u, v - radius, 2.1, '#ffe097', { dry: 1.32 });
        oval(c, '#e6a040', u, v, 1.5);
      }
    }
  }

  // Weight moves through a planted left foot and a lifting right heel.
  // The hand, crook and cloth all share one rotating shaft transform.
  const staffLength = 170;
  function reach(x, y, angle, u, v) {
    return [x + u * cos(angle) - v * sin(angle), y + u * sin(angle) + v * cos(angle)];
  }
  function action(f) {
    const t = (f * TAU) / 144;
    const wave = (k, a = 0) => sin(k * t + a);
    const gust = bell(23, 45, 77, 114, f);
    const jolt = bell(32, 49, 53, 67, f);
    const yank = bell(87, 97, 99, 116, f);
    const blow = gust + 0.13 * wave(5, 1) * gust + 0.27 * jolt + 0.07 * wave(3);
    const effort = bell(75, 83, 99, 111, f);
    const hips = [
      582 + 1.6 * wave(2) + key(f, 0, 0, 31, -3, 48, 15, 56, 22, 70, 16, 86, 24, 98, -5, 110, 4, 132, 0),
      350 +
        1.55 * wave(2, 0.8) +
        key(f, 0, 0, 31, 4, 43, -3, 54, 12, 66, 6, 82, 9, 89, 5, 98, 31, 105, 22, 118, -2, 134, 0),
    ];
    const lean =
      -0.055 +
      0.01 * wave(2) +
      key(
        f,
        0,
        0,
        33,
        -0.055,
        51,
        0.21,
        62,
        0.13,
        70,
        0.18,
        80,
        0.065,
        88,
        0.13,
        98,
        -0.099,
        106,
        -0.048,
        123,
        0.02,
        135,
        0,
      );
    const body = (u, v) => reach(...hips, lean, u, v);
    const neck = body(-7, -97);
    const gaze = key(
      f,
      0,
      0.02,
      19,
      0.01,
      33,
      -0.12,
      39,
      -0.17,
      52,
      0.37,
      62,
      0.5,
      73,
      0.43,
      83,
      0.12,
      89,
      0.21,
      99,
      -0.38,
      107,
      -0.23,
      116,
      0.27,
      128,
      0.135,
      142,
      0.02,
    );
    const head = reach(...neck, gaze, -8, -31);
    const hand = [
      498 +
        1.36 * wave(2, -0.6) +
        key(
          f,
          0,
          0,
          32,
          -8,
          38,
          -11,
          46,
          6,
          54,
          46,
          64,
          34,
          72,
          37,
          82,
          49,
          89,
          41,
          97,
          4,
          106,
          -1,
          118,
          12,
          132,
          0,
        ),
      260 +
        bell(39, 51, 91, 99, f) * 25 -
        6 * bell(33, 39, 43, 49, f) +
        1.87 * wave(2, 0.5) +
        key(
          f,
          0,
          0,
          32,
          3,
          41,
          -12,
          47,
          9,
          54,
          39,
          62,
          29,
          71,
          36,
          82,
          38,
          88,
          22,
          97,
          61,
          103,
          28,
          110,
          8,
          124,
          -5,
          136,
          0,
        ),
    ];
    const turn =
      -0.137 +
      0.017 * wave(2, 1) +
      key(
        f,
        0,
        0,
        31,
        -0.068,
        38,
        -0.031,
        44,
        0.006,
        54,
        0.353,
        63,
        0.23,
        71,
        0.296,
        80,
        0.234,
        88,
        0.127,
        97,
        -0.216,
        108,
        -0.101,
        116,
        0.018,
        128,
        0.006,
        138,
        0,
      );
    const grip = (u, v) => reach(...hand, turn, u, v);
    const contact = bell(61, 76, 107, 121, f);
    const pull = bell(86, 95, 98, 108, f);
    const other = at(
      [body(-22, -16)[0] - 44 * gust - 19 * jolt, body(-22, -16)[1] - 38 * gust - 33 * jolt],
      grip(0, -34 + 16 * pull),
      contact,
    );
    const blink =
      bell(10, 12, 13, 15, f) + bell(33, 37, 42, 47, f) + bell(84, 91, 104, 111, f) + bell(125, 127, 128, 130, f);
    const alarm = bell(35, 51, 72, 86, f);
    return {
      f,
      t,
      wave,
      blow,
      gust,
      jolt,
      yank,
      effort,
      hips,
      lean,
      body,
      neck,
      gaze,
      head,
      hand,
      turn,
      grip,
      other,
      contact,
      blink,
      alarm,
    };
  }
  function legs(p, a) {
    const { ctx: c, pull } = p;
    const { body, yank, gust } = a;
    const dark = '#1c2130';
    for (const side of [1, -1]) {
      const front = side < 0;
      const x = front ? 548 : 623;
      const y = 471;
      const lift = front ? 0 : -0.25 * yank;
      const [X, Y] = body(side * 15, -2);
      const [bx, by] = reach(x - 12, y, lift, 12, -36);
      const kx = 0.56 * X + 0.44 * bx - 10 - 16 * yank + (front ? 2 : -7) * gust;
      const ky = 0.46 * Y + 0.54 * by - 6 - 7 * yank;
      const leg = [
        [X - 19, Y - 9],
        [X + 19, Y - 7],
        [kx + 17, ky - 5],
        [kx + 11, ky + 3],
        [kx + 15, ky + 8],
        [bx + 8, by - 4],
        [bx + 6, by + 14],
        [bx - 10, by + 14],
        [bx - 12, by - 5],
        [kx - 12, ky + 11],
        [kx - 15, ky + 6],
        [kx - 11, ky + 1],
      ];
      polygon(c, dark, leg);
      polygon(c, front ? '#41405a' : '#343348', [
        [X - 15, Y - 4],
        [kx + 1, ky - 4],
        [kx - 7, ky + 2],
        [kx + 5, ky + 8],
        [bx - 6, by + 7],
        [bx - 11, by],
        [kx - 13, ky + 5],
      ]);
      pull(kx - 10, ky + 2, bx - 7, by + 15, 3.9, front ? '#977767' : '#574153', { dry: 1.5, tip: 0.14 });
      pull(kx - 13, ky + 3, kx + 7, ky - 3, 2.8, '#191d31', { tip: 0.09 });
      c.save();
      c.translate(x - 12, y);
      c.rotate(lift);
      c.translate(12, 0);
      shape(c, front ? '#ce8440' : '#ab5835', 'M-11 -48 Q0 -45 10 -48L9 -33H-9Z');
      pull(-11, -46, -8, -34, 3.6, '#ffe78a');
      pull(-10, -43, 9, -43, 1.3, '#733834');
      patch(
        c,
        '#422735',
        'M-12 -40 Q0 -37 12 -41 L8 -17 Q13 -9 9 -2 L6 0 H-31 Q-38 -6 -30 -12 L-16 -16 L-10 -23 Z',
        () => {
          shape(
            c,
            front ? '#974335' : '#732e2b',
            'M-14 -42L3 -41 Q-2 -25 3 -18 L-8 -16 L1 -8 L-24 -4 L-39 -9 L-16 -19Z',
          );
          pull(-12, -38, 11, -39, 4.5, '#251f2c');
          pull(-8, -33, -8, -21, 4.1, front ? '#dc693c' : '#a14b30', { dry: 1.34 });
          pull(-31, -10, -18, -14, 5.4, '#ca5936', { dry: 1.26, bow: -1.4 });
          pull(-29, -11, -23, -13, 1.8, '#f6aa62');
          pull(-21, -14, -6, -11, 2.8, '#502531');
          pull(-10, -33, 7, -35, 1.9, '#ce7644', { tip: 0.24 });
        },
      );
      line(c, dark, 3.7, 'M-32 -4Q-28 -1 3 -2L9 -3');
      line(c, '#eeac5a', 1.4, 'M-32 -6Q-33 -10 -29 -12L-17 -15L-9 -22L-11 -38');
      c.restore();
    }
  }
  function cape(p, a) {
    const { ctx: c, pull } = p;
    const { hips, lean, wave, blow, yank } = a;
    c.save();
    c.translate(...hips);
    c.rotate(lean);
    const tail = 67 + 43 * blow + 4 * wave(4) + 19 * yank;
    const tip = 34 - 31 * blow + 3 * wave(4) + 10 * yank;
    const d =
      'M-21 -96 Q-35 -87 -39 -64 L-36 -53 L-39 -31 Q-43 -11 -53 28 L-63 42 Q-17 57 36 44 Q' +
      (tail - 25) +
      ' ' +
      (tip - 4) +
      ' ' +
      tail +
      ' ' +
      tip +
      ' Q' +
      (tail - 21) +
      ' ' +
      (tip - 15) +
      ' 39 -35 L22 -81 Q19 -94 -4 -100Z';
    const coat = shape(c, '#132937', d);
    c.save();
    c.clip(coat);
    shape(c, '#193e4a', 'M-22 -102L11 -91L16 -62L' + (tail - 21) + ' ' + (tip + 1) + 'L11 40L-31 54L-76 40Z');
    shape(
      c,
      '#245665',
      'M-20 -100 L18 -90 L-7 -44 Q-4 -34 13 -23 L3 -23 Q15 19 30 34 L-19 44 L-40 46 L-22 -6 Q-16 -30 -27 -43 Z',
    );
    shape(c, '#3c777a', 'M-44 -92 L-21 -97 L-25 -62 L-16 -42 L-24 -24 L-16 -20 L-29 6 L-43 48 L-64 43Z');
    shape(c, '#182f40', 'M-12 -25 Q23 -32 38 -43 L56 -12 L41 -26 L21 -21L42 32L11 9L5 -24Z');
    shape(
      c,
      '#28505a',
      'M21 -76 Q36 -29 ' + (tail - 3) + ' ' + (tip - 4) + 'L' + (tail - 34) + ' ' + (tip - 9) + 'L45 -14L27 -40Z',
    );
    pull(26, -40, tail - 24, tip - 7, 7, '#315c65', { dry: 1.45, tip: 0.07, bow: 2 });
    pull(-2, -15, 21, 32, 9, '#2c6370', { dry: 1.65, tip: 0.02, bow: 3 });
    pull(-17, -8, -26, 33, 5, '#264857', { dry: 1.74, tip: 0.11 });
    // Thin residues of dry teal and ochre turn with the coat.
    const grit = G.brush(c, 2293);
    const folds = movingBrush(c, 2987, 1.2);
    for (let i = 0; i < 30; i++) {
      const q = grit.random(),
        salt = grit.random(-17, 27);
      const x = mix(-32, 17, q) + q * salt * 0.32;
      const u = x + 21 * (q - 0.38) + q * blow * 12;
      const y = salt + grit.random(5, 25);
      tint(c, grit.random(0.15, 0.33), () => {
        folds.pull(x, salt, u, y, grit.random(0.7, 4.5), grit.pick(['#7ea88e', '#486c70', '#162736']), {
          dry: 1.63,
          tip: 0.1,
        });
      });
    }
    pull(-36, -51, -54, 31, 8, '#68a198', { dry: 1.66, tip: 0.12, bow: -4 });
    pull(-40, -19, -59, 39, 3.5, '#f5b15c', { dry: 1.39 });
    line(c, '#70a09a', 2, 'M-30 -69Q-31 -10 -48 43');
    line(c, '#193a4c', 2, 'M-29 -69Q-28 -10 -46 43');
    line(c, '#0f2739', 7, 'M-50 -34Q2 -22 46 -38');
    line(c, '#6e7a72', 1.6, 'M-50 -37Q-11 -26 17 -33');
    shape(c, '#c9964d', 'M-29 -35L-20 -34L-20 -27L-29 -27Z');
    shape(c, '#593f37', 'M-27 -33H-21V-29H-27Z');
    shape(c, '#153345', 'M-5 -6L14 -17L31 11L11 20Z');
    shape(c, '#285361', 'M-6 -8L14 -19L18 -10L13 -3L0 -1Z');
    pull(-6, -8, 13, -19, 1.9, '#688f88', { dry: 1.12 });
    oval(c, '#d9a350', 7, -7, 1.5);
    for (let i = 0; i < 3; i++) {
      const y = -16 + i * 18;
      oval(c, '#183347', -32 - i * 3, y, 2.45);
      oval(c, '#edc46b', -33 - i * 3, y - 1, 1.65);
    }
    line(
      c,
      '#0b2231',
      4,
      'M-69 37 Q-12 54 31 40 Q' + (tail - 24) + ' ' + (tip - 10) + ' ' + tail + ' ' + (tip - 5),
    );
    line(
      c,
      '#4e746f',
      1.3,
      'M-67 36 Q-12 52 31 38 Q' + (tail - 24) + ' ' + (tip - 12) + ' ' + tail + ' ' + (tip - 7),
    );
    c.restore();
    line(c, '#151f2e', 1.55, coat);
    line(c, '#ffd78a', 1.85, 'M-38 -50L-39 -31Q-43 -11 -53 28L-63 42L-54 44');
    shape(c, '#172837', 'M-3 -84 C30 -104 49 -81 54 -64 Q39 -49 8 -56Z');
    shape(c, '#2a4954', 'M10 -89Q39 -98 50 -68L36 -76L18 -76Z');
    pull(20, -88, 46, -75, 3.6, '#3f6a70', { bow: -5, dry: 1.28 });
    shape(c, '#cd7352', 'M-24 -116L4 -121L11 -92L-20 -88Z');
    c.restore();
  }

  // Two silk ends share a knot. Each wave arrives later at a free tip.
  function scarf(p, a) {
    const { ctx: c, pull } = p;
    const { neck, wave, blow, jolt, t, yank } = a;
    c.save();
    c.translate(...neck);
    for (let k = 1; k >= 0; k--) {
      const length = k ? 107 : 148;
      const top = [],
        base = [],
        border = [];
      const h = k ? 11 : 16;
      let x = 14,
        y = 3;
      for (let j = 0; j <= 60; j++) {
        const q = j / 60;
        const force = clamp(0.96 * blow);
        const phase = 4 * t - 10 * q + 1.6 * k;
        const angle =
          mix(0.26 + q * 1.13 + 0.11 * k, 0.03 + 0.08 * k, force) +
          0.27 * yank -
          0.23 * jolt +
          0.64 * q * sin(phase) +
          0.32 * q * cos(6 * t - 16 * q + k);
        x += (length * cos(angle)) / 61;
        y += (length * sin(angle)) / 61;
        const w = h * (0.87 + 0.12 * cos(phase));
        top.push([x, y]);
        base.push([x - w * sin(angle), y + w * cos(angle)]);
        border.push([x - w * 0.12 * sin(angle), y + w * 0.12 * cos(angle)]);
      }
      polygon(c, k ? '#b8542d' : '#df8329', [...top, ...base.slice().reverse()]);
      polygon(c, k ? '#d7852c' : '#ffc34e', [...top, ...border.slice().reverse()]);
      const lineAt = (q) => top.map((point, i) => at(point, base[i], q));
      tint(c, 0.61, () => {
        line(c, '#fdb737', 1.05, path(lineAt(0.73)));
        line(c, '#f5a235', 2.6, path(lineAt(0.46).slice(9, 37)));
        line(c, '#e58831', 1.8, path(lineAt(0.36).slice(31, 59)));
      });
      const d = path(base);
      line(c, '#9d462d', 1.85, d);
      for (const j of [53, 56, 60]) {
        pull(...top[j], ...base[j], j === 60 ? 3.6 : 1.75, '#ffe293', { dry: 0.94 });
      }
      for (let i = 0; i <= 4; i++) {
        const pt = at(top[60], base[60], i / 4),
          q = at(top[57], base[57], i / 4);
        pull(...pt, ...at(q, pt, 1.9 + 0.3 * sin(i)), 1.85, i % 2 ? '#e5962e' : '#fbc348', {
          tip: 0.15,
          bow: wave(7, i) * 1.8,
        });
      }
    }
    c.restore();
  }
  function collar(p, a) {
    const { ctx: c, pull } = p;
    c.save();
    c.translate(...a.neck);
    c.rotate(a.lean);
    shape(c, '#873c2b', 'M-27 -16Q-18 -10 15 -16Q31 -13 32 4L37 11L18 9Q-16 26 -30 14 L-28 9 Q-36 -3 -27 -16');
    shape(c, '#e68126', 'M-27 -15 Q-2 -6 18 -15L26 -4Q0 18 -30 12L-28 7Q-35 -2 -27 -15');
    shape(c, '#ffc242', 'M-28 -13 Q-19 -6 10 -10L-14 -4L-5 -3L-27 3L-29 -1Z');
    pull(-28, 8, 12, 1, 5, '#ffba35', { dry: 1.4, tip: 0.1, bow: 3 });
    pull(5, -4, 26, -5, 3.8, '#ba5127', { dry: 1.43, tip: 0.13, bow: 2.8 });
    pull(-17, 8, 14, 5, 1.35, '#ffe297', { bow: 1.7, tip: 0.12 });
    pull(-26, -12, -29, 4, 3, '#ffed98', { dry: 1.49, bow: 2 });
    c.restore();
  }

  function portrait(p, a) {
    const { ctx: c, pull } = p;
    const { head, gaze, wave, blow, blink, alarm, effort } = a;
    c.save();
    c.translate(...head);
    c.rotate(gaze);
    const dark = '#341f2c',
      nut = '#633036',
      copper = '#a24b35',
      skin = '#f5af79';
    const swish = wave(4, -2) * 3.3 + blow * 11;
    const up = blow * 19 + wave(3, 1) * 2;
    // Wind on the nape and several locks catching stray light.
    const tip = [50 + swish, 26 - up];
    shape(
      c,
      dark,
      'M-16 -22Q15 -45 31 -10 Q33 15 ' + tip.join(' ') + 'Q33 30 19 25 L29 33 Q16 31 6 19 L4 27 L-7 16Z',
    );
    pull(14, 8, tip[0] + 3, tip[1] - 7, 12, nut, { tip: 0, bow: 8, dry: 1.01 });
    pull(23, 9, tip[0] - 4, tip[1] - 8, 5, copper, { tip: 0.04, bow: 6, dry: 1.13 });
    for (let i = 0; i < 5; i++) {
      const theta = -0.55 + i * 0.14;
      const len = 24 + swish + 7 * sin(i + 4);
      const u = 29 + len * cos(theta),
        v = 8 + len * sin(theta) + 10 - up;
      pull(24, -6 + i * 4, u, v, 2.5 + sin(i), i % 2 ? nut : dark, { tip: 0, bow: 7 + wave(4, i) * 3 });
    }
    // Profile.
    const profile = shape(
      c,
      skin,
      'M-25 -19Q-29 -9 -27 -2L-29 2L-35 7 Q-35 9 -29 10 L-28 16 Q-26 27 -21 27 Q-14 27 -6 23 L5 17 Q23 10 20 -10 Q17 -27 -2 -31Z',
    );
    c.save();
    c.clip(profile);
    shape(c, '#ffd097', 'M-34 -18L-12 -19Q-6 -4 -11 15L-7 19 L-17 23L-28 24L-35 20Z');
    shape(c, '#cb6c52', 'M-35 -12L-4 -22L6 7L-2 14 Q-8 12 -10 -8L-28 -1Z');
    shape(c, '#e0815e', 'M-36 8L-29 6L-25 10L-30 11Z');
    const blush = c.createRadialGradient(-14, 10, 1, -14, 10, 9);
    blush.addColorStop(0, '#ed7152dd');
    blush.addColorStop(1, '#eb665400');
    c.fillStyle = blush;
    c.fillRect(-24, 0, 21, 22);
    for (const [x, y] of [
      [-18, 9],
      [-15, 11],
      [-13, 8],
    ])
      oval(c, '#ab583e', x, y, 0.62);
    c.restore();
    line(c, '#5b2d32', 1.38, 'M-35 7 Q-35 9 -29 10 L-28 16 Q-26 27 -21 27Q-14 27 -6 23');
    line(c, '#ffe6a8', 1.55, 'M-27 -9L-27 -2L-29 2L-34 6');
    const openness = (1 - blink) * (0.82 + 0.23 * alarm);
    const eyeY = 0.75 - 1.15 * alarm;
    if (openness > 0.055) {
      c.save();
      c.translate(-21, eyeY);
      c.scale(1, openness);
      shape(c, '#fff2d8', 'M-4 2Q-3 -7 1 -6Q5 -5 6 2Q0 6 -4 2');
      oval(c, dark, -1, -0.65, 3.08, 5.48);
      oval(c, '#714640', -0.67, 1.94, 1.76, 1.24);
      oval(c, '#fff5cb', 0.05, -3, 1.14);
      line(c, dark, 1.67, 'M-6 -6L-3 -5Q2 -9 6 0');
      c.restore();
    } else {
      line(c, dark, 1.9, 'M-26 3Q-22 0 -15 4');
      pull(-26, 4, -22, 4, 1.2, nut, { tip: 0 });
    }
    const brow = -8 - 4 * alarm + 2 * effort;
    pull(-26, brow + 2 * effort, -15, brow - effort, 1.9, dark, { bow: -1.6, tip: 0.39 });
    if (alarm > 0.065) {
      oval(c, '#704040', -26.75, 16, 1.3 + 1.26 * alarm, 3.3 * alarm, -0.27);
      oval(c, '#f2785d', -26, 16 + 1.6 * alarm, 1.35, 0.89 * alarm);
    } else {
      pull(-28.7, 16, -21.8, 16 + effort * 2, 1.3, '#8c443a', { bow: 1.2 - 2.1 * effort, tip: 0.18 });
    }
    // The fringe lifts ahead of the heavier bob.
    const fly = 3 * blow + 1.4 * wave(4);
    shape(
      c,
      dark,
      'M-31 -12 C-28 -32 -11 -39 4 -37 C21 -37 34 -25 35 -6 L41 5 Q30 3 25 -4 Q29 8 19 16 Q6 25 -3 17 L-4 4 Q-13 3 -18 -16 Q-23 -6 -34 -5 L-28 -12L-36 -10Z',
    );
    shape(
      c,
      nut,
      'M-32 -12Q-24 -30 -10 -33Q14 -43 30 -20Q17 -26 6 -24Q25 -20 28 -6Q7 -19 -5 -16L2 -6L-12 -16L-16 -23Q-22 -14 -32 -12',
    );
    shape(c, copper, 'M-28 -19Q-13 -37 4 -33Q-12 -29 -14 -22L-18 -26L-19 -21Z');
    pull(-31, -16, -1, -35, 4.1, '#ed8b43', { bow: -6, dry: 1.43, tip: 0.1 });
    pull(-27, -18, -17, -27, 2.5, '#ffd27f', { bow: -1.5, tip: 0.14 });
    pull(-10, -27, 10, -27, 5.3, '#974234', { bow: -3.3, dry: 1.41, tip: 0 });
    pull(-10, -23, 5, -3, 5.1, '#7a3032', { bow: 3.1, dry: 1.58, tip: 0.03 });
    pull(-14, -18, -3, 7 + fly, 4.4, dark, { tip: 0.04, bow: 3.2 });
    pull(-20, -20, -34, -7 - fly, 3.1, nut, { tip: 0.02, bow: -3.4 });
    pull(-23, -20, -36, -10 - fly, 1.55, copper, { tip: 0, bow: -4.2 });
    pull(5, -35, 32 + swish, -19 - fly, 2.5, nut, { bow: -5.1, tip: 0 });
    pull(-18, -30, 6, -40 - fly, 1.7, copper, { bow: -5, tip: 0.08 });
    pull(18, -22, 42 + swish, -5 - fly, 4.2, dark, { bow: 4, tip: 0 });
    oval(c, '#d67d54', 4, 7, 4.77, 6.34, 0.46);
    oval(c, '#994740', 4.9, 7.2, 2.3, 3.1, 0.46);
    pull(3, 3, 7, 4, 1.5, '#ffc38b', { bow: -1 });
    oval(c, '#ffd268', 3, 12, 1.86);
    oval(c, '#ffec94', 2.67, 11.65, 0.82);
    // A pair of brass pins.
    pull(4, -10, 14, -16, 1.92, '#dc9741');
    pull(5, -7, 15, -12, 1.7, '#ffdd72');
    c.restore();
  }
  function sleeve(p, a, near) {
    const { ctx: c, pull } = p;
    const shoulder = a.body(near ? 2 : -22, near ? -77 : -73);
    const hand = near ? a.hand : a.other;
    const dx = hand[0] - shoulder[0],
      dy = hand[1] - shoulder[1];
    const L = max(1, hypot(dx, dy)),
      H = sqrt(max(9, 49 * 49 - L * L * 0.25));
    const elbow = [(hand[0] + shoulder[0]) * 0.5 + (dy / L) * H, (hand[1] + shoulder[1]) * 0.5 - (dx / L) * H];
    const roll = atan2(hand[1] - elbow[1], hand[0] - elbow[0]) - PI;
    const ink = '#122533',
      shadow = near ? '#173643' : '#102a35',
      blue = near ? '#2c5a69' : '#1e3f4f';
    function local(end, origin, draw) {
      c.save();
      c.translate(...origin);
      const w = hypot(end[0] - origin[0], end[1] - origin[1]);
      c.rotate(atan2(end[1] - origin[1], end[0] - origin[0]) - PI / 2);
      c.scale(1, w / 49);
      draw();
      c.restore();
    }
    local(elbow, shoulder, () => {
      shape(c, ink, 'M-14 0 Q-14 -16 2 -16 Q19 -16 17 11L16 25 L18 42Q19 61 3 62L-11 57L-13 30Z');
      shape(c, shadow, 'M-13 3Q-10 -18 10 -12 Q18 -10 14 25 L17 43L10 53L-11 44 L-9 31Z');
      shape(c, blue, 'M-9 -4Q5 -23 14 0L7 21L10 30L-2 28L4 44L-10 39L-11 16Z');
      pull(-6, -5, -4, 23, 5.5, near ? '#488286' : '#2b5862', { bow: 2, dry: 1.33, tip: 0.1 });
      pull(-8, 21, 8, 33, 3.4, shadow, { tip: 0, bow: 2.4, dry: 1.34 });
      if (near) {
        pull(0, -11, 12, -5, 2, '#74a193', { bow: -3.46, dry: 1.32 });
        pull(-10, 26, -1, 34, 2.4, '#5a908e', { tip: 0.07, dry: 1.4 });
      }
    });
    local(hand, elbow, () => {
      shape(c, ink, 'M-12 -4 Q-8 -15 2 -14L13 -8L16 4L11 12L12 29L10 39L-11 39L-12 29L-16 21L-12 14Z');
      shape(c, shadow, 'M-10 -1Q-9 -9 2 -12 L13 3L9 9L11 28L-11 28L-13 21L-8 18Z');
      shape(c, blue, 'M-4 -6L7 -2L13 5L6 8L11 26L-3 29L-11 24L0 21L-6 14L2 16Z');
      pull(7, 1, 9, 28, 5.5, near ? '#528b89' : '#285761', { dry: 1.6, tip: 0.22 });
      pull(13, 0, 10, 28, 1.7, near ? '#acb280' : '#58807b', { dry: 1.33, tip: 0.18 });
      pull(-12, 29, 12, 28, 6.1, near ? '#193944' : '#152f38', { dry: 1.17 });
      pull(-10, 32, 10, 31, 3.2, near ? '#658780' : '#335e62');
      pull(-11, 33, 10, 32, 1.4, '#c59c5c', { tip: 0.5 });
      pull(-10, 37, 9, 36, 3.5, '#853f28');
      pull(-1, 37, 10, 36, 3.2, '#ffbb49');
      oval(c, '#d4a057', -4, 28, 2.15);
    });
    return roll;
  }
  function fist(p, a, near, roll) {
    const { ctx: c, pull } = p;
    const pt = near ? a.hand : a.other;
    const turn = near ? a.turn : mix(atan2(sin(roll), cos(roll)), a.turn, a.contact);
    c.save();
    c.translate(...pt);
    c.rotate(turn);
    const dark = '#773b38',
      light = near ? '#ffbe7e' : '#e89969';
    const [x, y] = reach(0, 0, roll - turn, 14, 0);
    pull(1, 0, x, y, 11.2, '#aa4e37', { dry: 0.36 });
    pull(2, -1, x, y - 2, 8.5, light, { dry: 0.33 });
    const open = near ? 0 : bell(28, 41, 63, 75, a.f) + bell(109, 114, 119, 127, a.f) * 0.6;
    if (open > 0) {
      for (let i = 0; i < 4; i++) {
        const x = -5 + 0.6 * i,
          y = -6 + 3.46 * i;
        const tip = [x - open * (i === 1 ? 9 : 6), y + (i - 1.75) * 3 * open];
        line(c, dark, 4.8, path([[x, y], tip]));
        line(c, light, 3.25, path([[x, y], tip]));
      }
      line(
        c,
        dark,
        5.3,
        path([
          [2, -2],
          [1, -5 - open * 7],
        ]),
      );
      line(
        c,
        '#ffcf90',
        3.5,
        path([
          [2, -2],
          [1, -5 - open * 7],
        ]),
      );
    }
    oval(c, dark, 0, 0.65, 8.7, 8.4);
    oval(c, light, 1, -0.06, 7.95, 7.75);
    for (let i = 0; i < 4; i++) {
      const x = -5 + 0.62 * i,
        y = -5 + 3.65 * i;
      oval(c, dark, x, y, 4.1 - i * 0.32, 2.81);
      oval(c, light, x - 0.12, y - 0.74, 3.64 - i * 0.32, 2.14);
      pull(x - 2.3, y - 1.08, x + 0.6, y - 1.9, 1.3, '#ffe6a0', { tip: 0.24 });
    }
    line(c, '#ae4e38', 1.6, 'M-4 -4Q-1 -2 1 -1L4 3');
    oval(c, '#ffe1a1', -0.33, -5.56, 5.56, 2.65, 0.45);
    c.restore();
  }

  const ink = '#302136';
  function path(points) {
    const d = new Path2D();
    d.moveTo(...points[0]);
    for (const pt of points.slice(1)) d.lineTo(...pt);
    return d;
  }
  function crook(p) {
    const { ctx: c, pull } = p;
    const d = 'M0 -10L0 18C0 36 -23 36 -23 21';
    line(c, ink, 8, d);
    line(c, '#8f4934', 5.4, d);
    line(c, '#dc8b45', 2, 'M-1 9L-1 20Q-2 30 -11 30M-22 22Q-22 27 -17 28');
    pull(-26, 20, -20, 20, 4.3, '#dfa249');
    pull(-26, 19, -21, 19, 1.5, '#ffdf89');
    pull(-3, -12, 3, -12, 4.6, '#aa6a35');
    pull(-3, -13, 0, -13, 2.3, '#ffe58e');
    pull(-2, 9, 2, 9, 2.9, '#e5aa48');
  }
  function canopy(c, a) {
    const { f, turn, hand, wave } = a;
    c.save();
    c.translate(...hand);
    c.rotate(turn);
    const rig = movingBrush(c, 764, 0.74);
    rig.pull(0, -staffLength, 0, 13, 4.5, '#2b2433', { dry: 0.45, tip: 1.03, heel: 1 });
    rig.pull(-0.9, -staffLength, -0.9, -10, 1.3, '#eeb069', { dry: 0.48, tip: 1 });
    crook(rig);
    c.translate(0, -staffLength);
    const n = 6,
      length = 181;
    const flip = bell(40, 50, 93, 101, f);
    const follow = bell(46, 55, 59, 68, f) - 0.43 * bell(55, 62, 67, 78, f);
    const ripple = bell(28, 38, 44, 54, f) + 0.48 * bell(91, 96, 101, 110, f);
    const settle = bell(98, 103, 106, 116, f) - 0.5 * bell(105, 113, 116, 123, f);
    const axis = [0, 0];
    // Each flexible rib is an arc of constant length. The incoming edge
    // changes curvature first and a delayed ripple travels to leeward.
    function rib(i, side) {
      const phi = PI * (1 - i / n),
        x = cos(phi),
        z = sin(phi) * side;
      const shift = 3.35 * x + 1.1 * z;
      const reverse = bell(40 + shift, 50 + shift, 93 + shift * 0.72, 101 + shift * 0.72, f);
      const bend =
        0.9 -
        1.92 * reverse -
        0.049 * follow +
        0.132 * settle +
        0.16 * ripple * wave(9, -3 * x + z) +
        reverse * (0.046 * wave(5, x * 3 + z) + 0.019 * cos(i * 7));
      return (u) => {
        const radius = abs(bend) < 0.0001 ? length * u : (length * sin(bend * u)) / bend;
        const h = abs(bend) < 0.0001 ? 0 : (length * (1 - cos(bend * u))) / bend;
        return [radius * x + u ** 3 * (reverse * 8 + ripple * 5), h - 0.105 * radius * z];
      };
    }
    const rows = (side) => Array.from({ length: n + 1 }, (_, i) => rib(i, side));
    const fore = rows(1),
      rear = rows(-1);
    const sample = (count, fn) => Array.from({ length: count + 1 }, (_, i) => fn(i / count));
    const original = [
      ['#ff7750', '#f44528', '#e52f27'],
      ['#ff6a39', '#ff4025', '#ef2923'],
      ['#ff5c31', '#f83423', '#de1b27'],
      ['#ff4728', '#e72127', '#b9182b'],
      ['#ee3025', '#d41b27', '#a7122e'],
      ['#df1e28', '#af1028', '#851328'],
    ];
    const flipped = [
      ['#ff472f', '#ff6941', '#ff451c'],
      ['#e12229', '#ff5935', '#ff3d21'],
      ['#bf172b', '#ff3828', '#f12423'],
      ['#a6102c', '#dc1b2b', '#ed2a28'],
      ['#85132a', '#b9182c', '#da1a2d'],
      ['#6c172c', '#9d122e', '#b1132d'],
    ];
    const inside = ['#9f1831', '#821530', '#af1731', '#98142d', '#681730', '#521b30'];
    function panel(ribs, i, front) {
      const { random, pick } = G.brush(c, 219 + i);
      const p = movingBrush(c, 1011 + i, 0.83);
      const L = ribs[i],
        R = ribs[i + 1];
      const coord = (q, u) => {
        const A = L(u),
          B = R(u);
        const w = sin(PI * q);
        return [
          mix(A[0], B[0], q),
          mix(A[1], B[1], q) - (1 - 2 * flip) * w * u ** 4 * (i === 0 || i === 5 ? 7 : 10),
        ];
      };
      const boundary = [...sample(16, L), ...sample(16, (q) => coord(q, 1)), ...sample(16, (u) => R(1 - u))];
      const contour = path(boundary);
      const color = (j) =>
        front ? G.mix(original[i][j], flipped[i][j], flip) : G.mix('#51192c', inside[i], j * 0.54);
      const A = coord(0.5, 0.1),
        B = coord(0.5, 1);
      const g = c.createLinearGradient(...A, ...B);
      for (let j = 0; j < 3; j++) g.addColorStop(j * 0.5, color(j));
      line(c, color(1), 1.25, contour);
      c.save();
      c.clip(shape(c, g, contour));
      if (!front) {
        for (let k = 0; k < 7; k++) {
          const q = random(0.03, 0.97);
          tint(c, 0.26, () =>
            p.pull(
              ...coord(q, 0.54),
              ...coord(q, 0.99),
              random(0.6, 4.9),
              pick(['#ff7141', '#48203c', '#bb1930']),
              { tip: 0.05, dry: 1.33 },
            ),
          );
        }
        const edge = sample(14, (t) => coord(t, 0.903));
        const hem = sample(14, (t) => coord(1 - t, 0.969));
        tint(c, 0.17, () => polygon(c, '#fd622f', [...edge, ...hem]));
      }
      if (front) {
        // Brush streaks follow the cloth. Their positions are indexed by
        // panel and never redrawn from a changing screen-space bounding box.
        for (let k = 0; k < 32; k++) {
          const q = random(-0.08, 1.09),
            u = random(0.04, 0.98),
            h = random(0.06, 0.35);
          const col = G.mix(
            color(min(2, floor(u * 3))),
            pick(['#ffbd56', '#ffe1a4', '#8b132a', '#8f1c2c']),
            random(0.07, 0.52),
          );
          const v = u + h;
          const start = coord(q, u),
            end = coord(q, v),
            mid = coord(q, u + h * 0.5);
          const dist = max(1, hypot(end[1] - start[1], end[0] - start[0]));
          const bow =
            ((mid[1] - start[1]) * (end[0] - start[0]) - (mid[0] - start[0]) * (end[1] - start[1])) / dist;
          tint(c, 0.31, () => p.pull(...start, ...end, random(0.8, 6.4), col, { bow, dry: 1.45, tip: 0.08 }));
        }
        const shade = G.mix('#a01127', '#650f28', flip);
        const hi = G.mix('#ffbd69', '#ff8240', flip);
        const blade = (side, u, h, w, col, alpha) => {
          const edge = sample(12, (t) => coord(side, u + t * h));
          const inner = sample(12, (t) => coord(side + (side ? -1 : 1) * w * sin(t * PI), u + (1 - t) * h));
          tint(c, alpha, () => polygon(c, col, [...edge, ...inner]));
        };
        blade(1, 0.13, 0.87, 0.098, shade, 0.37);
        blade(0, 0.07, 0.93, 0.13, hi, i < 3 ? 0.34 : 0.17);
        blade(1, 0.75, 0.25, 0.17, shade, 0.41);
        blade(0, 0.61, 0.39, 0.075, hi, 0.36);
        if (i < 4) {
          tint(c, 0.51, () => {
            p.pull(...coord(0.17, 0.3), ...coord(0.21, 0.63), 3.5, hi, { tip: 0.02, dry: 1.47, bow: -1.1 });
            p.pull(...coord(0.29, 0.49), ...coord(0.31, 0.65), 1.8, hi, { tip: 0.08, dry: 1.53 });
          });
        }
      }
      c.restore();
      line(c, front ? '#93122a' : '#57172e', 1.74, path(sample(16, (q) => coord(q, 1))));
      line(
        c,
        front ? (i < 4 ? '#ffbe72' : '#ee8553') : '#df714f',
        front ? 1.87 : 1.13,
        path(sample(16, (q) => coord(q, 0.963))),
      );
      if (front) line(c, '#ffa04d', 0.68, path(sample(16, (q) => coord(q, 0.931))));
    }
    const collar = mix(77, 21, flip);
    function spokes(ribs, front) {
      const start = front ? 0 : 1,
        end = front ? n : n - 1;
      for (let i = start; i <= end; i++) {
        const u = ribs[i](0.485);
        const A = [0, collar];
        rig.pull(...A, ...u, front ? 2.65 : 1.88, front ? '#381e2d' : '#4c1931', {
          dry: 0.41,
          heel: 1,
          tip: 0.62,
        });
        rig.pull(...at(A, u, 0.05), u[0], u[1] - 0.64, 0.9, front ? '#ffbd65' : '#c17649', { dry: 0.67 });
        oval(c, '#462031', ...u, 2.2);
        oval(c, '#ffc869', ...u, 1.22);
      }
    }
    function piping(ribs, front) {
      for (let i = 0; i <= n; i++) {
        const d = path(sample(17, ribs[i]));
        line(c, front ? G.mix('#b21b2d', '#46182c', flip) : '#54172e', front ? 1.32 + flip : 1.66, d);
        if (front) {
          c.save();
          c.translate(1, -0.64);
          line(c, i < 4 ? '#ff9351' : '#e86d47', 0.99, d);
          c.restore();
        }
        const [x, y] = ribs[i](1);
        const [u, v] = ribs[i](0.976);
        const [m, h] = at([u, v], [x, y], 1.71);
        rig.pull(u, v, m, h, 3.5, ink, { dry: 0.5, heel: 0.65, tip: 1 });
        oval(c, '#e49548', m, h, 1.6);
        oval(c, '#ffdd76', m - 0.45, h - 0.6, 0.86);
      }
    }
    for (const i of [0, 5, 1, 4, 2, 3]) panel(rear, i, false);
    piping(rear, false);
    spokes(rear, false);
    rig.pull(0, -20, 0, 125, 4.7, ink, { dry: 0.49, heel: 0.88, tip: 0.96 });
    rig.pull(-1, -18, -1, 125, 1.46, '#efac58', { dry: 0.69 });
    tint(c, 1 - flip, () => spokes(fore, true));
    for (const i of [0, 5, 1, 4, 2, 3]) panel(fore, i, true);
    piping(fore, true);
    tint(c, flip, () => spokes(fore, true));
    if (flip < 1) {
      tint(c, 1 - flip, () => {
        oval(c, ink, ...axis, 8.1, 3.4);
        oval(c, '#cb6c33', -2, -1, 5.6, 1.6);
        rig.pull(-2, -15, -2, -4, 1.4, '#ffdb78');
        oval(c, ink, 0, -19, 2.75);
      });
    }
    if (flip > 0.01)
      tint(c, flip, () => {
        oval(c, ink, ...axis, 5.8, 3.9);
        oval(c, '#f1ab54', -1, -1, 3.4, 1.35);
      });
    rig.pull(0, collar - 1, 0, collar + 12, 9, ink, { dry: 0.5, heel: 1, tip: 0.85 });
    rig.pull(-3, collar + 1, -3, collar + 9, 2.3, '#9c583b');
    rig.pull(-4, collar + 3, 4, collar + 3, 2.5, '#e9a656');
    c.restore();
  }

  function anchorage(p, a) {
    const { ctx: c, pull } = p;
    tint(c, 0.38, () => {
      pull(520, 469, 710 + 29 * a.jolt, 483, 15, '#4a4654', { tip: 0.36, dry: 1.6 });
      pull(542, 469, 735, 479, 8, '#3d3c4b', { tip: 0.21, dry: 1.39 });
      pull(589, 470, 692, 474, 7, '#42384a', { tip: 0.22, dry: 1.42 });
      pull(587, 477, 674, 490, 7, '#473941', { tip: 0.33, dry: 1.35 });
    });
    for (const x of [548, 623]) {
      tint(c, 0.53, () => {
        pull(x - 37, 470, x + 30, 473, 7.4, '#5a4039', { tip: 0.41, heel: 0.45, dry: 1.47 });
        pull(x - 32, 473, x + 16, 473, 3, '#3f2f36', { dry: 1.51 });
      });
      pull(x - 31, 470, x + 9, 471, 3.9, '#251e28', { dry: 0.72 });
    }
  }

  function grass(c, layer, i, a) {
    const { f, t } = a;
    const anchor = [417, 511, 519][i];
    const k =
      sin(3 * t - 2 * i) * 0.043 +
      0.018 * sin(5 * t) +
      bell(18 + i, 39 + i, 71 + i, 107 + i, f) * (0.24 + 0.075 * sin(5 * t - i) + 0.05 * i) +
      0.08 * bell(36, 46, 51, 58, f) -
      0.05 * bell(101, 110, 115, 127, f);
    c.save();
    c.translate(0, anchor);
    c.transform(1, 0, -k, 1 - 0.4 * k, 0, 0);
    c.translate(0, -anchor);
    place(c, layer);
    c.restore();
  }
  function sparkle(c, a) {
    const p = G.brush(c, 755);
    const { random: r } = p;
    for (let i = 0; i < 155; i++) {
      const x = 381 + (r() + r() - 1) * r(142, 365),
        y = r(286, 432);
      const h = r(0.6, 1.65),
        w = r(3, 20);
      const shift = r(0, TAU);
      const k = clamp(a.wave((i % 4) + 3, shift)) ** 3;
      if (k > 0.04) {
        tint(c, k, () => {
          const dx = 3 * a.wave(2, shift);
          oval(c, '#fffcdc', x + dx, y, w * 0.45, h * 0.64);
          if (i % 3 === 0) oval(c, '#fff4ca', x + dx + 2, y, 1, k * 3.4);
        });
      }
    }
  }
  // Foam has a shorter memory than the sea. Spray rises first on the
  // windward rocks and only then arrives on the track.
  function surf(c, a) {
    const { f, t } = a;
    c.save();
    for (const [x, y, w, h, phase] of [
      [97, 348, 94, 26, 0.6],
      [246, 326, 77, 22, -0.21],
      [315, 327, 54, 13, -0.61],
      [788, 376, 82, 29, -1.86],
      [924, 379, 112, 37, -2.29],
    ]) {
      const p = G.brush(c, 311 + x);
      const { random: r } = p;
      const k = 0.7 + 0.55 * bell(12, 29, 43, 78, f);
      for (let i = 0; i < 32; i++) {
        const q = ((2 * t) / TAU + phase + 3 + r(-0.18, 0.16)) % 1;
        const dx = r(-0.5, 0.5) * w,
          dy = r(0.56, 1.25) * h * k * (1.12 - abs(dx / w));
        const z = r(-3, 27);
        const u = x + dx + q * z * (0.88 + k);
        const v = y + r(1, 5) - dy * (4 * q * (1 - q));
        const width = r(0.6, 2.6);
        const bright = r(0.45, 0.95);
        c.globalAlpha = bright * 4 * q * (1 - q);
        oval(c, '#fffbdc', u, v, 1.2 + q * abs(z) * 0.12, width * 0.44, 1.45 * (q - 0.5));
      }
    }
    c.restore();
  }

  function gulls(c, a) {
    const { wave, f } = a;
    for (const [x, y, w, phase] of [
      [232, 169, 1.08, 0],
      [260, 154, 0.74, 1.3],
      [191, 152, 0.57, 0.8],
    ]) {
      const bank = bell(15, 39, 63, 106, f);
      const dx = wave(1, phase) * 12 + bank * 16;
      const dy = wave(2, phase) * 6 - bank * (28 + 11 * phase);
      c.save();
      c.translate(x + dx, y + dy);
      c.scale(w, w);
      c.rotate(0.18 * wave(1, phase + 2) - 0.19 * bank);
      const up = wave(5, phase) * (0.4 + 0.32 * wave(2, phase + 0.63));
      const color = '#4b5963';
      const wing = (sign, h) => {
        const d =
          'M0 1Q' +
          sign * 6 +
          ' ' +
          (h - 6) +
          ' ' +
          sign * 15 +
          ' ' +
          h +
          ' Q' +
          sign * 7 +
          ' ' +
          (h - 3) +
          ' 0 4';
        shape(c, color, d);
      };
      wing(-1, up * 8 - 2);
      wing(1, up * 7 - 4);
      oval(c, color, -0.72, 2.4, 3.42, 1.32);
      oval(c, '#fff4d8', -0.35, 3.25, 2.24, 0.62);
      c.restore();
    }
  }
  function gustMarks(c, a, near) {
    const p = G.brush(c, near ? 739 : 282);
    const { random: r, pick } = p;
    const n = near ? 26 : 67;
    for (let j = 0; j < n; j++) {
      const offset = r(12, 62);
      const q = (a.f - offset) / (near ? r(24, 43) : r(36, 56));
      const x = -95 + 1168 * q;
      const seed = near ? r(351, 521) : r(248, 431);
      const drift = r(38, 185) * (near ? 0.84 : 1.29);
      const phase = r(0, TAU);
      const y = seed - drift * sin(PI * q) - 23 * sin(q * TAU + phase);
      const angle = -0.31 * cos(PI * q) - 0.18 * cos(q * TAU + phase);
      const shade = pick(
        near
          ? ['#ffd788', '#eca653', '#fa9275', '#b7703e', '#fbd48a']
          : ['#ffe3a3', '#fff0b4', '#ffcf72', '#db8252', '#fcbd60'],
      );
      const scale = near ? r(0.87, 1.35) : r(0.42, 0.87);
      const glow = r(0.46, 0.94);
      if (q <= 0 || q >= 1) continue;
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(scale, scale);
      c.globalAlpha *= glow;
      if (j % 4 === 1) {
        const u = cos(phase + q * 17);
        c.rotate(0.83 * u);
        oval(c, shade, 0, 0, 5.2, 1.1 + abs(u) * 1.17);
        oval(c, '#ffefac', -1, -0.5, 2.9, 0.67);
      } else {
        oval(c, '#fffeda', 0, 0, 6 + 0.75 * sin(phase), 0.63);
        oval(c, shade, -4, 0, 1.9, 1.2);
      }
      c.restore();
    }
  }

  function afterRain(p) {
    const c = p.ctx;
    c.save();
    c.translate(0, 22);
    p.shaft(107, -43, 283, 357, 47, '#fff0ba', 0.4, 2.4);
    p.shaft(139, -52, 351, 359, 16, '#fff5c9', 0.29, 2.15);
    p.shaft(166, -49, 416, 365, 57, '#fff6cd', 0.42, 2.25);
    const spot = c.createRadialGradient(361, 0, 1, 361, 0, 128);
    spot.addColorStop(0, '#fff1c07c');
    spot.addColorStop(0.59, '#ffe9b732');
    spot.addColorStop(1, '#ffd98b00');
    c.translate(0, 316);
    c.scale(1, 0.31);
    c.fillStyle = spot;
    c.fillRect(220, -130, 290, 260);
    c.restore();
  }
  function droplets(c, a) {
    // Water releases from the rim twice. Keep its launch point attached to
    // the moving rib until the instant of release.
    const { f } = a;
    for (const start of [40, 94]) {
      if (f < start || f > start + 28) continue;
      const { random: r } = G.brush(c, 111 + start);
      for (let i = 0; i < 34; i++) {
        const phi = r(0, PI);
        const x = cos(phi),
          z = sin(phi);
        const launch = start + 4 + 3 * x + r(-1, 1);
        const dt = f - launch;
        const outward = r(2, 7);
        const rise = r(5, 12);
        const wind = r(2, 4);
        const w = r(0.42, 1.54);
        if (dt < 0 || dt >= 17) continue;
        const pose = action(launch);
        const [u, v] = pose.grip(x * 178, -staffLength + (start === 40 ? 14 : -11) - 18 * z);
        const cx = u + dt * (outward * x + wind);
        const cy = v + dt * (0.49 * dt - rise);
        const taper = bell(0, 2, 7, 17, dt);
        tint(c, taper, () => {
          oval(c, '#e3bf83', cx, cy, w * 1.04, w * 1.75, 0.7 * x);
          oval(c, '#fffde4', cx - 0.25, cy - 0.4, w, w * 1.68, 0.7 * x);
        });
      }
    }
  }

  let layers;
  function paint(c, frame) {
    const f = frame % 144;
    const scale = abs(c.getTransform().a);
    if (!layers || layers.scale !== scale) {
      layers = {
        scale,
        clouds: canvas(scale, sky, 179, -25, 319),
        ocean: canvas(scale, sea, 322, 280, 485),
        glow: G.plate(524, 410, scale, afterRain, 273),
        land: canvas(scale, island, 783, 100, 395),
        track: canvas(scale, track, 31, 345, 556),
        grass: [0, 1, 2].map((i) => canvas(scale, (p) => grassBed(p, i), 354 + i, 291, 552, 78)),
      };
    }
    const a = action(f);
    const cam = -9 * a.gust - 3 * a.jolt + 3 * a.yank + 1.6 * a.wave(1);
    const rise = 1.9 * a.jolt - 3 * a.yank;
    c.save();
    place(c, layers.clouds, 0.1 * cam);
    c.save();
    c.translate(0.48 * cam, 0.45 * rise);
    place(c, layers.ocean);
    const pass = bell(26, 60, 104, 141, f);
    tint(c, 0.67 + 0.33 * pass, () => c.drawImage(layers.glow, 55 * pass, -22, 524, 410));
    sparkle(c, a);
    place(c, layers.land);
    surf(c, a);
    gulls(c, a);
    c.restore();
    c.translate(cam, rise);
    grass(c, layers.grass[0], 0, a);
    place(c, layers.track);
    gustMarks(c, a, false);
    anchorage(movingBrush(c, 262), a);
    legs(movingBrush(c, 35), a);
    scarf(movingBrush(c, 454), a);
    const back = sleeve(movingBrush(c, 175), a, false);
    const raised = a.f >= 41 && a.f <= 115;
    if (!raised) fist(movingBrush(c, 86), a, false, back);
    cape(movingBrush(c, 118), a);
    collar(movingBrush(c, 193), a);
    canopy(c, a);
    droplets(c, a);
    portrait(movingBrush(c, 294), a);
    if (raised) fist(movingBrush(c, 86), a, false, back);
    const front = sleeve(movingBrush(c, 326), a, true);
    fist(movingBrush(c, 381), a, true, front);
    gustMarks(c, a, true);
    c.translate(0.23 * cam, 0.12 * rise);
    grass(c, layers.grass[1], 1, a);
    c.translate(0.21 * cam, 0.1 * rise);
    grass(c, layers.grass[2], 2, a);
    c.restore();
  }
  globalThis.RezicsTransfer = {
    title: 'Squall at Kestrel Point',
    frames: 144,
    hero: 71,
    events: [0, 24, 40, 51, 71, 86, 97, 107, 119],
    paint,
  };
})();
