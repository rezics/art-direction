// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const G = globalThis.RezicsGouache;
  const { mix } = G;
  const { PI, sin, cos, sqrt, floor, max, min, abs, hypot } = Math;
  const TAU = 2 * PI;
  const clamp = (t) => min(1, max(0, t));
  const cycle = (t) => t - floor(t);
  const rect = (x, y, w, h) => [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ];
  const frame = rect(-70, -35, 1100, 610);
  const points = (a) => Array.from({ length: a.length / 2 }, (_, i) => [a[i * 2], a[i * 2 + 1]]);
  function mass(p, color, a, size = 12, angle = 0, edge = 0.85, grain = 0.066) {
    p.wash(points(a), color, { size, angle, edge, grain });
  }
  function mark(p, color, a, width, end = width) {
    p.line(points(a), width, color, end);
  }
  function stroke(p, color, x, y, u, v, w, bow = 0, heel = 0.74, tip = 0.14, dry = 0.94) {
    p.pull(x, y, u, v, w, color, { bow, heel, tip, dry });
  }
  function fleck(p, color, x, y, w, h, slope = 0) {
    p.pull(x - w * 0.5, y - slope * 0.5, x + w * 0.5, y + slope * 0.5, h * 1.39, color, {
      tip: 0.135,
      heel: 0.125,
      dry: 0.63,
    });
  }
  function local(p, x, y, scale, angle, draw) {
    const c = p.ctx;
    c.save();
    c.translate(x, y);
    if (scale !== 1) c.scale(scale, scale);
    if (angle) c.rotate(angle);
    draw();
    c.restore();
  }
  function alpha(p, amount, draw) {
    const c = p.ctx,
      a = c.globalAlpha;
    c.globalAlpha = a * clamp(amount);
    draw();
    c.globalAlpha = a;
  }
  function glow(p, x, y, w, h, pigment, amount) {
    const c = p.ctx;
    c.save();
    c.translate(x, y);
    c.scale(w, h);
    const g = c.createRadialGradient(0, 0, 0.0, 0, 0, 1);
    g.addColorStop(0, pigment);
    g.addColorStop(0.47, pigment + '85');
    g.addColorStop(1, pigment + '00');
    c.globalAlpha *= clamp(amount);
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function veil(p, color, amount, y = 0, end = 540) {
    alpha(p, amount, () => {
      p.ctx.fillStyle = color;
      p.ctx.fillRect(-64, y, 1088, end - y);
    });
  }

  // Only keep one shot at one delivery size. Paint through the camera crop.
  let active = '',
    plates = new Map(),
    pixelScale = 1,
    granulation = 1;
  // Cache small painted pieces separately from their animated joints.
  function piece(p, seed, x, y, w, h, draw) {
    if (!plates.has(seed)) {
      plates.set(
        seed,
        G.plate(
          w,
          h,
          max(2, pixelScale),
          (q) => {
            q.ctx.translate(-x, -y);
            draw(q);
          },
          seed,
          granulation,
        ),
      );
    }
    p.ctx.drawImage(plates.get(seed), x, y, w, h);
  }
  function camera(ctx, id, params) {
    const scale = ctx.canvas.width / 960;
    const key = [id, scale, params.tooth].join('/');
    if (key !== active) {
      plates.clear();
      active = key;
      pixelScale = scale;
      granulation = params.tooth;
    }
    const p = G.brush(ctx, 1103, params.tooth);
    function layer(seed, draw, x = 0, y = 0) {
      if (!plates.has(seed)) {
        const art = G.plate(
          1088,
          600,
          scale,
          (b) => {
            b.ctx.translate(64, 30);
            draw(b);
          },
          seed,
          params.tooth,
        );
        plates.set(seed, art);
      }
      ctx.drawImage(plates.get(seed), x - 64, y - 30, 1088, 600);
    }
    return { p, layer };
  }

  // A mass of related marks, with one cut edge facing the light.
  function crown(p, x, y, w, h, colors, density = 1, lean = -0.35) {
    const r = p.random;
    const n = min(170, max(10, floor((w + h) * 0.37 * density)));
    for (let i = 0; i < n; i++) {
      const a = r(0, TAU),
        t = sqrt(r());
      const u = cos(a) * t,
        v = sin(a) * t;
      const length = r(0.17, 0.48) * min(w, h * 2);
      const slope = lean * length + r(-0.24, 0.24) * length;
      const rank = clamp(0.5 - 0.42 * v - 0.16 * u + r(-0.32, 0.32));
      const col = colors[min(colors.length - 1, floor(rank * colors.length))];
      const cx = x + w * 0.5 * u,
        cy = y + h * 0.5 * v;
      fleck(p, col, cx, cy, length, r(0.09, 0.32) * h, slope);
      if (i % 2 === 0) {
        p.fan(cx, cy, r(-1.8, -0.3), length * 0.6, length * 0.19, col, {
          count: 3,
          spread: 1.9,
          sweep: 0.1,
          heel: 0.55,
        });
      }
    }
  }

  // Low tide. The warm headland catches the last light of a clearing shower.
  function vapor(p, x, y, w, h, colors) {
    const r = p.random;
    for (let i = 0; i < 34; i++) {
      const t = r(-0.52, 0.52);
      const f = max(0.13, 1 - abs(t) * 1.84);
      const height = h * f * r(0.2, 1.12);
      const width = w * r(0.13, 0.36);
      const cx = x + t * w,
        cy = y - height * 0.44;
      fleck(p, colors[0], cx, cy, width, height, -width * 0.05);
      fleck(p, colors[1], cx + width * 0.07, cy + height * 0.15, width * 0.88, height * 0.76, -width * 0.04);
    }
    for (let i = 0; i < 36; i++) {
      const cx = x + r(-0.56, 0.56) * w;
      const cy = y + r(-0.1, 0.12) * h;
      const width = w * r(0.02, 0.31);
      stroke(p, p.pick(colors), cx, cy, cx + width, cy - width * 0.04, r(0.04, 0.18) * h, -2, 0.24);
    }
  }
  function coastSky(p) {
    p.wash(frame, ['#4287af', '#78bdcb', '#f9dbae', '#f6b69a', '#e9a19b'], {
      size: 24,
      grain: 0.049,
      angle: -0.02,
    });
    vapor(p, 787, 98, 528, 117, ['#fff2c5', '#ffe6ad', '#d9c4b0']);
    vapor(p, 594, 137, 439, 58, ['#fff3c4', '#f8bc8c', '#e5a89a']);
    vapor(p, 117, 156, 407, 128, ['#ffe1aa', '#ce93a1', '#a58399']);
    vapor(p, 333, 192, 277, 38, ['#ffe7b4', '#ffcc93', '#fbbd94']);
    vapor(p, 856, 194, 421, 42, ['#fff5c5', '#ffda98', '#fcb889']);
    glow(p, 447, 189, 244, 188, '#ffdaa2', 0.7);
    glow(p, 447, 189, 99, 98, '#fff6a9', 0.77);
    const disc = [];
    for (let i = 0; i < 38; i++) disc.push([447 + 37 * cos((i * TAU) / 38), 187 + 37 * sin((i * TAU) / 38)]);
    p.wash(disc, ['#fffef0', '#fff4bc'], { size: 14, grain: 0.017, edge: 0.4 });
    for (let i = 0; i < 43; i++) {
      const x = p.random(112, 820),
        y = p.random(197, 254),
        w = p.random(33, 193);
      stroke(p, p.pick(['#f7bf94', '#ffe7a3', '#fff1bb', '#ffdaa0']), x, y, x + w, y - 2, p.random(0.5, 4));
    }
    mass(
      p,
      ['#ac94a3', '#efb39d'],
      [
        -70, 169, 71, 184, 140, 177, 218, 207, 278, 198, 351, 223, 402, 232, 464, 245, 531, 227, 609, 221, 715,
        193, 1026, 197, 1040, 290, -70, 290,
      ],
      17,
      -0.22,
      1.9,
    );
    mass(
      p,
      ['#697d99', '#af95a2'],
      [
        -70, 178, 37, 171, 80, 189, 123, 190, 131, 202, 174, 204, 198, 219, 255, 226, 280, 239, 340, 247, 354, 263,
        -70, 270,
      ],
      17,
      0.16,
      1.4,
    );
    for (let i = 0; i < 57; i++) {
      const x = p.random(34, 430),
        y = p.random(241, 263);
      stroke(p, p.pick(['#a695a0', '#c7a3a3', '#ebb19b']), x, y, x + p.random(8, 73), y, p.random(0.6, 4.2));
    }
  }
  function sea(p) {
    p.wash(rect(-74, 257, 1110, 320), ['#77b9bb', '#21869a', '#09627c', '#164363'], {
      size: 12,
      edge: 0,
      grain: 0.05,
    });
    const r = p.random;
    const colors = ['#457c9a', '#09657b', '#26949d', '#58bbb2', '#93cec1', '#346e83'];
    for (let i = 0; i < 1720; i++) {
      const x = r(-74, 1026),
        y = r(257, 564),
        t = (y - 257) / 268;
      const l = r(6, 74) * (0.39 + t);
      const h = r(0.48, 3.9) * (0.5 + t);
      const col = mix(p.pick(colors), t > 0.6 ? '#143a61' : '#89cfc1', abs(t - 0.51) * 1.17);
      stroke(p, col, x, y, x + l, y + l * r(-0.02, 0.04), h, h * r(-0.49, 0.46), r(0.1, 0.65));
    }
    for (let i = 0; i < 310; i++) {
      const y = r(257, 506),
        f = (y - 257) / 249;
      const x = 439 - 21 * f + (r() - r()) * (75 + 190 * f);
      const w = r(7, 112) * (f + 0.45);
      const col = mix(
        p.pick(['#ffce93', '#f59474', '#ffedaf', '#fac989']),
        '#238597',
        clamp(0.26 + f * 0.7 + abs(439 - x) / 470),
      );
      stroke(p, col, x - w * 0.5, y, x + w * 0.5, y + 1, r(0.7, 5.6), r(-1.2, 1.2));
    }
    for (let i = 0; i < 160; i++) {
      const y = r(281, 414),
        x = r(585, 1040) - (y - 291) * 0.45;
      const w = r(15, 98);
      stroke(p, p.pick(['#115675', '#1e627f', '#085c75', '#114965']), x, y, x + w, y - 1, r(0.9, 6.4), r(-2, 1.9));
    }
    stroke(p, '#ffeec0', 298, 256.8, 598, 256.8, 2);
  }
  function shingle(p, x, y, scale) {
    local(p, x, y, scale, 0, () => {
      mass(p, ['#ffe9b9', '#e5b483'], [0, 0, 0, -28, 18, -46, 38, -28, 38, 0], 7, 0, 0.4);
      mass(p, ['#547585', '#38556a'], [38, -30, 75, -30, 75, -1, 38, 0], 6, 0, 0.4);
      mass(p, ['#ed8355', '#aa3e37'], [16, -48, 57, -48, 80, -26, 37, -26], 6, -0.04, 0.35);
      mark(p, '#913e39', [-3, -25, 17, -48, 39, -26, 80, -26], 3);
      mark(p, '#ffd183', [-4, -27, 17, -49, 55, -49], 2);
      stroke(p, '#573f46', 62, -33, 62, -54, 5, 0, 1, 0.92);
      stroke(p, '#ffde94', 59, -35, 59, -54, 2);
      stroke(p, '#71414b', 17, -1, 17, -19, 9, 0, 1, 0.96);
      for (let i = 0; i < 3; i++) {
        stroke(p, '#19394e', 45 + i * 11, -18, 45 + i * 11, -8, 5, 0, 0.87, 0.87);
        stroke(p, '#ffd893', 44 + i * 11, -17, 44 + i * 11, -9, 1.6, 0, 1, 0.98);
      }
      fleck(p, '#444455', 18, -31, 5, 5);
    });
  }
  function lighthouse(p) {
    local(p, 724, 212, 1, -0.017, () => {
      const r = p.random;
      mass(p, ['#fff7c8', '#efd2a1', '#dab189'], [-27, 0, -16, -118, 16, -118, 28, 0], 12, 1.48, 0.34, 0.035);
      mass(p, ['#7795a2', '#487588', '#38556c'], [1, -116, 17, -118, 29, 0, 4, 0], 8, 1.45, 0.28);
      mass(p, ['#ff9353', '#ea603f'], [-22, -52, -20, -78, 2, -76, 3, -50], 6, 0, 0.3);
      mass(p, '#9d3e3c', [2, -76, 20, -79, 23, -53, 3, -50], 6, 0, 0.27);
      for (let i = 0; i < 24; i++) {
        const y = r(-111, -6),
          x = r(-15, 17);
        stroke(p, x > 2 ? '#98a7a0' : '#f6bc80', x, y, x + r(1.5, 5), y, r(0.55, 1.4));
      }
      for (const y of [-99, -65, -34]) {
        stroke(p, '#3e4050', -6, y, -6, y + 7, 4, 0, 0.97, 0.93);
        stroke(p, '#ffdf96', -4, y, -4, y + 8, 1.5);
        stroke(p, '#234257', 10, y - 3, 10, y + 4, 3, 0, 0.97, 0.89);
      }
      stroke(p, '#554752', -6, -1, -6, -20, 9, 0, 1, 0.82);
      mass(p, '#473b45', [-16, -106, 15, -105, 24, -117, -23, -117], 6);
      stroke(p, '#dc7951', -21, -114, 23, -114, 3, 0, 0.98, 0.84);
      mass(p, ['#f0b75a', '#fff1a8'], [-13, -117, -13, -140, 13, -140, 13, -117], 6);
      for (const x of [-13, -7, 4, 12])
        stroke(p, '#423a47', x, -116, x, -141, x === -13 || x === 12 ? 3 : 1.35, 0, 1, 1);
      mass(
        p,
        ['#b34635', '#81313a'],
        [-19, -139, -14, -146, -6, -151, 0, -157, 7, -151, 13, -147, 19, -139],
        6,
        0,
        0.31,
      );
      stroke(p, '#ffac53', -19, -140, -1, -156, 4, -3, 0.8, 0.8);
      stroke(p, '#423840', -20, -138, 20, -138, 3, 0, 1, 0.94);
      for (let x = -22; x <= 22; x += 5.5) stroke(p, '#413643', x, -115, x, -124, 1.44, 0, 0.94, 0.9);
      mark(p, '#363643', [-23, -124, 1, -123, 23, -124], 1.75);
      stroke(p, '#413543', 0, -153, 0, -170, 2.5);
      fleck(p, '#ffca64', 0, -165, 3.5, 4);
      glow(p, -5, -128, 31, 26, '#fff378', 0.54);
      fleck(p, '#fffde7', -3, -129, 9, 10);
    });
  }

  function crag(p, x, y, width, height, colors, lean = 0.19) {
    const { random: r } = p;
    const u = x - height * lean;
    const a = r(0.32, 0.63);
    mass(
      p,
      [colors[1], colors[2]],
      [
        x,
        y,
        x + width * 0.54,
        y - height * 0.14,
        x + width,
        y - height * 0.02,
        u + width * 0.8,
        y + height * 0.87,
        u + width * 0.18,
        y + height,
        u - width * 0.22,
        y + height * 0.7,
      ],
      min(18, width * 0.35),
      -1.22,
      1.3,
    );
    mass(
      p,
      [colors[0], colors[1]],
      [
        x,
        y,
        x + width * a,
        y - height * 0.11,
        x + width * 0.25,
        y + height * 0.34,
        u + width * 0.13,
        y + height * 0.51,
        u,
        y + height * 0.76,
        u - width * 0.28,
        y + height * 0.68,
      ],
      min(11, width * 0.27),
      -1.27,
      0.97,
    );
    for (let i = 0; i < 14; i++) {
      const f = r(),
        t = r(0.04, 0.69),
        len = r(0.13, 0.49);
      const q = x + f * width - height * lean * t,
        v = y + height * t;
      stroke(
        p,
        p.pick(colors),
        q,
        v,
        q - height * len * lean - r(0, 6),
        v + len * height,
        r(0.7, width * 0.16),
        r(-3, 3),
      );
    }
  }
  function headland(p) {
    const r = p.random;
    mass(
      p,
      ['#434d64', '#1c3e57'],
      [
        513, 288, 529, 276, 577, 265, 604, 219, 676, 207, 707, 193, 815, 190, 907, 179, 978, 132, 1038, 159, 1038,
        317, 942, 321, 865, 311, 746, 303, 710, 311, 632, 295, 570, 297,
      ],
      19,
      -1.22,
    );
    const granite = ['#ce8a72', '#755b65', '#3b4963', '#213e54'];
    const shadow = ['#86717b', '#4c546b', '#34475e', '#1a3953'];
    for (const [x, y, w, h] of [
      [533, 274, 35, 16],
      [561, 257, 31, 30],
      [592, 239, 56, 58],
      [611, 219, 54, 62],
      [652, 222, 43, 76],
      [684, 220, 62, 74],
      [733, 207, 71, 108],
      [783, 223, 67, 77],
      [809, 199, 73, 122],
      [868, 195, 73, 132],
      [924, 169, 97, 149],
      [991, 151, 73, 154],
    ]) {
      crag(p, x, y, w, h, x < 796 ? granite : shadow, 0.31);
    }
    for (let i = 0; i < 42; i++) {
      const x = r(512, 1024),
        y = 288 + (x - 512) * 0.068 + r(-7, 8);
      fleck(p, p.pick(['#213f59', '#1f4760', '#39596b', '#545167']), x, y, r(14, 76), r(5, 13), -3);
      stroke(p, p.pick(['#a4dacf', '#dbd5bb', '#539d9c']), x - 19, y + 4, x + r(12, 54), y + 5, r(0.74, 2.7), 0.7);
    }
    const ledge = [
      563, 260, 595, 220, 619, 218, 633, 208, 699, 198, 722, 199, 804, 191, 835, 193, 884, 181, 917, 164, 978, 147,
      1030, 151, 1038, 199, 978, 175, 944, 192, 897, 194, 876, 219, 842, 222, 806, 231, 779, 213, 738, 227, 681,
      217, 658, 231, 619, 229, 600, 246,
    ];
    mass(p, ['#688159', '#af974f', '#dfb35a'], ledge, 13, -0.19, 1.7);
    for (let i = 0; i < 24; i++) {
      const x = r(747, 1034),
        y = 210 - (x - 750) * 0.18 + r(-7, 8);
      const h = r(21, 73);
      stroke(p, '#2d4648', x, y, x - 8, y - h, 4, -1, 1, 0.53);
      for (let k = 0; k < 5; k++) {
        const z = r(0.37, 1);
        stroke(p, '#2e4749', x - 5 * z, y - h * z, x - 5 * z - r(-11, 15), y - h * z - 7, 2.4);
      }
      crown(p, x - 8, y - h * 0.73, r(24, 56), h * 0.86, ['#274954', '#31544d', '#446449', '#78864b'], 1.1, -0.66);
    }
    shingle(p, 773, 201, 0.64);
    shingle(p, 641, 219, 0.51);
    lighthouse(p);
    for (let i = 0; i < 17; i++) {
      const x = r(625, 1024);
      const y = 226 - (x - 620) * 0.094 + r(-4, 8);
      crown(p, x, y, r(21, 67), r(9, 25), ['#314e4d', '#547454', '#939442', '#d3ab4b'], 0.8);
    }
    for (let i = 0; i < 120; i++) {
      const x = r(591, 1014),
        y = 230 - (x - 590) * 0.092 + r(-10, 11);
      stroke(
        p,
        p.pick(['#578355', '#dfaf4c', '#ffce68', '#aeaf54']),
        x,
        y,
        x + r(4, 26),
        y - r(0.1, 6),
        r(0.75, 3.9),
        0.9,
      );
    }
    mark(p, '#f9daa2', [602, 220, 637, 216, 674, 211, 702, 207], 1.4);
    for (let k = 0; k < 11; k++)
      stroke(p, '#ffe5a6', 606 + k * 9.3, 224 - k * 1.37, 607 + k * 9.3, 217 - k * 1.37, 1.5, 0, 1, 1);
    for (const [x, y, w, h] of [
      [547, 298, 31, 15],
      [610, 305, 51, 28],
      [666, 310, 31, 18],
      [838, 326, 83, 29],
      [911, 320, 42, 23],
    ]) {
      crag(p, x, y - h * 0.57, w, h, shadow);
      stroke(p, '#a4cec0', x - w * 0.18, y + h * 0.36, x + w * 1.28, y + h * 0.33, 1.9);
    }
  }
  function coastFrame(p) {
    const r = p.random;
    mass(
      p,
      ['#193b4c', '#103047'],
      [-70, 353, -14, 309, 49, 355, 78, 393, 144, 421, 237, 421, 298, 493, 378, 575, -70, 580],
      21,
      0.4,
    );
    for (const [x, y, w, h] of [
      [-28, 336, 122, 191],
      [103, 420, 134, 126],
      [206, 445, 99, 119],
      [336, 538, 100, 73],
      [857, 523, 96, 91],
      [935, 482, 140, 130],
    ]) {
      crag(p, x, y, w, h, ['#49696a', '#254957', '#132d42', '#0e2b3c'], -0.32);
    }
    // Salt-bent black pine, with openings between the pads of needles.
    mark(p, '#173543', [-64, 441, 3, 293, 37, 201, 28, 151, 43, 77, 28, -39], 47, 15);
    mark(p, '#132f43', [18, 261, 53, 171, 120, 129, 169, 66, 236, 51], 19, 4);
    mark(p, '#6a5147', [34, 193, 49, 173, 120, 132, 154, 91], 6, 1.4);
    mark(p, '#1a3546', [93, 142, 138, 135, 178, 109, 230, 116, 256, 101], 7, 1);
    mark(p, '#1b3440', [30, 195, 91, 186, 121, 171, 166, 168], 10, 2);
    mark(p, '#904c37', [33, 164, 43, 113, 38, 69], 5, 1.6);
    for (const [x, y, w, h] of [
      [24, 18, 246, 131],
      [123, 39, 187, 94],
      [194, 6, 212, 109],
      [282, 7, 130, 64],
      [172, 70, 108, 65],
      [252, 41, 146, 51],
      [24, 115, 94, 87],
      [68, 175, 85, 45],
      [195, 103, 94, 46],
      [243, 104, 89, 28],
      [127, 166, 107, 34],
      [56, 230, 79, 33],
    ]) {
      crown(p, x, y, w, h, ['#122e3b', '#113642', '#20494c', '#286453', '#58784c'], 1.5, -0.19);
      for (let i = 0; i < 22; i++) {
        const u = x + r(-0.43, 0.47) * w;
        const v = y + r(-0.28, 0.31) * h;
        p.fan(u, v, r(-1.41, -0.3), r(4, 23), r(1, 3), ['#254e4b', '#183947', '#48805c', '#103043'], {
          count: 5,
          spread: 2.2,
        });
      }
    }
    for (const [x, y, s] of [
      [49, 386, 1.2],
      [107, 426, 0.67],
      [169, 455, 1.2],
      [254, 520, 1.1],
      [923, 527, 0.99],
      [1003, 481, 1.2],
    ]) {
      local(p, x, y, s, 0, () => {
        crown(p, 0, 17, 168, 80, ['#123244', '#12444b', '#205b51', '#538055'], 2);
        for (let i = 0; i < 46; i++) {
          const u = r(-65, 64),
            v = r(-16, 50);
          p.fan(u, v, r(-1.9, -0.7), r(14, 53), r(2, 8), ['#0b3946', '#2a6451', '#78914a', '#33664e', '#163d40'], {
            count: 5,
          });
        }
        for (let i = 0; i < 32; i++) {
          const u = r(-64, 69),
            v = r(-34, 39);
          const k = r(3, 11);
          stroke(p, '#8b9a55', u - 9, v + 24, u, v, 1.3, -2);
          fleck(p, p.pick(['#ffb342', '#ffdb7d', '#e25c30', '#ed7935']), u, v, k, k * 0.76, -2);
          fleck(p, '#ffde61', u + 1, v - 2, k * 0.44, k * 0.32);
        }
      });
    }
  }
  function boat(p, t) {
    piece(p, 917, -122, -204, 268, 232, rig);
    const flap = sin(5 * t) * 3;
    mark(p, '#bd3030', [-23, -181, -39, -184 + flap, -55, -181 + flap, -68, -184 - flap], 10, 1);
    stroke(p, '#ff9b45', -24, -185, -52, -185 + flap, 2, 1);
  }
  function rig(p) {
    const r = p.random;
    // Wet gunwale, two stays and the notch of sea between the two sails.
    mark(p, '#353247', [-100, -18, -42, -26, 22, -25, 104, -36], 4);
    mark(p, '#322d3d', [-20, -18, -23, -186], 4.5, 2.3);
    mark(p, '#fed47a', [-19, -18, -22, -186], 1.3, 0.87);
    mark(p, '#3a3543', [-96, -17, -23, -174, 91, -30], 1.32, 0.91);
    mark(p, '#554450', [45, -34, -23, -153, -77, -14], 1, 0.68);
    stroke(p, '#443744', -18, -17, -101, -83, 3.1, 0, 1, 0.77);
    stroke(p, '#f8cf74', -18, -18, -101, -84, 1.1, 0, 1, 0.87);
    const full = 2;
    mass(
      p,
      ['#ee6131', '#eb4823', '#af2426'],
      [
        -24,
        -168,
        -29,
        -147,
        -34,
        -112,
        -34,
        -71,
        -28,
        -32,
        -55,
        -32,
        -84,
        -38,
        -105,
        -46,
        -99 + full,
        -82,
        -83 + full,
        -109,
        -57,
        -137,
      ],
      17,
      -1.1,
      0.6,
      0.069,
    );
    mass(
      p,
      ['#fff3b2', '#ffb95e', '#fb7032'],
      [-12, -151, 11, -112, 41, -78, 83, -38, 46, -41, 12, -38, -13, -31, -7 + full, -64, -7, -95],
      12,
      0.99,
      0.35,
    );
    mass(
      p,
      ['#ed6b31', '#d53223'],
      [25, -87, 49, -66, 83, -38, 46, -41, 13, -38, -13, -31, -8, -54, 12, -64],
      10,
      -0.22,
      0.29,
    );
    for (let j = 0; j < 4; j++) {
      const s = (j + 1) / 5;
      const x = -24 - 83 * s - 9 * sin(s * PI),
        y = -168 + s * 122;
      stroke(p, '#ff9660', x, y, -30, -167 + s * 136, 1.3, 3, 1, 0.6);
    }
    mark(p, '#ff9c50', [-24, -168, -57, -137, -83 + full, -109, -99 + full, -82, -105, -46], 2.4, 1.3);
    mark(p, '#ffc767', [-14, -152, 13, -110, 43, -75, 82, -39], 2, 1.4);
    for (let j = 0; j < 28; j++) {
      const u = r(0.08, 0.83),
        x = -29 - u * 76;
      const y = -159 + u * 119;
      stroke(
        p,
        p.pick(['#f68137', '#e1562c', '#b52c24', '#f25e30']),
        x,
        y + r(5, 19),
        x - r(1, 13),
        y + r(24, 34),
        r(0.9, 3.2),
        r(0.4, 4),
        0.32,
      );
    }
    stroke(p, '#7f2c31', -99, -42, -22, -30, 3.3, 4, 1, 1);
    stroke(p, '#342f3c', -105, -43, -20, -29, 2.4, 4, 1, 1);
    // A hand on the sheet.
    fleck(p, '#4d3031', -59, -41, 9, 12);
    stroke(p, '#263243', -65, -18, -59, -37, 13, 1, 1, 0.67);
    stroke(p, '#f6c665', -63, -26, -59, -36, 8, 1, 1, 0.76);
    mark(p, '#e4ad66', [-58, -34, -51, -30, -44, -36], 3.85, 2);
    stroke(p, '#e39b55', -69, -44, -49, -45, 3.7);
    stroke(p, '#ffd272', -64, -45, -55, -46, 6, 0, 1, 1);
    mass(
      p,
      ['#2f4053', '#152f46'],
      [-108, -21, -68, -16, -17, -17, 56, -27, 109, -37, 92, -16, 58, -3, -63, 1, -96, -5],
      10,
      -0.09,
      0.56,
    );
    mark(p, '#f4b660', [-108, -22, -69, -17, -13, -18, 53, -27, 109, -37], 4.7, 3.5);
    mark(p, '#de5231', [-93, -8, -40, -4, 41, -8, 93, -20], 4, 2.2);
    for (let i = 0; i < 5; i++) fleck(p, '#ffcd77', -12 + i * 15, -12 - i * 1.8, 4.8, 2.9);
    stroke(p, '#3b323e', 81, -30, 127, -46, 2.5, 0, 1, 0.49);
    stroke(p, '#163447', -89, -10, -105, 10, 5, 0, 1, 0.67);
  }
  function gull(p, x, y, w, t, col) {
    const h = sin(t) * w * 0.28 - w * 0.07;
    stroke(p, col, x - w * 0.55, y + h, x, y, w * 0.079, -0.146 * w, 0.03, 0.53);
    stroke(p, col, x + w * 0.48, y + h * 0.8, x, y, w * 0.099, -0.15 * w, 0.02, 0.61);
    fleck(p, col, x + 1, y, w * 0.23, w * 0.055);
  }
  function coast(ctx, n, opts, bad) {
    const { p, layer } = camera(ctx, 'tide', opts);
    const a = (n / 168) * TAU,
      d = opts.drift * sin(a - 0.44);
    layer(801, coastSky, d * 1.6);
    veil(p, '#ffdfab', opts.air * 0.22, 0, 268);
    layer(802, sea, d * 3.5);
    const light = opts.light * (0.78 + 0.22 * cos(a - 2));
    glow(p, 445 + d * 1.6, 194, 305, 245, '#ffdf8b', light * 0.24);
    alpha(p, light, () => {
      p.shaft(372 + d * 8, 28, 130 + d * 12, 302, 101, '#fff4b2', 0.25);
      p.shaft(440 + d * 8, 51, 253 + d * 14, 310, 35, '#fff4b2', 0.25);
    });
    layer(803, headland, d * 6);
    glow(p, 663, 167, 624, 230, '#ffd8ad', opts.air * 0.15);
    const r = G.brush(ctx, 231).random;
    // The far shower thins just before the amber reflection broadens.
    const rain = 0.5 + 0.5 * cos(a + 0.49);
    glow(p, 148, 154, 430, 256, '#464376', 0.47 * rain);
    glow(p, 254, 195, 288, 150, '#ffb453', 0.14 * (1 - rain));
    const beacon = Math.pow(0.5 + 0.5 * cos(a - 4.81), 12);
    glow(p, 720 + 6 * d, 83, 35, 32, '#fff598', (0.14 + 0.65 * beacon) * light);
    alpha(p, beacon * light, () => stroke(p, '#fffceb', 685 + 6 * d, 84, 749 + 6 * d, 83, 2, -0.3, 0.12, 0.07));
    alpha(p, 0.075 + 0.53 * rain, () => {
      for (let j = 0; j < 83; j++) {
        const z = r(0, TAU),
          y = 167 + cycle(z + a / PI) * 112;
        const x = r(12, 318) + 27 * sin(a) - y * 0.46;
        const h = r(7, 26);
        alpha(p, clamp((249 - y) / 24) * clamp((y - 167) / 24), () =>
          stroke(p, '#c7ddee', x, y, x - h * 0.5, y + h, r(0.6, 1.5), 0, 0.2, 0.55),
        );
      }
    });
    for (let j = 0; j < 169; j++) {
      const phase = r(0, TAU);
      const y = r(257, 500) + sin(a * 3 + phase) * 2,
        f = (y - 257) / 245;
      const u = 440 + d * 1.6 - 25 * f + (r() - r()) * (98 + 126 * f);
      const w = r(3, 51) * (0.37 + f) * (0.82 + 0.28 * sin(a * 4 + phase));
      const col = p.pick(['#ffdea0', '#ffb067', '#fffed3', '#f3ffc8']);
      alpha(p, light * (0.68 + 0.4 * cos(phase + a * 3)) * (1 - 0.57 * f), () => {
        stroke(p, col, u - w * 0.5, y, u + w * 0.5, y, 2.38, 0.6, 0.18);
      });
    }
    for (let j = 0; j < 86; j++) {
      const phase = r(0, TAU),
        x = r(-40, 968) + sin(phase + a * 2) * 8,
        y = r(318, 544) + 2 * sin(a * 3 + phase);
      const w = r(12, 82) * (0.86 + 0.17 * sin(a * 4 + phase));
      stroke(p, ['#1a6178', '#72c5b5', '#349ea7', '#52aba4'][j % 4], x, y, x + w, y + 2, r(0.8, 2.8), -1.77);
    }
    const u = 432 + d * 24 + sin(a - 0.87) * 24,
      v = 373 + sin(2 * a) * 4 + sin(4 * a) * 2;
    const roll = sin(2 * a + 0.42) * 0.033 + sin(4 * a) * 0.011;
    if (bad) {
      ctx.save();
      ctx.translate(u - 84, v + 21);
      ctx.scale(1, -0.74);
      ctx.globalAlpha = 0.91;
      boat(G.brush(ctx, 917, opts.tooth), a);
      ctx.restore();
    } else {
      const q = G.brush(ctx, 940, opts.tooth);
      for (let j = 0; j < 154; j++) {
        const t = q.random(),
          phase = q.random(0, TAU);
        const y = v + t * 122 + sin(a * 3 + phase) * 3;
        const x = u + q.random(-97, 67) * (1 - t * 0.8) - t * 27 + sin(a * 2 + t * 37) * 8;
        const w = q.random(10, 68) * (1 - t * 0.52);
        const pigment = t < 0.15 ? '#112f48' : q.pick(['#f25b31', '#cf3c31', '#c6573e', '#ffae55', '#24445e']);
        alpha(q, (1 - t * 0.85) * (0.64 + 0.22 * cos(phase + a * 4)), () =>
          stroke(q, pigment, x - w / 2, y, x + w / 2, y + 1, q.random(1.6, 5.8), q.random(-1.3, 1.3)),
        );
      }
    }
    for (let i = 0; i < 37; i++) {
      const t = cycle(r() + (a / TAU) * 2);
      const x = u + 64 - t * 279,
        y = v + 3 + sin(t * 13 + a * 3) * 3 + r(-3, 5) + t * 12;
      stroke(p, ['#c1e1ca', '#f9e5c1', '#64bcbc', '#7adcd5'][i % 4], x, y, x - r(16, 77), y + 2, r(0.8, 3.8), 1.7);
    }
    local(p, u, v, 1, roll, () => boat(G.brush(ctx, 917, opts.tooth), a));
    for (let i = 0; i < 28; i++) {
      const x = u + 89 - r(4, 62),
        y = v - 12 + r(-3, 7) + sin(3 * a + i) * 2;
      stroke(p, ['#b8e6d2', '#f4f8d8', '#64c5ba'][i % 3], x, y, x - r(9, 39), y + 6, r(1, 3.2), 1.8);
    }
    for (let i = 0; i < 3; i++)
      gull(
        p,
        541 + i * 47 + sin(a + i * 0.37) * 36,
        126 - i * 17 + cos(a + i * 0.68) * 24,
        39 - i * 7,
        a * 3 + i,
        '#494052',
      );
    layer(804, coastFrame, 23 * d, 2 * cos(a) * opts.drift);
  }

  // Beech ravine. The stone course follows the road and the arch below it.
  const road = (x) => 303 + 0.00041 * (x - 491) ** 2;
  const arch = (x) => 371 + 154 * (1 - sqrt(max(0, 1 - ((x - 491) / 267) ** 2)));
  function stem(p, x, y, h, w, lean, colors) {
    const r = p.random;
    const offsets = [0, r(-0.26, 0.26), r(-0.28, 0.46), r(-0.42, 0.22), r(-0.6, 0.38)];
    const center = (t) => x + lean * t + offsets[min(4, floor(t * 4.001))] * w;
    for (let k = 0; k < 4; k++) {
      const t = k / 4,
        u = (k + 1) / 4;
      const a = center(t),
        b = center(u);
      const width = w * (1 - 0.53 * t);
      stroke(p, colors[0], a, y - t * h + 2, b, y - u * h - 4, width, r(-0.085, 0.085) * w, 1.09, 0.93);
      stroke(
        p,
        colors[1],
        a - width * 0.24,
        y - t * h,
        b - width * 0.22,
        y - u * h - 8,
        width * 0.52,
        -w * 0.05,
        0.95,
        0.57,
      );
      stroke(
        p,
        colors[2],
        a - width * 0.43,
        y - t * h,
        b - width * 0.35,
        y - u * h,
        width * 0.17,
        w * 0.05,
        0.7,
        0.28,
      );
      if (k > 0) {
        const dx = h * r(0.12, 0.36) * p.pick([-1, 1]);
        mark(
          p,
          colors[0],
          [a, y - t * h, a + dx * 0.54, y - t * h - h * 0.09, a + dx, y - t * h - h * 0.31],
          width * 0.44,
          0.7,
        );
      }
    }
  }
  function greenDistance(p) {
    const r = p.random;
    p.wash(frame, ['#d7e2a2', '#fff6af', '#bed896', '#6eb299', '#235e68'], {
      size: 26,
      angle: -0.51,
      grain: 0.03,
    });
    glow(p, 551, 99, 354, 330, '#fffbd2', 0.9);
    for (let k = 0; k < 3; k++) {
      const shade = ['#d1d998', '#a7c98d', '#78ad80'][k];
      for (let i = 0; i < 17; i++) {
        const x = r(-60, 1024),
          y = r(294, 362);
        if (abs(x - 518) < 122 && k > 0) continue;
        const c = mix(shade, '#ece698', r(0.02, 0.54));
        stem(p, x, y, r(300, 496), r(8, 34), r(-109, 77), [c, mix(c, '#eedc90', 0.14), mix(c, '#f5eaac', 0.29)]);
        crown(p, x, y - r(139, 306), r(70, 179), r(21, 88), [c, shade, '#bfd889', '#e2df7c'], 0.58, -0.45);
      }
    }
    for (let i = 0; i < 42; i++) {
      const x = r(-44, 1010),
        y = 314 - r(7, 31) - abs(x - 498) * 0.135;
      const h = r(28, 94);
      crown(p, x, y, r(67, 177), h, ['#73ac75', '#99bd73', '#a8cd6a', '#c7d674'], 0.73, 0.15);
    }
    mass(
      p,
      ['#558d6f', '#367675'],
      [-72, 315, 252, 286, 467, 314, 651, 304, 804, 259, 1032, 300, 1034, 480, -72, 471],
      25,
      -0.41,
    );
    for (let i = 0; i < 49; i++) {
      const x = r(5, 984),
        y = r(317, 436);
      stroke(
        p,
        p.pick(['#285b62', '#37806f', '#41917a', '#346366']),
        x,
        y,
        x + r(25, 162),
        y + r(-18, 14),
        r(9, 41),
        r(-6, 5),
      );
    }
    for (let i = 0; i < 44; i++) {
      const x = r(396, 544),
        y = r(322, 352);
      stroke(
        p,
        p.pick(['#99d7b7', '#76bfac', '#a2ceb1', '#56a599', '#b7e3ba']),
        x,
        y,
        x - r(7, 19),
        r(417, 468),
        r(3, 17),
        r(-4, 4),
        0.69,
        0.84,
      );
    }
    for (let i = 0; i < 27; i++) {
      const x = r(242, 696),
        y = r(402, 447);
      if (x > 384 && x < 528) continue;
      crown(p, x, y, r(29, 83), r(14, 49), ['#235351', '#28685e', '#387f65', '#569b65'], 0.63);
    }
    p.wash(rect(-72, 441, 1110, 144), ['#52ada0', '#1e7574', '#123c52'], { size: 12, edge: 1.9, grain: 0.065 });
    for (let i = 0; i < 235; i++) {
      const x = r(174, 777),
        y = r(440, 574);
      const col = p.pick(
        abs(x - 448) < 94
          ? ['#b2d99a', '#7bd3ac', '#6dae8c', '#42ae9f']
          : ['#196669', '#298380', '#4e927d', '#235f6a'],
      );
      stroke(p, col, x, y, x + r(7, 69), y + r(-2, 1), r(1, 4.2), r(-1, 2));
    }
    for (let i = 0; i < 78; i++) {
      const x = r(363, 533),
        y = r(436, 448);
      fleck(p, p.pick(['#8cd6b1', '#bce4bb', '#d0e6bb', '#a4cda6']), x, y, r(5, 32), r(1.4, 8.1));
    }
    for (let i = 0; i < 13; i++) {
      const x = i < 8 ? r(298, 366) : r(531, 620),
        y = r(449, 498);
      fleck(p, p.pick(['#173f4e', '#2d655d', '#155358']), x, y, r(15, 41), r(8, 21));
      stroke(p, '#75b797', x - 15, y + 4, x + 25, y + 6, 1.9);
    }
    for (let i = 0; i < 5; i++) {
      const x = i < 3 ? 339 + i * 34 : 552 + (i - 2) * 36;
      stem(p, x, 292, 386, r(7, 21), r(-47, 41), ['#8cb473', '#a4c876', '#b5cf72']);
    }
    glow(p, 517, 242, 207, 165, '#fff4a9', 0.57);
  }
  function broadleaf(p, x, y, scale, mirror) {
    const r = p.random;
    const c = p.ctx;
    c.save();
    c.translate(x, y);
    c.scale(scale * (mirror ? -1 : 1), scale);
    const shadow = '#153a42',
      dark = '#1c4d45',
      brown = '#355741',
      warm = '#807640';
    mass(
      p,
      [dark, shadow],
      [
        -95, 51, -26, -5, -14, -98, 2, -142, 12, -221, -3, -279, -10, -342, 3, -431, 42, -421, 56, -351, 66, -295,
        57, -241, 86, -190, 71, -132, 81, -77, 93, -29, 137, 11, 155, 37, 59, 19, -9, 51,
      ],
      28,
      1.48,
      2.5,
    );
    mark(p, brown, [130, 22, 76, -14, 62, -99, 78, -163, 50, -238, 56, -305, 32, -400], 27, 10);
    mark(p, warm, [137, 16, 85, -17, 71, -92, 86, -164, 59, -241, 63, -287], 11, 4);
    mark(p, '#98a24e', [130, 13, 81, -21, 73, -87], 5, 1.4);
    mark(p, shadow, [29, -130, -18, -191, -29, -251, -83, -348], 47, 12);
    mark(p, shadow, [44, -148, 116, -199, 130, -260, 199, -323, 276, -332, 338, -365], 48, 5);
    mark(p, brown, [59, -139, 118, -190, 135, -252, 199, -312, 266, -328, 329, -354], 16, 4);
    mark(p, warm, [81, -156, 121, -188, 138, -252, 190, -302], 6, 1.2);
    mark(p, shadow, [111, -183, 175, -207, 211, -239, 257, -246], 13, 2);
    mark(p, dark, [175, -207, 196, -204, 224, -213], 6, 1);
    mark(p, shadow, [142, -260, 159, -314, 155, -369], 16, 4);
    mark(p, dark, [190, -309, 227, -309, 286, -290], 9, 1.5);
    for (let i = 0; i < 176; i++) {
      const a = r(3, 60),
        b = r(-340, -9),
        len = r(8, 56);
      const q = a + 11 * sin(b * 0.035);
      stroke(
        p,
        p.pick(['#0f3840', '#193c3b', '#244a3e', '#28503e', '#315441', '#4b6237']),
        q,
        b,
        q + cos(b * 0.022) * 8,
        b + len,
        r(2, 12),
        r(-4, 5),
      );
    }
    for (let i = 0; i < 19; i++) {
      const d = r(-26, 68);
      mark(p, p.pick([brown, dark, shadow]), [d, -35, d + 16, 6, d + r(-106, 144), 28], r(11, 22), 0.7);
    }
    for (let i = 0; i < 41; i++) {
      const u = r(66, 301),
        v = r(-371, -298);
      crown(p, u, v, r(57, 162), r(27, 98), ['#153a41', '#1d5245', '#397343', '#74a33b', '#b0c844'], 0.72, -0.33);
    }
    for (let i = 0; i < 13; i++) {
      const u = r(143, 268),
        v = r(-256, -228);
      crown(p, u, v, r(37, 112), r(19, 62), ['#193e3d', '#336a42', '#458b46', '#87b53e'], 0.72, -0.45);
    }
    for (let i = 0; i < 12; i++) {
      const x = r(63, 183),
        y = r(-317, -261);
      const h = r(46, 172);
      stroke(p, '#405936', x, y, x + r(-7, 10), y + h, r(1, 2.8), r(-16, 13), 0.87, 0.26);
    }
    c.restore();
  }
  function greenSides(p) {
    const r = p.random;
    for (let i = 0; i < 13; i++) {
      const x = i > 6 ? r(711, 1030) : r(-43, 260);
      stem(p, x, r(294, 413), r(284, 495), r(23, 61), r(-133, 122), ['#366f5e', '#4e8462', '#9aa85c']);
    }
    for (let i = 0; i < 57; i++) {
      const x = i < 29 ? r(-57, 357) : r(643, 1022),
        y = 318 - abs(x - 467) * 0.17;
      crown(
        p,
        x,
        y + r(-33, 32),
        r(48, 119),
        r(26, 92),
        ['#205f53', '#2e8053', '#559f4c', '#8cb743', '#c0cf53'],
        0.69,
        -0.61,
      );
    }
    for (let i = 0; i < 32; i++) {
      const x = r(89, 862),
        y = 30 - 43 * cos(x * 0.015);
      if (x > 445 && x < 636) continue;
      crown(p, x, y, r(57, 155), r(34, 83), ['#305f40', '#468d3f', '#84ae3d', '#beda52', '#e4e964'], 0.91, 0.36);
    }
    broadleaf(p, 47, 367, 1.13, false);
    broadleaf(p, 933, 348, 1.1, true);
    for (let i = 0; i < 72; i++) {
      const x = i < 34 ? r(-35, 248) : r(700, 1013),
        y = road(x) - r(8, 59);
      crown(p, x, y, r(33, 126), r(23, 66), ['#143d3d', '#1c5340', '#327846', '#6d9d3d', '#97b043'], 0.79, -0.22);
    }
  }
  function bridge(p) {
    const r = p.random;
    const under = [];
    for (let x = -75; x <= 1058; x += 15) under.push([x, road(x) - 4]);
    under.push([1058, 595], [758, 580]);
    for (let i = 0; i <= 60; i++) under.push([491 + 267 * cos((PI * i) / 60), 525 - 154 * sin((PI * i) / 60)]);
    under.push([223, 583], [-75, 580]);
    p.wash(under, ['#44594a', '#263c40', '#132e3b'], { size: 24, angle: -0.055, grain: 0.073, edge: 1.1 });
    const soffit = [];
    for (let i = 0; i <= 62; i++) soffit.push([490 + 267 * cos((PI * i) / 62), 528 - 158 * sin((PI * i) / 62)]);
    for (let i = 62; i >= 0; i--) soffit.push([513 + 245 * cos((PI * i) / 62), 534 - 145 * sin((PI * i) / 62)]);
    p.wash(soffit, ['#101e2b', '#0f3541'], { size: 20, grain: 0.037 });
    for (let k = 0; k < 8; k++) {
      let x = 32 + r(-71, 28);
      while (x < 1036) {
        const w = r(32, 83),
          y = road(x) + 17 + k * 21;
        if (abs(x - 491) < 271 && y >= arch(x) - 29) {
          x += w;
          continue;
        }
        const y1 = road(x + w) + 17 + k * 21;
        const shade = mix(
          p.pick(['#4f604c', '#52624b', '#3e5349', '#6e7350', '#435948']),
          '#103143',
          clamp(0.135 * k),
        );
        stroke(p, shade, x, y + 9, x + w - 2, y1 + 10, r(17, 23), -1, 0.85, 0.93);
        stroke(p, mix(shade, '#8ca75d', 0.26), x + 3, y + 3, x + w - 9, y1 + 3, r(1.5, 4), 1.5, 0.63, 0.38);
        x += w;
      }
    }
    for (let i = 0; i < 33; i++) {
      const a = (i * PI) / 33 + 0.003,
        b = ((i + 1) * PI) / 33 - 0.003;
      const wedge = (t, d) => [491 + (267 + d) * cos(t), 525 - (154 + d) * sin(t)];
      const p1 = wedge(a, 0),
        p2 = wedge(b, 0),
        p3 = wedge(b, r(25, 30)),
        p4 = wedge(a, r(25, 30));
      const col = p.pick(['#657355', '#62684e', '#586751', '#445652', '#4d6050']);
      p.wash([p1, p2, p3, p4], [col, mix(col, '#153243', 0.72)], { size: 11, angle: a - 0.03, edge: 0.65 });
      p.line([p4, p3], 2.7, mix(col, '#a9b748', 0.29), 0.7);
    }
    for (let x = -60; x < 1020; x += 38) {
      const y = road(x),
        v = road(x + 38);
      stroke(p, '#576339', x - 4, y + 8, x + 41, v + 8, 23, -1, 1, 1);
      stroke(p, '#928348', x - 3, y + 4, x + 40, v + 4, 15, 1, 1, 1);
      stroke(p, '#f2d477', x - 4, y - 2, x + 40, v - 2, 7, 1, 1, 1);
    }
    for (let i = 0; i < 370; i++) {
      const x = r(45, 930),
        y = road(x) + r(4, 24),
        w = r(4, 32);
      const col = p.pick(['#315842', '#53713e', '#76943e', '#adc34a', '#a39446']);
      stroke(p, col, x, y, x + w, y + (x - 492) * 0.00084 * w, r(2.4, 8.9), r(-2, 2));
      if (i % 6 === 1) p.fan(x, y, -1.35, r(5, 17), 2, col, { count: 4 });
    }
    for (let i = 0; i < 67; i++) {
      const x = r(131, 844),
        y = road(x) + 13;
      const h = r(15, 77);
      const col = p.pick(['#375c3e', '#356136', '#5d7f39', '#244935']);
      stroke(p, col, x, y, x + r(-7, 7), y + h, r(2, 6), 4);
      for (let k = 0; k < 13; k++) {
        const v = y + (k * h) / 13;
        stroke(
          p,
          mix(col, '#94aa44', r(0.01, 0.21)),
          x + sin(k) * 3,
          v,
          x + r(-11, 7),
          v + r(6, 15),
          r(0.85, 6),
          1,
          0.54,
        );
      }
    }
    for (let i = 0; i < 29; i++) {
      const x = i < 12 ? r(86, 336) : r(655, 911);
      const y = road(x) + r(8, 44);
      crown(p, x, y, r(32, 72), r(13, 44), ['#24513f', '#376737', '#59863d', '#82a640'], 0.75);
    }
  }

  function fern(p, x, y, s, angle) {
    local(p, x, y, s, angle, () => {
      const r = p.random;
      stroke(p, '#608648', 0, 0, 22, -113, 2.4, -16, 1, 0.27);
      const shade = p.pick(['#246b4f', '#4c8e47', '#28774d', '#1b624b', '#186451']);
      for (let i = 1; i < 16; i++) {
        const k = i / 16,
          h = 7 + 25 * sin(k * PI),
          u = 22 * k - 16 * sin(k * PI),
          v = -112 * k;
        const col = mix(shade, '#b6c143', k * 0.29);
        stroke(p, col, u, v, u - h * 0.83 - 1, v - h * 0.72, 10 - k * 6, -h * 0.23, 0.72, 0.015);
        stroke(p, col, u - 1, v + 1, u + h * 1.13, v - h * 0.5, 13 - k * 8, -h * 0.15, 0.51, 0.018);
        stroke(p, mix(col, '#c1d456', r(0.15, 0.46)), u, v, u + h, v - h * 0.45, 2, -h * 0.18, 0.41);
      }
    });
  }
  function foliage(p) {
    const r = p.random;
    mass(
      p,
      ['#103840', '#0d2736'],
      [-70, 332, 35, 328, 98, 363, 136, 434, 202, 447, 324, 555, 352, 580, -70, 580],
      18,
      0.41,
    );
    mass(
      p,
      ['#183f3e', '#092b39'],
      [619, 581, 676, 536, 742, 495, 831, 424, 890, 332, 1031, 291, 1035, 581],
      18,
      -0.45,
    );
    mark(p, '#0d303b', [-27, 414, 25, 268, 2, 157, -16, 36, 54, -65], 94, 54);
    mark(p, '#0d2f39', [982, 331, 960, 253, 987, 183, 944, 110, 899, 56, 886, -47], 87, 43);
    for (let i = 0; i < 31; i++) {
      const x = i < 14 ? r(-56, 277) : r(717, 1064),
        y = road(x) + r(48, 165);
      crown(p, x, y, r(55, 137), r(55, 138), ['#0c2632', '#0e353d', '#164b42', '#235a42'], 1, -0.59);
    }
    for (let i = 0; i < 36; i++) {
      const x = i < 18 ? r(-36, 294) : r(698, 1084);
      const y = 560 - (abs(x - 468) - 239) * 0.45 + r(-34, 37);
      fern(p, x, y, r(0.36, 1.24), r(-1.31, 1.09));
    }
    for (let i = 0; i < 68; i++) {
      const x = i < 33 ? r(20, 319) : r(650, 983);
      const y = 566 - (abs(x - 468) - 172) * 0.46 + r(-27, 38);
      stroke(p, '#509451', x - 12, y + 34, x, y, 1.4, -3, 0.95);
      for (let j = 0; j < 6; j++) {
        const t = (TAU * j) / 6;
        fleck(
          p,
          p.pick(['#f3963d', '#fabb4c', '#ed5832', '#ffc74c']),
          x + 4 * cos(t),
          y + 3.5 * sin(t),
          5,
          4.6,
          sin(t) * 3,
        );
      }
      fleck(p, '#ffdf6f', x, y, 4.5, 4.5);
    }
    for (let i = 0; i < 33; i++) {
      const x = i < 16 ? r(-60, 249) : r(746, 1044),
        y = 48 - 89 * cos((x - 485) * 0.011) + r(-36, 39);
      crown(p, x, y, r(72, 202), r(49, 107), ['#102c38', '#123941', '#194f47', '#276142'], 0.7, 0.19);
    }
  }
  function fringe(p) {
    const r = p.random;
    mark(p, '#0e2b36', [-15, 206, 58, 198, 134, 156, 213, 147, 272, 111, 353, 89], 27, 3);
    mark(p, '#22453c', [11, 210, 71, 198, 136, 160, 206, 151, 249, 134], 8, 2);
    mark(p, '#112d36', [159, 162, 246, 174, 286, 165, 338, 184], 9, 1.9);
    mark(p, '#102f34', [973, 178, 871, 142, 804, 129, 754, 81, 677, 66], 22, 4.3);
    for (let i = 0; i < 35; i++) {
      const x = i < 18 ? r(91, 327) : r(743, 934);
      const y = i < 18 ? 202 - 0.33 * x + r(-29, 16) : 148 + (x - 829) * 0.21 + r(-26, 8);
      const len = r(23, 86);
      stroke(p, '#255745', x, y, x - 3, y + len, r(1, 2.9), r(-5, 11));
      for (let k = 0; k < 7; k++) {
        const a = r(0, len * 0.76);
        stroke(
          p,
          p.pick(['#214636', '#426e38', '#3e783b', '#76a537']),
          x,
          y + a,
          x + r(-11, 11),
          y + a + r(5, 15),
          r(2, 7),
          1,
          0.45,
        );
      }
    }
    for (const [x, y, w, h] of [
      [229, 166, 103, 32],
      [285, 156, 66, 28],
      [302, 111, 115, 46],
      [165, 185, 104, 37],
      [359, 71, 110, 53],
      [384, 25, 88, 47],
      [689, 69, 118, 37],
      [795, 102, 120, 39],
      [765, 144, 98, 41],
      [845, 182, 99, 42],
    ]) {
      crown(p, x, y, w, h, ['#215342', '#307042', '#518c39', '#a7b536', '#dfd747'], 1.72, -0.25);
      for (let i = 0; i < 19; i++) {
        const u = x + r(-0.57, 0.48) * w,
          v = y + r(-0.55, 0.16) * h;
        stroke(
          p,
          p.pick(['#f4da40', '#c4dc4c', '#88ae33', '#477d32']),
          u,
          v,
          u + 8,
          v - r(3, 12),
          r(2, 6),
          -1.4,
          0.34,
        );
      }
    }
    for (let j = 0; j < 110; j++) {
      const x = j < 60 ? r(-61, 248) : r(721, 990);
      const y = r(551, 602);
      p.fan(x, y, -1.42, r(39, 94), r(4, 14), ['#103643', '#144843', '#1a5845', '#10403a'], { count: 5 });
    }
  }

  function bicycle(p, spin, a) {
    const c = p.ctx;
    const black = '#1c2837',
      frame = '#bd3127',
      rim = '#ffe09b';
    fleck(p, '#364336', 0, 0.3, 98, 4);
    for (const x of [-32, 32]) {
      for (let i = 0; i < 9; i++) {
        const t = (i * PI) / 9 + spin;
        stroke(
          p,
          '#a7a571',
          x - 18 * cos(t),
          -19 - 18 * sin(t),
          x + 18 * cos(t),
          -19 + 18 * sin(t),
          0.75,
          0,
          0.87,
          0.87,
        );
      }
      c.beginPath();
      c.arc(x, -19, 18.6, 0, TAU);
      c.strokeStyle = black;
      c.lineWidth = 3.5;
      c.stroke();
      c.strokeStyle = rim;
      c.lineWidth = 0.94;
      c.beginPath();
      c.arc(x, -19, 16.5, -3.45, 0.11);
      c.stroke();
      fleck(p, black, x, -19, 5.2, 5.1);
    }
    const shoe = (theta, near) => {
      const x = 10 * cos(theta),
        y = -19 + 10 * sin(theta);
      const hx = -8,
        hy = -56;
      const dx = x - hx,
        dy = y - hy;
      const l = hypot(dx, dy);
      const bend = sqrt(max(0, 25 * 25 - l * l * 0.25));
      const kneeX = (hx + x) * 0.5 + (dy / l) * bend,
        kneeY = (hy + y) * 0.5 - (dx / l) * bend;
      const shadow = near ? '#24394b' : '#182c41';
      mark(p, shadow, [hx, hy, kneeX, kneeY, x, y - 3], 11.5, 6.5);
      mark(p, near ? '#425466' : '#203c54', [hx + 1, hy - 4, kneeX + 3, kneeY, x + 3, y - 7], 4.4, 1.8);
      stroke(p, '#f3be68', x, y - 7, x + 1, y - 3, 5, 0, 0.94, 0.87);
      stroke(p, black, x - 4, y - 2, x + 11, y, 5.5, 1, 0.93, 0.56);
      stroke(p, '#d3934d', x - 5, y - 1, x + 11, y + 1, 1.4);
    };
    const crank = spin * 0.48;
    shoe(crank + PI, false);
    mark(p, frame, [-32, -19, -12, -47, 0, -19, -32, -19], 3.1);
    mark(p, frame, [0, -19, 22, -42, 32, -19], 3.3);
    mark(p, frame, [-11, -44, 21, -42], 3.7);
    stroke(p, '#ff8440', -12, -45, 20, -43, 1.2, 0, 1, 1);
    mark(p, black, [31, -19, 19, -48, 21, -57, 29, -57], 2.5, 3.5);
    mark(p, black, [-12, -44, -16, -55], 3.8);
    stroke(p, '#612933', -23, -54, -5, -54, 5.7, 1.2, 0.87, 0.49);
    fleck(p, black, 0, -19, 9.5, 9.5);
    stroke(p, rim, 0, -19, 10 * cos(crank), -19 + 10 * sin(crank), 2.3);
    stroke(p, black, -43, -38, -14, -39, 2.4, 0, 0.95, 0.88);
    mark(p, black, [-39, -39, -32, -19, -18, -39], 1.8);
    mass(p, ['#db6a35', '#843739'], [-45, -40, -21, -40, -23, -25, -44, -25], 6, 0, 0.19);
    stroke(p, '#f5a74f', -46, -37, -21, -37, 4, 0, 1, 1);
    for (let j = 0; j < 9; j++) {
      const x = -33 + sin(j) * 11,
        y = -46 + sin(j * 5) * 5;
      stroke(p, '#587536', -33, -39, x, y, 2);
      fleck(p, j % 2 ? '#ff9742' : '#fff3ac', x, y, 6, 5.3);
    }
    shoe(crank, true);
    mass(
      p,
      ['#ffcf3c', '#f08b28'],
      [-26, -48, -20, -62, -14, -77, -4, -84, 6, -81, 5, -69, 0, -55, -7, -48],
      8,
      -1.04,
      0.46,
    );
    stroke(p, '#b94b26', -20, -53, -1, -56, 4, -1, 0.75);
    stroke(p, '#d86c21', -11, -75, -11, -56, 6, 1, 0.62, 0.31);
    mark(p, '#e07d23', [1, -77, 8, -65, 21, -57], 10, 5.5);
    mark(p, '#ffe16e', [2, -79, 10, -68, 21, -59], 4.9, 2.7);
    stroke(p, '#944536', 19, -57, 26, -56, 5, 0.41, 0.9, 0.69);
    stroke(p, '#c37a46', -1, -85, 7, -95, 9, 0, 0.88, 0.73);
    fleck(p, '#ed9259', 8, -93, 17, 18);
    stroke(p, '#ffc37b', 15, -98, 18, -91, 4.4);
    stroke(p, '#ffd987', 15, -90, 12, -86, 2);
    fleck(p, black, 13, -95, 1.86, 2.16);
    fleck(p, '#422630', 1, -102, 20, 12);
    fleck(p, '#432633', -9, -98, 15, 14, 5);
    fleck(p, '#432832', -3, -94, 12, 14);
    stroke(p, '#602d2b', -6, -90, 3, -102, 5, 1, 0.74, 0.81);
    fleck(p, '#cb7448', 4, -95, 4.5, 6);
    stroke(p, '#cb5430', -9, -105, 11, -104, 5.2, -3, 0.71, 0.8);
    stroke(p, '#ffd05a', -11, -108, 13, -105, 2.8, -2, 0.84, 0.4);
    stroke(p, '#c22b25', -8, -81, 6, -83, 7, 1, 0.97, 0.87);
    const scarf = [-4, -82];
    for (let i = 1; i <= 14; i++) {
      scarf.push(-5 - i * 4, -81 + 4 * sin(a * 7 - i * 0.67) - sin(i * 0.21) * 3);
    }
    mark(p, '#d33325', scarf, 7.2, 2.4);
    const edge = scarf.map((v, i) => (i % 2 ? v - 2.1 : v));
    mark(p, '#ff7236', edge, 2.2, 0.94);
  }

  function grove(ctx, n, opts, bad) {
    const { p, layer } = camera(ctx, 'grove', opts);
    const a = (n / 192) * TAU,
      d = sin(a - 0.2) * opts.drift;
    const x = -153 + (n / 192) * 1266,
      y = road(x) + 0.1;
    layer(810, greenDistance, d * 3);
    glow(p, 521, 184, 563, 392, '#ffefa6', opts.air * 0.58);
    const r = G.brush(ctx, 168).random;
    for (let i = 0; i < 33; i++) {
      const x = r(377, 511),
        v = cycle(r() + (a * 2) / TAU);
      stroke(p, '#c5efbb', x, 359 + v * 78, x - 3, 367 + v * 78, r(1, 3.5));
    }
    for (let i = 0; i < 49; i++) {
      const phase = r() * TAU,
        y = r(442, 540);
      const x = r(317, 581) + sin(phase + a * 3) * 13;
      stroke(p, '#a5dc9e', x, y, x + 27 + 21 * cos(phase + a * 2), y - 0.8, r(0.8, 2.7), -0.94, 0.23);
    }
    layer(811, greenSides, d * 9);
    const landing = 510 + 228 * sin(a - PI + 0.26);
    const shafts = () => {
      const q = G.brush(ctx, 854);
      const x = 641 + sin(a) * 47;
      const dose = (bad ? 1.56 : 0.67) * opts.light;
      q.shaft(x, -79, landing - 87, 365, 106, '#fff894', dose, 1.84);
      q.shaft(x + 13, -22, landing + 87, 369, 33, '#ffeb7c', dose * 0.76, 1.88);
      q.shaft(x + 92, -12, landing + 159, 384, 24, '#fffaa3', dose * 0.76, 2.36);
      q.shaft(x - 58, -15, landing - 184, 309, 44, '#fffdbe', dose * 0.68, 1.58);
      glow(q, x - 11, 41, 207, 184, '#ffe56f', dose * 0.57);
    };
    if (!bad) shafts();
    layer(812, bridge, d * 14);
    local(p, d * 14, 0, 1, 0, () => {
      const q = G.brush(ctx, 3488);
      const intensity = opts.light * (0.84 + 0.16 * cos(a - 3));
      for (let i = 0; i < 78; i++) {
        const x = landing + r(-213, 156),
          y = road(x) + r(-3, 17);
        const w = r(6, 43);
        alpha(q, r(0.27, 0.89) * intensity, () =>
          stroke(
            q,
            i % 3 === 0 ? '#fffa92' : '#dfda54',
            x,
            y,
            x + w,
            y + 0.00082 * w * (x - 491),
            r(1, 5),
            1.2,
            0.48,
          ),
        );
      }
      glow(p, landing - 21, road(landing), 193, 28, '#fff569', 0.34 * intensity);
      // Integrate the contact arc so the wheels keep their grip on the slope.
      const slope = 0.00082 * (x - 491);
      const length = (slope * sqrt(1 + slope * slope) + Math.asinh(slope)) / 0.00164;
      local(p, x, y, 1.12, Math.atan(slope), () =>
        bicycle(G.brush(ctx, 771, opts.tooth), length / (18.6 * 1.12), a),
      );
    });
    if (bad) shafts();
    for (let i = 0; i < 67; i++) {
      const phase = r(0, TAU);
      const x = r(177, 809) + sin(a + phase) * 23;
      const y = r(75, 389) + 19 * cos(a + phase);
      const size = r(0.9, 3.8);
      alpha(p, 0.6 + 0.35 * cos(a + phase), () => fleck(p, '#fffcb5', x, y, size, size));
    }
    for (let j = 0; j < 13; j++) {
      const v = cycle(n / 192 + r());
      const phase = r(0, TAU);
      const x = r(112, 804) + 82 * sin(v * TAU + phase);
      const y = -38 + v * 620 + sin(a * 3 + phase) * 11;
      const opacity = clamp((hypot(x - ((n / 192) * 1266 - 153 + d * 14), y - 226) - 57) / 66);
      alpha(p, opacity, () =>
        fleck(
          p,
          j % 2 ? '#eb8c20' : '#ffc933',
          x,
          y,
          r(6, 17),
          2 + abs(cos(a * 4 + phase)) * 5,
          8 * sin(a * 2 + phase),
        ),
      );
    }
    layer(
      813,
      (q) => {
        foliage(q);
        fringe(q);
      },
      d * 28,
      cos(a) * 3 * opts.drift,
    );
  }

  // First snow. Fox and cat make the same gesture on opposite sides of glass.
  function spruce(p, x, y, h, col, snow) {
    const r = p.random;
    const s = h / 120;
    stroke(p, col, x, y, x - 1.2 * s, y - h, 5 * s, 0.72, 1, 0.17);
    for (let i = 0; i < 14; i++) {
      const z = i / 14;
      const width = h * (0.026 + 0.145 * z);
      const cy = y - h + h * z * 0.84;
      for (const side of [-1, 1]) {
        const w = width * r(0.83, 1.34);
        const v = cy + w * r(0.63, 1.22);
        stroke(p, col, x, cy, x + side * w, v, w * 0.56 + 2 * s, side * w * 0.21, 0.64, 0.27);
        stroke(p, col, x, cy, x + side * w * 0.66, v + w * 0.12, w * 0.5, side * w * 0.15, 0.83, 0.21);
        if (snow) {
          stroke(p, snow, x, cy, x + side * w, v - 3 * s, w * r(0.17, 0.38) + 1.6 * s, side * w * 0.16, 0.4, 0.48);
          if (i > 2) fleck(p, snow, x + side * w * 0.71, v - 3 * s, w * 0.86, w * 0.31, -side * w * 0.19);
        }
      }
    }
  }
  function village(p, x, y, w) {
    const r = p.random,
      h = w * 0.48;
    const roof = p.pick(['#494e7e', '#434472', '#594665']);
    mass(
      p,
      ['#8273a1', '#615d8b'],
      [x, y, x, y - h, x + w * 0.31, y - h * 1.62, x + w, y - h, x + w, y],
      w * 0.27,
    );
    mass(
      p,
      roof,
      [
        x + w * 0.25,
        y - h * 1.8,
        x + w * 0.84,
        y - h * 1.7,
        x + w * 1.12,
        y - h * 0.88,
        x + w * 0.55,
        y - h * 0.87,
      ],
      w * 0.17,
    );
    stroke(p, '#c6bbe0', x + w * 0.21, y - h * 1.83, x + w * 0.85, y - h * 1.76, w * 0.17, 1, 0.91, 0.93);
    stroke(p, '#ddd6ed', x - w * 0.09, y - h * 0.8, x + w * 0.28, y - h * 1.86, w * 0.14, 0, 1, 0.92);
    stroke(p, '#44477a', x + w * 0.82, y - h * 1.4, x + w * 0.82, y - h * 2.27, w * 0.108, 0, 0.98, 1);
    for (let i = 0; i < 4; i++) {
      const u = x + w * (0.12 + 0.215 * i);
      if (r() < 0.35) continue;
      glow(p, u, y - h * 0.48, w * 0.32, w * 0.34, '#ff955c', 0.67);
      stroke(p, '#ffcf87', u, y - h * 0.72, u, y - h * 0.28, w * 0.103, 0, 0.88, 0.92);
    }
  }
  function alps(p) {
    const r = p.random;
    p.wash(frame, ['#252858', '#4c5096', '#a473a5', '#ef9a9b', '#eca994'], {
      angle: -0.04,
      size: 27,
      grain: 0.047,
    });
    glow(p, 136, 157, 322, 148, '#fd8f8d', 0.48);
    for (let i = 0; i < 131; i++) {
      const x = r(-20, 811),
        y = r(-19, 222),
        w = r(1, 2.75);
      fleck(p, p.pick(['#b7b8ea', '#e8e1ff', '#d5bcdf']), x, y, w, w);
    }
    glow(p, 287, 70, 86, 86, '#fce4c8', 0.32);
    const moon = [];
    for (let i = 0; i < 38; i++) moon.push([287 + 27 * cos((i * TAU) / 38), 70 + 27 * sin((i * TAU) / 38)]);
    p.wash(moon, ['#fff8e4', '#ffe5c9'], { size: 11, grain: 0.017, edge: 0.28 });
    for (let i = 0; i < 51; i++) {
      const x = r(-97, 496),
        y = r(104, 184);
      stroke(
        p,
        p.pick(['#cca3bb', '#ad88ae', '#bc80a7', '#de94a7']),
        x,
        y,
        x + r(44, 196),
        y - r(0, 19),
        r(1, 7),
        r(-3, 2),
        r(0.26, 0.78),
      );
    }
    mass(
      p,
      ['#b289aa', '#66699b'],
      [
        -74, 147, 38, 165, 97, 128, 155, 185, 187, 174, 259, 218, 301, 202, 351, 158, 413, 182, 475, 124, 570, 158,
        701, 180, 685, 320, -74, 342,
      ],
      19,
      0.65,
      1.4,
    );
    mass(
      p,
      ['#63679c', '#474a82'],
      [
        -74, 139, 42, 164, 95, 145, 113, 159, 147, 150, 193, 207, 229, 212, 269, 195, 288, 174, 316, 154, 345, 122,
        363, 129, 389, 112, 430, 169, 449, 147, 468, 172, 553, 116, 640, 195, 661, 306, -74, 304,
      ],
      19,
      -0.83,
      1.71,
    );
    for (const [x, y, w, h] of [
      [95, 145, 72, 56],
      [148, 151, 60, 54],
      [346, 122, 115, 98],
      [389, 112, 114, 86],
      [449, 147, 71, 82],
      [558, 117, 140, 80],
    ]) {
      mass(
        p,
        ['#e1b2c2', '#716da1'],
        [
          x - w * 0.56,
          y + h * 0.7,
          x,
          y,
          x + w * 0.26,
          y + h * 0.31,
          x + w * 0.11,
          y + h * 0.24,
          x + w * 0.32,
          y + h * 0.67,
          x - w * 0.08,
          y + h * 0.24,
          x - w * 0.07,
          y + h * 0.49,
          x - w * 0.38,
          y + h * 0.75,
          x - w * 0.24,
          y + h * 0.46,
        ],
        10,
        -0.82,
        0.73,
      );
      for (let i = 0; i < 14; i++) {
        const d = r(0.08, 0.87);
        stroke(
          p,
          p.pick(['#ab8db0', '#827fa9', '#6c6c9e']),
          x - d * w * 0.4,
          y + d * h * 0.47,
          x - (d + 0.3) * w * 0.47,
          y + d * h * 0.72 + h * 0.19,
          r(1.4, 8),
        );
      }
    }
    mass(
      p,
      ['#3b477a', '#605b90'],
      [
        -70, 218, 78, 189, 142, 247, 212, 262, 278, 256, 311, 270, 425, 198, 558, 180, 677, 195, 676, 365, -70,
        369,
      ],
      19,
      0.08,
    );
    for (let i = 0; i < 70; i++) {
      const x = r(-44, 624),
        y = 284 - abs(242 - x) * 0.21 + r(-8, 32);
      spruce(p, x, y, r(18, 63), p.pick(['#44487c', '#444579', '#535080']));
    }
    mass(
      p,
      ['#8a86ad', '#676895'],
      [-70, 220, 93, 247, 244, 283, 348, 272, 582, 215, 724, 248, 695, 445, -70, 446],
      21,
      0.09,
    );
    for (let i = 0; i < 13; i++) {
      const x = r(73, 382),
        y = r(271, 323);
      village(p, x, y, r(21, 53));
      stroke(p, '#a99bc2', x - 66, y + 2, x + 59, y + 6, 10, -2);
    }
    for (let i = 0; i < 31; i++) {
      const x = r(-31, 545);
      if (x > 135 && x < 308 && i % 3) continue;
      spruce(p, x, r(324, 375), r(46, 116), '#394475', '#777fa8');
    }
    for (const [x, y, h] of [
      [46, 325, 217],
      [92, 366, 185],
      [137, 354, 131],
      [361, 313, 135],
      [407, 326, 202],
      [476, 353, 275],
      [524, 320, 226],
    ]) {
      spruce(p, x, y, h, '#293662', '#888bb2');
    }
  }
  function snowBank(p) {
    const r = p.random;
    mass(
      p,
      ['#c6c5e2', '#9398c9', '#7478ae'],
      [-70, 334, 76, 317, 172, 349, 300, 338, 437, 311, 576, 319, 663, 348, 1042, 326, 1042, 574, -70, 574],
      23,
      -0.055,
      1.12,
      0.044,
    );
    for (let i = 0; i < 155; i++) {
      const y = r(342, 545),
        x = r(-67, 979);
      const col = G.ramp(['#a7abd1', '#aaaad2', '#878abb', '#7776a8'], (y - 337) / 239);
      const pigment = mix(col, p.pick(['#59659d', '#e9e1e8', '#bbc4ee']), r(0.05, 0.4));
      stroke(p, pigment, x, y, x + r(12, 141), y + r(-12, 7), r(1, 16), r(-6, 4), r(0.2, 0.7));
    }
    for (let j = 0; j < 17; j++) {
      const x = 63 + j * 18,
        y = 342 + 2.7 * j + sin(j * TAU * 0.61) * 5;
      fleck(p, '#636996', x, y, 9, 4, 1);
      fleck(p, '#c6c9e9', x, y + 2, 11, 3, 1);
    }
  }
  function cottage(p) {
    const r = p.random;
    mass(
      p,
      ['#353155', '#453047', '#272a4e'],
      [527, 108, 674, -45, 1035, -45, 1032, 483, 522, 398],
      26,
      0.105,
      1.16,
    );
    for (let i = 0; i < 17; i++) {
      const y = 58 + 21 * i;
      const b = (y - 175) * 0.00057;
      const col = p.pick(['#47334d', '#593a4b', '#462d48', '#392e4d', '#4c374d']);
      stroke(p, col, 529, y, 1050, y + 510 * b, 24, 0, 1, 0.93);
      stroke(p, '#282343', 532, y + 10, 1046, y + 510 * b + 10, 3.5, 1, 1, 0.9);
      for (let j = 0; j < 17; j++) {
        const x = r(539, 1002),
          v = y + (x - 530) * b + r(-8, 8);
        stroke(p, p.pick(['#693e48', '#302840', '#624151']), x, v, x + r(22, 93), v + b * 44, r(1, 4), 1);
      }
    }
    mark(p, '#222341', [527, 86, 520, 404], 28);
    mark(p, '#3b3453', [531, 87, 530, 401], 12);
    mark(p, '#826274', [519, 96, 513, 398], 5, 3);
    mark(p, '#28223c', [593, 49, 591, 419], 22);
    mark(p, '#794656', [589, 51, 586, 423], 6, 4);
    mark(p, '#261f38', [936, -19, 950, 463], 35);
    mark(p, '#6c4051', [924, 4, 936, 453], 8);
    // Crooked snow load over the eave.
    mass(p, ['#201f3d', '#1c233f'], [433, 112, 608, -27, 1041, -34, 1038, 61, 536, 109, 498, 148], 24, -0.1);
    mass(
      p,
      ['#bec9e5', '#616b9d'],
      [393, 107, 467, 38, 480, 13, 551, -41, 1037, -42, 1048, 16, 752, 27, 573, 56, 500, 105, 441, 126],
      24,
      -0.16,
    );
    for (let i = 0; i < 41; i++) {
      const x = r(428, 1019),
        y = x < 574 ? 118 - (x - 426) * 0.46 : 56 - (x - 575) * 0.091;
      fleck(p, p.pick(['#7883b2', '#929ac8', '#aeb1cf']), x, y - 12, r(26, 101), r(12, 34), -7);
      stroke(
        p,
        p.pick(['#7781ab', '#8295c3', '#9f9fc7']),
        x,
        y - 5,
        x - 3,
        y + r(7, 59),
        r(3, 12),
        0.65,
        0.93,
        0.015,
      );
      stroke(p, '#d1cfe8', x - 2, y + 2, x - 5, y + r(6, 24), r(0.6, 2.4), 0.5);
    }
    mark(p, '#1f233b', [610, 319, 608, 93, 901, 61, 911, 337, 607, 321], 23);
    mark(p, '#824847', [619, 320, 618, 101, 895, 77, 902, 338, 613, 328], 15);
    mark(p, '#9d5347', [630, 310, 628, 107, 892, 84], 6);
    for (let i = 0; i < 32; i++) {
      const x = r(502, 1044),
        y = 385 + (x - 506) * 0.157;
      fleck(p, p.pick(['#7774a3', '#8b8eb7', '#aaa7ca']), x, y + r(-1, 17), r(41, 149), r(17, 44), 6);
    }
  }
  function room(p) {
    const r = p.random;
    mass(
      p,
      ['#d86a3e', '#ffb955', '#ffda76', '#fff2b1'],
      [626, 111, 887, 86, 895, 315, 628, 302],
      23,
      -0.1,
      0.36,
      0.046,
    );
    glow(p, 689, 251, 123, 152, '#fff6a9', 0.7);
    mark(p, '#db6534', [633, 234, 818, 221, 867, 230], 4);
    stroke(p, '#f68c3b', 824, 142, 826, 230, 16, 1, 0.54, 0.87);
    for (let i = 0; i < 6; i++) {
      const u = 789 + i * 15,
        h = r(12, 49);
      stroke(p, p.pick(['#e47736', '#e7923d', '#f8ae43']), u, 220, u - 4, 214 - h, r(8, 14), 0, 1, 0.93);
    }
    mass(
      p,
      ['#a84137', '#c95135', '#9b3b38'],
      [625, 109, 699, 103, 689, 144, 656, 206, 663, 263, 649, 302, 629, 300],
      13,
      1.71,
      0.67,
    );
    mark(p, '#ee8335', [668, 104, 654, 168, 644, 193, 635, 210, 641, 267, 641, 291], 6, 2);
    mark(p, '#ffb33f', [689, 104, 667, 169, 650, 201, 656, 258, 650, 292], 5, 1.86);
    stroke(p, '#762f33', 627, 201, 660, 207, 6, 3, 1, 0.86);
    mass(
      p,
      ['#94333a', '#b34632', '#682b33'],
      [821, 89, 887, 83, 894, 310, 869, 310, 872, 210, 859, 195, 846, 155],
      14,
      1.34,
      0.75,
    );
    mark(p, '#eb8033', [831, 95, 850, 153, 873, 207, 866, 307], 7, 5);
    mark(p, '#8f3e33', [626, 110, 888, 85, 896, 315, 629, 306, 626, 111], 7);
    mark(p, '#7e4235', [765, 96, 769, 307], 11);
    mark(p, '#f7893e', [772, 97, 777, 308], 4.4);
    mark(p, '#6c332e', [622, 174, 891, 160], 9);
    mark(p, '#ffb249', [625, 179, 891, 165], 3.2);
    // A crock of thyme in the second pane.
    for (let i = 0; i < 19; i++) {
      const x = r(783, 870),
        y = r(189, 261);
      stroke(p, '#663734', 829, 274, x, y, 2, i % 2 ? 6 : -6);
      for (let j = 0; j < 6; j++) {
        const t = r(0.04, 0.92),
          u = x + (829 - x) * t,
          v = y + (274 - y) * t;
        fleck(p, p.pick(['#7f4634', '#713535', '#523334']), u + r(-6, 6), v, r(5, 16), r(3, 8), r(-6, 5));
      }
    }
    mass(p, ['#9b4935', '#733338'], [801, 265, 855, 264, 849, 311, 807, 310], 9, 1.18, 0.47);
    stroke(p, '#ee8038', 804, 268, 851, 266, 3.9, 0, 1, 0.97);
    stroke(p, '#ffb547', 806, 272, 809, 303, 4, 0, 0.95, 0.31);
    stroke(p, '#643335', 799, 276, 858, 274, 5.3, 0, 0.9, 0.9);
    // Condensation breaking up along the lower edge of the glass.
    for (let i = 0; i < 51; i++) {
      const x = r(626, 890),
        y = 299 + (x - 625) * 0.048;
      alpha(p, 0.31, () => p.fan(x, y, -1.72, r(7, 27), r(0.9, 3.1), '#ffd585', { count: 4, spread: 1.82 }));
    }
  }
  function sill(p) {
    const r = p.random;
    mass(p, ['#763d42', '#372941'], [589, 304, 927, 320, 923, 350, 591, 333], 12, 0.04, 0.63);
    stroke(p, '#e77b41', 596, 306, 918, 321, 4, 0, 1, 0.96);
    stroke(p, '#30273e', 585, 332, 934, 348, 10, 0, 1, 0.96);
    for (let i = 0; i < 30; i++) {
      const x = r(583, 935),
        y = 314 + (x - 585) * 0.044;
      const col = x < 630 || x > 876 ? '#958aaa' : p.pick(['#e6aa8c', '#fac188', '#c89994']);
      fleck(p, col, x, y, r(25, 77), r(4, 21), 3);
      if (i % 2 === 0) stroke(p, '#9b7e9c', x, y + 5, x - 2, y + r(11, 37), r(2.1, 8), 0.2, 0.84, 0.013);
    }
  }

  function visitingFox(p, a, reach) {
    const ink = '#352638',
      paw = '#492938';
    // A heavy tail pivots at the pelvis and settles after the paw.
    local(p, -27, -58, 1, 0.12 * sin(a - 0.68) + reach * 0.067, () =>
      piece(p, 953, -194, -32, 212, 108, (p) => {
        const r = p.random;
        mass(
          p,
          ['#ef762e', '#c84525', '#7e2d35'],
          [
            5, -7, -29, -7, -66, 7, -102, 17, -143, 5, -169, -9, -154, 26, -139, 44, -112, 57, -76, 60, -44, 53,
            -19, 34, 8, 11,
          ],
          17,
          -0.22,
          0.95,
        );
        mass(
          p,
          ['#fff1bb', '#e9ab77', '#be715e'],
          [
            -169, -9, -142, 1, -124, 8, -99, 15, -78, 13, -101, 26, -86, 25, -111, 42, -91, 53, -114, 56, -142, 44,
            -159, 24,
          ],
          13,
          0.46,
          0.85,
        );
        for (let i = 0; i < 19; i++) {
          const x = r(-102, -18),
            y = 21 + r(-4, 28) - 0.25 * (x + 79);
          stroke(p, p.pick(['#e05627', '#a93228', '#ef6b28', '#b33925']), x, y, x - 24, y + r(-6, 9), r(2, 7), -3);
        }
        mark(p, '#ff993b', [-8, -7, -36, -5, -74, 10, -101, 16], 4.6, 1.9);
        mark(p, '#ffe2a5', [-98, 12, -134, 8, -160, -6, -179, -16], 5.1, 1.2);
      }),
    );
    mass(
      p,
      ['#8e2e2c', '#4a2732'],
      [-28, -72, 24, -76, 8, -46, 17, -25, 9, -5, 18, -3, 1, 0, -5, -31, -29, -46],
      12,
      0.86,
      0.52,
    );
    const wristX = 89 + 37 * reach,
      wristY = -6 - 58 * reach;
    const elbowX = 70 + 16 * reach,
      elbowY = -42 - 6 * reach;
    mark(p, '#842930', [49, -85, elbowX, elbowY, wristX, wristY], 18, 7.5);
    stroke(p, paw, elbowX - 3, elbowY - 1, wristX, wristY, 11, 2, 0.91, 0.83);
    fleck(p, paw, elbowX, elbowY, 11, 11);
    stroke(p, ink, wristX - 3, wristY + 1, wristX + 12, wristY + 6, 8, -3, 1, 0.69);
    stroke(p, '#e78746', wristX, wristY - 3, wristX + 9, wristY, 2, -1);
    piece(p, 954, -69, -127, 168, 144, (p) => {
      const r = p.random;
      mass(
        p,
        ['#f36a28', '#dd4424', '#9c3432'],
        [
          -49, -37, -56, -60, -49, -77, -37, -85, -17, -85, 19, -92, 54, -108, 72, -110, 74, -76, 75, -60, 61, -42,
          47, -32, 20, -38, 0, -40, -13, -20, -22, -21,
        ],
        17,
        -0.27,
        0.53,
      );
      mass(
        p,
        ['#df6840', '#a73531'],
        [-9, -47, 11, -62, 38, -46, 69, -56, 60, -29, 42, -29, 18, -37],
        9,
        0.19,
        0.63,
      );
      mass(
        p,
        ['#ec5a29', '#a9332b'],
        [-40, -37, -49, -47, -41, -75, -24, -74, -2, -53, -16, -26, -11, -16, -23, -13, -39, -27],
        11,
        -0.68,
        0.45,
      );
      mark(p, paw, [-25, -27, -17, -14, -23, -3, -6, -2], 12, 7);
      stroke(p, ink, -24, -4, -7, -4, 7.9, -2, 0.9, 0.84);
      stroke(p, '#ff9b42', -48, -68, -27, -84, 4, -3, 0.71, 0.32);
      mark(p, '#ff8833', [-31, -86, 1, -88, 39, -102, 66, -118], 6.9, 1.7);
      for (let j = 0; j < 28; j++) {
        const x = r(-31, 47),
          y = r(-81, -56) - 0.18 * x;
        stroke(
          p,
          p.pick(['#e64c29', '#bc3829', '#ff8429', '#ed6424']),
          x,
          y,
          x - 21,
          y + r(1, 12),
          r(1.3, 6),
          r(-3, 2),
        );
      }
      mass(
        p,
        ['#ce4525', '#842a2a'],
        [38, -53, 48, -72, 63, -75, 61, -46, 56, -27, 56, -12, 45, -11, 40, -31],
        8,
        1.04,
        0.54,
      );
      stroke(p, paw, 50, -38, 52, -5, 13, 1, 1, 0.63);
      stroke(p, ink, 47, -4, 69, -3, 9, -3, 0.77, 0.54);
      stroke(p, '#ee8448', 54, -8, 68, -4, 2.3, -2);
      mass(
        p,
        ['#ffe1a0', '#f3b36e', '#c66b53'],
        [
          44, -107, 77, -120, 91, -104, 80, -95, 90, -86, 80, -70, 81, -59, 69, -51, 71, -42, 59, -51, 56, -43, 48,
          -62, 38, -66, 46, -74, 39, -97,
        ],
        11,
        1.22,
        0.73,
      );
      for (let j = 0; j < 16; j++) {
        const x = r(54, 76),
          y = r(-91, -62);
        stroke(p, p.pick(['#f6c886', '#f8b86e', '#ffe095']), x, y, x - 4, y + r(7, 22), r(2.6, 6), 2);
      }
    });
    local(p, 62, -97 - 3 * reach, 1, -0.07 - 0.13 * reach + 0.033 * sin(a), () => {
      piece(p, 955, -42, -78, 130, 116, (p) => {
        mass(p, ['#662937', '#d95522'], [21, -34, 24, -62, 42, -28, 34, -17], 7, 0.78, 0.29);
        mass(
          p,
          ['#ff922e', '#e64320', '#b53729'],
          [
            -16, 2, -22, -13, -18, -33, -6, -50, 17, -44, 30, -38, 45, -22, 75, -20, 61, -7, 51, -3, 30, 11, 13,
            18, -8, 11,
          ],
          10,
          -0.22,
          0.68,
        );
        local(p, -5, -27, 1, -0.05, () => {
          mass(p, ['#332333', '#a23426', '#e64d21'], [-13, 12, -22, -39, -7, -26, 14, -6, 6, 8], 8, 1.1, 0.34);
          mass(p, ['#432734', '#8e3935'], [-13, 6, -19, -32, 6, -5], 6, 1.11, 0.19);
          mark(p, '#ff9b39', [-21, -37, -8, -23, 11, -6], 3.7, 2);
        });
        mass(
          p,
          ['#ffe6ac', '#f9ba7f'],
          [
            -25, -10, -4, -8, 6, -14, 20, -7, 36, -11, 57, -17, 73, -19, 65, -6, 50, 0, 30, 13, 14, 20, 17, 14, 0,
            15, 4, 11, -14, 6, -6, 3,
          ],
          9,
          -0.22,
          0.47,
        );
        mark(p, '#ffb946', [7, -43, 20, -42, 30, -35, 43, -24, 65, -21], 3, 1.56);
        mark(p, '#7d3932', [40, -3, 52, -7, 68, -10], 1.9, 0.67);
        fleck(p, ink, 70, -18, 11, 8, 1);
        fleck(p, '#e9a160', 72, -21, 4, 1.9);
      });
      const blink = Math.pow(max(0, cos(a - 4.9)), 84);
      fleck(p, ink, 28, -22, 9.8, 7 * (1 - blink) + 0.9, -1.8);
      alpha(p, 1 - blink, () => fleck(p, '#fff7c9', 30, -24, 2.9, 3));
      stroke(p, '#ffe3a2', 26, -29, 35, -29, 2, -1.8, 0.85, 0.31);
      for (let j = 0; j < 3; j++) stroke(p, '#ffe7be', 49, -12 + j * 3, 74, -8 + j * 5, 0.9, -1, 0.84, 0.08);
    });
  }
  function houseCat(p, a, answer) {
    const ink = '#362638',
      warm = '#57303c';
    const tip = 8 * sin(a * 2 + 0.4);
    stroke(p, ink, 26, -10, 67, -30, 15, 7, 1, 0.76);
    stroke(p, ink, 60, -23, 66 + tip, -66, 11, 6, 0.94, 0.66);
    fleck(p, ink, 66 + tip, -66, 8, 8);
    stroke(p, '#aa5439', 68, -33, 69 + tip, -62, 2, 3);
    piece(p, 958, -44, -88, 102, 106, (p) => {
      mass(
        p,
        [ink, '#27263a'],
        [-26, 0, -23, -36, -25, -61, -1, -74, 14, -64, 23, -47, 38, -33, 43, -17, 35, -1],
        13,
        0.84,
        0.37,
      );
      fleck(p, '#2e2435', 20, -19, 44, 39);
      mark(p, '#c25235', [9, -64, 24, -43, 36, -34, 41, -23], 3.2, 0.91);
      mark(p, '#743437', [1, -27, 16, -36, 29, -30], 4.9, 2);
      stroke(p, warm, 2, -4, 25, -6, 5.5, -3);
      mass(p, ['#fdb361', '#dd6d47'], [-26, -58, -3, -58, -14, -31, -19, -34, -23, -21, -27, -37], 8, 0.74, 0.48);
    });
    const u = -28 - 22 * answer,
      v = -7 - 19 * answer;
    stroke(p, ink, -16, -45, u, v, 13, 3, 0.91, 0.75);
    fleck(p, '#703039', u - 3, v, 13, 10);
    fleck(p, '#ffc17a', u - 6, v - 1, 8, 6, -2);
    local(p, -13 - answer * 6, -61 + 4 * answer, 1, -0.17 * answer, () => {
      piece(p, 959, -45, -45, 82, 72, (p) => {
        mass(
          p,
          ['#482539', '#3e2334'],
          [-25, -12, -27, -31, -11, -24, 5, -23, 18, -36, 17, -15, 21, -8, 16, 3, 6, 11, -15, 12, -28, 6, -34, 0],
          8,
          0.85,
          0.44,
        );
        mass(p, '#ad4835', [9, -21, 16, -32, 15, -18], 4, -0.61, 0.21);
        mark(p, '#feae50', [-28, -30, -26, -12, -33, -1, -28, 4], 2, 0.84);
        mark(p, '#854135', [-12, -23, -13, -15], 4.7, 1.1);
        mark(p, '#844135', [-4, -23, -7, -14], 4, 1.7);
      });
      const blink = Math.pow(max(0, cos(a - 3.9)), 28);
      fleck(p, '#ffbd63', -17, -5, 7.7, 6 * (1 - blink) + 0.82, 1.72);
      fleck(p, ink, -18, -5, 2.35, 5 * (1 - blink) + 0.84);
      fleck(p, '#ed8b44', -32, 0, 4, 3);
      for (let k = 0; k < 3; k++) stroke(p, '#a4553a', -21, 3, -43, 1 + k * 5, 0.83, 1);
    });
  }
  function snowyPine(p, x, y, scale) {
    const r = p.random;
    local(p, x, y, scale, 0, () => {
      mark(p, '#19253e', [-38, 41, 43, 16, 89, -13, 172, -33, 263, -36], 14, 3);
      for (let j = 0; j < 24; j++) {
        const f = r(0, 0.95),
          u = f * 253,
          v = 26 - 68 * sin(f * PI * 0.62);
        const angle = r(-1.74, 0.48),
          len = r(29, 82);
        const cx = u + len * cos(angle),
          cy = v + len * sin(angle);
        stroke(p, '#212847', u, v, cx, cy, 5.3, 4);
        for (let i = 0; i < 9; i++) {
          const k = i / 9;
          p.fan(
            u + (cx - u) * k,
            v + (cy - v) * k,
            angle,
            r(14, 29),
            r(2.3, 6),
            ['#243050', '#18304c', '#293a5c', '#151f3a'],
            { count: 7, spread: 2.5, heel: 0.92 },
          );
        }
        if (j % 2 === 0) {
          fleck(p, '#51618d', cx - 4, cy - 13, 67, 28, -6);
          fleck(p, '#8c95bf', cx - 12, cy - 17, 66, 22, -8);
          fleck(p, '#c6cbe4', cx - 5, cy - 24, 52, 14, -3);
        }
      }
    });
  }
  function frost(p) {
    const r = p.random;
    mark(p, '#1b2648', [-27, -31, 18, 126, -7, 293, 5, 422, 49, 548], 69, 30);
    snowyPine(p, -22, 77, 0.83);
    snowyPine(p, -88, 182, 0.76);
    snowyPine(p, -105, 298, 0.72);
    mass(p, ['#737ca9', '#475886', '#283757'], [-68, 384, 95, 423, 176, 486, 395, 572, -65, 575], 21, 0.33);
    mass(p, ['#9299c2', '#465684', '#273856'], [632, 575, 792, 511, 910, 480, 1035, 433, 1038, 575], 23, -0.24);
    snowyPine(p, -142, 514, 0.92);
    for (let i = 0; i < 38; i++) {
      const x = i < 17 ? r(12, 271) : r(747, 1037);
      const y = 546 - abs(x - 487) * 0.11 + r(7, 74);
      const h = r(42, 108),
        u = x + r(-39, 34);
      stroke(p, '#353153', x, y, u, y - h, r(2, 5), r(-8, 12), 1, 0.35);
      stroke(p, '#363452', x, y - h * 0.35, u + 24, y - h * 0.88, r(1.6, 3.6), -1, 0.79, 0.28);
      for (let k = 0; k < 4; k++) {
        const a = u + r(-9, 21),
          b = y - h + r(-6, 14);
        fleck(p, '#a13a45', a, b, r(6, 13), r(6, 11));
        fleck(p, '#f19068', a - 2, b - 3, 4, 3);
        if (k === 0) fleck(p, '#dfd3ed', a, b - 5, 16, 6);
      }
    }
  }

  function projectedWindow(p) {
    const r = p.random;
    // Keep two cool breaks from the glazing bars across the uneven bank.
    for (const [x, y, w] of [
      [375, 460, 121],
      [507, 465, 137],
      [454, 423, 124],
      [588, 428, 135],
    ]) {
      const d = 64;
      p.wash(
        [
          [x, y],
          [x + w, y + 5],
          [x + w + d, y - 21],
          [x + d, y - 26],
        ],
        ['#ffbc6a', '#ffda83'],
        { size: 9, angle: -0.16, grain: 0.08, edge: 2.9, dry: 1.38 },
      );
      for (let i = 0; i < 23; i++) {
        const u = x + r(-24, w + 3),
          v = y + r(-5, 6);
        stroke(p, p.pick(['#ffe3aa', '#ffcc64', '#f6b56b']), u, v, u + r(8, 51), v - r(3, 9), r(1, 4));
      }
    }
  }
  function winter(ctx, n, opts, bad) {
    const { p, layer } = camera(ctx, 'winter', opts);
    const a = (n / 168) * TAU,
      d = sin(a - 0.74) * opts.drift;
    const r = G.brush(ctx, 832).random;
    const reach = Math.pow(0.5 - 0.5 * cos(a + 0.71), 2.4);
    const answer = Math.pow(0.5 - 0.5 * cos(a - 0.3), 3.7);
    const light = bad ? 0.08 : opts.light * (0.91 + 0.05 * sin(a * 3) + 0.035 * cos(a * 7));
    layer(821, alps, d * 3);
    glow(p, 211, 245, 486, 198, '#ccbedb', opts.air * 0.42);
    layer(
      822,
      (q) => {
        snowBank(q);
        cottage(q);
        room(q);
      },
      d * 9,
    );
    local(p, d * 9, 0, 1, 0, () => {
      veil(p, '#171f44', 0.097 * (1 - light));
      if (bad) {
        piece(p, 964, 610, 72, 302, 262, (q) => {
          alpha(q, 0.94, () => {
            mass(q, ['#39365c', '#8989ab'], [626, 111, 887, 86, 895, 315, 628, 302], 23, -0.1, 0.36, 0.046);
          });
          mark(q, '#282544', [765, 96, 769, 307], 11);
          mark(q, '#292747', [622, 174, 891, 160], 9);
        });
      }
      local(p, 703, 306, 1, 0, () => houseCat(G.brush(ctx, 411, opts.tooth), a, answer));
      piece(p, 471, 530, 279, 444, 114, sill);
      const lamplight = G.brush(ctx, 1029, opts.tooth);
      alpha(lamplight, light, () => {
        lamplight.shaft(839, 230, 345, 525, 137, '#ffac63', 0.21, 1.37);
        glow(p, 719, 234, 272, 240, '#f48934', 0.29 * light);
        glow(p, 527, 437, 253, 87, '#ffb74d', 0.66);
        alpha(p, 0.38, () => piece(p, 912, 316, 380, 516, 112, projectedWindow));
        glow(p, 615, 386, 178, 105, '#ff7d32', 0.32);
        for (let i = 0; i < 47; i++) {
          const x = r(362, 701),
            y = 428 - (x - 520) * 0.22 + r(-18, 36);
          const col = i % 3 === 0 ? '#ffdda0' : '#ffb675';
          alpha(p, r(0.25, 0.78), () =>
            stroke(lamplight, col, x, y, x - r(17, 103), y + r(2, 14), r(1.7, 8), -1.7, 0.37),
          );
        }
      });
      fleck(p, '#69689a', 347, 438, 302, 23, -6);
      fleck(p, '#555381', 411, 439, 117, 12, -3);
      local(p, 351, 438, 1.06, 0, () => visitingFox(G.brush(ctx, 642, opts.tooth), a, reach));
      for (let i = 0; i < 28; i++) {
        const x = r(237, 495),
          y = r(439, 446);
        stroke(p, x > 411 && !bad ? '#f4bb90' : '#bcbcdf', x, y, x + r(7, 41), y - 3, r(1.3, 5.1), -0.4);
      }
      glow(p, 472, 313, 96, 108, '#ffad4e', light * 0.19);
    });
    layer(824, frost, d * 21, opts.drift * cos(a) * 1.9);
    for (let i = 0; i < 283; i++) {
      const depth = i / 283,
        t = r(0, TAU);
      const x = r(-79, 1029) + sin(t + a) * 58 + cos(t + a * 2) * 18;
      const y = -13 + cycle(r() + (n / 168) * (i > 239 ? 2 : 1)) * 570;
      const w = r(0.74, 2.35) + depth * depth * 2.9;
      const col = i % 3 ? '#fbf4eb' : '#cee4ff';
      const fade = clamp((hypot(x - 438, y - 307) - 28) / 66) * clamp((hypot(x - 682, y - 238) - 23) / 57);
      alpha(p, (0.42 + 0.43 * depth) * fade, () => fleck(p, col, x, y, w, w * 0.96, 1.3 * sin(t + a)));
    }
  }

  globalThis.RezicsStudy = {
    id: 'gouache',
    number: '20',
    name: 'Gouache backgrounds',
    blurb: 'Opaque brushwork, shifting light and overlapping planes give animated places a sense of weather.',
    controls: [
      { id: 'light', label: 'Light strength', min: 0, max: 1.5, value: 1, step: 0.05, unit: '' },
      { id: 'air', label: 'Distance haze', min: 0, max: 1, value: 0.45, step: 0.05, unit: '' },
      { id: 'drift', label: 'Camera travel', min: 0, max: 1.6, value: 1, step: 0.1, unit: '' },
      { id: 'tooth', label: 'Brush tooth', min: 0.25, max: 1.5, value: 1.05, step: 0.05, unit: '' },
    ],
    clips: [
      {
        id: 'last-squall',
        title: 'The last squall',
        frames: 168,
        hero: 131,
        events: [24, 71, 131],
        note: 'A red sail catches the sun as the rain lifts off the headland. Follow the broken reflection from the rolling hull down into the cooler water.',
        fault: 'A rigid mirror image floats away from the boat.',
        fix: 'Anchor the first dark marks to the hull and break the reflected sail into shorter, cooler strokes.',
        paint: coast,
      },
      {
        id: 'beech-bridge',
        title: 'The beech bridge',
        frames: 192,
        hero: 96,
        events: [43, 96, 149],
        note: 'A patch of sun accompanies a cyclist across the mossy arch. Watch it land on the road while the rider stays clear against the bright air.',
        fault: 'The shaft passes over the scarf and washes away the rider.',
        fix: 'Paint through the mist behind the rider and catch the light on the stones below.',
        paint: grove,
      },
      {
        id: 'a-pane-between-us',
        title: 'A pane between us',
        frames: 168,
        hero: 77,
        events: [65, 92, 131],
        note: 'A fox raises a paw in the first snow. A house cat answers a beat later, linked to its visitor by a pool of amber light.',
        fault: 'Cold glass and unlit snow separate the two gestures.',
        fix: 'Carry the window’s warmth onto the snow and the fox’s muzzle.',
        paint: winter,
      },
    ],
  };
})();
