// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const { block, bokashi, knife, mask, grain, sequence } = globalThis.RezicsWoodblock;
  const { sin, cos, PI, atan2 } = Math,
    tau = PI * 2;
  const sheet = [0, 0, 960, 540];

  function ellipse(x, y, w, h = w, a = 0) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, a, 0, tau);
    return p;
  }

  function workshop(ctx, p, key, paper) {
    function print(shape, ink, width = 0, offset = 0, outline = key) {
      if (width || offset) {
        block(ctx, shape, ink, {
          key: outline,
          weight: p.key * width,
          register: [offset * p.register, -offset * p.register * 0.42],
        });
      } else {
        ctx.fillStyle = ink;
        ctx.fill(typeof shape === 'string' ? new Path2D(shape) : shape);
      }
    }
    function line(shape, ink = key, width = 1) {
      ctx.lineWidth = width * p.key;
      ctx.strokeStyle = ink;
      ctx.stroke(typeof shape === 'string' ? new Path2D(shape) : shape);
    }
    function mark(ink, ...points) {
      print(knife(points), ink);
    }
    function grad(y0, y1, ...stops) {
      return bokashi(ctx, [0, y0, 0, y1], stops);
    }
    function local(x, y, angle, scale, draw) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(scale, scale);
      draw();
      ctx.restore();
    }
    function coat(ink) {
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.fillStyle = ink;
      ctx.fillRect(...sheet);
    }
    return { ctx, p, key, paper, print, line, mark, grad, local, coat };
  }

  function pine(w, x, y, size, ink) {
    const { local, print, mark } = w;
    local(x, y, 0, size, () => {
      mark(ink, [0, 0, 5], [5, -13, 3.5], [1, -25, 2], [4, -39, 1]);
      mark(ink, [4, -11, 2.2], [-5, -17, 1.4], [-9, -26, 0.7]);
      mark(ink, [1, -21, 2.2], [10, -25, 1.4], [15, -31, 0.7]);
      for (const [u, v, s] of [
        [-11, -24, 1],
        [14, -31, 0.75],
        [1, -38, 0.88],
        [9, -16, 0.6],
      ]) {
        local(u, v, -0.08, s, () => {
          print(
            'M-16 0Q-19 -5 -11 -6Q-10 -10 -6 -8Q-2 -15 3 -9Q9 -11 10 -6Q18 -7 15 -2L9 -1L11 0Q0 -2 -16 0Z',
            ink,
          );
        });
      }
    });
  }

  function seaSky(w, t) {
    const { coat, grad, print, mark, local, key, ctx } = w;
    coat(grad(0, 262, [0, '#376c8c'], [0.28, '#8cbbbe'], [0.67, '#f4dfaf'], [1, '#f5a377']));
    print(
      ellipse(721, 156 + 3 * cos(t), 102),
      grad(56, 242, [0, '#c43f2d'], [0.77, '#f1643b'], [1, '#f59b53']),
      0,
      1,
    );
    const cloud = '#fae8c1';
    for (const [x, y, scale, phase] of [
      [12, 116, 1.3, 0],
      [758, 131, 0.72, 1],
      [590, 193, 0.88, 0.8],
      [218, 162, 0.6, 0.3],
    ]) {
      local(x + 11 * sin(t + phase), y, 0, scale, () => {
        print(
          'M-85 0L-17 -3Q-16 -9 1 -8Q7 -21 26 -15Q34 -32 58 -26Q72 -38 89 -26Q111 -28 116 -15L167 -13L52 -10Q44 -5 69 -4L207 -1L192 2Z',
          cloud,
        );
        mark(cloud, [88, 7, 0], [143, 6, 3], [222, 7, 0]);
        mark(cloud, [-33, 12, 0], [5, 11, 2], [118, 12, 0]);
      });
    }
    const range =
      'M-5 222L12 225L62 212L78 215L118 205L150 220L168 217L207 225L231 223L297 237L320 232L368 243L419 225L433 228L492 196L508 200L540 190L569 207L586 204L658 233L681 231L725 244L769 236L880 208L966 196V275H-5Z';
    print(range, grad(194, 251, [0, '#64879a'], [1, '#ceaf94']));
    print('M425 241L496 199L510 202L540 190L521 209L518 206L493 224L498 210L464 234L469 228Z', '#eca980');
    const headland =
      'M625 253L660 244L691 243L702 235L719 238L745 225L762 204L784 207L814 190L826 167L839 170L857 146L882 144L899 127L918 121L926 97L970 79V265H620Z';
    const stone = '#204560';
    print(headland, grad(97, 252, [0, '#173b52'], [1, '#3e6574']), 1.2);
    mask(ctx, headland, () => {
      const r = sequence(41);
      for (let i = 0; i < 38; i++) {
        const x = 705 + r() * 282,
          y = 275 - (x - 705) * 0.55 - r() * 35;
        mark(
          i % 3 ? '#183c57' : '#87a09a',
          [x, y, 0],
          [x - 13, y + 22, 2 + r() * 9],
          [x - 26 - r() * 29, y + 55 + r() * 28, 0],
        );
      }
    });
    for (const [x, y, s] of [
      [760, 213, 0.55],
      [779, 218, 0.43],
      [839, 180, 0.63],
      [867, 151, 0.69],
      [903, 137, 1.1],
      [942, 108, 1.36],
      [960, 102, 1.7],
    ])
      pine(w, x, y, s, stone);
    print('M-10 208L35 218L70 235L104 232L136 246L197 254L-10 263Z', '#2b5668');
    pine(w, 19, 219, 0.79, stone);
    pine(w, 56, 235, 0.5, stone);
    for (const [x, y, s, i] of [
      [216, 78, 0.9, 1],
      [264, 55, 0.6, 2],
      [169, 67, 0.5, 3],
      [577, 110, 0.45, 4],
      [627, 98, 0.65, 5],
    ]) {
      local(x + 22 * sin(t + i), y + 7 * cos(2 * t + i), -0.16 + 0.09 * sin(t + i), s, () => {
        const lift = -8 - 8 * sin(3 * t + i);
        mark(
          key,
          [-20, lift, 0],
          [-8, lift * 0.43 - 4, 2.5],
          [0, 0, 3],
          [9, lift * 0.6 - 3, 2],
          [21, lift + 2, 0],
        );
      });
    }
  }

  // The waterline is sampled both for printing and for the boat's contact.
  function swell(y, height, period, phase) {
    const k = tau / period;
    function surface(x) {
      const a = x * k - phase;
      return y - height * (0.92 * cos(a) + 0.19 * cos(2 * a - 0.35) + 0.075 * sin(3 * a + 0.2));
    }
    return { surface, height, period, phase, y };
  }

  function breaker(w, x, y, scale, t, index) {
    const { print, mark, local, paper, key } = w;
    local(x, y, -0.06, scale, () => {
      w.ctx.scale(0.97 + 0.25 * sin(0.009 * x - t), 1 + 0.21 * cos(0.007 * x + t));
      if (index === 4) {
        print(
          'M-147 58Q-72 18 -25 0C-7 -6 13 -18 34 -14Q66 -8 58 17Q53 8 42 11Q36 21 30 15C41 15 44 -6 24 1Q18 9 20 15Q4 8 6 25Q-4 23 -10 13Q-16 7 -34 26Q-31 16 -39 19Q-64 31 -72 46L-74 36Z',
          paper,
          1.2,
        );
        mark(paper, [-31, 32, 0], [-14, 19, 5], [-2, 30, 0]);
        mark(paper, [31, -18, 0], [57, -8, 3], [72, 29, 0]);
        mark('#89c5bf', [-139, 63, 0], [-78, 41, 6], [-54, 31, 0]);
        mark(paper, [-91, 30, 0], [-44, 9, 4], [-23, 5, 0]);
        mark(paper, [7, -14, 0], [23, -23, 4], [42, -19, 0]);
      } else {
        print('M-121 54Q-47 1 -5 -2C32 -6 60 18 98 59Q51 32 25 31Q-18 27 -67 48Z', '#4e9eab');
        print(
          'M-118 60Q-43 -6 2 -1Q26 -25 51 -16Q72 -10 67 7Q79 6 84 20Q72 11 63 17Q54 21 54 10Q60 17 61 9Q65 0 50 2Q28 2 40 18Q47 24 49 15Q53 29 38 27L41 35Q25 31 34 42Q24 39 18 32Q6 24 12 44Q0 40 2 23Q-7 19 -14 32Q-19 41 -24 39Q-17 29 -28 28Q-37 26 -45 39Q-51 25 -71 49Q-72 39 -118 60Z',
          paper,
          1.2,
        );
        print('M-15 8Q5 6 20 -8Q29 -15 44 -10Q27 -7 20 4Q11 17 -15 8Z', '#92c7c2');
        mark('#498699', [-69, 46, 0], [-32, 19, 3], [-10, 16, 0]);
        mark(paper, [-92, 64, 0], [-54, 40, 6], [-17, 37, 0]);
        mark(paper, [2, -6, 0], [11, -19, 4], [31, -23, 0]);
      }
      const r = sequence(793 + index);
      for (let i = 0; i < 21; i++) {
        const u = r() * 160;
        const v = 45 + (u - 72) * 0.48 + r() * 35;
        const size = 0.5 + r() * 2;
        print(ellipse(-u, v, size * 1.55, size * 0.6, -0.51), paper);
      }
      for (let i = 0; i < 23; i++) {
        const u = (t / tau + r()) % 1;
        const dx = 20 + r() * 95,
          h = 9 + r() * 50;
        const a = 15 + dx * u - r() * 15,
          b = -9 - h * 4 * u * (1 - u) + 24 * u;
        const radius = (0.7 + r() * 3) * sin(u * PI);
        print(
          ellipse(a, b, radius * 0.8, radius * 1.23, atan2(h * (u - 0.5), dx) + 0.8),
          paper,
          radius > 2.6 ? 0.7 : 0,
        );
      }
      mark(key, [38, 44, 0], [84, 62, 3], [126, 70, 0]);
    });
  }

  function seaBand(w, wave, front, deep, edge, index, t) {
    const { print, mark, line, grad, ctx, key, paper } = w;
    const { surface, height, period, phase, y } = wave;
    const surfacePath = new Path2D();
    surfacePath.moveTo(-12, surface(-12));
    for (let x = -6; x <= 978; x += 6) surfacePath.lineTo(x, surface(x));
    const shape = new Path2D(surfacePath);
    shape.lineTo(980, 570);
    shape.lineTo(-12, 570);
    shape.closePath();
    print(shape, grad(y - height, y + height + 62, [0, front], [0.6, deep], [1, deep]));
    line(surfacePath, key, index < 2 ? 0.8 : 1.6);
    mask(ctx, shape, () => {
      const rand = sequence(index + 29);
      for (let row = 0; row < (index < 2 ? 6 : 10); row++) {
        const d = 3 + row * (index < 2 ? 3.5 : 8);
        const colour = row % 4 === 1 ? key : row % 3 === 0 ? paper : edge;
        const run = period * 0.52;
        for (let j = -1; j <= Math.ceil(980 / run) + 1; j++) {
          const x = run * (j + 0.18 * sin(phase + row));
          const start = x - run * 0.37 + rand() * run * 0.31;
          const count = 17,
            len = run * (0.62 + rand() * 0.55);
          const size = (1 + index * 0.44) * (0.6 + 0.85 * rand());
          const pts = [];
          for (let i = 0; i <= count; i++) {
            const a = start + (len * i) / count;
            const b = y + d + (surface(a - row * 2) - y) * (1 - row * 0.043);
            pts.push([a, b, size * sin((PI * i) / count)]);
          }
          mark(colour, ...pts);
        }
      }
    });
    if (index >= 3) {
      const x0 = (phase / tau) * period;
      for (let i = -4; i <= 4; i++) {
        const x = x0 + i * period;
        if (x < -150 || x > 1100) continue;
        breaker(w, x, surface(x), [0, 0, 0, 0.43, 0.75, 1.08][index], t * 2 + index, index);
      }
    }
  }

  function cutter(w, x, y, angle, t) {
    const { local, line, mark, print, grad, paper, key, ctx, p } = w;
    local(x, y, angle, 1, () => {
      const red = '#b9402b',
        tan = '#c98852';
      line('M-108 -22L-14 -238L123 -22M-91 -20L-16 -190L-10 -14', key, 1.45);
      print('M-17 -249L-11 -249L-5 -17L-15 -20Z', '#704131', 1.6);
      line('M-14 -247L-10 -29', '#dc9f60', 2);
      // Battens bend with the same pressure as the sail.
      const drag = 6 * p.wind * sin(2 * t);
      const sail = new Path2D();
      sail.moveTo(-23, -224);
      sail.lineTo(67, -203);
      sail.bezierCurveTo(91 + drag, -171, 106 + drag, -110, 102, -58);
      sail.quadraticCurveTo(30, -48, -69, -59);
      sail.bezierCurveTo(-70 + drag, -110, -45 + drag, -191, -23, -224);
      sail.closePath();
      print(sail, grad(-215, -47, [0, '#fff2cf'], [0.69, '#f7e2b3'], [1, '#d69d66']), 2.4, 0.75);
      mask(ctx, sail, () => {
        print('M-15 -227Q-24 -158 -38 -45L-89 -40L-74 -211Z', '#eac181');
        print('M63 -210Q81 -154 80 -128Q89 -82 77 -49L115 -52L114 -199Z', '#e7bd7d');
        for (let i = 0; i <= 7; i++) {
          const a = i / 7;
          const yy = -224 + 165 * a;
          const left = -23 - 46 * a - 11 * sin(a * PI) + drag * sin(PI * a);
          const right = 67 + 35 * a + 11 * sin(a * PI) + drag * sin(PI * a);
          mark(
            i === 1 || i === 6 ? red : '#825636',
            [left - 8, yy, 2.5],
            [35, yy + 15 - 6 * a, i === 1 || i === 6 ? 9 : 1.4],
            [right + 8, yy + 21 * (1 - a), 2],
          );
        }
        for (let i = 1; i < 6; i++) {
          const u = i / 6;
          mark(
            '#ba8a56',
            [-23 + 90 * u, -224 + 21 * u, 1],
            [-49 + 142 * u + drag, -146, 1.3],
            [-69 + 171 * u, -57, 1],
          );
        }
        print(ellipse(20, -126, 25), red, 0, 0.65);
        mark(paper, [-7, -118, 0], [11, -133, 8], [26, -122, 7], [47, -134, 0]);
        mark(paper, [-3, -111, 0], [16, -120, 4], [30, -113, 4], [40, -117, 0]);
      });
      line('M-29 -226L72 -202M-77 -60Q22 -46 110 -59', key, 3);
      const flap = p.wind * 6 * sin(5 * t);
      print(
        `M-14 -245Q-37 -246 -55 ${-236 + flap}L-77 ${-239 + flap}L-66 ${-233 + flap}L-74 ${-226 + flap}Q-34 -225 -14 -234Z`,
        red,
        1,
      );
      line('M105 -59L122 -22M-69 -59L-108 -22M-47 -58L-12 -26M57 -55L70 -25', key, 1.4);
      print('M-93 -13L-88 -39L-40 -37L-28 -15Z', tan, 1.8);
      print('M-98 -38L-87 -48L-44 -46L-34 -36Z', key);
      for (let i = 0; i < 4; i++) print(`M${-83 + i * 10} -34h6v9h-6Z`, key);
      local(36, -20, 0.04 * sin(2 * t), 1, () => {
        print('M-9 1L-9 -17L-3 -23L6 -19L8 -12L16 -4L10 -3L6 -9L8 3Z', '#275974', 1.4);
        print(ellipse(1, -25, 5.1, 6), tan, 1.3);
        print('M-11 -28L0 -35L11 -26Z', '#d5a15a', 1.4);
        line('M-5 -28L-2 -18', key, 1.8);
      });
      print(
        'M-129 -33Q-78 -15 33 -20Q90 -21 135 -38L117 -20L99 -14L81 7L-82 11L-118 -14Z',
        grad(-25, 12, [0, '#bc663a'], [1, '#5c392f']),
        2.5,
        0.55,
      );
      print('M-131 -35Q-36 -5 135 -40L128 -30Q-6 -1 -123 -26Z', '#e2a15b', 1.6);
      mark(key, [-111, -19, 2], [-69, -6, 4], [17, -6, 3], [109, -21, 1]);
      for (let i = -4; i <= 4; i++) line(`M${i * 21} ${-15 - 6 * (i / 4) ** 2}l4 9`, key, 2.3);
      mark(paper, [66, -3, 1], [100, -12, 3], [132, -29, 0]);
    });
  }

  function passage(ctx, frame, p, bad) {
    const w = workshop(ctx, p, '#152f49', '#fff0cc');
    const { print, mark, paper } = w;
    const t = (frame * tau) / 168;
    seaSky(w, t);
    const amplitude = 0.42 + p.wind * 0.66;
    const main = swell(344, 31 * amplitude, 512, 1.34 + t * 2);
    const layers = [
      [swell(252, 2.2 * amplitude, 181, t), '#e7b577', '#8ca9a0', '#dbdab6'],
      [swell(272, 8 * amplitude, 247, t + 1.2), '#75b1b3', '#42818e', '#b9d4c4'],
      [swell(298, 15 * amplitude, 364, t + 2.5), '#518f9c', '#285e79', '#90c8b9'],
    ];
    layers.forEach((args, i) => seaBand(w, ...args, i, t));
    const x = 435 + 20 * sin(t);
    const y = main.surface(x) * 0.66 + (main.surface(x - 61) + main.surface(x + 61)) * 0.17;
    const angle = atan2(main.surface(x + 80) - main.surface(x - 80), 160) * 0.81;
    cutter(w, x, bad ? y - 70 : y + 3, bad ? -0.23 : angle, t);
    seaBand(w, main, '#5295a4', '#1f5076', '#a1d5cb', 3, t);
    for (let j = 0; j < 3; j++) {
      const u = x + 93 + j * 4,
        v = main.surface(u);
      mark(
        paper,
        [u - 118, main.surface(u - 118) + j * 6, 0],
        [u - 21, main.surface(u - 21) + j * 5, 3 + j],
        [u, v + j * 4, 6 - j],
        [u + 18 + j * 4, v - 15 + j * 5, 0],
      );
    }
    for (let i = 0; i < 15; i++) {
      const v = (frame / 42 + i * 0.317) % 1;
      const u = x + 87 + v * (41 + i);
      print(ellipse(u, main.surface(u) - sin(v * PI) * (12 + (i % 4) * 5), sin(v * PI) * 1.8), paper);
    }
    seaBand(w, swell(420, 48 * amplitude, 521, t + 1.34), '#267b92', '#163f67', '#77babb', 4, t);
    seaBand(w, swell(527, 75 * amplitude, 661, t + 0.42), '#1c6687', '#142f52', '#5fa1ad', 5, t);
    grain(ctx, sheet, p.grain);
  }

  function plum(w, x, y, size, angle, red, bad) {
    const { local, print, mark, grad, p } = w;
    local(x, y, angle, size, () => {
      const outline = red ? '#802c35' : '#ad5250';
      const petal = grad(
        -36,
        0,
        [0, red ? '#df5552' : '#fff0d8'],
        [0.51, red ? '#d44341' : '#ffddca'],
        [1, red ? '#982032' : '#ef8d84'],
      );
      for (let i = 0; i < 5; i++) {
        local(0, 0, (i * tau) / 5, 1 + 0.07 * cos(i * 4), () => {
          const lobe = 'M0 5C-11 0 -22 -11 -15 -25Q-7 -36 0 -31Q5 -35 12 -28C21 -17 13 -4 0 5Z';
          if (bad) {
            w.ctx.save();
            w.ctx.translate(12 + p.register, -6);
            print(lobe, petal);
            w.ctx.restore();
            w.line(lobe, outline, 1.2);
          } else print(lobe, petal, 1.15, 0.65, outline);
          mark(red ? '#b53035' : '#f4aaa0', [-2, -3, 3], [-6, -15, 1], [-6, -22, 0]);
          mark(red ? '#f37964' : '#ffefd0', [1, -1, 3], [8, -12, 2], [9, -22, 0]);
        });
      }
      print(ellipse(0, 0, 6.8), outline);
      for (let i = 0; i < 14; i++) {
        const a = (i * tau) / 14,
          d = 9 + 7 * (0.5 + 0.5 * cos(i * 2.7));
        mark(
          red ? '#f7bb79' : '#a83939',
          [0, 0, 1.1],
          [d * 0.48 * cos(a - 0.24), d * 0.48 * sin(a - 0.24), 0.9],
          [d * cos(a), d * sin(a), 0.65],
        );
        print(ellipse(d * cos(a), d * sin(a), 1.3, 1.9, a - PI / 2), '#ffcb62', 0.52, 0, '#982b31');
      }
    });
  }

  function branch(w, points) {
    const { mark, key } = w;
    mark(key, ...points);
    for (const [n, colour] of [
      [0.58, '#774935'],
      [0.22, '#9f6e48'],
      [-0.25, '#241f28'],
    ]) {
      mark(
        colour,
        ...points.map(([x, y, d], i) => [
          x + d * 0.1 * sin(i * 4 + n),
          y - d * 0.1 - d * (0.38 - n * 0.5) * cos(i * 5.6),
          d * Math.abs(n) * 0.6,
        ]),
      );
    }
    for (let i = 1; i < points.length; i++) {
      const [x, y, d] = points[i];
      if (d < 18) continue;
      mark('#c09057', [x - d * 0.35, y + d * 0.13, 0], [x, y - d * 0.2, 2.2], [x + d * 0.65, y - d * 0.24, 0]);
      mark('#231c22', [x - d * 0.65, y + d * 0.23, 0], [x, y, 4], [x + d * 0.31, y - d * 0.29, 0]);
    }
  }

  function whiteEye(w, t) {
    const { local, mark, print, line, grad, paper, key } = w;
    const nod = (0.5 - 0.5 * cos(2 * t)) ** 3;
    const breath = 2 * sin(t * 3);
    local(440, 235, 0, 1, () => {
      line('M-25 53L-35 82L-49 116M12 47L20 72L9 100', '#684436', 5);
      line('M-25 53L-35 82L-49 116M12 47L20 72L9 100', '#d9a763', 1.5);
      for (const [x, y] of [
        [-49, 115],
        [9, 101],
      ]) {
        local(x, y, -0.25, 1, () => {
          for (let i = 0; i < 3; i++) {
            const v = i * 6;
            const claw = `M-3 0Q${12 + v} -12 ${9 + v} 6L${7 + v} 11`;
            line(claw, key, 3.6);
            line(claw, '#d59f68', 1.4);
          }
          line('M0 0Q-13 -5 -16 8', key, 2.8);
        });
      }
      local(-67, -2, 0.12 * sin(2 * t), 1, () => {
        print('M6 26Q-29 44 -174 35L-198 26L-173 20L-192 15L-188 7Q-120 21 -28 -9Z', '#244943', 2);
        mark('#82914a', [-185, 10, 2], [-153, 20, 6], [-84, 19, 8], [-19, 5, 4]);
        mark('#cec074', [-193, 26, 1], [-161, 29, 3], [-80, 30, 1], [-26, 16, 0]);
        mark(key, [-177, 23, 1], [-113, 27, 3], [-11, 18, 0]);
      });
      local(0, breath, 0.035 * nod, 1, () => {
        print(
          'M-140 17Q-113 -14 -65 -39Q-16 -66 72 -75Q114 -75 132 -37C125 6 96 50 44 67Q-12 85 -83 42L-123 37Z',
          grad(-38, 76, [0, '#8e943d'], [0.46, '#e4bd5b'], [0.86, '#f6e6c4'], [1, '#bf7e4e']),
          2.4,
          0.8,
        );
        print('M-75 27Q-24 61 27 44Q65 37 76 12Q54 57 18 62Q-35 66 -75 27Z', '#fbefd0');
        for (let i = 0; i < 12; i++) {
          const x = 17 + i * 5,
            y = 49 - 0.38 * i * i;
          mark('#b78a50', [x, y, 0], [x + 6, y - 4, 1.5], [x + 10, y - 12, 0]);
        }
        print(
          'M-153 31Q-123 -11 -61 -38C-16 -57 56 -49 46 -16C42 13 -29 37 -84 40Z',
          grad(-40, 38, [0, '#838f37'], [0.65, '#506335'], [1, '#244c43']),
          2.2,
        );
        for (let i = 0; i < 7; i++) {
          const x = -148 + i * 8,
            y = 29 + i * 2.6;
          const a = -59 + i * 12,
            b = -34 + i * 6;
          const blade = knife([
            [x, y, 1],
            [x + 29, y - 11, 11],
            [a - 13, b + 8, 16],
            [a + 21, b - 2, 3],
          ]);
          print(blade, i < 4 ? '#304f40' : '#536839', 1);
          mark(i < 4 ? '#91a04c' : '#c6bc68', [x + 3, y - 1, 0], [x + 34, y - 17, 2.5], [a, b + 1, 0]);
        }
        print(
          'M-58 -24C-32 -52 31 -59 46 -28Q54 -14 34 -2Q25 6 21 0Q2 18 -5 7Q-35 22 -35 10Q-58 12 -54 -1Q-76 -2 -58 -24Z',
          grad(-46, 12, [0, '#a3a939'], [1, '#60792b']),
          1.4,
        );
        for (let i = 0; i < 4; i++) {
          const x = -58 + 18 * i;
          mark('#d8cd65', [x, -7, 0], [x + 14, -15, 3.2], [x + 24, -22, 0]);
          mark('#455c35', [x - 4, -9, 0], [x + 9, -22, 2], [x + 25, -28, 0]);
        }
        local(70, -31, -0.12 + 0.48 * nod + 0.055 * sin(t), 1, () => {
          print(
            'M-42 -30Q-26 -74 24 -78Q70 -79 82 -36Q90 -6 63 24L51 31Q45 46 34 52L36 42L14 56L17 49L-4 53Q24 18 -1 -2Z',
            grad(-69, 41, [0, '#96a336'], [0.65, '#caba31'], [1, '#e6bb2d']),
            0,
            0.7,
          );
          line('M-42 -30Q-26 -74 24 -78Q70 -79 82 -36Q90 -6 63 24L51 31', key, 2.35);
          print('M11 -24Q30 -62 78 -39L87 -25Q60 -26 36 -2Q23 -2 11 -9L27 -12Z', '#37492e');
          print('M72 -35Q92 -36 119 -18L79 -18Q70 -24 72 -35Z', key, 1.3);
          mark('#ced998', [78, -34, 0], [91, -30, 2.3], [112, -20, 0]);
          mark('#b08a48', [79, -20, 1], [94, -21, 2], [118, -18, 0]);
          print(ellipse(46, -31, 19.2, 18.6), paper, 1.3);
          print(ellipse(46, -31, 13.7, 13.3), key);
          print(ellipse(47, -31, 10.4), '#5e2920');
          print(ellipse(48, -31, 8.5), '#151f20');
          print(ellipse(51, -36, 3.6), paper);
          print(ellipse(44, -25, 1.4), paper);
          if (cos(2 * t + 0.47) > 0.982) {
            const shut = (cos(2 * t + 0.47) - 0.982) / 0.018;
            mask(w.ctx, ellipse(46, -31, 14), () => {
              const bottom = -46 + 31 * shut;
              print(`M28 -48H64V${bottom}Q46 ${bottom - 6} 28 ${bottom}Z`, '#bdad43');
              mark(key, [32, bottom, 0], [46, bottom - 3, 2], [60, bottom, 0]);
            });
          }
          mark('#e7cd51', [-16, -35, 0], [10, -57, 4], [43, -60, 0]);
          for (let i = 0; i < 7; i++) {
            mark('#758334', [3 + i, -8 + i * 3, 0], [18 + i, -13 + i * 3, 1.7], [26 + i, -14 + i * 3, 0]);
            mark('#fff09e', [31 + i, 17 + i * 2, 0], [45 + i, 11 + i * 2, 1.8], [55 + i, 5 + i * 2, 0]);
          }
        });
      });
    });
  }

  function orchard(ctx, frame, p, bad) {
    const w = workshop(ctx, p, '#312a28', '#fff2d4');
    const { coat, grad, print, mark, local, key, line } = w;
    const t = (tau * frame) / 144;
    coat(grad(0, 540, [0, '#548d88'], [0.31, '#b2cfb0'], [0.71, '#f4e3be'], [1, '#f3d7a5']));
    print('M-4 300Q25 281 91 284L73 287Q183 271 269 308L360 334L225 344H-4Z', '#c9d1a7');
    print(
      'M264 460Q411 442 560 425Q630 398 691 405Q724 383 749 387L758 382Q838 370 859 378Q903 360 970 365V486L702 469Z',
      '#b4c2a2',
    );
    for (const [x, y, d] of [
      [0, 228, 303],
      [467, 401, 449],
      [657, 437, 586],
      [291, 108, 447],
      [591, 87, 216],
    ]) {
      mark('#f3e7be', [x - d * 0.2, y, 0], [x + d * 0.55, y - 2, 8], [x + d, y, 0]);
      mark('#e5e4ba', [x + d * 0.1, y - 9, 0], [x + d * 0.54, y - 7, 3], [x + d * 1.09, y - 9, 0]);
    }
    const gust = p.wind * (sin(t) + 0.34 * sin(3 * t));
    local(-28, 19, 0.016 * gust, 1, () => {
      branch(w, [
        [-95, 74, 56],
        [65, 68, 40],
        [114, 28, 22],
        [198, 9, 13],
        [235, -67, 9],
      ]);
      branch(w, [
        [57, 75, 19],
        [98, 94, 12],
        [126, 90, 10],
        [181, 124, 7],
        [217, 130, 3],
        [255, 170, 0],
      ]);
      branch(w, [
        [109, 26, 9],
        [198, 57, 7],
        [269, 38, 4],
        [353, 41, 0],
      ]);
      branch(w, [
        [263, 40, 5],
        [293, 75, 4],
        [368, 96, 0],
      ]);
      for (const [x, y, s, a] of [
        [46, 67, 1.4, 1],
        [138, 98, 1.1, 0],
        [192, 98, 0.9, 1],
        [218, 137, 0.65, 1],
        [233, 53, 1, 0],
        [290, 43, 0.76, 1],
        [338, 89, 0.56, 0],
        [98, 9, 1.3, 1],
        [36, 5, 1.45, 0],
      ]) {
        plum(w, x, y, s, x + gust * 0.09, a, bad);
      }
    });
    // Perch and toes share one rotating print block.
    local(0, 0, 0.009 * gust, 1, () => {
      branch(w, [
        [-79, 567, 139],
        [64, 475, 97],
        [157, 420, 75],
        [258, 391, 51],
        [390, 360, 33],
        [460, 342, 32],
        [546, 349, 24],
        [620, 327, 20],
        [679, 280, 16],
        [729, 190, 13],
        [871, 102, 8],
        [984, 86, 3],
      ]);
      branch(w, [
        [54, 471, 6],
        [85, 448, 24],
        [115, 389, 28],
        [106, 324, 13],
        [48, 301, 11],
        [-15, 227, 2],
      ]);
      branch(w, [
        [117, 381, 13],
        [145, 361, 8],
        [164, 328, 3],
        [197, 320, 0],
      ]);
      branch(w, [
        [563, 341, 11],
        [612, 286, 8],
        [620, 223, 4],
        [646, 163, 0],
      ]);
      branch(w, [
        [610, 325, 15],
        [720, 342, 11],
        [802, 303, 8],
        [880, 311, 6],
        [966, 280, 0],
      ]);
      branch(w, [
        [686, 267, 12],
        [811, 232, 7],
        [843, 197, 3],
        [906, 185, 0],
      ]);
      branch(w, [
        [808, 142, 7],
        [828, 61, 4],
        [886, 5, 0],
      ]);
      branch(w, [
        [850, 113, 8],
        [905, 114, 6],
        [958, 177, 4],
        [962, 201, 0],
      ]);
      for (const [x, y, a] of [
        [721, 216, 0.24],
        [734, 180, 0.86],
        [685, 262, 1.32],
        [788, 312, 1.44],
        [845, 99, 1.2],
        [105, 328, 2],
        [151, 349, 0.25],
        [878, 311, -1.41],
        [617, 252, 1.56],
        [106, 341, -0.9],
      ]) {
        local(x, y, a + gust * 0.09, 1, () => {
          print('M0 0Q-14 -35 14 -62Q24 -38 18 -25Q16 -9 0 0Z', '#556632', 1.3, 0.7);
          mark('#d6c270', [0, 0, 1.7], [10, -28, 1.9], [14, -60, 0]);
          line('M7 -19L2 -31M9 -23L17 -36M11 -35L6 -43', '#a4a14a', 1.1);
        });
      }
      whiteEye(w, t);
      for (const [x, y, s, a] of [
        [71, 313, 1.2, 0],
        [115, 363, 1.15, 1],
        [166, 330, 0.72, 0],
        [629, 221, 0.77, 1],
        [752, 196, 1.13, 1],
        [712, 246, 0.8, 0],
        [693, 302, 0.9, 1],
        [769, 328, 1, 0],
        [832, 310, 1.12, 1],
        [841, 210, 0.87, 1],
        [821, 148, 1.2, 0],
        [840, 85, 1, 1],
        [931, 133, 1.45, 1],
        [896, 89, 1.26, 0],
      ]) {
        plum(w, x, y, s, x * 0.8 + 0.064 * gust, a, bad);
      }
      for (const [x, y, s, a] of [
        [638, 175, 0.89, 0.24],
        [884, 191, 1, 1.4],
        [910, 302, 1.28, 0.8],
        [857, 31, 1.1, 0.6],
        [141, 357, 0.84, 1.1],
        [674, 274, 0.97, -1.2],
        [940, 156, 1.12, 1.5],
      ]) {
        local(x, y, a, s, () => {
          print('M-4 1Q-14 -5 -10 -15Q-6 -24 5 -20Q15 -18 9 -7Q5 1 -4 1Z', '#c33b3d', 1.2, 1);
          mark('#f59d87', [-8, -10, 0], [-3, -17, 3], [5, -18, 0]);
          print('M-9 -6L-1 -2L8 -8L4 1L-2 5Z', key);
        });
      }
    });
    const r = sequence(49);
    for (let i = 0; i < 24; i++) {
      const u = (frame / 144 + r()) % 1;
      const x = (i % 2 ? r() * 312 - 44 : 691 + r() * 313) + gust * 45 * sin(u * PI + i);
      const y = -27 + 604 * u;
      const scale = 0.38 + r() * 0.85;
      local(x, y, i + u * tau * (1 + (i % 3)), scale, () => {
        ctx.scale(0.2 + 0.8 * Math.abs(sin(u * tau * 2 + i)), 1);
        print(
          'M0 9Q-14 4 -7 -6Q-3 -12 0 -8Q8 -12 8 -3Q9 4 0 9Z',
          i % 3 ? '#ffe6ce' : '#d44744',
          0.6,
          0.35,
          '#b3544c',
        );
      });
    }
    grain(ctx, sheet, p.grain);
  }

  function house(w, x, y, s, seed) {
    const { print, local, mark, line, key } = w;
    const r = sequence(seed * 83);
    local(x, y, 0, s, () => {
      print('M-51 0V-77H51V0Z', '#24405a', 2);
      print('M-50 -54H48V-31H-50Z', r() > 0.48 ? '#f3b564' : '#577989');
      print('M-36 -24H26V-6H-36Z', r() > 0.46 ? '#db7340' : '#42657a');
      for (let i = -48; i < 49; i += 8) line(`M${i} -59V0`, key, 2.3);
      line('M-51 -44H48M-51 -16H48M-51 -28H48', key, 1.9);
      print('M-69 -60L-42 -94H31L68 -63Q2 -54 -69 -60Z', '#294d68', 2);
      print('M-69 -60Q0 -51 69 -65L62 -55Q0 -45 -64 -53Z', key);
      print('M-63 -30Q-46 -33 -42 -39H43L57 -31Q0 -26 -63 -30Z', key);
      for (let i = -4; i <= 5; i++) mark('#78999d', [i * 6, -92, 0], [i * 8, -76, 1.6], [i * 10, -61, 0]);
      line('M-47 -95H37', key, 5);
      if (seed % 3 === 1) print('M-30 -98V-122L-19 -119V-96Z', key);
    });
  }

  function lantern(w, x, y, s, a, t) {
    const { ctx, print, line, local, mark, grad, key, paper } = w;
    local(x, y, a, s, () => {
      line('M0 0V49', key, 5.5);
      line('M2 4V42', '#8f6951', 1.5);
      print('M-40 43Q0 38 40 43L42 66H-42Z', key, 2);
      line('M-33 48H33', '#cb8045', 2.5);
      print('M-39 259H39L36 283H-36Z', key, 2.6);
      line('M-33 276H33', '#cb8045', 2);
      const body = 'M-40 55Q-91 67 -91 161Q-91 253 -40 266Q0 273 40 266Q91 252 91 161Q91 72 40 55Q0 49 -40 55Z';
      print(
        body,
        grad(51, 269, [0, '#a22b2c'], [0.24, '#e83f27'], [0.5, '#ff9250'], [0.72, '#ee5a2e'], [1, '#972231']),
        3.6,
        1.6,
      );
      mask(ctx, body, () => {
        print('M-42 50Q-109 156 -42 272H-104V51Z', '#a62e29');
        print('M37 47Q131 146 34 278H108V48Z', '#b52e2a');
        for (let i = 0; i < 18; i++) {
          const yy = 55 + i * 12.2;
          const curve = (10 * (i - 9)) / 9;
          line(`M-94 ${yy}Q0 ${yy + curve * 2} 94 ${yy}`, '#9d3426', 1.8);
          line(`M-94 ${yy + 2.8}Q0 ${yy + curve * 2 + 2.8} 94 ${yy + 2.8}`, '#f99b51', 0.9);
        }
        mark('#ffb258', [-32, 55, 0], [-49, 99, 6], [-42, 197, 3], [-30, 249, 0]);
        mark('#f9ae56', [42, 83, 0], [55, 149, 3], [44, 215, 0]);
        print(ellipse(0, 158, 52), null, 5, 0, '#672630');
        for (let i = 0; i < 6; i++) {
          local(0, 158, (i * tau) / 6, 1, () => {
            print('M0 -7Q-25 -34 0 -43Q25 -34 0 -7Z', '#702335');
            mark('#f7a04b', [0, -16, 0], [1, -25, 3], [0, -38, 0]);
          });
        }
        print(ellipse(0, 158, 6), '#672630');
      });
      local(0, 281, 0.12 * sin(3 * t + 4 * s), 1, () => {
        line('M0 0V29', key, 5);
        print(ellipse(0, 18, 7, 9), '#d49240', 1.8);
        print('M-6 26L-15 75L-4 72L1 78L8 71L16 74L6 26Z', '#c13c28', 1.7);
        for (let i = -2; i <= 2; i++) mark('#f8a74d', [i * 1.5, 29, 0], [i * 4, 54, 1.2], [i * 5, 70, 0]);
        line('M-7 31H7', paper, 1.8);
      });
    });
  }

  function boatman(w, x, y, t) {
    const { print, line, local, mark, key, paper } = w;
    local(x, y, 0, 1, () => {
      for (let i = 0; i < 7; i++) {
        const k = i * 3;
        mark(key, [-111 - k, 5 + k, 0], [-40, 4 + k, 3.2], [72, 4 + k, 2.4], [117 + k, 5 + k, 0]);
      }
      print('M-110 -19Q-32 -5 60 -12L124 -28L100 -7L73 2H-80Z', key, 1.4);
      print('M-34 -13Q-32 -53 -4 -55H41Q63 -49 69 -16Z', '#a9704c', 2);
      print('M-34 -14Q-33 -52 -10 -53Q10 -51 13 -13Z', key);
      for (let i = 0; i < 6; i++) line(`M${-10 + i * 10} -54q19 3 24 39`, key, 1.7);
      mark('#fcc072', [-4, -53, 0], [20, -53, 3], [51, -49, 0]);
      const lean = 0.22 * sin(t);
      print('M-76 -13L-64 -39L-51 -33L-45 -14Z', key);
      local(-60, -37, lean, 1, () => {
        print('M-9 9L-7 -17L-4 -23L3 -21L8 -14L11 7Z', key);
        print(ellipse(-1, -26, 6), key);
        print('M-15 -29L-1 -37L12 -29Z', '#ebbc70', 1.3);
        line('M-3 -17L-22 -8L-29 -12', key, 5);
        local(-26, -10, 0.34 * sin(t + 0.55), 1, () => {
          line('M3 -24L-28 65', key, 3.1);
          mark(paper, [-57, 64, 0], [-19, 65, 2.4], [4, 64, 0]);
        });
      });
      line('M75 -17V-53', key, 2.2);
      print(ellipse(75, -41, 8, 11), '#f9793f', 1.5, 0.55);
      print(ellipse(74, -41, 4, 7), '#ffd776');
      mark('#ffe6ad', [-139, 1, 0], [-80, 2, 2], [60, 3, 2], [138, -3, 0]);
    });
  }

  function canal(ctx, frame, p, bad) {
    const w = workshop(ctx, p, '#111f38', '#fdefbb');
    const { coat, print, mark, line, grad, local, key, paper } = w;
    const t = (tau * frame) / 192,
      r = sequence(62);
    coat(grad(0, 320, [0, '#112749'], [0.48, '#28577d'], [1, '#91b7ae']));
    for (let i = 0; i < 64; i++) print(ellipse(950 * r(), 216 * r(), 0.34 + 1.2 * r()), '#a0c1ba');
    print(ellipse(627, 118, 69), grad(53, 191, [0, '#fff3c7'], [1, '#f2d29b']), 0, 1.1);
    for (const [x, y, s] of [
      [683, 151, 1],
      [387, 103, 0.74],
      [496, 171, 0.48],
    ]) {
      local(x + 18 * sin(t), y, 0, s, () => {
        print('M-109 0L-12 -4Q4 -13 30 -10Q78 -25 123 -15L195 -13L63 -9Q25 -4 77 -3L187 0Z', '#87acaf');
        mark('#81a7af', [-23, 7, 0], [72, 6, 3], [193, 7, 0]);
      });
    }
    print(
      'M-9 253L143 217L199 230L271 218L296 222L376 201L410 206L466 179L511 193L539 188L609 208L647 231L684 215L731 220L798 199L965 164V355H-9Z',
      '#285572',
    );
    print(
      'M-8 265L195 229L283 253L347 244L376 228L449 238L490 219L596 251L649 233L702 227L786 198L831 205L966 166V343H-8Z',
      '#1d4260',
    );
    for (let i = 0; i < 13; i++) house(w, 24 + 78 * i, 349, 0.7 + r() * 0.48, i + 1);
    for (let i = 0; i < 4; i++) house(w, 816 + 90 * i, 351, 1.54 + r() * 0.45, 82 + i);
    print('M0 329H960V552H0Z', grad(330, 540, [0, '#366d86'], [0.56, '#174269'], [1, '#102343']));
    print('M316 348Q626 141 936 348H836Q626 213 416 348Z', '#233c52', 3);
    print('M316 345Q626 137 936 345L915 348Q626 166 338 348Z', '#c45d3a', 2.7);
    print('M296 329H384L410 357H286ZM840 332H950L963 357H824Z', '#19344a', 2);
    line('M301 338H377M849 341H952', '#355675', 4);
    const arch = (x) => 242 + 0.001076 * (x - 626) ** 2;
    for (let i = -7; i <= 6; i++) {
      const x = 625 + i * 39,
        y = arch(x);
      line(`M${x} ${y - 13}v33`, key, 6.3);
      print(ellipse(x, y - 14, 4.6), '#c7904c', 1.6);
    }
    for (const d of [-9, 4]) {
      const rail = new Path2D();
      rail.moveTo(337, arch(337) + d);
      for (let x = 337; x < 893; x += 6) rail.lineTo(x, arch(x) + d);
      line(rail, key, 5.1);
      line(rail, '#b75a40', 2.1);
    }
    for (let i = 0; i < 251; i++) {
      const x = r() * 960,
        y = 333 + r() * 211,
        d = (y - 330) / 215,
        run = 13 + r() * 76;
      mark(
        i % 4 === 0 ? '#6397a1' : i % 3 ? '#285576' : key,
        [x - run, y, 0],
        [x + (8 + 11 * d) * p.wind * sin(t * 2 + i), y + 0.6, 0.7 + r() * (1 + 2 * d)],
        [x + run, y, 0],
      );
    }
    for (const [x, colour, width] of [
      [627, paper, 66],
      [831, '#ef9857', 31],
      [908, '#d66642', 29],
      [475, '#ec7a4a', 10],
      [176, '#ef5932', 33],
    ]) {
      if (bad) {
        print(`M${x - width / 2} 331h${width}v210h-${width}Z`, colour);
        continue;
      }
      for (let i = 0; i < 44; i++) {
        const d = i / 44,
          sway = sin(3 * t + i * 2.82 + x);
        const cx = x + (r() - 0.5) * width + (7 + 16 * d) * sway * p.wind,
          cy = 334 + 209 * d + 1.4 * cos(2 * t + i);
        const s = width * (0.3 + r() + 0.2 * cos(t * 3 + i)) * (0.65 + 0.57 * d);
        mark(
          i % 5 === 0 ? '#98b7aa' : colour,
          [cx - s, cy + 0.5, 0],
          [cx, cy, r() * 3.1 + 1.1],
          [cx + s, cy + 0.6, 0],
        );
      }
    }
    boatman(w, -166 + (1290 * frame) / 192, 412 + 4 * p.wind * sin(t * 4), t * 4);
    // The pier anchors the lamps while their cords pivot independently.
    print('M-10 -12H562L489 15L399 29L232 85L-8 144Z', key);
    print('M-5 74L381 -14H462L-8 114Z', '#553a39', 2.5);
    for (let i = 0; i < 8; i++) {
      const x = i * 61,
        y = 101 - x * 0.23;
      line(`M${x} ${y}l-36 -58`, key, 17);
      line(`M${x - 5} ${y - 2}l-32 -52`, '#895040', 4.4);
    }
    line('M-8 131L493 -3', key, 20);
    line('M-8 131L493 -3', '#97523e', 5);
    print('M-10 70L74 68L60 540H-10Z', '#342637', 4);
    for (let i = 0; i < 6; i++)
      mark(i % 3 ? '#684038' : key, [13 + i * 10, 122, 0], [16 + i * 8, 258, 4], [7 + i * 9, 498, 1]);
    for (const [x, y, s, delay] of [
      [428, 14, 0.33, 1.5],
      [346, 37, 0.55, 0.8],
      [201, 73, 1.12, 0],
    ]) {
      const swing = 0.119 * p.wind * (sin(2 * t - delay) + 0.44 * sin(3 * t - 0.7 * delay));
      lantern(w, x, y, s, swing, t);
    }
    print('M-11 455L358 526L376 550H-11Z', '#1a2639', 2.2);
    for (let i = 0; i < 5; i++)
      mark('#63413e', [i * 34, 474 + i * 14, 1], [163 + i * 30, 510 + i * 12, 3], [342, 548 + i * 6, 0]);
    for (let i = 0; i < 12; i++) {
      const x = 785 + i * 18,
        top = -3 - r() * 22;
      const bottom = 45 + r() * 140;
      const dx = 24 + 17 * p.wind * sin(t * 2 + i * 0.2);
      mark(key, [x, top, 3], [x + dx * 0.55, bottom * 0.48, 1.8], [x + dx, bottom, 0]);
      for (let j = 0; j < 9; j++) {
        const u = j / 9,
          a = x + dx * u,
          b = top + u * (bottom - top);
        const side = j % 2 ? -1 : 1;
        const drift = 8 * p.wind * sin(t * 3 + u + i * 0.25);
        mark(
          i % 4 === 0 ? '#1d4051' : key,
          [a, b, 1.7],
          [a + side * 11 + drift, b + 19, 6],
          [a + side * 13 + drift, b + 41, 0],
        );
      }
    }
    grain(ctx, sheet, p.grain);
  }

  globalThis.RezicsStudy = {
    id: 'woodblock',
    number: '12',
    name: 'Colour woodblock',
    blurb: 'Graded colour blocks meet a fine carved contour on fibrous paper.',
    controls: [
      { id: 'wind', label: 'Wind', min: 0, max: 1.4, value: 0.9, step: 0.05, unit: '' },
      { id: 'register', label: 'Registration', min: -4, max: 5, value: 0.8, step: 0.1, unit: 'px' },
      { id: 'key', label: 'Key line', min: 0.4, max: 2.4, value: 1, step: 0.1, unit: '×' },
      { id: 'grain', label: 'Paper grain', min: 0, max: 1, value: 0.55, step: 0.05, unit: '' },
    ],
    clips: [
      {
        id: 'outer-passage',
        title: 'Outer passage',
        frames: 168,
        hero: 63,
        events: [36, 63, 116, 151],
        note: 'Watch the hull pitch as the swell passes under the sail. Long cuts describe the slopes and short splashes break at the bow.',
        fault: 'The boat floats in the air above its wake.',
        fix: 'Seat the hull and pitch it using the waterline under bow and stern.',
        paint: passage,
      },
      {
        id: 'plum-visitor',
        title: 'Plum visitor',
        frames: 144,
        hero: 31,
        events: [31, 66, 108],
        note: 'A white-eye reaches into a flower. Follow the ink around the nearest petals as the whole branch sways.',
        fault: 'Each petal slips clear of its key line.',
        fix: 'Keep the colour offset smaller than the width of the contour.',
        paint: orchard,
      },
      {
        id: 'late-crossing',
        title: 'Late crossing',
        frames: 192,
        hero: 114,
        events: [52, 114, 145],
        note: 'A ferry crosses the path of moonlight. Compare the solid lantern blocks with the broken strokes on the canal.',
        fault: 'Unbroken bars of light flatten the moving water.',
        fix: 'Split each reflection into tapered cuts that travel with the current.',
        paint: canal,
      },
    ],
  };
})();
