// SPDX-License-Identifier: AGPL-3.0-only
// A Cat's Paw
(() => {
  'use strict';
  const { create, cycle, sprite } = globalThis.RezicsPixel;
  const W = 240,
    H = 135,
    N = 144,
    tau = Math.PI * 2;
  // The native board is enlarged only when the host requests a frame.
  const page = create(W, H);
  const { rect, poly, line, oval, stamp, glint } = page;
  const { round, sin, cos, min, max, abs } = Math;
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (t) => min(1, max(0, t));
  const mod = (a, m) => ((a % m) + m) % m;
  const ink = '#222039';

  const { sample, grip: anchor } = globalThis.RezicsPixel;

  // Hip, head offset, gripping paw, shaft tilt and exposed length, canopy bow.
  const poses = [
    [0, 99, 94, 0, -27, 119, 74, -5, 54, 23],
    [8, 99, 95, 0, -27, 119, 75, -5, 54, 23],
    [13, 99, 94, 1, -27, 120, 74, -4, 54, 23],
    [18, 99, 95, -2, -27, 118, 75, -7, 54, 21],
    [24, 98, 97, -5, -27, 114, 78, -12, 54, 20],
    [27, 99, 95, -2, -27, 118, 76, 1, 54, 22],
    [30, 101, 94, 3, -27, 125, 79, 20, 53, 16],
    [32, 104, 94, 5, -27, 131, 83, 30, 52, 4],
    [34, 108, 95, 6, -26, 136, 87, 37, 49, -17],
    [36, 114, 95, 5, -25, 141, 89, 42, 47, -22],
    [39, 120, 94, 3, -24, 144, 88, 41, 47, -18],
    [43, 125, 95, 0, -24, 146, 89, 37, 47, -19],
    [46, 126, 97, -1, -24, 146, 90, 34, 47, -18],
    [51, 123, 96, -6, -25, 137, 90, 22, 47, -16],
    [56, 120, 98, -8, -23, 132, 93, 15, 47, -13],
    [58, 119, 99, -8, -23, 132, 94, 15, 47, -12],
    [61, 122, 94, -1, -25, 143, 88, 34, 47, -20],
    [64, 126, 92, 3, -25, 150, 86, 40, 47, -18],
    [67, 128, 95, 2, -25, 150, 88, 38, 47, -18],
    [71, 126, 98, -1, -24, 146, 91, 35, 47, -17],
    [76, 124, 96, -6, -24, 138, 90, 25, 47, -15],
    [81, 120, 99, -9, -23, 131, 93, 14, 47, -10],
    [84, 119, 100, -9, -22, 131, 94, 11, 47, -8],
    [87, 121, 97, -7, -23, 136, 91, 20, 47, -16],
    [89, 119, 97, -7, -23, 133, 91, 17, 47, -12],
    [93, 113, 99, -9, -23, 125, 93, 7, 47, -4],
    [95, 109, 97, -7, -23, 123, 91, 2, 48, 8],
    [98, 101, 93, -4, -25, 117, 81, -3, 52, 25],
    [101, 95, 89, -2, -27, 113, 72, -10, 54, 23],
    [105, 91, 91, 0, -27, 111, 72, -12, 54, 22],
    [109, 89, 99, 2, -24, 111, 80, -6, 54, 23],
    [112, 90, 96, 2, -26, 112, 76, -3, 54, 23],
    [116, 92, 94, 2, -27, 113, 74, -3, 54, 23],
    [121, 95, 93, 1, -27, 115, 73, -5, 54, 23],
    [125, 97, 95, 1, -27, 118, 75, -4, 54, 23],
    [130, 99, 93, 1, -27, 120, 73, -5, 54, 23],
    [134, 99, 95, 0, -27, 119, 75, -5, 54, 23],
    [139, 99, 94, 0, -27, 119, 74, -5, 54, 23],
    [144, 99, 94, 0, -27, 119, 74, -5, 54, 23],
  ];

  // Both soles stay put until they skid or leave the pier. The near foot leads back.
  const steps = [
    [0, 92, 0, 105, 0],
    [25, 92, 0, 105, 0],
    [29, 92, 0, 109, 4],
    [32, 93, 0, 115, 6],
    [35, 97, 0, 123, 5],
    [39, 105, 0, 132, 0],
    [42, 110, 4, 135, 0],
    [46, 113, 0, 136, 0],
    [58, 113, 0, 136, 0],
    [62, 115, 5, 136, 0],
    [65, 119, 7, 137, 0],
    [70, 117, 0, 139, 0],
    [78, 117, 0, 139, 0],
    [82, 111, 0, 135, 0],
    [89, 111, 0, 135, 0],
    [93, 103, 0, 129, 0],
    [96, 97, 1, 122, 0],
    [101, 82, 7, 109, 4],
    [105, 77, 4, 103, 2],
    [108, 78, 0, 100, 0],
    [116, 78, 0, 100, 0],
    [120, 85, 5, 100, 0],
    [124, 92, 0, 100, 0],
    [127, 92, 0, 100, 0],
    [130, 92, 0, 103, 4],
    [134, 92, 0, 105, 0],
    [144, 92, 0, 105, 0],
  ];

  function pose(f) {
    const [, x, y, dx, dy, wrist, py, angle, length, bow] = sample(poses, f).map(round);
    const d = length + round(3 + 2 * clamp(bow / 18) - clamp((-bow - 16) * 0.5));
    const px = wrist + round(2 + clamp((30 - angle) / 23));
    const [, a, u, b, v] = sample(steps, f).map(round);
    const at = anchor(px, py, (angle * tau) / 360);
    const top = (across, below) => at(d - below, across);
    const stride = sample(
      [
        [0, 0],
        [29, 0],
        [39, 7],
        [58, 7],
        [67, 9],
        [71, 10],
        [89, 10],
        [96, 3],
        [101, 0],
        [144, 0],
      ],
      f,
    )[1];
    return {
      f,
      x,
      y,
      hx: x + dx,
      hy: y + dy,
      px,
      py,
      at,
      d,
      bow,
      top,
      a,
      u: 115 - u,
      b: b + round(stride),
      v: 114 - v,
    };
  }

  const path = (pts, color, size = 1) => {
    for (let i = 1; i < pts.length; i++) line(...pts[i - 1], ...pts[i], color, size);
  };

  // Hold a fixed grain pattern on masonry, cloud banks and distant water.
  function grain(seed) {
    return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 8) / 16777216;
  }

  function daylight() {
    const bands = ['#5774a2', '#779bc0', '#8ebad2', '#a3d0db', '#c4e3dd', '#e9efda', '#ffebc8', '#ffcca3'];
    rect(0, 0, W, H, bands[0]);
    for (let i = 1; i < bands.length; i++) {
      const y = [0, 10, 23, 37, 49, 59, 65, 74][i];
      rect(0, y, W, H - y, bands[i]);
      if (i % 2 === 0) page.dither(0, y - 2, W, 2, bands[i], 0.25);
      for (let x = -3; x < W; x += 13) {
        const rise = round(2 * sin(x * 0.05 + i * 2));
        rect(x, y + min(0, rise), 14, abs(rise), rise < 0 ? bands[i] : bands[i - 1]);
      }
    }

    // The squall leaves an opening above the breakwater.
    const c0 = '#697ea7',
      c1 = '#849fc0',
      c2 = '#b3cad6',
      c3 = '#d2e1dc';
    const rose = '#fbd8bf',
      pearl = '#fff3d6';
    const shelf = (x, y, w, h, color) => {
      oval(x - w * 0.25, y, w * 0.36, h * 0.66, color);
      oval(x + w * 0.09, y - h * 0.38, w * 0.28, h, color);
      oval(x + w * 0.34, y + h * 0.06, w * 0.25, h * 0.56, color);
      rect(x - w * 0.71, y + round(h * 0.42), w * 1.42, 1, color);
    };
    shelf(-1, 46, 71, 11, c3);
    shelf(50, 51, 25, 4, c3);
    shelf(6, 47, 43, 9, c2);
    shelf(15, 52, 31, 5, c2);
    shelf(64, 55, 21, 2, pearl);
    shelf(201, 50, 49, 8, c3);
    shelf(240, 43, 55, 17, c3);
    shelf(228, 49, 61, 10, c2);
    shelf(240, 48, 32, 12, c1);
    shelf(163, 56, 38, 4, c3);
    rect(152, 59, 66, 1, c2);
    shelf(202, 59, 56, 4, pearl);
    shelf(226, 57, 38, 5, c3);
    shelf(182, 64, 48, 3, rose);

    // High dark clouds carry a thin silver edge along the lee side.
    shelf(10, 20, 90, 16, c2);
    shelf(24, 18, 77, 16, c1);
    shelf(66, 17, 47, 6, c1);
    shelf(3, 12, 96, 19, c0);
    shelf(-2, 17, 48, 13, '#526b97');
    shelf(9, 8, 58, 9, '#526b97');
    rect(0, 0, 71, 16, c0);
    shelf(65, 6, 77, 9, c0);
    shelf(146, 4, 113, 10, c1);
    shelf(219, 12, 83, 17, c2);
    shelf(228, 9, 88, 17, c1);
    shelf(217, 2, 90, 17, c0);
    rect(191, 0, 49, 9, c0);
    shelf(243, 0, 62, 20, '#526b97');
    rect(48, 26, 23, 1, c2);
    rect(56, 25, 19, 1, c2);
    rect(198, 29, 31, 1, c2);
    rect(185, 30, 11, 1, c2);
    rect(42, 31, 14, 1, c3);
    rect(45, 30, 17, 1, c3);
    rect(28, 13, 22, 1, '#526b97');
    const rnd = grain(604);
    for (let i = 0; i < 35; i++) {
      const x = rnd() * W,
        y = round(34 + rnd() * 30);
      const w = 3 + round(rnd() * 18);
      const col = y < 44 ? c2 : y < 55 ? c3 : pearl;
      rect(x, y, w, 1, col);
      if (w > 13) rect(x + 6, y - 1, w - 10, 1, col);
    }

    oval(74, 73, 15, 15, '#ffebc8');
    oval(74, 73, 10, 10, '#fff8df');
    rect(57, 67, 22, 1, pearl);
    rect(76, 74, 20, 1, pearl);
    rect(67, 71, 7, 1, '#ffebc8');
    rect(0, 78, W, 2, pearl);
    rect(54, 63, 11, 1, pearl);
    rect(57, 64, 14, 1, pearl);
    rect(65, 75, 23, 1, '#ffe4b9');
    poly(
      [
        0, 66, 22, 68, 35, 72, 53, 71, 66, 76, 89, 77, 104, 74, 122, 74, 136, 71, 163, 70, 177, 68, 190, 70, 215,
        65, 240, 66, 240, 82, 0, 82,
      ],
      '#b4bcc5',
    );
    poly([127, 81, 144, 77, 152, 77, 158, 75, 165, 76, 187, 72, 201, 74, 230, 65, 240, 62, 240, 81], '#91a8bb');
    poly([165, 81, 182, 78, 197, 79, 221, 75, 235, 67, 240, 68, 240, 83], '#68879f');
    const town = ['#8195a7', '#d2c3b5', '#b5b0b3', '#f3d8b7'];
    for (let i = 0; i < 20; i++) {
      const x = round(194 + rnd() * 49),
        y = round(77 - max(0, x - 205) * 0.22 + rnd() * 2);
      const h = 2 + round(rnd() * 3);
      rect(x, y - h, 5, h, town[i % 4]);
      rect(x - 1, y - h - 1, 7, 1, '#68849c');
      if (i % 3 === 1) rect(x + 3, y - h + 1, 1, 1, pearl);
    }
    poly([170, 82, 191, 81, 206, 78, 211, 78, 218, 76, 230, 76, 235, 73, 240, 72, 240, 84, 170, 84], '#56788e');
    rect(0, 81, W, 1, '#e4e8d7');
  }

  function pine(x, y, h) {
    const c = '#37506a';
    line(x, y - h, x - 1, y, c);
    for (let i = 2; i < h; i += 2) {
      const w = round(i * 0.18);
      line(x - w, y - h + i, x, y - h + i - 2, c);
      line(x + 1 + w, y - h + i, x, y - h + i - 2, c);
      line(x - w, y - h + i, x + w, y - h + i, c);
    }
  }
  function cottage(x, y, w) {
    rect(x, y - 7, w, 7, '#d2b4a2');
    rect(x, y - 7, 4, 7, '#8d8392');
    poly([x - 2, y - 6, x + 3, y - 12, x + w - 3, y - 12, x + w + 2, y - 6], '#6e516a');
    rect(x + 3, y - 11, w - 5, 2, '#a55d62');
    rect(x + 3, y - 13, 2, 3, '#674b61');
    rect(x + 2, y - 5, 2, 4, '#4d4e68');
    for (let i = 6; i < w - 1; i += 4) {
      rect(x + i, y - 5, 2, 3, '#655266');
      rect(x + i, y - 5, 1, 2, '#ffe09e');
    }
  }
  function beacon() {
    const trim = '#3e4768',
      shade = '#776e90',
      warm = '#eab998',
      white = '#fff1cc';
    const russet = '#92415d',
      bright = '#df6351';
    for (const [x, y, h] of [
      [1, 66, 25],
      [7, 69, 14],
      [12, 67, 20],
      [15, 66, 16],
      [44, 71, 17],
      [47, 71, 12],
      [51, 73, 11],
    ])
      pine(x, y, h);
    cottage(10, 72, 18);
    cottage(39, 74, 13);
    poly([27, 73, 30, 45, 39, 45, 42, 73], trim);
    poly([28, 72, 31, 46, 38, 46, 41, 72], white);
    poly([28, 72, 31, 46, 34, 46, 33, 72], shade);
    poly([32, 72, 33, 46, 35, 46, 35, 72], warm);
    rect(29, 54, 10, 6, bright);
    rect(28, 57, 1, 3, trim);
    rect(29, 54, 5, 6, russet);
    rect(32, 54, 2, 6, '#bd6060');
    rect(31, 48, 7, 1, shade);
    rect(31, 49, 6, 1, warm);
    rect(36, 49, 2, 1, white);
    rect(35, 51, 2, 2, trim);
    rect(35, 62, 2, 3, trim);
    rect(35, 68, 3, 5, trim);
    rect(36, 68, 2, 5, russet);
    rect(30, 38, 9, 9, trim);
    rect(31, 38, 7, 6, '#f8a15d');
    rect(33, 38, 4, 6, '#ffd17e');
    rect(34, 39, 3, 4, '#fffacb');
    rect(32, 39, 1, 5, russet);
    for (let i = 27; i <= 41; i += 2) rect(i, 43, 1, 4, trim);
    rect(27, 43, 15, 1, trim);
    rect(28, 43, 11, 1, '#786676');
    rect(26, 46, 17, 1, trim);
    rect(28, 47, 13, 1, trim);
    rect(34, 27, 1, 8, trim);
    poly([28, 38, 34, 31, 35, 31, 41, 38], trim);
    poly([30, 37, 34, 32, 35, 32, 40, 37], russet);
    poly([34, 37, 35, 33, 39, 37], bright);
    rect(28, 37, 13, 1, trim);
    rect(35, 46, 7, 1, '#a89791');
    rect(0, 72, 46, 5, '#4a596b');
    poly([0, 66, 10, 67, 13, 70, 29, 70, 36, 72, 46, 71, 52, 73, 58, 79, 68, 80, 71, 84, 0, 84], '#476774');
    poly([0, 70, 16, 72, 25, 75, 43, 74, 51, 76, 54, 80, 65, 82, 70, 85, 0, 86], '#35435e');
    const rnd = grain(358);
    for (let i = 0; i < 64; i++) {
      const x = round(rnd() * 59),
        y = round(70 + 0.18 * x + rnd() * 6);
      const n = round(2 + rnd() * 5);
      const c = y < 74 + 0.18 * x ? '#577f82' : '#475975';
      rect(x, y, n, 2, c);
      rect(x + 1, y - 1, n - 1, 1, i % 3 ? c : '#789095');
    }
    for (let x = 1; x < 56; x += 4) {
      const y = 69 + round(x * 0.105);
      rect(x, y, 1, 3, trim);
      rect(x, y, 4, 1, '#977c7c');
    }
  }

  function channel() {
    const inks = ['#91c9c2', '#5bacb4', '#4494a8', '#3b7496', '#34517d'];
    for (let i = 0; i < 5; i++) rect(0, 82 + 5 * i, W, 6, inks[i]);
    const rnd = grain(351);
    for (let i = 0; i < 230; i++) {
      const y = 83 + round(rnd() * 21),
        x = round(rnd() * W);
      const b = (y - 82) / 5;
      rect(x, y, 2 + rnd() * 12, 1, inks[max(0, min(4, Math.floor(b + (rnd() - 0.5) * 2)))]);
    }
    for (let y = 82; y < 106; y++) {
      rect(0, y, round(69 - (y - 82) * 2.6 + rnd() * 7), 1, y % 4 === 1 ? '#466b84' : '#395775');
      rect(204 + (y - 82) * 2 + rnd() * 21, y, 46, 1, '#4d788a');
      const spread = 5 + (y - 82) * 0.2;
      const x = 74 + (rnd() - 0.5) * spread * 2;
      rect(x - spread, y, rnd() * spread * 2.7, 1, y % 4 === 3 ? '#e2c2a5' : '#bfcaba');
      if (y % 4 !== 1) rect(31 + rnd() * 4, y, 1 + rnd() * 4, 1, y % 3 === 1 ? '#ffb277' : '#b87e75');
    }
  }

  function quay() {
    const groove = '#263450',
      slate = '#445879',
      shine = '#68819c';
    const rnd = grain(975);
    rect(0, 105, W, 30, slate);
    rect(0, 105, W, 1, groove);
    rect(0, 106, W, 1, '#83a7b0');
    for (const [y, h, w] of [
      [107, 4, 28],
      [112, 6, 40],
      [119, 9, 56],
      [129, 9, 77],
    ]) {
      rect(0, y + h - 1, W, 1, groove);
      for (let x = -round(rnd() * w); x < W; x += w) {
        const split = round((x - 120) * 0.007 * h);
        line(x, y - 1, x + split, y + h - 1, groove);
        line(x + 1, y, x + split + 1, y + h - 2, shine);
        rect(x + 2, y, w - 4, 1, shine);
        for (let i = 0; i < 4; i++) {
          const px = round(x + 2 + rnd() * (w - 8)),
            py = round(y + 1 + rnd() * (h - 3));
          rect(px, py, 2 + rnd() * 4, 1, i % 2 ? slate : '#384d6e');
        }
      }
    }
    const puddle = (x, y, w, h) => {
      oval(x, y, w, h, '#6892aa');
      oval(x - w * 0.2, y - 1, w * 0.7, h - 1, '#8eb9c3');
      rect(x - w, y, w * 0.6, 1, '#b6d3cf');
      rect(x + w * 0.3, y + h, w * 0.25, 1, '#7488a2');
      rect(x - w * 0.5, y + h, w * 0.6, 1, '#94b6c0');
      rect(x + w * 0.77, y - 1, w * 0.35, 1, '#6892aa');
    };
    puddle(68, 116, 26, 2);
    puddle(189, 114, 28, 2);
    puddle(107, 123, 61, 6);
    puddle(65, 127, 24, 3);
    puddle(154, 126, 28, 3);
    puddle(93, 132, 40, 3);
    puddle(209, 132, 44, 3);
    puddle(12, 124, 22, 4);
    for (let i = 0; i < 75; i++) {
      const x = rnd() * W,
        y = 109 + rnd() * 26;
      const color = cycle(['#64839d', '#85a7b6', '#40597a', '#b8d2ce'], i);
      rect(x, y, 1 + rnd() * 8, 1, color);
    }
  }

  function moorings() {
    const dark = '#222e49',
      side = '#4b506b',
      shine = '#94717a',
      rim = '#c18d79',
      rope = '#af7652';
    function hawser(x, y, u, v, sag) {
      let prev = [x, y];
      for (let i = x + 1; i <= u; i++) {
        const t = (i - x) / (u - x);
        const next = [i, round(mix(y, v, t) + sag * 4 * t * (1 - t))];
        line(...prev, ...next, dark, 3);
        prev = next;
      }
      for (let i = x; i <= u; i++) {
        const t = (i - x) / (u - x);
        rect(i, mix(y, v, t) + sag * 4 * t * (1 - t) - 1, 1, 1, i % 4 === 1 ? shine : rim);
      }
    }
    function bollard(x, y, r) {
      oval(x, 109, r + 7, 1, dark);
      rect(x - r, y, 2 * r + 1, 109 - y, dark);
      rect(x + 1, y, r - 1, 108 - y, side);
      rect(x + r - 2, y, 2, 107 - y, shine);
      rect(x - r - 2, y - 2, 2 * r + 5, 5, dark);
      rect(x - r - 1, y - 1, 2 * r + 3, 2, side);
      rect(x - r, y - 3, 2 * r + 1, 2, shine);
      rect(x + 1, y - 3, r, 1, '#cfa895');
      rect(x + r - 1, y, 2, 1, rim);
      for (let j = 0; j < 3; j++) {
        line(x - r - 1, y + 5 + 2 * j, x + r + 1, y + 4 + 2 * j, dark, 2);
        line(x - r, y + 4 + 2 * j, x + r + 1, y + 3 + 2 * j, rope);
        line(x + r - 3, y + 3 + 2 * j, x + r, y + 3 + 2 * j, '#e1b679');
      }
      rect(x - r - 1, 106, 2 * r + 3, 3, dark);
      rect(x - r + 2, 106, 2 * r, 1, side);
    }
    hawser(-9, 81, 19, 90, 5);
    hawser(19, 90, 53, 100, 5);
    hawser(53, 100, 79, 106, 3);
    hawser(183, 106, 220, 93, 4);
    hawser(220, 93, 252, 83, 6);
    bollard(53, 94, 3);
    bollard(19, 84, 6);
    bollard(220, 87, 6);
  }

  const still = create(W, H);
  daylight();
  channel();
  beacon();
  quay();
  moorings();
  page.present(still.ctx);
  function harbor(f) {
    still.present(page.ctx);
    distant(f);
    squall(f);
  }

  const brass = '#f0a446',
    gold = '#ffdc83',
    pearl = '#fff4cf';
  function shaft({ at, d, bow }) {
    const seat = d - 58;
    const hook = [at(seat + 10), at(seat - 5), at(seat - 7, 2), at(seat - 7, 5), at(seat - 5, 7), at(seat - 3, 7)];
    line(...at(seat), ...at(d + 3), ink, 3);
    line(...at(seat), ...at(d + 3), '#9da4b2');
    path(hook, ink, 5);
    path(hook, '#ad5239', 3);
    path(hook, brass);
    rect(...at(seat - 3, 7), 1, 1, pearl);
    line(...at(seat + 10, -2), ...at(seat + 10, 2), ink, 3);
    line(...at(seat + 10, -2), ...at(seat + 10, 2), gold);
    const runner = d - round(20 + 10 * clamp((bow + 6) / 22));
    line(...at(runner - 2), ...at(runner + 1), ink, 5);
    line(...at(runner - 2), ...at(runner + 1), '#808798', 3);
    line(...at(runner, 1), ...at(runner + 1, 1), pearl);
  }

  // One family of curved gores passes through dead centre when the ribs snap.
  // Keep the ferrule, the stretchers, the runner and both paws in shaft space.
  function canopy({ top, d, bow, at, f }) {
    const seams = [-46, -32, -12, 12, 32, 46];
    const sign = bow < 0 ? -1 : 1;
    const fade = min(1, abs(bow) / 12);
    const spread = 1 + (1 - fade) * 0.09;
    const runner = at(d - round(20 + 10 * clamp((bow + 6) / 22)));
    const twitch = f < 22 || f > 103 ? 0 : sin((f * tau) / 6);
    const hem = (x) => bow + sign * (1 - abs(x) / 46) * fade + twitch * (x / 46) ** 3;
    const rib = (x, t) => top(x * spread * sin((t * tau) / 4), hem(x) * (1 - cos((t * tau) / 4)));
    const scallop = (a, b, t, shift = 0) => {
      const x = mix(a, b, t);
      return top(x * spread, hem(x) - sign * (shift + sin((t * tau) / 2) * min(4, (b - a) * 0.19)) * fade);
    };
    const ribs = seams.map((x) => Array.from({ length: 13 }, (_, j) => rib(x, j / 12)));
    const struts = () => {
      for (const x of [-32, -12, 12, 32]) {
        const u = rib(x, 0.57),
          v = top(x * 0.28, bow > 0 ? 26 : 11);
        path([runner, v, u], ink);
        rect(...u, 2, 2, ink);
        rect(...u, 1, 1, gold);
      }
    };
    if (bow > 0) struts();
    const border = '#55203b',
      deep = '#871e40',
      light = '#ff9a75';
    const tones =
      bow > 0
        ? ['#e73941', '#fe5646', '#f1383d', '#cc253c', '#9c2041']
        : ['#b82a47', '#e5333e', '#d32a45', '#af2042', '#932041'];
    const lip =
      bow > 0
        ? ['#ff9d6c', '#ffba84', '#ff9770', '#ef6552', '#dd4544']
        : ['#ff735a', '#fd8d6d', '#ff875d', '#e95e51', '#d93e4a'];
    // Hems, with the far side of the open bowl visible above the foreground folds.
    if (bow < 0) {
      const back = [
        top(-46 * spread, bow),
        top(-32, bow - 3 * fade),
        top(-11, bow - 5 * fade),
        top(11, bow - 5 * fade),
        top(32, bow - 3 * fade),
        top(46 * spread, bow),
        top(0, bow + 9 * fade),
      ];
      poly(back.flat(), deep);
      path(back.slice(0, 6), border);
      for (const x of [-32, -11, 11, 32]) {
        const p = top(x, bow - (abs(x) === 32 ? 3 : 5) * fade);
        line(...p, ...top(0, 0), border);
        oval(...p, 1, 1, ink);
        rect(...p, 1, 1, gold);
      }
    }
    for (let i = 0; i < 5; i++) {
      const a = seams[i],
        b = seams[i + 1];
      const rim = Array.from({ length: 9 }, (_, j) => scallop(a, b, j / 8));
      const tape = Array.from({ length: 9 }, (_, j) => scallop(a, b, j / 8, 1.7));
      poly([...ribs[i], ...rim, ...ribs[i + 1].slice().reverse()].flat(), tones[i]);
      poly([...rim, ...tape.slice().reverse()].flat(), lip[i]);
      path(rim, border);
      if (fade > 0.6) {
        const fold = [rib(b, 0.24), rib(b, 0.56), rib(b, 0.9), rib(b - 2, 0.79), rib(b - 2, 0.51)];
        poly(fold.flat(), i < 2 ? '#ee393d' : i < 4 ? '#ac1e3e' : '#842640');
      }
    }
    if (abs(bow) > 12) {
      // Reflected harbour light skims two folds of the wet cloth.
      const shine = [
        rib(-28, 0.38),
        rib(-26, 0.28),
        rib(-17, 0.17),
        rib(-16, 0.19),
        rib(-22, 0.28),
        rib(-24, 0.37),
      ];
      poly(shine.flat(), light);
      path([rib(-28, 0.39), rib(-27, 0.33)], '#ffcb88');
      path([rib(-9, 0.26), rib(-7, 0.17), rib(-3, 0.11)], '#ff8260');
      path([rib(-30, 0.49), rib(-30, 0.56)], '#ff8060');
    }
    ribs.forEach((curve, i) => {
      path(curve, i === 0 || i === 5 ? border : bow < 0 ? '#68233e' : i < 3 ? '#c0263e' : '#a7213d');
      const [x, y] = curve[12];
      oval(x, y, 1, 1, ink);
      rect(x, y, 1, 1, gold);
    });
    if (bow < 0) struts();
    if (bow > 0) {
      oval(...top(0, -1), 3, 1, border);
      rect(...top(-2, -1), 3, 1, gold);
      oval(...at(d + 4), 1, 1, ink);
      rect(...at(d + 4), 1, 1, pearl);
    } else {
      oval(...top(0, 0), 2, 1, ink);
      rect(...top(-1, 0), 2, 1, brass);
    }
  }

  const snow = '#fff5d9',
    fur = '#efd1ae',
    lilac = '#b68c92';
  const ginger = '#ee834b',
    marmalade = '#ffb25b',
    rust = '#bb523c';
  const coal = '#3f3752',
    pink = '#ed8279',
    blue = '#305170',
    teal = '#22848c';
  const yellow = '#ffc331',
    lemon = '#ffe97c',
    ochre = '#df7727',
    amber = '#f29c29';
  const paw = sprite([
    '..kkkkk..',
    '.kwwwwwk.',
    'kwwwwwsfk',
    'kffwwwwfk',
    'krffwwsfk',
    '.krfffsrk',
    '..krrrkk.',
    '...kkk...',
  ]);
  const boot = sprite([
    '..kkkkkkkkk....',
    '.kaaaaaaaack...',
    '.kllllllllsk...',
    '..kbbbbbbk.....',
    '..kbgtbbbck....',
    '..kbtbbbcckkk..',
    '..kbtbbbccwwck.',
    '..kbbbbbbbbbck.',
    '.kcccccccccccck',
    '.kssssssssssssk',
    '.kkkkkkkkkkkkkk',
  ]);
  const pawColors = { k: ink, w: snow, f: fur, r: lilac, s: '#d6a890' };
  const bootColors = {
    k: ink,
    a: ochre,
    l: lemon,
    s: rust,
    b: teal,
    g: '#91e3d8',
    t: '#4cbfb3',
    c: blue,
    w: pearl,
  };

  function expression(f) {
    if ((f >= 9 && f < 12) || (f >= 108 && f < 114) || (f >= 128 && f < 130)) return 'blink';
    if ((f >= 22 && f < 29) || (f >= 52 && f < 60) || (f >= 79 && f < 96)) return 'squeeze';
    if ((f >= 29 && f < 46) || (f >= 60 && f < 69) || (f >= 96 && f < 108)) return 'gasp';
    if (f >= 46 && f < 79) return 'pull';
    if ((f >= 16 && f < 22) || (f >= 114 && f < 121)) return 'look';
    if (f >= 121 && f < 135) return 'smile';
    return 'calm';
  }
  function head({ hx: x, hy: y, f }) {
    const mood = expression(f);
    const points = (cells) => cells.map((v, i) => v + (i % 2 ? y : x));
    const fill = (cells, ink) => poly(points(cells), ink);
    const box = (a, b, w, h, c) => rect(x + a, y + b, w, h, c);
    const stroke = (a, b, u, v, c = ink, w = 1) => line(x + a, y + b, x + u, y + v, c, w);
    const flat = mood === 'squeeze' || (f >= 108 && f <= 111);
    const fold = flat ? 4 : mood === 'pull' ? 2 : 0;
    const twitch = f >= 135 && f <= 139 ? cycle([0, 1, 3, 1, 0], f - 135) : 0;
    // Ears fold away from the cloth before each pull.
    const a = -19 + fold + twitch,
      b = -19 + fold + (f >= 97 && f <= 106 ? 2 : 0);
    fill(
      [-15, -2, -15 - fold, a + 1, -13 - fold, a, -4, -12, 4, -12, 11 + fold, b, 13 + fold, b + 1, 14, -2],
      ink,
    );
    fill([-13, -5, -14 - fold, a + 2, -12 - fold, a + 2, -4, -10], marmalade);
    fill([-12, -5, -12 - fold, a + 4, -6, -9], rust);
    fill([-12, -7, -12 - fold, a + 5, -8, -10], pink);
    fill([4, -10, 11 + fold, b + 2, 12 + fold, b + 2, 13, -4], coal);
    fill([6, -9, 11 + fold, b + 4, 12, -5], pink);
    const cheek = [
      -15, -5, -11, -10, -6, -12, 5, -12, 12, -9, 15, -5, 16, 0, 18, 2, 16, 3, 17, 5, 14, 6, 12, 9, 7, 12, -6, 12,
      -12, 10, -15, 7, -18, 6, -16, 4, -18, 2, -15, 0,
    ];
    fill(cheek, ink);
    fill(
      [
        -14, -4, -10, -9, -6, -11, 5, -11, 11, -8, 14, -5, 15, 0, 16, 2, 14, 2, 15, 4, 13, 5, 11, 8, 6, 10, 4, 11,
        -5, 11, -11, 9, -14, 6, -16, 6, -14, 4, -16, 3, -14, 1,
      ],
      fur,
    );
    fill(
      [
        -13, -5, -6, -9, 6, -9, 11, -7, 14, -4, 14, 0, 15, 1, 13, 2, 15, 4, 12, 5, 10, 8, 5, 9, -5, 9, -10, 8, -13,
        5, -14, 2, -13, 0,
      ],
      snow,
    );
    // A two-tone cap, blaze and three tabby bars.
    fill([-14, -3, -13, -8, -7, -11, 0, -11, 2, -9, 1, -6, -3, -3, -6, 0, -9, 1, -12, 3, -14, 2], ginger);
    fill([-13, -5, -10, -9, -6, -11, 0, -11, 1, -8, -3, -6, -9, -4], marmalade);
    fill([-14, 0, -14, -6, -12, -9, -9, -7, -8, -5, -9, -2, -10, 2, -13, 4], coal);
    fill([-8, -10, -5, -11, -6, -7], rust);
    fill([-4, -11, -2, -11, -3, -8], rust);
    fill([4, -11, 8, -10, 12, -8, 14, -5, 14, -3, 11, -4, 8, -6, 6, -6], coal);
    box(-9, 3, 5, 2, pink);
    box(-8, 3, 2, 1, '#ffb798');
    box(11, 3, 3, 2, pink);
    stroke(-11, 2, -19, 0);
    stroke(-12, 4, -20, 5);
    stroke(14, 1, 18, 0);
    stroke(14, 4, 18, 5);
    const gaze = mood === 'look' || mood === 'gasp' || mood === 'pull' ? -2 : 0;
    for (const [cx, dir] of [
      [-3, 1],
      [9, -1],
    ]) {
      if (mood === 'blink') {
        box(cx - 2, 0, 5, 1, ink);
        box(cx - 2 * dir, -1, 1, 1, ink);
      } else if (mood === 'smile') {
        stroke(cx - 2, 0, cx, -2, ink, 2);
        stroke(cx, -2, cx + 2, 0, ink, 2);
      } else if (mood === 'squeeze') {
        stroke(cx - 2 * dir, -3, cx + 2 * dir, -1, ink, 2);
        stroke(cx + 2 * dir, -1, cx - 2 * dir, 1, ink, 2);
      } else {
        const wide = mood === 'gasp';
        const cy = -1 + round(gaze * 0.5);
        oval(x + cx, y + cy, wide ? 3 : 2, wide ? 4 : 3, ink);
        box(cx - 1 - round(gaze * 0.5), cy - 2, 2, 2, '#fffde7');
        if (wide) box(cx + 1, cy + 1, 1, 1, '#f4f5dd');
        box(cx, cy + 2, 2, 1, wide ? '#628eaa' : '#805365');
        if (mood === 'pull') stroke(cx - 3 * dir, -7, cx + 2 * dir, -4, ink, 2);
        if (wide) stroke(cx - 2 * dir, -7, cx, -8, ink);
      }
    }
    const n = 3,
      h = 3 + gaze;
    box(n - 1, h - 1, 3, 1, '#713249');
    box(n, h, 1, 1, '#713249');
    if (mood === 'gasp') {
      oval(x + n, y + h + 4, 2, 2, ink);
      box(n - 1, h + 5, 3, 1, pink);
    } else if (mood === 'squeeze' || mood === 'pull') {
      box(n - 3, h + 2, 7, 3, ink);
      box(n - 2, h + 3, 5, 1, snow);
    } else {
      stroke(n, h + 1, n - 1, h + 2);
      stroke(n, h + 1, n + 1, h + 2);
      box(n - 2, h + 2, 2, 1, ink);
      box(n + 1, h + 2, 2, 1, ink);
      box(n - 3, h + 1, 1, 1, ink);
      box(n + 3, h + 1, 1, 1, ink);
      if (mood === 'smile') box(n - 1, h + 3, 3, 1, pink);
    }
  }

  function tail({ x, y, hx, f }) {
    const sweep = sample(
      [
        [0, 0],
        [16, 1],
        [29, 5],
        [37, 14],
        [50, 9],
        [58, 6],
        [66, 13],
        [90, 7],
        [98, -2],
        [106, 9],
        [111, 1],
        [123, 0],
        [144, 0],
      ],
      f,
    )[1];
    const wave = round(3 * sin((f * tau) / 36));
    const start = x + min(0, hx - x);
    const u = start - 30 + round(sweep * 0.13),
      v = y - 22 + wave + round(sweep * 0.66);
    const knots = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30,
        r = 1 - t;
      const a = (x - 6) * r ** 3 + 3 * (x - 20) * r * r * t + 3 * (u - 8) * r * t * t + u * t ** 3;
      const b = y * r ** 3 + 3 * (y + 3) * r * r * t + 3 * (v + 10) * r * t * t + v * t ** 3;
      knots.push([round(a), round(b)]);
    }
    for (const [a, b] of knots) oval(a, b, 4, 4, ink);
    for (const [i, [a, b]] of knots.entries()) {
      const light = i >= 26 ? snow : i >= 21 || (i >= 10 && i <= 13) ? coal : marmalade;
      const dark = i >= 26 ? fur : light === coal ? ink : ginger;
      oval(a, b, 3, 3, dark);
      oval(a, b - 1, 2, 2, light);
    }
  }

  function boots({ x, y, a, u, b, v }) {
    for (const [ankle, sole, side] of [
      [b, v, 1],
      [a, u, -1],
    ]) {
      const knee = round(mix(x, ankle, side === 1 ? 0.64 : 0.76)) + 2;
      const leg = [
        [x + 5 * side, y + 1],
        [knee, sole - 10],
        [ankle, sole - 5],
      ];
      path(leg, ink, 8);
      path(leg, coal, 5);
      rect(ankle - 2, sole - 10, 5, 2, side === 1 ? lilac : fur);
      stamp(boot, ankle - 6, sole - 10, side === 1 ? { ...bootColors, b: blue, l: brass } : bootColors);
    }
  }

  function coat({ x, y, hx, hy, f }) {
    const gust = f > 23 && f < 102 ? 4 : 0;
    const l = x - 14,
      r = x + 14 + gust,
      hem = y + 7,
      neck = hy + 13;
    poly([hx - 9, neck - 4, hx + 9, neck - 4, r, hem - 3, x + 7, hem + 1, x - 4, hem + 1, l, hem - 1], ink);
    poly(
      [hx - 8, neck - 3, hx + 8, neck - 3, r - 2, hem - 4, x + 6, hem - 1, x - 4, hem - 1, l + 2, hem - 2],
      ochre,
    );
    poly([hx - 8, neck, hx + 5, neck, x + 8, hem - 3, x + 4, hem - 2, l + 3, hem - 3], yellow);
    poly([hx - 8, neck, hx - 6, neck, x - 7, hem - 5, l + 4, hem - 4], lemon);
    line(hx + 5, neck + 2, x + 6, hem - 3, rust);
    line(l + 4, hem - 3, x + 6, hem - 2, lemon);
    for (const j of [4, 9]) {
      oval(x + 3, hem - j, 1, 1, ink);
      rect(x + 3, hem - j, 1, 1, lemon);
    }
    // Folded hood and a sea-green collar.
    oval(hx - 8, neck + 1, 8, 6, ink);
    oval(hx - 8, neck + 1, 7, 5, amber);
    oval(hx - 7, neck, 7, 4, lemon);
    oval(hx - 7, neck, 5, 3, ochre);
    oval(hx, neck - 1, 11, 4, ink);
    oval(hx, neck - 1, 10, 3, teal);
    line(hx - 8, neck - 1, hx + 5, neck, '#55c9b9', 2);
    rect(hx + 6, neck, 3, 2, blue);
  }

  function sleeve(begin, end, bend, far) {
    const [x, y] = begin,
      [u, v] = end;
    const elbow = [round(mix(x, u, 0.46)) - 1, round(mix(y, v, 0.46)) + bend];
    const cuff = [round(mix(u, elbow[0], 0.38)), round(mix(v, elbow[1], 0.38))];
    const arm = [begin, elbow, cuff];
    path(arm, ink, 9);
    path(arm, far ? ochre : amber, 7);
    path(
      arm.map(([a, b]) => [a, b - 1]),
      far ? amber : yellow,
      5,
    );
    line(x - 2, y - 3, elbow[0], elbow[1] - 3, far ? yellow : lemon, 2);
    oval(x, y, 4, 4, far ? ochre : yellow);
    rect(x - 2, y - 3, 3, 1, far ? yellow : lemon);
    oval(...cuff, 4, 4, ink);
    oval(...cuff, 3, 3, far ? rust : ochre);
    oval(cuff[0] + 1, cuff[1] - 1, 2, 2, lemon);
    line(...cuff, u, v, ink, 5);
    line(...cuff, u, v, fur, 3);
  }
  function cat(p) {
    const { hx, hy, at, f, px, py } = p;
    const reach = sample(
      [
        [0, 0],
        [13, 0],
        [20, 1],
        [99, 1],
        [109, 0],
        [144, 0],
      ],
      f,
    )[1];
    const near = [px, py];
    const grip = sample(
      [
        [0, 8],
        [23, 9],
        [31, 13],
        [48, 16],
        [56, 8],
        [63, 16],
        [73, 18],
        [81, 11],
        [87, 16],
        [93, 8],
        [144, 8],
      ],
      f,
    )[1];
    const [u, v] = at(grip);
    const far = [round(mix(hx + 5, u, reach)), round(mix(hy + 14, v, reach))];
    tail(p);
    boots(p);
    sleeve([hx + 7, hy + 13], far, 5, true);
    coat(p);
    head(p);
    shaft(p);
    if (reach > 0.1) stamp(paw, far[0] - 4, far[1] - 4, pawColors, { flipX: true });
    sleeve([hx - 4, hy + 17], near, f < 30 || f > 96 ? 7 : 3, false);
    stamp(paw, px - 4, py - 4, pawColors);
    canopy(p);
  }

  const foam = '#d7eee2',
    salt = '#fcf8de';
  function lookout(f) {
    // The little lookout flattens as the tip passes overhead.
    const duck = round(
      sample(
        [
          [0, 0],
          [27, 0],
          [32, 3],
          [35, 6],
          [42, 6],
          [49, 1],
          [55, 0],
          [60, 3],
          [64, 6],
          [70, 6],
          [75, 0],
          [96, 0],
          [100, 2],
          [105, 0],
          [144, 0],
        ],
        f,
      )[1],
    );
    const bob = cycle([0, 0, 0, -1, -1, 0], f, 4);
    const x = 220,
      y = 84,
      b = y - 5 + round(duck * 0.3);
    const beak = x - 5 + round(duck * 0.33),
      crown = y - 12 + duck + bob;
    const dark = '#323651',
      shade = '#859ab2',
      wing = '#546a89',
      white = '#fff3d6';
    for (const i of [-2, 2]) {
      rect(x + i, y - 5, 1, 5, ink);
      rect(x + i - 1, y - 1, 3, 1, brass);
    }
    poly([x + 2, b - 2, x + 13, b - 4, x + 9, b, x + 2, b + 2], dark);
    line(x + 6, b - 2, x + 10, b - 3, shade);
    oval(x, b, 8, 4, dark);
    oval(x, b, 7, 3, white);
    oval(x + 2, b - 1, 5, 2, shade);
    line(x + 2, b - 1, x + 7, b - 1, wing);
    rect(x, b - 2, 3, 1, foam);
    oval(beak, crown, 4, 4, dark);
    rect(beak - 4, crown, 8, b - crown, dark);
    rect(beak - 3, crown, 7, b - crown + 1, white);
    oval(beak, crown, 3, 3, white);
    rect(beak - 7, crown, 5, 2, dark);
    rect(beak - 7, crown, 4, 1, brass);
    if (duck >= 5 || (f >= 10 && f < 13)) rect(beak - 2, crown - 1, 3, 1, dark);
    else rect(beak - 1, crown - 2, 1, 2, dark);
    rect(beak, crown + 1, 2, 1, '#f1b286');
    if (f >= 41 && f < 49) line(beak - 4, crown + 2, beak - 7, crown + 3, ochre);
  }
  function distant(f) {
    const t = (f * tau) / N;
    const wind = f >= 18 && f <= 91;
    const fold = cycle([1, 1, 0, -1, 0, 1, 2, 1], f, wind ? 1 : 3);
    poly([35, 27, 40, 27, wind ? 48 : 45, 28 + fold, 40, 30, 35, 30], '#a64b59');
    rect(35, 27, 4, 1, '#ee9168');
    line(39, 28, wind ? 45 : 43, 28 + fold, '#e5725e');
    // The lens turns three times per lap.
    const phase = mod(f + 20, 48);
    if (phase < 19) {
      const radius = round(3 * sin((phase * Math.PI) / 19));
      glint(35, 40, radius, '#ffd989', salt);
      if (radius > 1) {
        rect(31, 40, 2, 1, '#ffc87a');
        rect(38, 40, 2, 1, '#ffc87a');
        rect(34, 88, 2, 1, gold);
        rect(31, 91, 4, 1, gold);
      }
    }
    for (const [x, y, n] of [
      [184, 29, 0],
      [201, 33, 2],
      [193, 25, 5],
    ]) {
      const a = x + round(9 * sin(t + n * 0.1)),
        b = y + round(3 * sin(t * 2 + n));
      const wing = cycle([-2, -2, -1, 0, 1, 0, -1, -2], f + n, 3);
      const c = '#5c7696';
      line(a, b, a - 2, b - 1, c);
      line(a - 2, b - 1, a - 4, b + wing, c);
      line(a, b, a + 2, b - 1, c);
      line(a + 2, b - 1, a + 4, b + wing, c);
    }
    // Broken, moving light. Keep the post silhouettes clear.
    const rnd = grain(821);
    for (let i = 0; i < 78; i++) {
      const x = round(3 + rnd() * 232 + 3 * sin(t * 2 + i));
      const y = round(84 + rnd() * 18 + sin(t * 3 + i));
      if ((x < 66 && y > 90) || (x < 26 && y >= 83) || (x > 198 && y > 91) || (x > 210 && y > 83)) continue;
      const w = 1 + round((1 + cos(t * 3 + i)) * rnd() * 6);
      const lit = x >= 61 && x <= 85;
      const color = lit ? (i % 3 === 0 ? '#ffe6b7' : salt) : i % 3 === 0 ? '#5397ac' : '#9ed3c8';
      rect(x, y, w, 1, color);
    }
    for (const [x, y, i] of [
      [74, 87, 0],
      [66, 94, 20],
      [76, 101, 32],
    ]) {
      const r = round(2 * max(0, sin(t * 3 + i)) ** 4);
      glint(x, y, r, '#ffdb9c', salt);
    }
    lookout(f);
  }

  function squall(f) {
    const t = (f * tau) / N;
    // Accumulated horizontal travel is exactly three screen widths per lap.
    const travel = f * 5 - 45 * sin(t) - 9 * sin(t * 2);
    const speed = 5 - ((45 * tau) / N) * cos(t) - ((18 * tau) / N) * cos(t * 2);
    const rnd = grain(896);
    for (let i = 0; i < 70; i++) {
      const scale = i % 3 === 0 ? 2 : 1;
      const x = mod(round(rnd() * W + travel * scale), W);
      const y = mod(round(rnd() * H + (f * H * (4 + (i % 4))) / N), H);
      const dx = round(speed * scale * 0.58),
        dy = round(1.5 + rnd() * 2);
      if (y > 104 || x + dx > 239) continue;
      line(x, y, x + dx, y + dy, y >= 82 ? '#86bac0' : y < 34 ? '#adc9d5' : '#deeddf');
    }
    for (const [start, life, y, size, curl] of [
      [12, 38, 58, 1, 1],
      [15, 29, 43, 0.82, 0],
      [19, 30, 74, 0.77, 1],
      [26, 30, 24, 0.83, 1],
      [28, 28, 64, 0.7, 0],
      [45, 34, 39, 0.93, 1],
      [49, 29, 61, 0.75, 0],
      [54, 36, 84, 0.9, 1],
      [70, 34, 47, 0.65, 0],
    ]) {
      const z = (f - start) / life;
      if (z <= 0 || z >= 1) continue;
      const x = round(-24 + z * 350);
      const a = y + round(5 * sin(z * tau + size));
      const stroke = (cells) =>
        path(
          cells.map(([i, j]) => [x + round(i * size), a + round(j * size)]),
          salt,
        );
      stroke([
        [-84, -1],
        [-55, -1],
        [-45, 0],
        [-27, 0],
        [-21, -1],
        [-19, -2],
      ]);
      stroke([
        [-54, 3],
        [-42, 3],
        [-39, 2],
      ]);
      if (curl) {
        stroke([
          [-20, -2],
          [-15, -6],
          [-14, -9],
          [-16, -12],
          [-20, -13],
          [-25, -12],
          [-27, -9],
          [-26, -5],
          [-22, -2],
          [-19, -1],
          [-12, 0],
          [1, 0],
          [15, -1],
          [20, -3],
        ]);
      } else {
        stroke([
          [-13, -3],
          [0, -3],
          [11, -5],
        ]);
      }
    }
    // A few copper beech leaves ride the leading edge of each gust.
    for (const [start, y, life, i] of [
      [13, 33, 42, 1],
      [19, 78, 35, 4],
      [14, 61, 40, 2],
      [48, 41, 35, 1],
      [51, 74, 41, 3],
      [62, 21, 38, 2],
    ]) {
      const z = (f - start) / life;
      if (z < 0 || z > 1) continue;
      const x = round(-14 + z * 277),
        a = round(y + sin(z * tau * 1.2 + i) * 13);
      const turn = cycle([-2, -1, 0, 1, 2, 2, 1, 0], f + i, 2);
      const c = i % 2 ? '#b36442' : '#9f5345';
      line(x - 3, a - turn, x + 2, a + turn, c, 2);
      line(x - 2, a - turn, x + 2, a + turn, i % 2 ? '#ffcf65' : '#ef8b44');
      if (turn !== 0) rect(x - 1, a - 1, 2, 2, i % 2 ? '#ffb64f' : '#f3a458');
    }
  }

  // Draw the actor once. A few narrow reversed scans put its broken reflection
  // into the shallow water without ever resampling a sprite at a fractional size.
  const actor = create(W, H);
  function puddles({ f, x, a, u, b, v }) {
    const t = (f * tau) / N;
    const ctx = page.ctx;
    ctx.save();
    ctx.globalAlpha = 0.5;
    oval(x, 115, 26, 3, '#17253e');
    for (const [heel, base] of [
      [a, u],
      [b, v],
    ]) {
      const s = round((115 - base) * 0.45);
      oval(heel + 2, 116, 10 - s, 2, '#17253e');
    }
    ctx.imageSmoothingEnabled = false;
    for (let row = 0; row < 18; row++) {
      const step = round(2 * sin(t * 3 + row * 1.68) + sin(t * 5 + row * 0.7));
      const dx = round(step * (row / 12 + 0.6));
      if (row === 4 || row === 11 || row === 15) continue;
      ctx.globalAlpha = row < 5 ? 0.49 : 0.37;
      const source = 114 - round(row * 1.6);
      ctx.drawImage(actor.ctx.canvas, 0, source, W, 1, dx, 117 + row, W, 1);
    }
    ctx.restore();
    for (const [u, v] of [
      [x - 26, 121],
      [x + 18, 125],
      [x - 12, 129],
      [x + 9, 131],
    ]) {
      const q = round(4 * sin(t * 4 + v));
      rect(u + q, v, 8 + q, 1, '#a1c3c9');
    }
    const rnd = grain(155);
    for (let n = 0; n < 18; n++) {
      const x = round(rnd() * 239),
        y = round(110 + rnd() * 23);
      const z = mod(f + round(rnd() * 24), 24);
      if (z < 2) {
        line(x, y, x - 1, y - 2, salt);
        line(x, y, x + 2, y - 2, foam);
      } else if (z < 9) {
        const r = round(z * 0.8);
        rect(x - r, y, 2, 1, foam);
        rect(x + r - 1, y, 2, 1, foam);
        rect(x - r + 2, y + 1, r * 2 - 3, 1, '#94b7c1');
        if (z < 6) rect(x - r + 1, y - 1, r * 2 - 2, 1, '#bddbd6');
      }
    }
  }

  function spray(f) {
    for (const [start, x, strength] of [
      [33, 94, 1],
      [38, 138, 1],
      [46, 112, 0.72],
      [69, 118, 0.9],
      [82, 107, 0.72],
      [92, 110, 0.68],
      [107, 79, 1.3],
      [108, 101, 1.1],
      [124, 92, 0.6],
      [134, 107, 0.62],
    ]) {
      const z = (f - start) / 10;
      if (z < 0 || z >= 1) continue;
      const q = 4 * z * (1 - z);
      for (let i = 0; i < 8; i++) {
        const side = (i % 2) * 2 - 1;
        const px = x + side * round(4 + z * (11 + i * 0.9) * strength);
        const py = 115 - round(q * (4 + (i % 3) * 3) * strength);
        const c = i % 2 ? salt : foam;
        if (i === 2 || i === 5) {
          rect(px, py, 2, 2, '#97c8cd');
          rect(px, py, 1, 1, salt);
        } else line(px, py, px + side, py + (z > 0.5 ? 1 : -1), c);
        if (z < 0.6) line(x + side * 4, 115, x + side * (8 + round(z * 12)), 115 - round(3 * strength), foam);
      }
      rect(x - round(z * 15), 116, round(z * 30), 1, '#ddeedc');
    }
  }
  function water({ f, bow, top, hx, hy }) {
    if (bow >= 16 && (f < 27 || f >= 103)) {
      for (const [i, x] of [-46, 32, 46].entries()) {
        const [u, v] = top(x, bow);
        const age = mod(f + 8 * i, 24);
        if (age < 7) {
          rect(u, v + 2, 1, 1 + round(age * 0.2), foam);
          rect(u - 1, v + 3 + round(age * 0.2), 2, 1, '#83a9ba');
        } else if (age < 17) {
          const x = u + round((age - 7) * 0.7),
            y = v + 3 + round((age - 7) ** 2 * 0.5);
          line(x, y, x + 1, y + 2, salt);
        }
      }
    }
    for (const start of [31, 94]) {
      const age = f - start;
      if (age < 0 || age > 14) continue;
      const source = pose(start);
      const rnd = grain(321 + start);
      for (let i = 0; i < 25; i++) {
        const side = i % 2 === 1 ? 1 : -1;
        const [u, v] = source.top(side * (16 + rnd() * 28), source.bow);
        const vx = side * (1.4 + rnd() * 2) + (start === 31 ? 2.5 : -0.6);
        const vy = -1.2 - rnd() * 2.8;
        const x = round(u + vx * age),
          y = round(v + vy * age + 0.26 * age * age);
        if (i % 3 === 0) {
          oval(x, y, 1, 1, '#88b9ca');
          rect(x, y, 1, 1, salt);
        } else line(x, y, x + round(vx * 0.5), y + round((vy + 0.52 * age) * 0.5), salt);
      }
    }
    // A short held accent at the two surprise poses.
    for (const start of [30, 60, 96]) {
      const k = f - start;
      if (k < 0 || k > 9) continue;
      const w = k <= 5 ? 4 : 2;
      for (const [dx, dy] of [
        [-1, -0.2],
        [-0.72, -0.8],
        [-0.18, -1],
      ]) {
        const cx = hx - 15 + dx * (4 + round(k * 0.6)),
          cy = hy - 15 + dy * (4 + round(k * 0.6));
        line(cx, cy, cx + w * dx, cy + w * dy, '#a04a3d', 2);
        line(cx, cy - 1, cx + w * dx, cy - 1 + w * dy, '#fff197');
      }
    }
  }

  function paint(ctx, f) {
    const p = pose(f);
    page.ctx.clearRect(0, 0, W, H);
    cat(p);
    actor.ctx.clearRect(0, 0, W, H);
    page.present(actor.ctx);
    harbor(f);
    puddles(p);
    actor.present(page.ctx);
    spray(f);
    water(p);
    page.present(ctx, 0, 0, 960, 540);
  }

  globalThis.RezicsTransfer = {
    title: "A Cat's Paw",
    frames: N,
    hero: 38,
    // Calm, brace, inversion, failed pull, second gust, final heave, pop, landing, relief.
    events: [0, 24, 36, 58, 64, 84, 95, 109, 124],
    paint,
  };
})();
