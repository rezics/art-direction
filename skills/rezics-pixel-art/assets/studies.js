// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const { create, sprite } = globalThis.RezicsPixel;
  const page = create(240, 135);
  const { rect: box, line, oval, poly, dither, glint, stamp } = page;
  const { round, floor, sin, cos, max, min, abs } = Math;
  const turn = 2 * Math.PI;
  const controls = [
    { id: 'light', label: 'Key light', min: 0, max: 100, value: 85, step: 5, unit: '%' },
    { id: 'dither', label: 'Dither density', min: 0, max: 8, value: 3, step: 1, unit: '/16' },
    { id: 'wind', label: 'Wind drift', min: 0, max: 12, value: 6, step: 1, unit: ' px' },
    { id: 'flecks', label: 'Accent count', min: 0, max: 32, value: 18, step: 1, unit: '' },
  ];
  const colors = (hex) => hex.split(' ').map((c) => '#' + c);
  const dot = (x, y, ink) => box(x, y, 1, 1, ink);
  function mix(a, b, t) {
    const v = parseInt(a.slice(1), 16),
      u = parseInt(b.slice(1), 16);
    return (
      'rgb(' + [16, 8, 0].map((k) => round(((v >> k) & 255) * (1 - t) + ((u >> k) & 255) * t)).join(',') + ')'
    );
  }
  // Each object has its own fixed coordinates. Time only changes the pose.
  function seed(i, n) {
    const v = sin(i * 41.61 + n * 151.237) * 31281.44;
    return v - floor(v);
  }
  function bands(rows, density) {
    for (const [y, ink] of rows) {
      box(0, y, 240, 135 - y, ink);
      if (y && density) dither(0, y - 4, 240, 4, ink, density / 16);
    }
  }
  function facet(x, y, ink, points) {
    poly(
      points.map((v, i) => v + (i % 2 ? y : x)),
      ink,
    );
  }
  function present(ctx) {
    page.present(ctx, 0, 0, 960, 540);
  }

  // Alpine lake. The three bands of trees share one silhouette at different scales.
  function fir(x, y, h, ink, rim) {
    box(x - floor(h / 44), y - h, max(1, round(h / 26)), h, ink);
    if (h <= 14) {
      const w = max(1, round(h / 4));
      poly([x, y - h, x + w, y - 1, x + 1, y, x - w, y - 1], ink);
      line(x - 1, y - 2, x + 1, y - 2, ink);
      return;
    }
    const tiers = h > 40 ? 9 : 5;
    for (let k = 1; k <= tiers; k++) {
      const j = y - h + round((0.92 * h * k) / tiers);
      const w = max(1, round(((0.17 + 0.04 * seed(k, x)) * h * (k + 1)) / (tiers + 1)));
      const top = j - round((h / tiers) * 1.6);
      poly([x, top, x + w * 0.6, j - 3, x + w, j, x + 2, j - 1, x - 1, j + 2, x - w, j, x - w * 0.55, j - 3], ink);
      if (h > 26) {
        for (let n = -w; n < w; n += 3) {
          const root = j - 1 - round(2 * seed(n, k));
          line(x + n, root, x + n + Math.sign(n), root + round(seed(n, x) * 4), ink);
        }
        if (rim) line(x - w, j, x - w * 0.45, j - 3, rim);
      }
    }
  }

  const cup = sprite([
    '..kkkkkkkkkkkk...',
    '.kwwwwwwwwwywwk..',
    '.kyuuuuuuuuurkrk.',
    '.krwwwwwwwwwyrkkk',
    '.krssrrrrrrwwk..k',
    '.krssrrrwwrryk..k',
    '.krssrrrwwrrykkwk',
    '.krssrrrrrrrykkk.',
    '..ksurrrrrryk....',
    '...kkkkkkkkk.....',
  ]);
  const fox = sprite([
    '.........k.................k....',
    '........kak...............kak...',
    '.......kack..............kcck...',
    '.......kajck............kcmck...',
    '......kajjjck..........kcjjck...',
    '......kajjjmccaaaaccccacjjjck...',
    '......kamjmccaaaffffcccmjjmck...',
    '......kaamcafafffffffffcmmcck...',
    '......kacafffffffffeeeefcccmk...',
    '......kacfffffffffffeeeeefcck...',
    '.....kacffffefffffffeeeeefccck..',
    '....kacfffffeeffffffeeeeeeefck..',
    '...kacfffeeffeefffeeeeeeeefccck.',
    '....kafeeeffeeffffeeeeeefccmmk..',
    '...kaaaeeeffefffffeeeeeecmmmaack',
    '..kaaaaakkkkfffffeeeekkkkmaaaak.',
    '.kaaaaakaaaakffeeeeekaaaakaaaak.',
    '..kaaaaaaaaaafeeeeefaaaaaaaaamk.',
    '...kaaaaaaaaaaffffaaaaaaaaamk...',
    '....kmaaaaaaaakkkkaaaaaaammk....',
    '......kmmaaaaaakkkaaaammmk......',
    '........kmmmmmmmmmmmmmmk........',
    '...........kkkkkkkkkk...........',
  ]);
  function sleepingFox(f) {
    const breath = round(sin((turn * f) / 72));
    const k = '#211529',
      a = '#ffdda1',
      c = '#ae4937',
      m = '#79313a',
      e = '#da5531';
    const y = 86 + breath;
    oval(185, 107, 37, 6, '#562034');
    oval(187, 105, 32, 5, k);
    oval(193, y + 9, 21, 13, k);
    oval(193, y + 9, 20, 12, m);
    oval(190, y + 7, 20, 10, c);
    oval(189, y + 5, 17, 8, e);
    oval(187, y + 3, 14, 6, '#fa7b36');
    line(189, y - 2, 196, y - 1, a);
    line(200, y, 203, y + 2, '#fb913c');
    stamp(fox, 153, y - 6, { k, a, c, m, e, f: '#ff8c42', j: '#462139' });
    // Curl a broad brush of tail over the feet. The tip catches the fire.
    poly(
      [216, 91, 216, 101, 211, 106, 199, 110, 184, 110, 175, 105, 169, 104, 180, 99, 198, 99, 209, 96, 213, 87],
      k,
    );
    poly([214, 93, 214, 100, 210, 104, 199, 108, 184, 108, 175, 104, 179, 101, 199, 100, 210, 96, 213, 91], m);
    poly(
      [213, 94, 212, 100, 207, 103, 197, 106, 181, 106, 177, 103, 181, 100, 198, 99, 207, 97, 211, 93, 212, 89],
      c,
    );
    poly([211, 94, 206, 100, 196, 103, 180, 105, 176, 103, 184, 100, 198, 99, 208, 96, 211, 91], e);
    poly([172, 104, 179, 101, 186, 100, 192, 101, 189, 102, 195, 104, 190, 104, 193, 106, 184, 107, 179, 105], a);
    line(176, 103, 186, 100, '#fff1ca');
    oval(164, 105, 7, 2, c);
    oval(163, 105, 5, 1, '#ffb667');
    box(159, 104, 8, 1, a);
    dot(162, 106, c);
    dot(165, 106, c);
    const cheek = y + 9;
    for (const x of [160, 174]) {
      box(x, cheek, 5, 1, e);
      box(x + 1, cheek + 1, 4, 1, k);
      dot(x, cheek, k);
      dot(x + 5, cheek, k);
    }
    box(167, cheek + 4, 4, 1, k);
    dot(168, cheek + 4, '#975056');
    dot(163, cheek + 3, '#e8905c');
    dot(175, cheek + 2, '#e8905c');
    line(157, cheek + 3, 154, cheek + 4, '#d78057');
  }

  function lake(f, p, t) {
    bands(
      [
        [0, '#151936'],
        [10, '#252653'],
        [20, '#38346e'],
        [28, '#614784'],
        [35, '#a45989'],
        [41, '#ed8280'],
        [46, '#f9b481'],
      ],
      p.dither,
    );
    for (let i = 0; i < 92; i++) {
      const x = seed(i, 2) * 240,
        y = seed(i, 8) * 35;
      const shine = cos(t * (1 + (i % 3)) + i * 2) > 0.72;
      if (i % 17 === 0 && shine) glint(x, y, 1, '#655d99', '#f4d5c8');
      else dot(x, y, shine ? '#fce2bd' : '#8375af');
    }
    oval(157, 15, 10, 10, '#464178');
    oval(157, 15, 8, 8, '#69609a');
    oval(157, 15, 6, 6, '#ffe3b8');
    oval(159, 13, 5, 5, '#464178');
    for (let i = 0; i < 15; i++) {
      const y = 29 + round(seed(i, 5) * 14);
      box(seed(i, 16) * 238, y, 3 + seed(i, 1) * 19, 1, '#d97a92');
    }
    poly(
      [
        0, 50, 42, 35, 61, 39, 91, 19, 103, 31, 108, 29, 125, 44, 139, 39, 146, 41, 167, 30, 171, 31, 183, 21, 204,
        39, 240, 31, 240, 57, 0, 57,
      ],
      '#534472',
    );
    poly([61, 40, 91, 19, 103, 31, 92, 24, 90, 30, 88, 27, 83, 30, 84, 27, 78, 30], '#c2859f');
    poly([91, 19, 103, 31, 108, 29, 125, 44, 107, 35, 104, 37, 96, 29], '#35325b');
    poly([154, 38, 167, 30, 171, 31, 183, 21, 194, 31, 182, 25, 178, 31, 178, 28, 171, 34, 166, 33], '#c2859f');
    poly(
      [
        8, 44, 47, 32, 65, 45, 86, 33, 91, 37, 93, 34, 123, 48, 137, 46, 157, 39, 171, 47, 214, 25, 240, 30, 240,
        58, 0, 58,
      ],
      '#313059',
    );
    for (let i = 0; i < 72; i++) fir(round(i * 3.4), 53, 3 + round(seed(i, 0) * 9), '#222445');
    bands(
      [
        [52, '#df8397'],
        [55, '#975e90'],
        [59, '#614e88'],
        [65, '#403d71'],
      ],
      0,
    );
    for (let i = 0; i < 88; i++) {
      const y = 52 + floor(seed(i, 3) * 20),
        x = i < 20 ? 157 + seed(i, 6) * 13 - 7 : 240 * seed(i, 50);
      box(x + sin(t * 2 + i) * 3, y, 1 + seed(i, 9) * 9, 1, i < 20 ? '#ffc791' : y > 61 ? '#a7638a' : '#584475');
    }
    for (let i = 0; i < 17; i++) fir(183 + 4 * i, 67, round(seed(i, 4) * 28) + 13, '#18203f');
    poly([175, 57, 195, 54, 240, 52, 240, 75, 192, 69, 171, 62, 159, 60], '#18203f');
    for (let i = 0; i < 14; i++) fir(4 + 5 * i, 73, 17 + round(seed(i, 4) * 44), '#202040');
    fir(81, 72, 37, '#202040');
    fir(188, 77, 49, '#131833', '#373056');
    fir(61, 62, 54, '#151837', '#3d3350');
    fir(201, 77, 65, '#171734');
  }

  function tent(light) {
    const edge = '#171229',
      lamp = mix('#bb4939', '#ffce68', light);
    poly([-6, 94, 19, 48, 51, 39, 83, 89, 70, 96, 27, 100], edge);
    poly([-5, 90, 20, 48, 50, 40, 29, 96, 23, 96], '#a93739');
    poly([0, 88, 20, 48, 50, 40, 25, 85, 25, 92], '#dc5038');
    poly([11, 83, 21, 49, 48, 41, 32, 61, 31, 69, 26, 70, 19, 80], '#f87939');
    for (let i = 0; i < 3; i++) line(25 + i * 9, 48 - i * 3, 9 + i * 8, 88 + i * 3, '#92373d');
    poly([24, 95, 51, 40, 81, 89, 62, 93], '#d65434');
    poly([29, 92, 51, 41, 79, 87, 75, 88, 52, 58, 41, 81, 33, 93], lamp);
    poly([33, 94, 51, 51, 73, 90, 63, 95], edge);
    poly([39, 92, 51, 56, 69, 88, 57, 87], '#48213a');
    poly([41, 91, 51, 57, 51, 83, 59, 88], '#73313b');
    poly([33, 94, 51, 49, 43, 82, 49, 91], '#fb893f');
    line(24, 95, 51, 40, '#ffb357', 2);
    line(51, 40, 81, 89, '#ffe279');
    line(51, 40, 94, 91, '#21182b');
    line(51, 40, 77, 70, '#fb993e');
    box(92, 88, 2, 6, edge);
    box(94, 86, 1, 6, edge);
    line(45, 40, 54, 38, edge);
    line(50, 39, 51, 43, edge);
    box(51, 64, 1, 8, edge);
    box(49, 71, 6, 8, edge);
    box(50, 72, 4, 5, lamp);
    box(51, 73, 2, 3, '#fff7af');
    line(55, 86, 62, 84, '#e46d36', 2);
    line(56, 85, 62, 83, lamp);
    line(25, 94, 31, 90, '#8a2936');
    box(28, 94, 2, 4, edge);
    box(24, 96, 4, 1, edge);
    line(50, 91, 66, 89, '#973437', 2);
  }

  function forestFloor(p, light, pulse) {
    box(0, 75, 240, 60, '#17152c');
    poly([0, 68, 27, 62, 57, 69, 104, 75, 158, 71, 203, 67, 240, 60, 240, 118, 122, 129, 0, 115], '#341932');
    oval(119, 98, 107, 29, '#512038');
    oval(119, 100, 87, 23, '#732836');
    oval(119, 100, 67 + pulse, 19, mix('#742535', '#b53c2b', light));
    oval(119, 100, 57 + pulse, 15, mix('#963233', '#f67232', light));
    for (let i = 0; i < 270; i++) {
      const x = seed(i, 7) * 240,
        y = 70 + seed(i, 18) * 62;
      const near = ((x - 119) / 79) ** 2 + ((y - 99) / 24) ** 2;
      const ink = near > 0.85 ? '#24142e' : i % 2 ? '#962e30' : '#f98d38';
      box(x, y, 1 + seed(i, 1) * 5, 1, ink);
      if (i % 5 === 0) box(x + 6, y - 1, 2, 1, ink);
    }
    for (let i = 0; i < 34; i++) {
      const x = seed(i, 13) * 240,
        y = 67 + round(seed(i, 2) * 11),
        h = round(seed(i, 9) * 5);
      if (x > 90 && x < 145) continue;
      oval(x, y, 6, h, '#12152e');
      for (let j = -5; j < 5; j += 2) line(x + j, y, x + j * 1.5, y - h - seed(i, j) * 4, '#16152b');
    }
    const dark = '#0d1024';
    for (const [x, w] of [
      [2, 11],
      [218, 15],
      [236, 9],
    ]) {
      poly(
        [
          x - 4,
          0,
          x + w + 1,
          0,
          x + w - 2,
          44,
          x + w,
          81,
          x + w + 12,
          94,
          x + w,
          92,
          x + w + 7,
          102,
          x,
          92,
          x - 16,
          94,
          x - 2,
          86,
          x,
          55,
        ],
        dark,
      );
      if (x > 200) {
        poly([x - 2, 46, x + 1, 39, x + 3, 73, x + 7, 89, x, 85, x - 10, 91, x - 2, 81], '#462338');
        line(x - 1, 58, x, 78, '#75303a');
        line(x, 78, x - 10, 90, '#b44636');
      }
    }
    for (let i = 0; i < 4; i++) {
      const x = i < 2 ? 9 : 220,
        n = x === 9 ? 1 : -1,
        y = [6, 25, 4, 34][i];
      const length = [61, 39, 45, 25][i];
      for (let k = 5; k < length; k += 9) {
        const b = x + n * k,
          v = y + 5 - round((k / length) * 12);
        line(b, v, b + n * 10, v + 3, dark, 2);
        for (let h = 0; h < 11; h += 2) {
          line(b + n * h, v + 1, b + n * (h + 3), v + floor(seed(k, h) * 6) + 5, dark);
        }
      }
      line(x, y + 5, x + n * length, y - 7, dark, 3);
      for (let j = 1; j <= length; j += 2) {
        const v = y + 4 - (j / length) * 12;
        line(x + n * j, v, x + n * (j + 1), v + 3 + seed(i, j) * 9, dark, 2);
        if (j % 3 === 0) line(x + n * j, v, x + n * (j + 4), v - 5, dark, 2);
      }
    }
  }
  function stone(x, y, w, index) {
    const ink = '#29152a',
      hot = index > 7;
    facet(x, y, ink, [-w, 1, -w + 2, -3, -1, -5, w - 2, -4, w, 0, w - 2, 3, -w + 2, 3]);
    facet(x, y, hot ? '#c35135' : '#623040', [-w + 1, 0, -w + 2, -3, -1, -4, w - 2, -3, w - 1, 1, -w + 2, 2]);
    facet(x, y, hot ? '#ffab48' : '#d25434', [-w + 1, -1, -w + 2, -3, -1, -5, w - 2, -3, 1, -1]);
    line(x - w + 3, y - 3, x + 1, y - 4, hot ? '#ffec8f' : '#ff863c');
    dot(x + w - 2, y + 1, ink);
  }

  function blaze(f, p, light, bad) {
    const a = (turn * floor(f / 2)) / 72;
    const flame = ['#cf3023', '#ff551a', '#ff9925', '#ffe045', '#fff7a0', '#fffde1'];
    const lit = flame.map((color, i) =>
      mix(['#8c202c', '#bd2d26', '#ed501a', '#fa7c34', '#ffa640', '#ffdf7e'][i], color, light),
    );
    // Separate tongues curl away from a common fuel bed. Their widest parts rise
    // out of phase, leaving pockets of the dark lake between the tips.
    function tongue(cx, foot, h, w, tilt, phase, ramp) {
      for (let i = 0; i < ramp.length; i++) {
        const size = h * [1, 0.82, 0.55, 0.31][i];
        const width = w * [1, 0.88, 0.61, 0.43][i];
        const left = [],
          right = [];
        for (let j = 0; j <= 14; j++) {
          const v = j / 14,
            u = (v * size) / h;
          const x =
            cx +
            tilt * u +
            u * (p.wind - 3) +
            (2 + 3 * u) * sin(a * 3 + phase - u * 8) * u +
            2 * sin(a * 6 + phase - u * 10) * u;
          const q = width * (1 - v ** 1.4) * (0.78 + 0.19 * sin(a * 5 + v * 10 + phase) + 0.16 * sin(v * 5));
          const y = foot - v * size;
          left.push(x - q, y);
          right.unshift(x + q, y);
        }
        poly([...left, ...right], ramp[i]);
      }
    }
    oval(118, 95, 29, 9, '#38182a');
    for (let j = 8; j < 16; j++) {
      const v = (j * turn) / 16;
      stone(round(118 + cos(v) * 33), round(100 + sin(v) * 11), 6 + (j % 3), j);
    }
    oval(118, 96, 26, 7, lit[0]);
    oval(118, 96, 23, 5, lit[2]);
    tongue(118, 98, 56 + 7 * sin(a * 4) + 4 * cos(a * 9), 17, -6, 0, lit.slice(0, 4));
    tongue(103, 95, 30 + 6 * cos(a * 6), 9, -4, 2, lit.slice(0, 4));
    tongue(133, 96, 37 + 7 * sin(a * 5), 10, 5, 4, lit.slice(0, 4));
    tongue(118, 98, 41 + 5 * cos(a * 7), 14, 4, 1, lit.slice(2));
    tongue(107, 98, 23 + 4 * sin(a * 4), 8, -1, 3, lit.slice(2));
    tongue(128, 98, 18 + 3 * cos(a * 5), 9, 1, 5, lit.slice(3));
    for (let i = 0; i < p.flecks; i++) {
      const q = ((floor(f / 2) * (2 + (i % 3))) / 72 + seed(i, 2)) % 1;
      const x = 118 + (seed(i, 7) - 0.5) * 45 + q * p.wind + 3 * sin(q * 8 + i);
      const y = 83 - q * (49 + seed(i, 9) * 21);
      const color = lit[q > 0.84 ? 0 : q > 0.62 ? 2 : 4];
      if (i % 5 === 0 && q < 0.78) facet(x, y, color, [-1, 1, 0, -4, 2, -6, 1, -2, 2, 0, 1, 2]);
      else line(x, y, x + round(q), y - 1 - round(2 * (1 - q)), color);
    }
    if (bad) {
      // Break only the hot clusters. Keep the same composition and fuel bed.
      const region = page.ctx.getImageData(90, 28, 59, 70);
      for (let y = 0; y < 70; y++)
        for (let x = y & 1; x < 59; x += 2) {
          const i = (y * 59 + x) * 4;
          if (region.data[i] > 194 && region.data[i + 2] < 116) {
            region.data.set([61, 19, 39, 255], i);
          }
        }
      page.ctx.putImageData(region, 90, 28);
    }
    for (const [x, y, u, v] of [
      [135, 103, 95, 94],
      [100, 104, 140, 94],
    ]) {
      const bark = '#491a26';
      line(x, y, u, v, '#291422', 9);
      line(x, y, u, v, bark, 7);
      line(x, y - 3, u, v - 3, '#c74225', 2);
      line(x, y - 4, u, v - 4, lit[2]);
      for (let i = 0; i < 7; i++) {
        const r = seed(x, i);
        const start = x + (u - x) * r,
          top = y + (v - y) * r;
        line(start, top - 3, start - 2, top - 1, lit[1]);
        dot(start + 1, top - 3, lit[4]);
      }
      oval(x, y, 5, 5, '#291422');
      oval(x, y, 4, 4, '#af3b29');
      oval(x, y, 3, 3, '#e36b2e');
      oval(x, y, 2, 2, '#8a2d29');
      oval(x, y, 1, 1, '#db532c');
      line(x + 1, y, x + 4, y + 2, bark);
    }
    for (let j = 0; j < 8; j++) {
      const v = (j * turn) / 16;
      stone(round(118 + cos(v) * 33), round(101 + sin(v) * 11), 6 + (j % 2), j);
    }
  }

  function camp(ctx, f, p, bad) {
    const t = (turn * f) / 144;
    const light = p.light / 100,
      pulse = round(2 * sin(t * 5) + cos(t * 7));
    lake(f, p, t);
    forestFloor(p, light, pulse);
    tent(light);
    sleepingFox(f);
    oval(57, 108, 15, 3, '#36132b');
    stamp(cup, 49, 98, { k: '#271125', r: '#cf352d', s: '#8c2331', w: '#ffdd94', y: '#ff843b', u: '#522032' });
    for (let i = 0; i < 14; i++) {
      const x = 56 + sin(i * 0.43 - t * 4) * 1.6 + (i * p.wind) / 18;
      if (sin(t * 4 + i * 0.45) > -0.7) box(x, 97 - i, 2, 1, i < 5 ? '#ed946f' : '#ac5a62');
    }
    blaze(f, p, light, bad);
    const dark = '#100f22';
    poly(
      [
        0, 100, 30, 112, 53, 117, 77, 119, 98, 130, 138, 134, 158, 125, 189, 122, 212, 114, 240, 101, 240, 135, 0,
        135,
      ],
      dark,
    );
    for (let i = 0; i < 45; i++) {
      const x = round(seed(i, 5) * 240),
        y = 135 - round(abs(x - 120) * 0.23) + seed(i, 7) * 6;
      for (let j = -2; j <= 2; j++) {
        const h = 2 + seed(i, j) * 9;
        line(x, y, x + j * 2, y - h, dark, 2);
        if (i % 2) dot(x + j * 2, y - h, '#a5413c');
      }
    }
    present(ctx);
  }

  // Coastal mail run. A four-cell road advance matches each shoe during stance.
  const [ink, fur, edge, cream, white, red, scarlet, peach, yolk, teal, green, cyan] = colors(
    '231c36 2b2d4e 485878 ffe6b5 fffbee b13241 f84a38 ff8c4a ffc33d 146073 1c9595 70e5cc',
  );

  function cloud(x, y, w, h, shade, lit) {
    for (let j = 0; j < 2; j++) {
      const dy = j ? -3 : 0,
        tone = j ? lit : shade;
      for (const [u, v, r] of [
        [0, 0, 0.42],
        [0.2, -0.12, 0.6],
        [0.42, -0.22, 0.82],
        [0.61, 0, 0.58],
        [0.8, 0, 0.45],
        [0.94, 0.05, 0.25],
      ]) {
        oval(x + w * u, y + h * v + dy, w * r * 0.32, h * r, tone);
      }
      box(x - 5, y + dy, w + 8, round(h * 0.36), tone);
    }
    box(x - 9, y + h * 0.31, w + 15, 2, shade);
    box(x + w * 0.17, y - h * 0.17, w * 0.29, 1, shade);
    box(x + w * 0.2, y - h * 0.17 - 1, w * 0.17, 1, shade);
    for (const [u, v, r] of [
      [0.33, -0.45, 0.13],
      [0.28, -0.33, 0.08],
      [0.2, -0.28, 0.08],
      [0.75, -0.14, 0.19],
      [0.85, -0.16, 0.11],
    ]) {
      oval(x + w * u, y + h * v, w * r * 0.5, h * r, shade);
    }
    box(x + w * 0.62, y - h * 0.02, w * 0.35, 1, shade);
    box(x + w * 0.71, y + h * 0.11, w * 0.21, 1, shade);
    for (const [u, v, r] of [
      [0.02, -0.37, 0.09],
      [0.29, -0.67, 0.16],
      [0.74, -0.47, 0.13],
      [0.81, -0.47, 0.08],
    ]) {
      oval(x + w * u, y + h * v, w * r * 0.45, h * r, lit);
    }
  }
  function beacon(x, y) {
    const dark = '#346681',
      rock = '#6099a6',
      paint = '#ffe5b2';
    facet(
      x,
      y,
      rock,
      [-38, 20, -33, 14, -24, 12, -21, 10, -14, 8, -10, 4, 4, 1, 17, 5, 18, 9, 23, 10, 25, 15, 32, 16, 35, 20],
    );
    for (let i = 0; i < 15; i++) {
      const u = seed(i, 3) * 45 - 23;
      box(x + u, y + 13 + seed(i, 5) * 6, 3 + seed(i, 6) * 6, 2, dark);
    }
    facet(x, y, dark, [-10, 5, -4, 0, 8, 1, 14, 5, 15, 8, -16, 10]);
    facet(x, y, paint, [-5, 3, -3, -21, 4, -21, 6, 3]);
    facet(x, y, '#c48c83', [-5, 3, -3, -21, 0, -21, -1, 3]);
    box(x - 4, y - 13, 9, 5, red);
    box(x, y - 13, 5, 5, scarlet);
    box(x - 5, y - 22, 11, 2, dark);
    box(x - 3, y - 27, 7, 5, dark);
    box(x - 1, y - 26, 4, 3, '#fff193');
    facet(x, y, scarlet, [-5, -27, 0, -32, 2, -32, 6, -27]);
    box(x, y - 34, 1, 3, dark);
    box(x + 1, y - 18, 1, 2, dark);
    box(x, y - 6, 2, 3, dark);
    box(x, y, 2, 3, dark);
    for (const [u, v] of [
      [8, 3],
      [-15, 5],
    ]) {
      box(x + u, y + v - 2, 7, 5, paint);
      box(x + u, y + v - 3, 7, 2, scarlet);
      box(x + u + 2, y + v, 2, 3, dark);
    }
    box(x - 36, y + 20, 69, 1, '#b2ece1');
    box(x - 17, y + 21, 40, 1, '#b2ece1');
  }

  function shore(f, p, t) {
    const light = p.light / 100;
    const azure = mix('#284781', '#0889cf', light),
      sky = mix('#5e94c7', '#65d6ed', light);
    const lit = mix('#c1abc0', '#fffdee', light);
    bands(
      [
        [0, azure],
        [17, '#389edb'],
        [31, sky],
        [45, '#97ebe6'],
        [57, '#dff7de'],
      ],
      p.dither,
    );
    const dx = sin(t) * 4;
    cloud(-2 + dx, 34, 74, 21, '#9eddf0', lit);
    cloud(146 + dx, 50, 92, 32, '#9eddf0', lit);
    cloud(60 - dx, 60, 75, 15, '#ace2ee', lit);
    box(0, 61, 240, 15, '#a6dfea');
    for (let i = 0; i < 9; i++) {
      box(i * 31 + dx, 54 + 6 * sin(i), 12 + seed(i, 8) * 12, 1, lit);
    }
    for (let i = 0; i < 4; i++) {
      const x = 12 + 20 * i + 7 * sin(t + i * 0.8),
        y = 15 + 7 * (i % 2) + 3 * cos(t * 2 + i);
      const up = round(sin(t * 6 + i) * 2);
      line(x - 4, y + up, x, y + 1, '#457da1');
      line(x, y + 1, x + 4, y + up, '#457da1');
    }
    for (let i = 0; i < 14; i++) {
      const x = i * 24 - floor((f * 72) / 192);
      oval(x, 74, 18, 6 + seed(i % 3, 4) * 6, '#6fadbe');
    }
    box(0, 74, 240, 32, '#238ac0');
    box(0, 78, 240, 24, '#1ba8bf');
    box(0, 86, 240, 18, '#68d7ce');
    for (let i = -1; i < 2; i++) beacon(204 + i * 240 - floor((f * 240) / 192), 57);
    for (let i = 0; i < 74; i++) {
      const x = (seed(i, 11) * 240 - floor((f * 240) / 192) + 240) % 240;
      const y = 75 + round(seed(i, 17) * 21);
      box(x, y, 3 + seed(i, 20) * 10, 1, y > 84 ? '#22a3bc' : '#81e1d7');
    }
    for (let i = 0; i < p.flecks; i++) {
      const x = (seed(i, 1) * 240 - floor((f * 240) / 192) + 240) % 240;
      const y = 76 + round(seed(i, 10) * 16);
      if (cos(t * 7 + i) > 0.54) glint(x, y, 1, '#8fe8d6', lit);
      else box(x, y, 3, 1, lit);
    }
    // Painted rail. The coloured edge at each bolt makes drift easy to judge.
    box(0, 90, 240, 4, '#1b6883');
    box(0, 90, 240, 1, '#cbede0');
    box(0, 99, 240, 4, '#1b6883');
    box(0, 99, 240, 1, '#79bebb');
    for (let x = 8 - ((f * 4) % 48); x < 246; x += 48) {
      box(x, 88, 6, 21, '#20526b');
      box(x + 3, 89, 2, 20, '#4b92a0');
      box(x - 1, 87, 8, 3, '#153f61');
      box(x - 1, 87, 8, 1, '#abe1cf');
      box(x - 2, 106, 10, 3, '#173857');
      dot(x + 2, 92, '#c6f4d6');
      dot(x + 2, 101, '#c6f4d6');
    }
    bands(
      [
        [108, '#d87c62'],
        [110, '#f4af63'],
        [111, lit],
        [113, '#ffcb78'],
        [121, '#d67e57'],
        [124, '#914d52'],
      ],
      0,
    );
    for (let x = -(f * 4) % 32; x < 241; x += 32) {
      line(x + 7, 109, x, 120, '#bc614d');
      line(x + 8, 111, x + 2, 120, lit);
      box(x + 16, 115, 7, 1, '#e39254');
      box(x + 5, 118, 4, 1, '#ffe6a6');
      box(x + 21, 114, 3, 1, lit);
      box(x - 1, 122, 2, 3, '#854153');
    }
  }

  function verge(f, t) {
    for (let k = -1; k < 4; k++) {
      const x = k * 96 - ((f * 4) % 96);
      for (let i = 0; i < 29; i++) {
        const u = x + seed(i, 3) * 96,
          v = 129 + seed(i, 5) * 9;
        const h = seed(i, 7) * 13 + 2;
        const tip = round(2 * sin(t * 3 + i));
        const stem = i % 3 === 0 ? '#469774' : '#205466';
        line(u, v + 4, u + tip - 3, v - h, stem, 2);
        line(u, v + 2, u + tip + 3, v - h + 2, stem, 2);
        oval(u, 136, 9, 7, i % 3 === 0 ? '#15374b' : '#206164');
        if (i % 4 === 0) {
          oval(u + tip - 3, v - h, 3, 1, cream);
          oval(u + tip - 3, v - h, 1, 2, white);
          box(u + tip - 4, v - h, 2, 2, peach);
        }
      }
    }
  }

  const shoe = sprite([
    '...kkkkkkkkk.........',
    '..kddrrrwwwwk........',
    '..kdrrrrwwwwkk.......',
    '..kdrwwrrrrrrrrkk....',
    '..kdrrrwwwrrrwwwwkk..',
    '.kddrwwwrrrwwwwwwwwk.',
    '.kddrrrddrrrrttttttk.',
    '.kwwwwwwwwwwwwwwwwwwk',
    '.ktttttttttttttttttk.',
    '..kkkkkkkkkkkkkkkkk..',
  ]);
  const toe = sprite([
    '...kkkkkk........',
    '..kddrwwwkk......',
    '.kkdrrrwwwwk.....',
    '.kwdrrrwwwwk.....',
    '.ktwdrwwrrrk.....',
    '..ktwdrrwwrk.....',
    '...ktwrwrrrkk....',
    '....ktwdrrwwwkk..',
    '.....ktwrwwwwwkk.',
    '......ktwwwwwwwwk',
    '.......ktwwwwwwwk',
    '........ktttttttk',
    '.........kkkkkkk.',
  ]);
  // Ankle offset, rise above the road, knee offset and height relative to the hip.
  // Stance samples 0..5 all lie on the same paving stone.
  const step = [
    [15, 0, 14, 13],
    [11, 0, 16, 12],
    [7, 0, 14, 13],
    [3, 0, 11, 14],
    [-1, 0, 7, 15],
    [-5, 0, 3, 16],
    [-13, 4, -3, 16],
    [-22, 9, -8, 14],
    [-27, 14, -11, 11],
    [-29, 17, -10, 8],
    [-26, 19, -6, 5],
    [-20, 21, 0, 4],
    [-10, 20, 8, 4],
    [0, 18, 15, 4],
    [11, 14, 19, 6],
    [17, 8, 19, 10],
  ];
  const bob = [0, 3, 4, 3, 0, -3, -5, -4];
  function limb(x, y, u, v, size, base, fill) {
    line(x, y, u, v, base, size + 2);
    line(x, y, u, v, fill, size);
  }
  function leg(root, hip, pose, back, bad) {
    const [dx, rise, kx, ky] = step[pose];
    const drift = bad && pose < 6 ? (pose - 2) * 6 : 0;
    const x = root + dx + drift,
      y = 116 - rise;
    const kneeX = root + kx,
      kneeY = hip + ky;
    const bent = pose >= 6 && pose <= 11;
    const ankleX = x - (bent ? 5 : 0),
      ankleY = y - (bent ? 10 : 7);
    const cloth = back ? fur : edge;
    limb(root, hip, kneeX, kneeY, 10, ink, cloth);
    limb(kneeX, kneeY, ankleX, ankleY, 7, ink, cloth);
    line(kneeX + 3, kneeY, ankleX + 3, ankleY, back ? edge : '#8493a7', 2);
    line(root + 3, hip, kneeX + 4, kneeY - 1, back ? edge : '#8493a7', 2);
    line(root - 2, hip + 2, kneeX - 3, kneeY, fur, 3);
    line(ankleX - 3, ankleY - 2, ankleX + 3, ankleY - 2, back ? '#98a2ad' : cream, 3);
    const laces = back
      ? { k: ink, d: '#67243a', r: '#d32f38', w: '#ffddaa', t: '#c1846c' }
      : { k: ink, d: red, r: scarlet, w: white, t: '#ffca87' };
    if (bent) stamp(toe, x - 10, y - 12, laces);
    else stamp(shoe, x - 7, y - 9, laces);
  }

  function catHead(x, y, blink) {
    const cut = (c, points) => facet(x, y, c, points);
    // Far ear, crown, cheek ruff and muzzle.
    cut(
      ink,
      [
        5, 16, 14, 9, 26, 8, 39, -1, 42, 1, 43, 16, 47, 24, 47, 30, 51, 34, 46, 35, 48, 37, 37, 42, 20, 43, 10, 39,
        5, 34, 0, 35, 3, 30, 0, 28, 4, 26,
      ],
    );
    cut(
      fur,
      [
        9, 16, 24, 12, 39, 1, 41, 3, 41, 17, 45, 23, 45, 30, 48, 33, 43, 35, 44, 37, 34, 40, 19, 41, 9, 37, 5, 32,
        8, 27,
      ],
    );
    cut('#d87669', [33, 9, 39, 3, 39, 14]);
    cut(edge, [7, 18, 13, 17, 10, 25, 8, 30, 4, 29, 7, 28, 5, 24]);
    cut(
      cream,
      [
        11, 34, 19, 31, 25, 32, 29, 30, 32, 25, 34, 22, 36, 26, 36, 31, 44, 31, 48, 33, 43, 34, 45, 36, 37, 40, 28,
        41, 20, 40, 16, 38, 19, 37,
      ],
    );
    cut(white, [19, 34, 27, 34, 32, 30, 34, 25, 35, 31, 41, 32, 45, 34, 41, 35, 42, 37, 33, 39, 25, 38]);
    if (blink) {
      box(x + 19, y + 27, 10, 2, ink);
      box(x + 39, y + 26, 6, 2, ink);
      line(x + 19, y + 26, x + 28, y + 29, cream);
      line(x + 39, y + 28, x + 44, y + 26, cream);
    } else {
      for (const [i, j, r] of [
        [25, 26, 5],
        [41, 25, 3],
      ]) {
        oval(x + i, y + j, r, 6, ink);
        oval(x + i + 1, y + j + 1, r - 1, 5, '#ffdc61');
        oval(x + i + 2, y + j, r - 2, 4, ink);
        box(x + i + 1, y + j - 3, 2, 2, white);
        dot(x + i + 2, y + j + 2, white);
        dot(x + i - 1, y + j + 4, white);
      }
    }
    box(x + 16, y + 31, 4, 1, peach);
    box(x + 42, y + 31, 3, 1, peach);
    box(x + 33, y + 31, 5, 2, ink);
    box(x + 34, y + 31, 2, 1, '#c56865');
    dot(x + 35, y + 33, ink);
    line(x + 35, y + 34, x + 32, y + 36, ink);
    line(x + 32, y + 36, x + 30, y + 35, ink);
    line(x + 35, y + 34, x + 38, y + 35, ink);
    line(x + 16, y + 34, x + 7, y + 33, ink);
    line(x + 16, y + 35, x + 9, y + 37, ink);
    // Vermilion cap, enamel pin, curved peak. Near ear breaks the band.
    cut(ink, [2, 17, 5, 10, 14, 4, 25, 2, 34, 4, 41, 8, 44, 13, 54, 13, 57, 15, 57, 18, 48, 20, 17, 21, 4, 23]);
    cut(red, [4, 17, 7, 11, 14, 6, 24, 4, 33, 5, 40, 9, 42, 14, 17, 18, 7, 21]);
    cut(scarlet, [7, 15, 9, 10, 16, 6, 25, 4, 35, 6, 40, 10, 41, 14, 20, 16]);
    cut(peach, [10, 12, 17, 7, 27, 5, 33, 6, 23, 7, 17, 9, 13, 13]);
    cut(red, [21, 18, 39, 14, 54, 14, 56, 16, 53, 18, 37, 19, 20, 19]);
    line(x + 22, y + 17, x + 39, y + 14, scarlet, 2);
    box(x + 39, y + 14, 16, 2, peach);
    box(x + 45, y + 14, 8, 1, cream);
    box(x + 22, y + 2, 6, 2, ink);
    box(x + 23, y + 2, 4, 1, peach);
    oval(x + 32, y + 10, 4, 4, red);
    oval(x + 32, y + 10, 3, 3, cream);
    line(x + 30, y + 11, x + 33, y + 9, scarlet, 2);
    dot(x + 34, y + 9, red);
    cut(ink, [4, 24, 0, 6, 1, 2, 4, 2, 20, 12, 18, 21, 10, 26]);
    cut(fur, [5, 22, 2, 5, 4, 4, 17, 13, 13, 20]);
    cut('#d4736d', [7, 20, 4, 7, 14, 14, 11, 18, 9, 16]);
    line(x + 4, y + 7, x + 9, y + 11, peach);
  }

  function paw(root, hip, pose, back) {
    const keys = [
      [-17, 3, -10, 16],
      [-13, 10, -3, 19],
      [-6, 15, 10, 15],
      [8, 15, 26, 9],
      [16, 12, 34, 0],
      [14, 11, 30, 3],
      [3, 13, 19, 10],
      [-12, 9, 1, 16],
    ];
    const a = keys[floor(pose / 2)],
      b = keys[floor((pose + 1) / 2) % 8];
    const [u, v, i, j] = a.map((value, k) => round((value + b[k]) / 2));
    const x = root + (back ? 9 : 3),
      y = hip - 19;
    const ex = x + u,
      ey = y + v,
      hx = x + i,
      hy = y + j;
    const jacket = back ? teal : green;
    limb(x, y, ex, ey, 10, ink, jacket);
    limb(ex, ey, hx, hy, 8, ink, jacket);
    line(x, y - 4, ex, ey - 4, back ? green : cyan, 2);
    line(ex + 3, ey, hx + 3, hy, back ? green : cyan, 2);
    box(hx - 5, hy, 11, 4, ink);
    box(hx - 4, hy, 9, 3, yolk);
    oval(hx, hy - 3, 6, 6, ink);
    oval(hx, hy - 3, 5, 5, back ? '#c58a6d' : cream);
    oval(hx + 1, hy - 5, 4, 2, back ? '#e9ba85' : white);
    line(hx + 2, hy - 3, hx + 4, hy - 2, '#a25750');
    line(hx + 2, hy - 1, hx + 4, hy, '#a25750');
  }

  function courier(root, hip, pose, bend, f, p) {
    // Tail and scarf are strips with a fixed knot and delayed tips.
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 58; i++) {
        const u = i / 57,
          x = root - 7 - i;
        const y = hip - 3 + round(8 * sin(u * 4) - u * 7 + u * 4 * sin(bend - 5 * u));
        const radius = (i < 51 ? 5 : round(5 * Math.sqrt(1 - ((i - 51) / 7) ** 2))) - k;
        if (k === 2) {
          box(x, y - radius - 1, 1, 2, i > 46 ? white : edge);
        } else box(x, y - radius, 1, 2 * radius + 1, k === 0 ? ink : i > 46 ? cream : fur);
      }
    }
    paw(root, hip, (pose + 8) % 16, true);
    leg(root, hip, (pose + 8) % 16, true, p.bad);
    leg(root, hip, pose, false, p.bad);
    const cut = (c, points) => facet(root, hip, c, points);
    cut(ink, [-13, 0, -9, -19, 3, -30, 18, -29, 22, -17, 17, -3, 12, 4, -6, 4]);
    cut(teal, [-11, 0, -7, -17, 1, -25, 16, -26, 20, -18, 15, -3, 10, 2]);
    cut(green, [2, -24, 14, -26, 20, -18, 17, -10, 10, -4, 0, -7]);
    line(root + 13, hip - 21, root + 9, hip - 3, cyan, 2);
    line(root - 8, hip - 1, root + 11, hip, ink, 3);
    line(root - 6, hip - 2, root + 11, hip - 1, yolk, 2);
    box(root + 13, hip - 11, 3, 2, cream);
    // Strap and letter flap.
    line(root + 9, hip - 25, root - 17, hip - 9, ink, 6);
    line(root + 9, hip - 25, root - 17, hip - 9, '#b85834', 4);
    line(root + 7, hip - 25, root - 17, hip - 10, '#ff9151');
    const bx = root - 34,
      by = hip - 21 + round(sin(2 * bend) * 2);
    facet(bx, by, ink, [0, 2, 23, -3, 27, 14, 23, 20, 4, 24, 1, 18]);
    facet(bx, by, '#983b36', [2, 3, 22, -1, 25, 14, 22, 19, 5, 22, 3, 16]);
    facet(bx, by, '#df692e', [2, 3, 22, -1, 23, 9, 5, 13]);
    line(bx + 2, by + 4, bx + 21, by, peach, 2);
    line(bx + 3, by + 14, bx + 22, by + 10, ink);
    box(bx + 11, by + 9, 5, 6, ink);
    box(bx + 12, by + 10, 3, 4, yolk);
    box(bx + 13, by + 11, 1, 1, white);
    for (let i = 0; i < 5; i++) box(bx + 7 + i * 3, by + 19 - floor(i * 0.6), 1, 1, peach);
    paw(root, hip, pose, false);

    const base = hip - 25,
      length = 54 + p.wind;
    for (let i = 0; i < length; i++) {
      const u = i / length,
        x = root + 3 - i;
      const y = base - 3 - round((6 + p.wind) * u + u * 5 * sin(bend * 2 - 8 * u));
      const h = 7 + round(sin(u * 8 - bend * 2)) - max(0, 5 - (length - i));
      box(x, y, 1, h + 3, ink);
      box(x, y + 1, 1, h + 1, i > length - 7 ? peach : yolk);
      box(x, y + 1, 1, 2, i > length - 7 ? yolk : cream);
      box(x, y + h, 1, 2, peach);
      if (length - i === 8 || length - i === 10) box(x, y + 1, 1, h, red);
    }
    cut(ink, [-8, -27, 5, -30, 22, -28, 23, -20, 17, -17, 0, -19, -9, -22]);
    cut(peach, [-6, -25, 3, -28, 21, -26, 21, -21, 16, -19, 0, -21, -7, -23]);
    line(root - 4, hip - 25, root + 19, hip - 22, yolk, 4);
    line(root + 3, hip - 25, root + 16, hip - 24, cream);
    catHead(root - 11, hip - 65, (f >= 46 && f < 49) || (f >= 148 && f < 151));
  }

  function runner(ctx, f, p, bad) {
    const t = (turn * f) / 192,
      pose = f % 16,
      bend = (turn * pose) / 16;
    shore(f, p, t);
    const root = 118,
      hip = 81 + bob[pose % 8];
    oval(root, 117, 29 + round(bob[pose % 8] * 0.6), 2, '#c86d56');
    oval(root, 116, 23 + round(bob[pose % 8] * 0.7), 1, '#8b4049');
    for (let i = 0; i < 4; i++) {
      const age = (f + i * 2) % 8;
      box(root - 19 - age * 5 - i * 4, 114 - age * (i % 2), 8 - age, 1, white);
    }
    courier(root, hip, pose, bend, f, { ...p, bad });
    verge(f, t);
    present(ctx);
  }

  // The late counter. The alphabet is cut specifically for a two-cell neon tube.
  const tubes = Object.fromEntries(
    Object.entries({
      N: ['#...#', '##..#', '##..#', '#.#.#', '#..##', '#..##', '#...#'],
      O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
      D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
      L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
      E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
      S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
    }).map(([key, rows]) => [key, sprite(rows)]),
  );
  const [night, violet, blue, aqua, ice, berry, pink, blush, hot, amber, butter] = colors(
    '0c0c26 262052 255082 1dc3cb a4fff1 7e205d f5387a ffa2a7 ef4936 ff9240 ffe88c',
  );

  function wires(x, y, u, v, dip, ink) {
    for (let i = x; i <= u; i++) {
      const s = (i - x) / (u - x);
      const j = y + (v - y) * s + 4 * dip * s * (1 - s);
      dot(i, j, ink);
      if (i % 23 === 0) box(i, j, 1, 2, ink);
    }
  }
  function alley(f, p) {
    bands(
      [
        [0, '#171034'],
        [16, '#271958'],
        [30, '#493377'],
        [44, '#4566aa'],
        [61, '#50bccd'],
        [77, '#99ebdc'],
        [87, '#35639a'],
        [96, '#203263'],
      ],
      p.dither,
    );
    for (let i = 0; i < 16; i++) {
      const x = 6 * i,
        y = 22 + floor(seed(i, 3) * 38);
      const c = i % 2 === 0 ? '#39276e' : '#343778';
      box(x, y, 9, 82 - y, c);
      if (i % 2) box(x + 4, y - 6, 1, 8, c);
      for (let k = 0; k < 8; k++) {
        box(x + 2, y + 3 + k * 4, 2, 2, seed(i, k) > 0.53 ? '#4889ad' : '#45579c');
      }
      if (i % 3 === 0) dot(x + 4, y - 7, (f + 13 * i) % 48 < 33 ? pink : berry);
    }
    for (let i = 0; i < 2; i++) {
      const x = i ? 50 : 22;
      box(x, 52, 10, 30, '#183262');
      box(x + 1, 54, 2, 20, '#39c5ca');
      for (let j = 0; j < 5; j++) box(x + 5, j * 5 + 56, 3, 2, '#576eba');
    }
    box(30, 75, 22, 9, '#235087');
    box(34, 76, 4, 4, '#83ebe4');
    box(46, 76, 3, 4, blush);
    poly([31, 82, 52, 82, 77, 105, 2, 105], blue);
    poly([34, 82, 46, 82, 49, 97, 11, 102], '#4684b6');
    line(33, 83, 14, 96, aqua);
    line(44, 84, 49, 100, blush);
    for (let i = 0; i < 16; i++) {
      const y = 84 + floor(seed(i, 12) * 18);
      box(25 + seed(i, 2) * 18 + cos((f / 48) * turn + i) * 3, y, 3 + seed(i, 7) * 8, 1, i % 2 ? aqua : blue);
    }
    // Shallow perspective on both walls of the lane.
    poly([0, 2, 25, 21, 25, 47, 30, 49, 30, 83, 0, 102], night);
    poly([0, 13, 23, 25, 23, 84, 0, 97], violet);
    poly([51, 42, 77, 19, 77, 99, 51, 84], violet);
    line(51, 84, 72, 96, berry, 2);
    for (let k = 0; k < 5; k++) {
      line(0, 27 + 12 * k, 22, 35 + k * 10, '#483275', 2);
      line(53, 49 + 7 * k, 67, 42 + k * 8, '#48275c');
      box(3, 28 + 12 * k, 8, 4, night);
      box(4, 28 + 12 * k, 2, 3, '#6d437e');
    }
    box(12, 27, 15, 41, '#173265');
    box(13, 29, 14, 38, '#18547a');
    box(14, 30, 12, 36, night);
    box(16, 32, 9, 32, blue);
    box(16, 32, 7, 31, aqua);
    box(17, 34, 5, 27, '#236491');
    for (let j = 0; j < 4; j++) {
      box(18, 36 + 6 * j, 3, 4, ice);
      box(19, 37 + 6 * j, 2, 2, aqua);
    }
    box(28, 53, 6, 23, '#62295f');
    box(27, 55, 6, 19, berry);
    box(28, 57, 4, 15, pink);
    for (let j = 0; j < 3; j++) box(29, 58 + j * 5, 2, 3, blush);
    box(53, 31, 10, 37, '#5a256b');
    box(54, 33, 8, 33, berry);
    box(55, 34, 6, 31, pink);
    box(56, 36, 4, 27, berry);
    for (let j = 0; j < 5; j++) box(57, 38 + j * 5, 2, 3, blush);
    box(5, 4, 4, 91, night);
    box(6, 6, 1, 84, '#713070');
    box(0, 15, 17, 2, night);
    box(0, 20, 15, 2, night);
    for (const x of [1, 5, 12, 15]) box(x, 13, 2, 4, night);
    wires(0, 11, 68, 2, 13, night);
    wires(0, 13, 68, 8, 13, night);
    wires(10, 16, 75, 15, 17, night);
    wires(8, 22, 75, 9, 7, night);
    box(0, 91, 17, 11, night);
    for (let x = 0; x < 16; x += 3) {
      line(x, 92, x - 3, 84 + seed(x, 9) * 7, '#114662', 2);
      line(x, 92, x + 4, 82 + seed(x, 7) * 9, '#176280', 2);
      dot(x + 4, 82 + seed(x, 7) * 9, aqua);
    }
    for (let y = 68; y < 84; y += 4) {
      line(0, y + 4, 21, y, '#52417e');
      line(54, y, 64, y + 4, '#782567');
    }
    line(10, 94, 25, 86, blue);
    box(36, 74, 8, 7, '#192557');
    box(37, 75, 6, 2, blush);
    box(39, 78, 3, 2, amber);
    box(48, 68, 1, 15, night);
    box(45, 66, 5, 2, ice);
    line(41, 84, 42, 92, '#c282b0');
    box(23, 73, 3, 10, '#394785');
    box(19, 84, 3, 18, night);
    box(19, 85, 3, 2, hot);
    box(16, 100, 9, 3, night);
    box(29, 82, 2, 10, night);
    box(29, 83, 2, 1, hot);
    box(28, 91, 4, 2, night);
    wires(20, 88, 30, 85, 4, night);
  }

  function roof(t, light) {
    box(66, 0, 174, 104, night);
    box(68, 0, 157, 99, violet);
    for (let j = 0; j < 6; j++) {
      for (let x = 68 + (j % 2) * 6; x < 204; x += 13) box(x, 4 * j, 11, 3, '#352152');
    }
    box(82, 0, 47, 9, night);
    box(85, 0, 41, 7, '#44255a');
    for (let x = 85; x < 125; x += 7) box(x, 1, 4, 4, '#89417c');
    box(166, 0, 32, 10, night);
    box(168, 0, 28, 8, '#59305e');
    for (let i = 0; i < 3; i++) box(170, 1 + 2 * i, 11, 1, night);
    oval(189, 2, 5, 5, night);
    oval(189, 2, 4, 4, '#87548a');
    line(186, 0, 192, 4, violet);
    line(186, 4, 192, 0, violet);
    box(149, 0, 4, 12, night);
    box(151, 0, 1, 12, '#a14675');
    wires(110, 0, 234, 1, 8, night);
    box(64, 9, 148, 32, night);
    box(65, 10, 146, 29, berry);
    box(67, 11, 142, 27, '#4a1649');
    box(68, 12, 140, 25, pink);
    box(69, 13, 138, 23, '#271037');
    box(72, 12, 133, 1, blush);
    box(72, 36, 133, 1, blush);
    const enamel = mix('#a63c6d', '#fff1bf', light);
    const cool = mix('#19627b', ice, light);
    const blackout = t > 0.675 && t < 0.697;
    box(71, 14, 135, 21, '#441444');
    box(73, 15, 130, 19, '#5a1648');
    box(74, 15, 33, 19, '#25305a');
    box(111, 14, 89, 19, '#571148');
    box(72, 14, 35, 1, '#382656');
    box(73, 47, 128, 1, '#eb3174');
    for (const [i, ch] of Array.from('NOODLES').entries()) {
      const x = 112 + 13 * i;
      for (const [a, b] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]) {
        stamp(tubes[ch], x + a, 16 + b, { '#': '#cf235f' }, { scale: 2 });
      }
      stamp(tubes[ch], x, 17, { '#': blackout && i === 6 ? '#92416b' : pink }, { scale: 2 });
      stamp(tubes[ch], x, 16, { '#': blackout && i === 6 ? '#bc5275' : enamel }, { scale: 2 });
    }
    poly([75, 24, 102, 24, 98, 30, 94, 32, 83, 32, 79, 30], aqua);
    poly([78, 25, 99, 25, 96, 29, 92, 30, 85, 30, 81, 29], '#235180');
    box(75, 23, 27, 2, cool);
    box(83, 32, 12, 2, cool);
    line(79, 26, 84, 30, cool);
    line(84, 30, 91, 30, cool);
    line(94, 23, 103, 15, yolk);
    line(98, 23, 105, 18, yolk);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 6; j++) {
        const x = 81 + i * 5 + sin(t * turn * 3 + i + j * 0.85);
        box(x, 21 - j, 2, 1, blackout ? aqua : cool);
      }
    }
    box(63, 39, 153, 11, night);
    poly([69, 39, 209, 39, 217, 46, 62, 46], '#5a2459');
    for (let x = 67; x < 214; x += 8) {
      line(x, 40, x + round((x - 140) / 16), 45, '#812763', 3);
      line(x + 2, 40, x + round((x - 140) / 16) + 2, 45, '#381b47', 2);
    }
    for (const x of [67, 91, 113, 162, 199, 210]) {
      box(x, 43, 6, 1, '#a03262');
      box(x + 4, 45, 3, 1, '#d55271');
    }
    box(61, 46, 157, 2, berry);
    box(62, 46, 155, 1, pink);
    box(63, 49, 152, 1, '#a63458');
    box(214, 0, 4, 95, night);
    box(215, 0, 1, 94, '#70245f');
    for (let y = 7; y < 97; y += 17) box(213, y, 6, 2, '#51326c');
    box(220, 0, 20, 97, '#161333');
    for (let y = 12; y < 80; y += 13) {
      box(224, y, 16, 10, '#38245f');
      box(226, y + 2, 14, 1, '#4c478d');
      box(226, y + 5, 14, 1, '#4c478d');
    }
  }

  function lantern(x, y, light) {
    const c = mix('#bb273e', '#ffcb5a', light);
    oval(x, y, 9, 10, '#942a44');
    line(x, 49, x, y - 8, night);
    box(x - 3, y - 10, 7, 3, night);
    oval(x, y, 7, 9, '#621838');
    oval(x, y, 6, 8, hot);
    oval(x - 1, y, 4, 8, c);
    oval(x - 2, y, 2, 6, '#ffe27b');
    for (let j = -6; j < 8; j += 3) {
      const r = abs(j) > 4 ? 4 : 6;
      box(x - r, y + j, r * 2, 1, '#ef6336');
      box(x - 3, y + j, 3, 1, '#ffae40');
    }
    box(x - 3, y + 8, 7, 2, '#521737');
    box(x, y + 10, 1, 3, pink);
  }

  function diner(x, y, coat, shoulder, hair, lean) {
    box(x - 2, 87, 4, 13, night);
    box(x - 6, 98, 12, 2, night);
    line(x - 6, 86, x - 8, 97, night, 4);
    line(x + 5, 86, x + 8, 97, night, 4);
    box(x - 11, 96, 6, 3, night);
    box(x + 6, 96, 6, 3, night);
    box(x - 10, 85, 20, 4, night);
    box(x - 9, 87, 18, 2, '#b13b4a');
    box(x - 7, 89, 15, 1, hot);
    facet(x, y, night, [-8, 7, -13, 11, -14, 17, -8, 19, -8, 25, 7, 25, 8, 19, 14, 17, 11, 10, 6, 7]);
    facet(x, y, coat, [-8, 8, -12, 11, -12, 16, -6, 15, -7, 23, 6, 23, 8, 16, 12, 16, 10, 11, 4, 8]);
    line(x - 11, y + 11, x - 5, y + 8, shoulder, 2);
    line(x + 4, y + 8, x + 10, y + 11, shoulder, 2);
    line(x + 6, y + 13, x + 4, y + 20, night);
    line(x - 6, y + 14, x - 4, y + 17, shoulder);
    box(x - 6, y + 9, 12, 2, night);
    line(x - 9, y + 10, x - 13, y + 13, amber);
    line(x + 6, y + 8, x + 11, y + 10, hot);
    box(x - 4, y + 12, 9, 1, shoulder);
    box(x - 6, y + 21, 4, 1, shoulder);
    line(x - 8, 90, x - 9, 95, berry);
    line(x + 6, 89, x + 7, 95, berry);
    box(x - 10, 96, 4, 1, '#8c516b');
    box(x + 7, 96, 4, 1, '#8c516b');
    line(x - 2, 90, x - 2, 98, '#914561');
    oval(x + lean, y + 3, 7, 6, night);
    oval(x + lean, y + 2, 6, 6, hair);
    box(x - 3 + lean, y - 4, 6, 1, amber);
    line(x - 5 + lean, y - 2, x - 1 + lean, y - 4, hot);
    box(x - 6 + lean, y + 3, 2, 2, hot);
    box(x + 5 + lean, y + 2, 2, 3, amber);
    line(x + lean - 3, y + 8, x + lean + 3, y + 8, '#733048');
    line(x + lean + 2, y - 3, x + lean + 5, y - 1, amber);
    line(x + lean - 5, y + 3, x + lean - 4, y + 5, '#ae3751');
  }

  function counter(t, light, p) {
    const glass = mix('#ab344a', '#ffcd65', light);
    box(70, 50, 141, 52, night);
    box(77, 51, 101, 27, glass);
    for (let i = 0; i < 6; i++) {
      box(79, 53 + i * 4, 93, 1, '#e66d36');
      box(97 + i * 14, 51, 1, 16, '#e66d36');
    }
    box(81, 51, 84, 4, '#8f2c41');
    box(81, 55, 84, 1, '#d84b38');
    for (let i = 0; i < 10; i++) {
      const x = 84 + i * 8;
      box(x, 52, 6, 5, i % 2 ? '#ffb644' : '#f49b43');
      box(x + 1, 53, 3, 1, '#c14934');
      box(x + 1, 55, 2, 1, '#ba493c');
    }
    // Bowls, bottles and a cook lit from the pass.
    box(83, 64, 82, 2, '#963444');
    for (let i = 0; i < 9; i++) {
      const x = i * 5 + 85,
        y = 59 + round(seed(i, 3) * 2);
      const c = i % 2 ? '#9b2741' : '#e6512e';
      box(x, y, 3, 64 - y, c);
      box(x + 1, y - 2, 1, 2, butter);
    }
    box(146, 57, 25, 7, '#a04142');
    box(146, 58, 25, 5, '#c95735');
    for (let y = 57; y < 64; y += 2) box(150, y, 13, 1, butter);
    const x = 145 + round(3 * sin(turn * t));
    oval(x, 56, 3, 3, '#54203b');
    oval(x, 61, 6, 6, '#54203b');
    oval(x - 1, 63, 4, 4, '#c7553f');
    box(x - 6, 60, 11, 2, butter);
    box(x - 3, 64, 2, 1, night);
    facet(x, 0, '#f7ac52', [-8, 72, -6, 67, 3, 65, 9, 69, 9, 73]);
    box(x - 2, 67, 5, 6, berry);
    box(74, 70, 102, 11, '#72263a');
    box(75, 75, 100, 1, '#99253c');
    box(77, 79, 97, 1, night);
    box(75, 71, 101, 3, '#d84a34');
    box(76, 72, 100, 1, butter);
    box(76, 81, 100, 18, '#70243e');
    for (let i = 0; i < 21; i++) box(82 + i * 4, 82, 1, 16, '#84263b');
    for (const x of [91, 113, 139, 162]) {
      box(x - 4, 68, 8, 1, butter);
      box(x - 3, 69, 6, 2, '#a43237');
      box(x - 2, 69, 4, 1, '#ea6b38');
      for (let k = 0; k < 8; k++) {
        const shift = sin(k * 0.7 - t * turn * 4 + x);
        if (shift > -0.95) dot(x + shift, 67 - k, '#ffe997');
      }
    }
    for (const x of [119, 158]) {
      box(x, 67, 3, 4, night);
      box(x, 67, 2, 1, hot);
      line(x, 67, x - 2, 63, '#762f39');
      line(x + 2, 67, x + 3, 62, '#762f39');
    }
    diner(101, 61, '#21244b', '#6b5583', '#411934', round(sin(turn * t * 2)));
    diner(130, 61, '#903345', '#ed753d', '#301834', round(sin(turn * t * 3)));
    box(127, 67, 7, 1, '#69203e');
    box(129, 58, 6, 2, scarlet);
    box(133, 59, 4, 1, peach);
    box(156, 88, 4, 12, night);
    box(152, 99, 12, 1, night);
    box(148, 85, 20, 4, night);
    box(149, 85, 18, 2, '#b83840');
    box(151, 85, 8, 1, peach);
    box(181, 51, 27, 47, '#83314a');
    box(182, 52, 25, 45, '#be5139');
    box(184, 54, 21, 32, '#3a224a');
    box(185, 55, 19, 30, glass);
    box(185, 65, 19, 18, '#ff923d');
    box(185, 72, 19, 4, '#cf493b');
    for (let x = 187; x < 204; x += 4) box(x, 55, 1, 30, '#773241');
    box(184, 67, 21, 2, '#59304a');
    box(185, 77, 19, 1, '#903047');
    box(190, 60, 11, 6, night);
    box(191, 61, 9, 4, teal);
    box(192, 62, 7, 1, ice);
    box(193, 64, 5, 1, aqua);
    box(181, 74, 3, 7, night);
    box(182, 75, 1, 5, blush);
    for (const x of [72, 174, 209]) {
      box(x, 49, 3, 52, night);
      box(x, 50, 1, 50, berry);
    }
    lantern(79 + round(p.wind * 0.13 * sin(turn * t * 2)), 60, light);
    lantern(173 + round(p.wind * 0.16 * sin(turn * t * 2 + 1)), 60, light);
    box(67, 101, 147, 2, '#ac3553');
    box(69, 101, 137, 1, '#ff6c50');
  }

  function scooter() {
    for (const x of [187, 222]) {
      oval(x, 100, 8, 8, night);
      oval(x, 100, 5, 5, '#46306d');
      oval(x, 100, 4, 4, '#1d193c');
      oval(x, 100, 2, 2, '#80638f');
      box(x - 3, 104, 6, 1, '#52346f');
    }
    // Chassis, whitewall fender and mirror.
    poly(
      [
        180, 96, 182, 92, 190, 89, 193, 80, 192, 76, 199, 75, 204, 89, 201, 96, 207, 94, 210, 84, 232, 84, 235, 92,
        236, 98, 191, 99,
      ],
      night,
    );
    poly(
      [
        180, 95, 184, 92, 191, 91, 195, 78, 199, 78, 202, 89, 198, 96, 207, 96, 213, 85, 231, 85, 234, 96, 210, 97,
        191, 97, 190, 95,
      ],
      teal,
    );
    poly([182, 94, 188, 91, 193, 92, 195, 96, 190, 95], cyan);
    poly([192, 93, 195, 76, 198, 78, 200, 88, 196, 94], aqua);
    poly([209, 94, 215, 86, 230, 86, 232, 94], aqua);
    box(217, 88, 12, 2, cyan);
    box(223, 91, 6, 1, teal);
    box(201, 95, 9, 1, cyan);
    box(194, 85, 2, 2, ice);
    box(219, 90, 3, 2, white);
    box(222, 90, 2, 1, pink);
    line(214, 85, 228, 85, cyan);
    line(194, 85, 188, 100, night, 2);
    line(193, 88, 188, 99, '#735378');
    box(207, 79, 25, 7, night);
    box(209, 80, 21, 2, '#79465c');
    box(210, 80, 12, 1, blush);
    box(231, 89, 4, 3, pink);
    box(232, 89, 2, 1, blush);
    box(190, 73, 15, 4, night);
    box(191, 74, 8, 3, ice);
    box(191, 75, 4, 2, white);
    line(196, 74, 199, 68, night, 2);
    oval(200, 68, 3, 2, night);
    box(199, 67, 3, 1, blush);
    line(201, 76, 206, 76, teal, 2);
    box(204, 75, 5, 2, night);
  }

  const wetPalette = RezicsPixel.paletteMap(
    colors('0d102c 16153b 251c4e 46235a 8b215d ce3166 ff6265 246c91 337caf 41c4ce 284881 fea166'),
  );
  function reflections(t, bad) {
    const source = page.ctx.getImageData(0, 0, 240, 104).data;
    const panel = page.ctx.createImageData(240, 31);
    const pixels = panel.data;
    for (let y = 0; y < 31; y++) {
      const shift = sin(y * 2.15 + turn * t * 4);
      for (let x = 0; x < 240; x++) {
        const ripple = sin(t * turn * 3 + x * 0.06 + y * 3.75);
        const u = bad ? x : max(0, min(239, x + round(shift * y * 0.22 + 3 * ripple)));
        const v = max(0, min(103, 103 - round(y * 3.3 + (bad ? 0 : ripple * 4 + 2 * shift))));
        const i = 4 * (y * 240 + x),
          k = 4 * (v * 240 + u);
        const strength = bad ? 1 : 0.65 + 0.18 * shift + 0.12 * ripple;
        pixels[i] = source[k] * strength;
        pixels[i + 1] = source[k + 1] * strength;
        pixels[i + 2] = source[k + 2] * strength + (bad ? 0 : 44);
        pixels[i + 3] = 255;
      }
    }
    if (!bad) wetPalette(pixels);
    page.ctx.putImageData(panel, 0, 104);
    if (!bad) {
      for (const [center, c] of [
        [18, '#277bb0'],
        [31, '#a63472'],
        [41, aqua],
        [58, '#a63472'],
        [80, hot],
        [107, '#db325a'],
        [142, hot],
        [174, hot],
        [197, pink],
      ]) {
        for (let j = 0; j < 12; j++) {
          const x = center + sin(j * 3 + t * turn * 4 + center) * 5 + sin(j) * 5;
          const y = 106 + floor(seed(center, j) * 28);
          box(x, y, 1 + seed(j, center) * 9, 1, c);
        }
      }
      for (let i = 0; i < 84; i++) {
        const x = seed(i, 6) * 240,
          y = 105 + seed(i, 2) * 30;
        box(x + 2 * sin(t * turn * 2 + i), y, 2 + seed(i, 1) * 13, 1, i % 3 ? violet : x < 68 ? blue : berry);
      }
    }
  }
  function shower(f, p) {
    for (let i = 0; i < 117; i++) {
      const progress = (seed(i, 13) + (f * (5 + (i % 4))) / 144) % 1;
      const x = seed(i, 3) * 276 + progress * p.wind * 4 - 30;
      const y = progress * 154 - 14;
      if (x > 74 && x < 206 && y > 42 && y < 91 && i % 4) continue;
      if (x > 74 && x < 206 && y > 9 && y < 35 && i % 2) continue;
      const c = i % 8 === 0 ? '#abdeee' : i % 3 ? '#53639b' : '#966cb3';
      line(x, y, x + p.wind * 0.36, y + 3 + (i % 6), c);
    }
    for (let i = 0; i < p.flecks; i++) {
      const life = ((i * 17 + f) % 24) / 24;
      const x = seed(i, 3) * 236,
        y = 105 + seed(i, 4) * 30;
      const c = life > 0.6 ? blue : x < 64 ? ice : blush;
      if (life < 0.25) {
        line(x, y, x - 2, y - 1, c);
        line(x + 1, y, x + 3, y - 2, c);
      } else {
        const r = life * 6;
        box(x - r, y, 2, 1, c);
        box(x + r, y, 2, 1, c);
        box(x - r * 0.6, y + 1, r * 1.2, 1, c);
      }
    }
  }
  function shop(ctx, f, p, bad) {
    const t = f / 144;
    alley(f, p);
    roof(t, p.light / 100);
    counter(t, p.light / 100, p);
    reflections(t, bad);
    oval(207, 107, 32, 3, night);
    scooter();
    shower(f, p);
    present(ctx);
  }

  globalThis.RezicsStudy = {
    id: 'pixel',
    number: '01',
    name: 'Pixel art',
    blurb: 'Build a world from connected patches of colour and move it one cell at a time.',
    controls,
    clips: [
      {
        id: 'embers',
        title: 'One more log',
        frames: 144,
        hero: 83,
        events: [10, 46, 83, 118],
        note: 'Watch the pale core stay connected as the red tips split. The fox breathes on a slower beat beside the fire.',
        fault: 'A checkerboard splits the hottest part of the fire into dark specks.',
        fix: 'Keep the core solid and save the dither for the distant sky.',
        paint: camp,
      },
      {
        id: 'courier',
        title: 'The coast route',
        frames: 192,
        hero: 0,
        events: [0, 2, 6, 8, 14],
        note: 'Follow the red shoe against a paving seam. The hip drops on impact and both shoes clear the ground before the next step.',
        fault: 'The planted shoe slides forward while the paving rolls back.',
        fix: 'Move the shoe four cells left per frame until the toes lift.',
        paint: runner,
      },
      {
        id: 'noodles',
        title: 'Last order in the rain',
        frames: 144,
        hero: 37,
        events: [18, 57, 98, 126],
        note: 'The warm counter and cool alley each leave a trail of light. Look for the brief flicker in the last neon letter.',
        fault: 'The street mirrors every letter and stool as sharply as still glass.',
        fix: 'Break the reflected rows into darker, shifting bands and short highlights.',
        paint: shop,
      },
    ],
  };
})();
