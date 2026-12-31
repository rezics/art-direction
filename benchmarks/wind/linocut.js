// SPDX-License-Identifier: AGPL-3.0-only
// The last ferry. Two relief blocks, one vermilion and one warm black.
(() => {
  'use strict';
  const { plate, cut, hatch, sequence, roll } = globalThis.RezicsLinocut;
  const { PI, sin, cos, atan2, hypot, min, max, sqrt } = Math;
  const tau = 2 * PI;
  const ink = '#171b1b',
    paper = '#f6e8c9',
    red = '#df3021';
  const ease = (frame, start, end) => {
    const u = max(0, min(1, (frame - start) / (end - start)));
    return u * u * (3 - 2 * u);
  };
  const pulse = (f, a, b, c, d) => ease(f, a, b) * (1 - ease(f, c, d));
  const oval = (x, y, rx, ry = rx, angle = 0) => {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, angle, 0, tau);
    return p;
  };
  const asPath = (path) => (typeof path === 'string' ? new Path2D(path) : path);

  function block(ctx) {
    const print = (color, shape, cuts) => plate(ctx, shape, color, cuts);
    const spot = (color, ...args) => print(color, oval(...args));
    const line = (color, width, p) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke(asPath(p));
    };
    function score(color, a, b, c, width, seed, tool = 'v') {
      print(color, cut(a, b, c, width, { tool, seed, chatter: 0.37 }));
    }
    function incise(shape, box, color, angle, spacing, width, length, seed, bow = 0) {
      hatch(ctx, shape, box, color, { angle, spacing, width, length, seed, bow, chatter: 0.48, gap: 3 });
    }
    function at(x, y, angle, draw, sx = 1, sy = sx) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(sx, sy);
      draw();
      ctx.restore();
    }
    return { print, spot, line, score, incise, at };
  }

  function headland(b) {
    const { print, at, line, spot, score, incise } = b;
    const cliff =
      'M709 426L748 413L775 411L782 395L793 396L805 380L831 379L851 360L864 362L885 351L939 353L959 336L978 335V440H713Z';
    print(ink, cliff, () => {
      incise(cliff, [720, 328, 267, 103], paper, -0.81, 7, 3.3, 28, 44, -3);
      score(paper, [793, 387], [846, 378], [903, 347], 6, 54);
      score(paper, [748, 420], [804, 394], [879, 387], 4, 55);
      score(paper, [839, 428], [904, 411], [954, 370], 13, 58);
    });
    at(888, 356, 0, () => {
      print(ink, 'M-18 2L-10 -58H11L19 2Z');
      print(paper, 'M-15 1L-8 -57H1L-3 1Z');
      print(ink, 'M-15 -32L14 -40L15 -27L-17 -20Z');
      print(ink, 'M-14 -55L-16 -60H16L14 -55Z M-11 -58V-76L0 -82L11 -76V-58Z');
      print(paper, 'M-8 -62V-74H6V-62Z');
      line(ink, 2, 'M-1 -72V-61M-16 -60V-68M16 -60V-68M0 -80V-90');
      spot(ink, 0, -89, 2.5);
      print(ink, 'M-10 0V-12H-5V0Z');
      print(ink, 'M17 8V-18L34 -28L51 -17V6Z');
      print(paper, 'M19 3V-15H35V1Z');
      print(ink, 'M24 2V-11H28V-1Z');
    });
  }

  function sea(b, t, force) {
    const { print, score, at, incise } = b;
    const swell = 'M0 414Q132 401 267 419T558 417Q740 404 960 412V540H0Z';
    print(ink, swell, () => {
      incise(swell, [0, 410, 960, 140], paper, -0.025, 9, 4, 91, 199, -6);
      const rand = sequence(54);
      for (let i = 0; i < 43; i++) {
        const y = 414 + rand() * 103;
        const x = rand() * 1100 - 121 + 19 * sin(i + t * 2) + 14 * force;
        const len = 36 + 94 * rand();
        score(paper, [x, y], [x + len * 0.64, y - 3 - rand() * 6], [x + len, y], 1.5 + rand() * 5, i);
      }
    });
    for (let i = 0; i < 3; i++) {
      at(751 + 104 * i + 16 * sin(t * 2 + i), 482 + i * 24 + 7 * sin(t * 3 + i), 0, () => {
        print(paper, 'M-204 30C-103 27 -30 -76 55 -26Q28 -30 26 -10Q6 -16 -1 1Q-16 -13 -27 10Q-51 5 -62 16Z');
        print(ink, 'M-247 52C-76 26 -67 -29 25 -28Q-48 -8 62 25V72H-247Z', () => {
          for (let j = 0; j < 5; j++) {
            score(paper, [-167 + j * 10, 40 + j * 5], [-58, 20 + j * 9], [-6 - 6 * j, -15 + j * 13], 4, 79 + j);
          }
        });
      });
    }
  }

  function coast(b, t, force) {
    const { print, score, incise, at } = b;
    const bank = 'M0 0H398L319 12Q298 27 263 24Q246 50 206 43Q182 74 142 64Q116 92 90 84Q56 125 0 140Z';
    print(ink, bank, () => {
      incise(bank, [0, -10, 402, 154], paper, -0.26, 8, 3.5, 57, 74, 9);
      for (let i = 0; i < 6; i++) {
        score(paper, [0, 49 + i * 16], [101, 30 + i * 10], [272 - i * 24, 24 + i * 4], 5, 29 + i);
      }
    });
    for (let i = 0; i < 3; i++) {
      const x = 93 + 53 * i + 13 * sin(t + i) + force * 33;
      at(
        x,
        136 + cos(i * 2.9) * 13 + 13 * sin(t * 2 + i),
        0.12 - 0.21 * sin(t * 3 + i),
        () => {
          const flap = sin(t * 5 + i * 1.71);
          print(
            ink,
            'M-3 4Q-22 ' +
              (-12 + 12 * flap) +
              ' -36 ' +
              (-8 + 15 * flap) +
              ' Q-22 -3 -4 12Q10 4 34 ' +
              (-20 + 19 * flap) +
              'Q12 ' +
              (-11 + 9 * flap) +
              ' -3 4Z',
          );
        },
        0.87 - 0.13 * i,
      );
    }
    headland(b);
    sea(b, t, force);
  }

  function gustLines(b, f, t, force) {
    const { score, at, print } = b;
    const random = sequence(78);
    for (let i = 0; i < 31; i++) {
      const y = 17 + random() * 341;
      const k = pulse(f, 14 + i * 0.4, 30 + i, 51 + i * 0.4, 74 + i);
      if (k <= 0.01) continue;
      const x = ((random() + t * (0.56 + random() * 0.32)) % 1) * 1350 - 310;
      const len = (117 + 125 * random()) * k;
      const climb = 0.14 * sin(t + i) - 0.08;
      score(
        ink,
        [x, y],
        [x + len * 0.36, y + climb * len - 11 * k],
        [x + len, y + climb * len],
        0.9 + random() * 2.5,
        7 + i,
      );
    }
    if (force < 0.02) return;
    for (let i = 0; i < 7; i++) {
      const progress = (f - 22 - i * 3.2) / 45;
      if (progress < 0 || progress > 1) continue;
      const x = progress * 1060 - 50;
      at(
        x,
        144 + 130 * cos(progress * 3.72 + i * 4) + 23 * sin(t * 4 + i),
        6 * t + i,
        () => {
          print(ink, 'M-24 3Q-8 -23 19 -4Q9 11 -24 3Z');
          score(paper, [16, -4], [2, -7], [-17, 2], 2.5, 87);
          score(ink, [3, -4], [15, -5], [26, -8], 2.8, 88);
        },
        0.48 + 0.38 * random(),
        0.2 + 0.55 * Math.abs(cos(t * 9 + i)),
      );
    }
  }

  function coat(b, t, force) {
    const { print, line, score, at, incise, spot } = b;
    const coat = 'M-103 39L-26 35L24 95Q79 101 97 155L109 301H-215Q-221 148 -161 119Z';
    print(ink, coat, () => {
      incise('M-180 111L-126 115L-189 291H-227Z', [-222, 105, 130, 184], paper, -1.25, 8, 5, 48, 981, -4);
      for (let i = 0; i < 5; i++) {
        score(paper, [-117 + i * 6, 149 + i * 4], [-88, 169 + i * 13], [-66 + i * 25, 279], 4, i * 3);
      }
      score(paper, [-214, 237], [-161, 155], [-89, 144], 9, 444);
      score(paper, [-183, 191], [-147, 156], [-60, 157], 5, 441);
      score(paper, [-14, 122], [3, 171], [8, 290], 6, 21);
      for (let i = 0; i < 3; i++) {
        spot(paper, 12, 169 + 39 * i, 7);
        spot(ink, 13, 168 + 39 * i, 3.4);
      }
    });
    for (let i = 0; i < 2; i++) {
      at(
        -85,
        85 + 22 * i,
        -0.6 + 0.71 * force - i * 0.14 + sin(t * 3 + i) * (0.06 + 0.08 * force),
        () => {
          const y = (12 + 20 * force) * sin(t * 4 + i);
          const tail =
            'M0 -20Q-65 -62 -129 -29Q-165 -7 -258 ' +
            (y - 17) +
            'L-250 ' +
            (y + 20) +
            'Q-181 42 -124 22Q-59 -13 8 23Z';
          line(paper, 8, tail);
          print(ink, tail, () => {
            for (let j = 0; j < 3; j++) {
              score(paper, [7, 10 - 12 * j], [-54, -33 - 14 * j], [-150, 25 - 15 * j], 4.8, i * 7 + j);
              score(
                paper,
                [-240 + 10 * j, y - 26],
                [-235 + j * 10, y],
                [-231 + j * 10, y + 29],
                5,
                i * 9 + j,
                'flat',
              );
            }
          });
          for (let j = 0; j < 6; j++) {
            score(
              ink,
              [-277 - 17 * sin(j * 2), y - 13 + j * 8],
              [-258, y - 14 + j * 6],
              [-246, y - 15 + j * 6],
              5,
              51 + j,
            );
          }
        },
        1 + 0.13 * i,
        1,
      );
    }
    const collar = 'M-121 43Q-59 67 38 59L66 106Q11 146 -96 130L-131 91Z';
    line(paper, 6, collar);
    print(ink, collar, () => {
      for (let i = 0; i < 5; i++) {
        score(paper, [-132, 54 + 11 * i], [-64, 109 + i * 9], [68, 74 + i * 7], 4.6, i);
      }
    });
    spot(ink, -97, 99, 31, 25, 0.8);
    line(paper, 3.7, oval(-94, 101, 26, 23, 0.78));
    score(paper, [-116, 95], [-102, 110], [-85, 116], 5, 44);
  }

  function face(b, t, force, turn, blink) {
    const { print, line, score, at, incise, spot } = b;
    const face = 'M-65 -44Q-17 -92 42 -53L49 -36L44 -24Q71 -12 77 -6Q82 7 59 9Q69 32 41 51L-63 55Z';
    line(ink, 7, face);
    print(paper, face, () => {
      incise('M-64 -62L59 -46L-14 -13L-22 47H-75Z', [-76, -66, 143, 136], ink, -0.68, 5, 2.9, 42, 871, -2);
      score(ink, [42, 7], [49, 2], [57, 10], 4.3, 602);
      for (let i = 0; i < 3; i++) {
        score(ink, [8 + 6 * i, -4], [4 + i * 6, 2], [2 + i * 6, 6], 2.4, 230 + i);
      }
    });
    print(ink, 'M-66 -38L-45 -42L-40 -22L-19 -27L-24 -4Q-53 18 -65 0Z');
    spot(ink, -48, 1, 20, 23);
    spot(paper, -48, 1, 15, 18);
    score(ink, [-59, 2], [-45, -23], [-41, 7], 5, 379);
    spot(ink, -43, 5, 4.5);

    const beard =
      'M-37 -18L-27 -7L-23 8Q-8 22 17 11Q39 -7 61 12Q82 22 73 60L63 56L63 82L50 76L39 101L24 93L6 108L-27 91L-29 102L-63 72L-69 81L-92 40L-77 44L-85 25L-50 22Z';
    print(ink, beard, () => {
      for (let i = 0; i < 13; i++) {
        const x = -67 + 10.5 * i;
        const y = 29 + sin(i * 3.61) * 8;
        score(
          paper,
          [x, y],
          [x - 1 - 12 * force, 51 + 23 * sin(i * 1.22)],
          [x + 21, 80 + 15 * cos(i * 0.8)],
          4.1 + sin(i),
          77 + i,
        );
      }
      print(ink, 'M-9 16L73 4L74 61Q-4 60 -9 16Z');
      incise('M-48 48L-22 80L-42 99L-78 58Z', [-81, 26, 74, 65], paper, 0.51, 6, 2.7, 30, 96);
    });
    spot(paper, 49, 39, 12 + 3 * turn, 3 + 9.5 * turn, -0.17);
    spot(ink, 48, 38, 12, 0.9 + 6 * turn, -0.17);
    const moustache = 'M50 13C31 -6 18 32 -10 20Q5 45 36 30L48 21Q57 35 79 30Q63 26 64 14Q57 9 50 13Z';
    line(paper, 4, moustache);
    print(ink, moustache, () => {
      score(paper, [43, 15], [20, 33], [5, 26], 2.6, 11);
    });
    at(21, -19, -0.1, () => {
      const open = 1 - blink * 0.96;
      spot(ink, 0, 0, 14, (11 + 5 * turn) * open);
      spot(paper, 0, 0, 11, (8 + 5 * turn) * open);
      spot(ink, 4.5, -2.4 * open, 6.5, 7.5 * open);
      if (open > 0.35) spot(paper, 7, -5 * open, 2.1);
      score(ink, [-20, 2], [-5, -12 * open], [17, -4 * open], 4.4, 67);
      score(ink, [-17, -13 - 10 * turn], [-3, -26 - 8 * turn], [16, -18 - 2 * turn], 7.6, 43, 'u');
    });

    at(-15, -47, 0.02 + 0.07 * sin(t * 3) + 0.06 * force, () => {
      const cap = 'M-82 12Q-105 -55 -44 -79Q30 -102 64 -19L49 3L-59 39Z';
      print(ink, cap, () => {
        for (let i = 0; i < 11; i++) {
          const x = -80 + i * 13;
          score(paper, [-37 + i * 3, -77], [x - 9, -56], [x, 0], 3.1 + cos(i), 588 + i);
        }
        score(paper, [-85, -9], [-69, -88], [-17, -80], 7, 887);
      });
      const hem = 'M-92 8Q-18 -33 70 -23L71 3Q-9 -6 -82 40Z';
      line(paper, 5, hem);
      print(ink, hem, () => {
        for (let i = 0; i < 19; i++) {
          const x = -86 + i * 8.5;
          const y = -20 + (x - 48) ** 2 * 0.0016;
          score(paper, [x, y], [x + 1, y + 11], [x + 6, y + 19], 3.8, 156 + i, 'u');
        }
      });
      at(-48 - force * 17, -79 - sin(t * 6) * 3, 0, () => {
        spot(ink, 0, 0, 21);
        for (let i = 0; i < 12; i++) {
          at(0, 0, (i * tau) / 12, () => {
            score(ink, [25, 1], [17, 1], [3, 4], 6, 21 + i);
            score(paper, [20, -2], [11, -4], [8, 1], 2.6, 90 + i);
          });
        }
      });
    });
  }

  function sleeve(b, x, y, ex, ey) {
    const { print, score, line, at, spot, incise } = b;
    const angle = atan2(ey - y, ex - x),
      length = hypot(ex - x, ey - y);
    at(
      x,
      y,
      angle,
      () => {
        const wool = 'M-12 -27L208 -75Q279 -96 280 -56L262 36Q222 82 166 64L-8 42Z';
        line(paper, 9, wool);
        print(ink, wool, () => {
          incise('M68 -58L271 -94L168 -13L55 12Z', [63, -82, 232, 106], paper, -0.35, 8, 3.9, 61, 279, -6);
          for (let i = 0; i < 5; i++) {
            score(paper, [67 + 4 * i, 17 + i * 4], [137, 18 + i * 7], [213 + i * 13, 4 + i * 11], 5, 128 + i);
          }
          score(paper, [216, -60], [211, -7], [180, 7], 8, 92);
          score(paper, [235, -64], [221, -20], [210, -8], 4, 41);
        });
      },
      length / 235,
      1,
    );
    at(x, y, angle, () => {
      const cuff = 'M-7 -32L41 -42Q62 -14 46 43L1 49Z';
      line(paper, 8, cuff);
      print(ink, cuff, () => {
        score(paper, [26, -42], [41, 0], [35, 42], 4.1, 86, 'u');
        for (let i = 0; i < 7; i++) {
          score(paper, [-6, -32 + 12 * i], [9, -32 + i * 12], [21, -33 + i * 12], 4, i, 'flat');
        }
      });
      spot(paper, 44, 1, 5);
    });
  }

  function grip(b) {
    const { print, spot, line, score, incise } = b;
    const hook = 'M0 -46L0 55Q0 83 -25 79Q-45 75 -41 56';
    line(paper, 22, hook);
    line(ink, 16, hook);
    line(ink, 11, 'M0 -56V-36');
    score(paper, [-4, 34], [-1, 88], [-27, 72], 3.2, 784);
    spot(ink, -41, 56, 8);
    const fist =
      'M-53 12Q-50 -10 -35 -20Q-31 -40 -13 -38L21 -29Q32 -21 25 -11Q36 -3 28 5Q34 16 25 22Q31 35 16 38L-5 38L-26 44Z';
    line(ink, 8, fist);
    print(paper, fist, () => {
      incise('M-62 13L-19 -18L-9 18L25 38L-34 52Z', [-62, -21, 94, 78], ink, 0.78, 5.8, 3.1, 27, 5);
      for (let i = 0; i < 3; i++) {
        const y = -13 + 17 * i;
        score(ink, [33, y], [4, y - 6], [-7, y + 3], 4.2, i + 22, 'u');
        score(ink, [1, y - 2], [-11, y + 1], [-5, y + 10], 3.1, 476 + i);
      }
    });
    const thumb = 'M-48 -2Q-33 -31 -14 -35Q-6 -36 7 -25Q20 -14 6 -11Q-2 -9 -15 -17L-21 -1Q-31 16 -31 18Z';
    print(ink, thumb);
    print(paper, 'M-48 8Q-33 -24 -15 -30Q-3 -32 9 -18Q5 -12 -17 -22Q-20 -1 -33 15Z');
    score(ink, [-33, -3], [-30, -16], [-15, -18], 2.4, 41);
    score(ink, [-3, -17], [1, -23], [6, -19], 2, 72);
  }

  const shaft = 211;
  function canopy(b, frame, t, force) {
    const { print, score, line, spot } = b;
    const ribs = 7;
    // The windward ribs turn first. Hold their projected spoke lengths while
    // the runner and the outer edge pass through the nearly flat pose.
    function rib(i, side) {
      const angle = PI * (i / ribs - 0.5);
      const x = sin(angle),
        z = cos(angle) * side;
      const lag = 3.4 * x + z;
      const turn = pulse(frame, 42 + lag, 53 + lag, 91 - lag, 101 - lag);
      const spring = pulse(frame, 48 + lag, 55 + lag, 55 + lag, 62 + lag);
      const recoil = pulse(frame, 99 - lag, 103 - lag, 105 - lag, 113 - lag);
      const bend = 1 - 2 * turn - 0.1 * spring + 0.08 * recoil;
      const h = 112 * bend + 3.7 * force * sin(t * 8 + 3 * x);
      const span = sqrt(237 ** 2 - h ** 2);
      const px = x * span,
        py = h + z * 25;
      const qx = px * 0.76 + 7 * force;
      const qy = 0.08 * h + z * 12;
      return { px, py, qx, qy, bend };
    }

    function panels(side) {
      for (let i = 0; i < ribs; i++) {
        const left = rib(i, side),
          right = rib(i + 1, side);
        const { px: x, py: y, qx: u, qy: v } = left;
        const { px: a, py: s, qx: h, qy: k } = right;
        const mx = (x + a) * 0.5;
        const my = (y + s) * 0.5 - 13 * (left.bend + right.bend) * (i === 0 || i === 6 ? 0.54 : 1);
        const face = new Path2D();
        face.moveTo(0, 0);
        face.quadraticCurveTo(u, v, x, y);
        face.quadraticCurveTo(mx, my, a, s);
        face.quadraticCurveTo(h, k, 0, 0);
        face.closePath();
        if (side < 0) {
          line(ink, 4.7, face);
          print(ink, face, () => {
            for (let j = 0; j < 5; j++) {
              const r = (j + 0.5) / 5;
              score(
                red,
                [0, 0],
                [u + r * (h - u), v + r * (k - v)],
                [x + r * (a - x), y + r * (s - y)],
                3,
                130 + j,
              );
            }
          });
          continue;
        }
        line(ink, 4.5, face);
        print(red, face, () => {
          const random = sequence(i * 13 + 19);
          for (let j = 0; j < 11; j++) {
            const r = 0.028 + j * 0.046;
            const edgeX = x + r * (a - x);
            const edgeY = y + r * (s - y);
            const length = 0.41 + 0.44 * random();
            const qx = u + r * (h - u),
              qy = v + r * (k - v);
            score(
              ink,
              [edgeX * length, edgeY * length * length],
              [edgeX - (edgeX - qx) * 0.47, edgeY - (edgeY - qy) * 0.49],
              [edgeX, edgeY],
              1.6 + 1.2 * random(),
              47 + j,
            );
          }
          const whiteWidth = i === 0 || i === 6 ? 1.7 : 3.8;
          for (let j = 0; j < 3; j++) {
            const r = 0.9 - j * 0.064;
            const qx = u + r * (h - u),
              qy = v + r * (k - v);
            const edgeX = x + r * (a - x),
              edgeY = y + r * (s - y);
            const finish = 0.84 - 0.12 * j;
            score(
              paper,
              [2, 0],
              [qx * finish, qy * finish],
              [
                2 * finish * (1 - finish) * qx + finish ** 2 * edgeX,
                2 * finish * (1 - finish) * qy + finish ** 2 * edgeY,
              ],
              whiteWidth - 0.4 * j,
              198 + i * 4 + j,
            );
          }
          score(ink, [x, y], [mx, my + 2.7 * left.bend], [a, s], 5, 14 + i, 'u');
        });
        score(ink, [0, 0], [u, v], [x, y], 3.8, i * 33, 'u');
        spot(ink, x, y, 4);
        if (i === ribs - 1) spot(ink, a, s, 4);
      }
    }

    line(ink, 11, 'M0 -18V' + shaft);
    score(paper, [-2, 39], [-3, 95], [-2, shaft - 7], 2.3, 68, 'u');
    panels(-1);
    const runner = 107 + rib(3, 1).bend * 37;
    for (let i = 0; i <= ribs; i++) {
      const { px, py, qx, qy } = rib(i, 1);
      const x = 0.47 * qx + 0.39 * px,
        y = 0.47 * qy + 0.39 * py;
      score(ink, [x, y], [x * 0.5, (runner + y) * 0.5], [0, runner], i % 2 ? 3 : 4.5, 107 + i, 'u');
    }
    print(ink, 'M-10 ' + (runner - 9) + 'h20v23h-20Z');
    line(paper, 2.6, 'M-6 ' + (runner + 8) + 'h12');
    panels(1);
    line(ink, 8, 'M0 -18V0');
    spot(ink, 0, -3, 8, 6);
    spot(ink, 0, -18, 5);
  }

  function paint(ctx, frame) {
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 960, 540);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const t = (tau * frame) / 144;
    const b = block(ctx);
    const force = pulse(frame, 16, 42, 68, 101);
    const turn = pulse(frame, 42, 54, 93, 101);
    const yank = pulse(frame, 82, 92, 95, 102);
    const pull = pulse(frame, 75, 93, 99, 119);
    const overshoot = pulse(frame, 98, 106, 107, 123);
    const blink = pulse(frame, 16, 18, 19, 22) + pulse(frame, 85, 90, 96, 105);
    const brace = pulse(frame, 35, 47, 96, 106);
    const bodyX = 305 + 72 * force - 46 * pull + 3 * sin(t);
    const bodyY = 309 + 20 * force + 7 * sin(2 * t) + 18 * pull;
    const handX = 580 + 18 * force + 15 * turn - 74 * pull - 29 * yank + 4 * sin(t);
    const handY =
      291 + 33 * force + 94 * brace - 20 * turn + 4 * cos(t * 3) + 5 * pull + 21 * yank - 16 * overshoot;
    const angle = 0.04 + 0.3 * force - 0.03 * pull - 0.14 * brace + 0.021 * sin(t * 2);
    coast(b, t, force);
    gustLines(b, frame, t, force);
    b.at(bodyX, bodyY, 0, () => coat(b, t, force));
    b.at(bodyX, bodyY, -0.18 - 0.06 * cos(t * 2) + 0.12 * force - 0.14 * turn, () =>
      face(b, t, force, turn, blink),
    );
    sleeve(
      b,
      handX - 31 * cos(angle) - 22 * sin(angle),
      handY - 31 * sin(angle) + 22 * cos(angle),
      bodyX + 18,
      bodyY + 195,
    );
    // Wrist, handle, shaft and canopy share the grip as their pivot.
    b.at(handX, handY, angle, () => {
      b.at(0, -shaft, 0, () => canopy(b, frame, t, force));
      grip(b);
    });
    roll(ctx, [0, 0, 960, 540], 0.85, 23);
  }

  globalThis.RezicsTransfer = {
    title: 'The Last Ferry',
    frames: 144,
    hero: 64,
    events: [25, 48, 64, 92, 105],
    paint,
  };
})();
