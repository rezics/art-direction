// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const { hinge, mask, slit, disk, plate, pin, reach, limb, cue, lamp, screen, project, gauze } =
    globalThis.RezicsSilhouette;
  const { PI, sin, cos } = Math,
    TAU = 2 * PI;
  const mix = (a, b, t) => a + (b - a) * t;
  const dot = (g, x, y, r, c) => plate(g, disk(x, y, r), c);
  const line = (g, d, c, w = 1) => {
    g.save();
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.stroke(typeof d === 'string' ? new Path2D(d) : d);
    g.restore();
  };
  const ring = (g, x, y, r, c, w = 1) => line(g, disk(x, y, r), c, w);
  const glare = (g, x, y, r, color) => dot(g, x, y, r, lamp(g, x, y, r, [color, color.slice(0, 7) + '00']));
  function spark(g, x, y, r, c) {
    hinge(g, x, y, 0, () => plate(g, 'M0 -1 Q.07 0 .78 0 Q.07 0 0 1 Q-.07 0 -.78 0 Q-.07 0 0 -1Z', c), r);
  }
  function stream(seed) {
    let s = seed;
    return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  }

  // The same leaf is recut at different scales, as with a folded stencil.
  const maple =
    'M-1 0 Q-2 -7 -15 -6 L-12 -10 L-24 -16 L-19 -17 L-23 -26 L-12 -21 L-12 -27 L-6 -19 L-7 -32 L-4 -31 L1 -44 L4 -29 L8 -32 L6 -19 L13 -27 L13 -22 L24 -26 L20 -17 L24 -16 L13 -10 L16 -6 Q3 -7 1 0 L0 8Z';
  function leaf(g, x, y, a, s, c) {
    hinge(
      g,
      x,
      y,
      a,
      () =>
        plate(g, maple, c, [slit(0, -4, 0, -35, 1.5, 0.4), slit(2, -8, 18, -21, 1), slit(-2, -8, -17, -21, 1)]),
      s,
    );
  }

  function bough(g, t, c, mirror) {
    const random = stream(mirror ? 18 : 501);
    hinge(
      g,
      mirror ? 960 : 0,
      0,
      0,
      () => {
        plate(
          g,
          'M-12 -18 H242 C215 8 185 2 162 19 L202 33 L247 25 L230 33 L279 39 L298 31 L284 43 L232 38 L197 42 L141 31 L67 61 L93 65 L175 61 L233 74 L248 68 L237 79 L180 70 L144 81 L90 80 L60 71 L31 89 L11 150 L30 142 L75 96 L61 119 L116 108 L155 115 L100 116 L55 128 L25 167 L7 183 L6 247 L22 228 L50 213 L63 190 L59 211 L87 197 L101 177 L94 202 L62 218 L32 235 L-12 314Z',
          c,
        );
        const bunches = [
          [71, 55, 1.4],
          [117, 41, 1.25],
          [172, 14, 0.99],
          [225, 29, 0.8],
          [280, 38, 0.65],
          [203, 75, 0.9],
          [120, 74, 1.13],
          [54, 127, 1.2],
          [116, 114, 0.87],
          [47, 219, 0.93],
          [73, 202, 0.68],
          [6, 280, 1.12],
        ];
        for (const [x, y, s] of bunches) {
          for (let k = 0; k < 6; k++) {
            const a = 0.32 + 0.93 * k + random() * 0.35;
            const d = (2 + random() * 12) * s;
            leaf(g, x + d * sin(a), y - d * cos(a), a + sin(t + x) * 0.052, s * (0.58 + random() * 0.6), c);
          }
        }
      },
      mirror ? -1 : 1,
      mirror ? 0.97 : 1.12,
    );
  }

  function meadow(g, t, ink) {
    plate(
      g,
      'M-40 425 Q40 462 125 439 Q298 404 471 416 C595 414 689 504 846 426 Q911 391 995 395 V590 H-40Z',
      ink,
    );
    const random = stream(647);
    for (let i = 0; i < 72; i++) {
      const x = random() * 995 - 20;
      const y = x < 170 ? 452 : x < 508 ? 423 : x < 837 ? 462 : 432;
      const h = (10 + random() * 46) * (x > 110 && x < 534 ? 0.19 : 0.85);
      const dx = (random() - 0.45) * 74 + sin(t + x) * 3;
      plate(g, slit(x, y + 14, x + dx, y - h, 2 + random() * 7, dx * 0.22), ink);
    }
    for (let i = 0; i < 14; i++) {
      const x = (i < 5 ? -25 : 672) + random() * (i < 5 ? 160 : 297);
      const y = x < 672 ? 460 : 482;
      const h = (x < 672 ? 82 : 115) * (0.6 + random() * 0.8);
      const s = 0.6 + random() * 0.6;
      hinge(g, x, y, (random() - 0.5) * 0.65 + sin(t + i) * 0.023, () => {
        line(g, `M0 0 Q14 ${-h * 0.64} 0 ${-h}`, ink, 2.3);
        for (let k = 0; k < 4; k++) {
          const sign = k % 2 ? 1 : -1;
          const y0 = -h * (0.4 + k * 0.11);
          plate(g, slit(6, y0, 6 + sign * (37 - 5 * k), y0 - 26, 10, sign * 5), ink);
        }
        for (let k = 0; k < 3; k++) {
          const u = k % 2 ? -1 : 1;
          const j = -h + 11 * k;
          line(g, `M3 ${j} q${u * 10} -17 ${u * 20} -7`, ink, 1.6);
          hinge(
            g,
            3 + u * 20,
            j - 6,
            -u * 0.4,
            () =>
              plate(g, 'M0 -3 Q8 -2 8 6 L11 10 L5 8 L2 13 L-2 8 L-8 10 Q-9 -1 0 -3Z', ink, [
                slit(2, -1, 6, 7, 1.6, 1),
              ]),
            s,
          );
        }
      });
    }
    for (let i = 0; i < 75; i++) {
      const x = random() * 960,
        y = 494 + random() * 92;
      plate(g, slit(x, y, x + 20 * random() - 10, y - 8 - random() * 31, random() * 5 + 0.4, 4), '#b0524952');
    }
  }

  function moon(g, x, y, r, t) {
    const diskShape = disk(x, y, r);
    glare(g, x, y, 205, '#fff1a0b0');
    glare(g, x, y, 118, '#ffe998b8');
    line(g, `M628 -70 L${x} ${y}`, '#69283a', 1.65);
    hinge(g, x, y, Math.atan2(628 - x, y + 70), () => {
      plate(g, 'M-12 -73 L-7 -81 L-4 -80 L-2 -87 H2 L5 -81 H7 L12 -73Z', '#632238');
      dot(g, 0, -87, 4, '#602439');
      dot(g, 0, -87, 1.7, '#ffca61');
    });
    plate(g, diskShape, lamp(g, x - 21, y - 19, 125, ['#fffef0', '#fff7bb', '#ffd173']));
    mask(g, diskShape, () => {
      hinge(g, x, y, 0.11 * sin(t), () => {
        plate(
          g,
          'M16 -80 Q54 -53 24 -46 Q35 -32 6 -31 Q-4 -24 10 -10 C26 11 65 -11 52 7 Q41 27 67 46 L89 -4 L80 -89Z M-83 -6 Q-30 -20 -48 13 Q-58 27 -19 21 C1 19 28 50 -11 48 Q-23 51 -19 79 L-83 73Z',
          '#f8ba5033',
        );
        for (const [u, v, b] of [
          [30, -26, 10],
          [46, -34, 5],
          [11, -4, 5],
          [6, 26, 7],
          [-38, 47, 14],
          [-31, 29, 4],
          [-72, 24, 8],
          [46, 58, 12],
        ]) {
          dot(g, u, v, b, '#e79a332a');
        }
      });
    });
    ring(g, x, y, r - 4, '#fffde99e', 1.45);
  }

  function foxHead(g, t, f, cut, ink) {
    // Separate ear roots let the back ear listen after the muzzle turns.
    hinge(
      g,
      6,
      -25,
      -0.04 +
        cue(f, [
          [0, 0],
          [17, 0],
          [20, 0.29],
          [24, -0.14],
          [31, 0],
          [168, 0],
        ]),
      () => {
        plate(g, 'M-4 12 C-2 -21 12 -46 32 -72 Q39 -21 20 9Z', '#481e32', [slit(14, -13, 29, -58, 4 * cut, -3)]);
      },
    );
    plate(
      g,
      'M-37 -18 C-13 -48 30 -43 49 -17 Q54 -10 68 -9 L102 -12 Q93 6 58 20 L62 23 L33 28 L46 33 Q2 45 -29 31 L-54 23 L-42 20 L-64 10 L-43 8 L-58 -3 L-40 -2Z',
      ink,
      [
        slit(39, 5, 88, -4, 2.5 * cut, 4),
        slit(-41, 2, 5, 23, 4 * cut, 3),
        slit(-36, 13, -11, 26, 2.8 * cut),
        slit(5, -18, 30, -21, 2 * cut, -3),
      ],
    );
    plate(g, 'M92 -7 Q87 -16 101 -16 Q110 -15 101 -7 L96 -3Z', ink);
    const blink = cue(f, [
      [0, 1],
      [10, 1],
      [12, 0.07],
      [14, 1],
      [91, 1],
      [93, 0.07],
      [95, 1],
      [168, 1],
    ]);
    hinge(
      g,
      27,
      -8,
      -0.26,
      () => {
        plate(g, slit(-12, 0, 11, 0, 10, -1), '#ffcd65');
        plate(g, slit(3, -6, 4, 6, 4), ink);
      },
      1,
      blink,
    );
    hinge(
      g,
      -18,
      -21,
      -0.12 +
        sin(t * 2) * 0.025 +
        cue(f, [
          [0, 0],
          [14, 0],
          [18, -0.34],
          [25, 0.09],
          [29, 0],
          [168, 0],
        ]),
      () => {
        plate(g, 'M-17 17 Q-37 -4 -44 -80 C-25 -69 6 -35 16 -3 L11 11Z', ink, [
          'M-35 -63 Q-17 -42 -3 -18 L-12 -20 L-3 -10 L-16 -15 L-15 -7 Q-30 -28 -35 -63Z',
          slit(-26, -50, 1, -19, 2 * cut),
        ]);
      },
    );
    for (let i = 0; i < 3; i++) line(g, `M68 4 Q88 ${5 + i * 3} ${110 - i * 4} ${1 + i * 10}`, ink, 1.12);
  }

  function fox(g, f, t, target, lift, cut, ink) {
    const strain = 3 * sin(t * 2) - 4 * lift;
    hinge(g, 318, 381, 0.038 * sin(t - 0.3) - 0.035 * lift, () => {
      plate(
        g,
        'M14 -11 Q-20 -65 -88 -78 Q-183 -84 -177 -174 Q-203 -150 -204 -128 L-208 -147 C-264 -82 -222 -13 -184 8 L-200 8 C-134 54 -27 46 21 17Z',
        ink,
        [
          'M-232 -85 Q-215 -101 -185 -105 L-198 -93 L-174 -99 L-189 -88 L-170 -91 Q-207 -83 -217 -56 L-216 -76Z',
          slit(-199, -54, -101, 7, 6 * cut, 17),
          slit(-211, -49, -113, 17, 3 * cut, 18),
          slit(-179, -63, -55, -19, 4.3 * cut, -4),
          slit(-177, -48, -71, -5, 2.4 * cut, 2),
          slit(-88, 21, -41, 16, 3 * cut, 2),
        ],
      );
    });
    // The supporting foreleg and hock are fixed to the crest of the hill.
    plate(g, 'M418 277 Q454 291 453 330 L477 404 Q496 401 504 418 H449 L431 376 L395 332Z', '#38182d', [
      slit(447, 346, 466, 404, 3 * cut),
      slit(479, 410, 486, 419, 1.8),
    ]);
    plate(
      g,
      'M295 409 C267 373 278 339 303 310 C326 282 358 263 384 221 L420 177 L446 214 L462 270 L472 284 L460 281 L469 308 L454 299 L454 324 L430 305 L417 354 L389 400 Q411 399 420 417 L313 424Z',
      ink,
      [
        slit(299, 358, 365, 270, 4.4 * cut, -12),
        slit(322, 327, 387, 258, 2.2 * cut, -9),
        slit(385, 249, 438, 274, 9 * cut, 6),
        slit(388, 264, 428, 292, 5 * cut, 4),
        slit(395, 279, 423, 304, 2.7 * cut, 4),
        slit(306, 346, 372, 350, 4.2 * cut, -19),
        slit(372, 355, 337, 400, 4 * cut, -11),
      ],
    );
    plate(g, 'M290 378 C282 319 352 292 377 343 Q393 368 354 401 Q387 398 393 421 H298Z', ink, [
      slit(306, 346, 372, 350, 4.2 * cut, -19),
      slit(372, 355, 337, 400, 4 * cut, -11),
      slit(318, 375, 303, 400, 2.5 * cut, 4),
    ]);
    pin(g, 333, 362, 6.1, '#c8813e', ink);
    const headTurn =
      -0.18 -
      lift * 0.077 +
      cue(f, [
        [0, 0.1],
        [20, 0.18],
        [38, 0],
        [52, 0],
        [84, -0.26],
        [120, 0],
        [145, 0.08],
        [168, 0.1],
      ]);
    hinge(g, 425, 222 + strain, headTurn, () => foxHead(g, t, f, cut, ink));
    const paw = reach([439, 288 + strain], target, 83, 87, 1);
    limb(g, paw, {
      upper(q) {
        plate(q, 'M-16 -17 Q-1 -29 29 -21 L84 -12 C100 -8 100 11 83 13 L32 19 L36 24 L-8 16Z', ink, [
          slit(16, -15, 68, -8, 3.4 * cut, 1),
        ]);
        pin(q, 0, 0, 6.5, '#d99649', ink);
      },
      lower(q) {
        plate(q, 'M-8 -10 Q35 -17 88 -7 L88 7 L13 14 Q-19 19 -8 -10Z', ink, [slit(18, 7, 75, 2, 2.7 * cut, 1)]);
        pin(q, 0, 0, 4.8, '#d99649', ink);
      },
      tilt: mix(0.78, -0.62, lift),
      end(q) {
        plate(q, 'M-7 -6 C-1 -10 18 -18 20 -8 Q24 -6 20 0 Q22 5 14 8 L18 13 Q8 18 -7 7Z', ink, [
          slit(11, -5, 21, -6, 1.7),
          slit(12, 1, 21, 0, 1.5),
        ]);
      },
    });
  }

  function glade(g, f, p, bad) {
    const t = (TAU * f) / 168;
    const ink = '#211524';
    screen(g, 523 + p.light, 237, 613, [
      [0, '#fff1b3'],
      [0.28, '#ffd276'],
      [0.54, '#ef8050'],
      [0.82, '#973146'],
      [1, '#461d3b'],
    ]);
    const a = stream(41);
    for (let i = 0; i < 38; i++) {
      const x = a() * 960,
        y = a() * 336,
        r = 1 + a() * 3;
      spark(g, x, y, r * (0.9 + 0.25 * sin(2 * t + i)), '#fff6bfaf');
    }
    project(g, p.depth, 0.55, (q) => {
      plate(
        q,
        'M-48 239 Q42 211 162 321 Q252 364 384 335 C533 301 563 355 668 334 Q731 316 813 267 Q900 241 990 232 V590 H-48Z',
        '#bf5148',
      );
      for (const [x, y, s] of [
        [-76, 31, 2.7],
        [23, 204, 1.2],
        [801, 171, 1.4],
        [930, 73, 1.9],
        [867, 223, 1.1],
      ]) {
        hinge(
          q,
          x,
          y,
          0,
          () => {
            plate(
              q,
              'M-2 0 L-5 76 Q-35 61 -43 19 L-49 41 L-33 76 L-7 87 L-11 166 H17 L7 108 Q57 78 61 55 L28 82 L56 21 L13 78 L8 67 L4 -19Z',
              '#a43642',
            );
            for (let k = 0; k < 30; k++) dot(q, a() * 114 - 53, a() * 52 + 1, 9 + 14 * a(), '#ac3d42');
          },
          s,
        );
      }
    });
    project(g, p.depth * 0.48, 0.78, (q) => {
      plate(
        q,
        'M-31 328 C203 330 225 422 440 372 C553 337 669 439 805 356 Q894 327 991 305 V596 H-31Z',
        '#973347',
      );
      for (let i = 0; i < 25; i++) {
        const x = a() * 974,
          y = 446 + 27 * sin(x * 0.012);
        plate(q, slit(x, y, x + a() * 36 - 12, y - 99 * a(), 7, 5), '#963449');
      }
    });
    // Smooth the load and the catch, then leave the middle of the swing free.
    const z = f - 40;
    const travel = z < 0 ? 0 : z < 14 ? (z * z) / 28 : z > 98 ? 84 : z > 84 ? 84 - (98 - z) ** 2 / 28 : z - 7;
    const pendulum = 0.49 * sin((PI * travel) / 84);
    const mx = 628 + 274 * sin(pendulum),
      my = 204 - 274 * (1 - cos(pendulum));
    moon(g, mx, my, 76, t);
    const lift = bad
      ? 0
      : cue(f, [
          [0, 0],
          [19, 0],
          [40, 1],
          [52, 1],
          [69, 0],
          [109, 0],
          [126, 1],
          [138, 1],
          [158, 0],
          [168, 0],
        ]);
    const target = [
      mix(522 + 3 * cos(t), mx - 96 * cos(0.62), lift),
      mix(345 + 3 * sin(t), my + 96 * sin(0.62), lift),
    ];
    // Distant falling leaves cross behind the animal.
    for (let i = 0; i < 4; i++) {
      const k = (f / 168 + i * 0.223) % 1;
      const x = [173, 758, 261, 818][i] + 38 * cos(k * 8 + i);
      leaf(g, x, 620 * k - 66, k * 9 + i, 0.44 + i * 0.044, '#a82c32');
    }
    fox(g, f, t, target, lift, p.cut, ink);
    meadow(g, t, ink);
    bough(g, t, ink, false);
    bough(g, t, ink, true);
    for (let i = 0; i < 19; i++) {
      const x = (i < 8 ? 22 : 557) + a() * 235 + sin(t + i) * 8;
      const y = 276 + a() * 164 + 13 * cos(t * 2 + i);
      const r = 1 + 0.9 * cos(t * 2 + i);
      glare(g, x, y, 14, '#fbc0597e');
      dot(g, x, y, 0.7 + r, '#ffda79');
    }
    for (let i = 0; i < 6; i++) {
      const k = (f - 53 - i * 1.4) / 29;
      if (k <= 0 || k >= 1) continue;
      spark(
        g,
        612 + k * (i - 3) * 29,
        243 - 87 * sin(k * 2) * (0.5 + 0.16 * i) + 50 * k,
        sin(k * PI) * 7,
        '#fffde6',
      );
    }
    gauze(g, p.weave);
  }

  // A deep-water stage. The loose ribbon edges run a little behind the bell.
  const seaInk = '#081d2d';
  const brass = '#e0a55d';
  function frond(g, x, y, h, angle, t, ink) {
    hinge(
      g,
      x,
      y,
      angle,
      () => {
        const dx = 19 * cos(t);
        line(g, `M0 0 Q${dx} -70 0 -148`, ink, 3);
        for (let k = 0; k < 7; k++) {
          const sign = k % 2 ? 1 : -1;
          const y0 = -12 - k * 18;
          const w = sign * (41 - k * 3);
          const x0 = dx * 0.48 * sin((-PI * y0) / 148);
          plate(
            g,
            `M${x0} ${y0} q${w * 0.7} -40 ${w * 1.4} -54 q${w * -0.4} 19 ${-w * 0.27} 26 q${w * 0.1} 14 ${w * -1.13} 28`,
            ink,
            [slit(x0 + sign * 4, y0 - 5, x0 + w * 1.17, y0 - 43, 2.7, sign * 2)],
          );
        }
        plate(g, slit(0, -128, 4, -200, 20, 5), ink);
      },
      h / 200,
    );
  }

  function reef(g, t, ink) {
    plate(
      g,
      'M-35 409 Q50 359 142 446 L214 450 L261 472 L355 518 L449 507 L411 493 L443 488 L390 476 L413 461 L388 450 Q423 416 524 425 Q661 437 812 417 L920 400 L991 391 V576 H-35Z',
      ink,
      [slit(408, 453, 497, 437, 5, 5), slit(428, 463, 463, 458, 3), slit(695, 443, 766, 436, 3, 3)],
    );
    const rand = stream(394);
    for (let i = 0; i < 22; i++) {
      const x = i < 10 ? rand() * 135 - 26 : rand() * 180 + 832;
      const h = (x < 0 || x > 920 ? 140 : 39) + rand() * 121;
      frond(g, x, 451, h, (rand() - 0.55) * 0.94 + 0.064 * cos(t + i), t + i, ink);
    }
    for (let n = 0; n < 26; n++) {
      const x = n < 14 ? rand() * 294 : rand() * 227 + 734;
      const y = x < 290 ? 433 + 0.29 * x : 443;
      const m = 5 + rand() * 11;
      hinge(
        g,
        x,
        y,
        rand() - 0.52,
        () => {
          plate(g, 'M-8 -2 Q-4 -17 -8 -44 Q-11 -54 1 -54 Q11 -54 7 -43 Q3 -21 7 15Z', ink, [
            slit(-6, -48, 6, -48, 3.7),
            slit(4, -40, 1, -9, 2, 1.5),
          ]);
        },
        m * 0.093,
      );
    }
    for (let i = 0; i < 118; i++) {
      const x = rand() * 960,
        y = 460 + rand() * 83;
      if (x > 166 && x < 453) continue;
      dot(g, x, y, rand() ** 2 * 4 + 0.7, '#24505d91');
    }
  }

  function shoal(g, t, depth) {
    const rand = stream(281);
    project(g, depth, 0.51, (q) => {
      plate(q, 'M-40 224 Q67 162 164 362 T449 385 Q531 355 669 380 L828 251 L1001 292 V590 H-40Z', '#155869');
      for (let k = 0; k < 25; k++) {
        const x = k < 13 ? rand() * 347 - 20 : rand() * 349 + 423;
        frond(q, x, 480, 90 + rand() * 142, (rand() - 0.38) * 0.76 + 0.056 * sin(t + k), t + k, '#105267');
      }
      for (let k = 0; k < 18; k++) {
        const x = 492 + rand() * 390 + 17 * cos(t);
        const y = 30 + rand() * 104 + 8 * cos(t + k);
        hinge(
          q,
          x,
          y,
          0.13 * sin(t + k),
          () => {
            plate(q, 'M-18 0 Q-5 -12 11 -2 L19 -8 L17 0 L19 7 L10 3 Q-6 12 -18 0Z', '#0c3b54');
          },
          0.3 + rand() * 0.68,
        );
      }
    });
  }

  function helmet(g, t, bad, shine) {
    const ink = seaInk;
    line(g, 'M49 -34 L66 -41 L74 -25 L61 -18', ink, 11);
    plate(g, 'M-36 -56 L-30 -70 L3 -74 L20 -69 L23 -59Z', ink);
    plate(g, 'M-41 49 Q-68 24 -67 -9 C-69 -77 29 -90 57 -39 Q88 10 48 49 L62 64 L-51 64Z', ink, [
      slit(-48, -37, 35, -54, 4.5, -14),
      slit(-5, 54, 46, 36, 3, 7),
    ]);
    hinge(g, -48, -3, -0.15, () => {
      plate(g, 'M-2 -40 Q14 -39 29 -25 Q43 10 19 34 Q1 45 -18 40 Q-42 32 -42 -2 Q-42 -36 -20 -39Z', ink);
      hinge(
        g,
        -11,
        0,
        0,
        () => {
          const hole = disk(0, 0, 31);
          if (!bad) {
            plate(g, hole, lamp(g, -14, 2, 53, ['#fff8b9', '#68d9c8', '#116b78']));
            mask(g, hole, () => {
              dot(g, -14 + 3 * cos(t), 5, 14 + 7 * shine, '#fff5ab82');
              plate(g, slit(-27, 12, 1, -36, 10, 7), '#fffddda6');
              line(
                g,
                'M-33 -10 Q0 -17 33 -10 M-33 12 Q0 5 33 10 M-9 -33 Q-20 0 -7 34 M13 -34 Q4 0 13 34',
                ink,
                3.8,
              );
            });
          }
          ring(g, 0, 0, 35, brass, 1.6);
          ring(g, 0, 0, 39, ink, 4.5);
        },
        0.79,
        1,
      );
    });
    hinge(g, 27, -7, -0.13, () => {
      dot(g, 0, 0, 28, ink);
      ring(g, 0, 0, 24, brass, 2);
      ring(g, 0, 0, 18, brass, 1.5);
      for (let i = -1; i <= 1; i++) {
        line(g, `M-12 ${i * 7} h24`, brass, 2.6);
      }
      for (let i = 0; i < 8; i++) dot(g, 27 * cos((PI * i) / 4), 27 * sin((PI * i) / 4), 1.8, brass);
    });
    for (let i = 0; i < 6; i++)
      dot(g, 13 + 36 * cos(-2.2 + i * 0.38), -9 + 42 * sin(-2.2 + i * 0.38), 1.45, brass);
    plate(g, 'M-66 29 L-57 23 L-44 42 L-55 49 L-65 48 L-62 42Z', ink);
    line(g, 'M-46 50 Q-5 65 52 45', brass, 2.5);
  }

  function diver(g, t, f, wrist, tilt, bad, shine, cut) {
    const ink = seaInk;
    // Twin bends in the hose, anchored at the tank and the surface.
    const sway = 17 * cos(t);
    const hose = `M750 280 C806 ${257 + sway} 865 ${337 - sway} 890 218 C918 82 ${682 + sway} 177 ${784 + sway} -28`;
    line(g, hose, '#102538', 14);
    line(g, hose, '#44727a', 2);
    // Far elbow and bracing hand.
    plate(
      g,
      'M680 271 Q714 252 758 314 L756 320 L765 319 Q781 328 786 364 L799 390 L815 397 L829 405 L825 411 L789 409 L776 404 L767 385 Q739 340 728 341 L725 329 L718 335 L684 321Z',
      '#103043',
      [slit(748, 329, 766, 325, 3), slit(772, 380, 789, 371, 3)],
    );
    // Heavy folded knee and toe gripping the rock.
    plate(
      g,
      'M616 347 Q671 324 706 354 L694 371 L764 362 L771 337 Q776 323 802 329 L803 390 L771 409 Q710 408 681 428 Q618 446 607 418 L586 375Z',
      ink,
      [
        slit(685, 370, 693, 406, 3, -4),
        slit(699, 374, 704, 403, 3, -4),
        slit(746, 366, 747, 402, 4),
        slit(780, 395, 794, 344, 3, 5),
      ],
    );
    plate(
      g,
      'M637 347 L634 408 L593 405 L577 395 Q550 398 536 377 L513 409 L512 427 H432 Q428 408 467 402 Q475 367 491 340 L488 339 Q512 321 545 338 Q590 354 637 347Z',
      ink,
      [
        slit(503, 355, 519, 382, 3.7 * cut, -4),
        slit(512, 345, 532, 378, 3 * cut, -4),
        slit(473, 390, 504, 398, 4 * cut),
        slit(453, 415, 501, 415, 3.5 * cut),
      ],
    );
    pin(g, 532, 354, 7, brass, ink);
    hinge(g, 715, 234, -0.31, () => {
      plate(g, 'M-27 2 Q0 -24 27 2 L27 101 L31 101 L31 122 H-30 L-30 102 L-27 102Z', ink, [
        slit(17, 6, 19, 91, 4 * cut),
        slit(-20, 41, 22, 41, 4),
        slit(-20, 99, 21, 99, 5),
      ]);
      plate(g, 'M-10 -3 V-20 H12 V0Z M-18 -21 H19 V-16 H-18Z', ink);
    });
    plate(
      g,
      'M598 227 Q568 250 578 286 L588 293 L580 298 L591 306 L585 321 L603 334 L597 347 L613 377 Q652 392 692 360 L706 353 L700 344 L708 331 L696 311 Q710 266 681 226Z',
      ink,
      [slit(662, 267, 678, 333, 4 * cut, 4), slit(673, 259, 693, 328, 2.8 * cut, 3)],
    );
    line(g, 'M604 350 Q646 365 699 336', brass, 2.6);
    plate(g, 'M650 343 L672 337 L678 363 L657 369Z', ink);
    line(g, 'M655 347 L669 343 L673 359 L659 363Z', brass, 1.7);
    const nod = cue(f, [
      [0, 0],
      [22, 0],
      [54, -0.16],
      [70, -0.16],
      [103, 0.16],
      [131, -0.02],
      [168, 0],
    ]);
    hinge(g, 643, 240, nod, () => hinge(g, 0, -59, 0, () => helmet(g, t, bad, shine)));
    plate(g, 'M566 238 Q627 252 708 224 L716 248 Q612 277 574 256Z', ink, [slit(580, 247, 703, 235, 4 * cut, 9)]);
    const arm = reach([608, 264], wrist, 80, 75, -1);
    limb(g, arm, {
      upper(q, length) {
        q.save();
        q.scale(length / 94, 0.86);
        plate(
          q,
          'M-19 -20 Q-11 -32 18 -29 L30 -25 L38 -28 L60 -20 L72 -22 L76 -17 L88 -20 L94 -15 L102 -17 L110 12 Q105 22 84 20 L79 25 L50 20 L38 26 L15 24 Q-42 32 -19 -20Z',
          ink,
          [
            slit(41, -20, 38, 20, 4 * cut, -5),
            slit(48, -16, 48, 17, 2.5 * cut, -5),
            slit(77, 14, 84, -4, 3 * cut, 3),
          ],
        );
        q.restore();
        pin(q, 0, 0, 10, brass, ink);
        ring(q, 0, 0, 15, '#bd9659', 1.2);
      },
      lower(q, length) {
        q.save();
        q.scale(length / 92, 0.86);
        plate(
          q,
          'M-12 -15 L17 -22 L21 -17 L42 -21 L54 -16 L82 -16 L82 -19 H94 V18 L67 16 L56 19 L40 16 L20 20 L10 16 Q-24 23 -12 -15Z',
          ink,
          [slit(26, -13, 34, 15, 3 * cut, 3), slit(65, -13, 65, 14, 4 * cut, 2)],
        );
        line(q, 'M79 -15 V14', brass, 2.7);
        q.restore();
        pin(q, 0, 0, 6, brass, ink);
      },
      tilt,
      end(q) {
        plate(
          q,
          'M5 -13 Q-6 -15 -18 -7 L-35 -5 Q-41 -4 -38 0 L-20 3 Q-33 6 -27 11 Q-31 16 -24 18 Q-24 25 -17 24 L0 15 L7 11Z',
          ink,
          [slit(-16, 8, -29, 9, 1.8), slit(-16, 14, -26, 15, 1.4)],
        );
      },
    });
  }

  function medusa(g, x, y, t, tx, ty, shine, cut, bad) {
    const ink = '#10253a';
    const gold = '#ffc668';
    const flow = sin(t * 2);
    const broad = 1 - 0.078 * flow + 0.08 * shine;
    const high = 1 + 0.064 * flow + 0.08 * shine;
    glare(g, x, y - 50, 206, '#84ffe895');
    glare(g, x, y - 50, 206 * shine + 0.01, '#ffe59275');
    // The fine sensing filament meets the gloved index finger.
    const touch = `M${x + 86 * broad} ${y - 7} C${x + 100} ${y + 33} ${tx + 11} ${ty - 95} ${tx} ${ty}`;
    line(g, touch, ink, 4.7);
    line(g, touch, '#ffda88', 1.7);
    dot(g, tx, ty, 5.5, ink);
    dot(g, tx, ty, 3.1, gold);

    hinge(g, x, y, 0, () => {
      for (let k = 0; k < 9; k++) {
        const u = (k - 4) * 21 * broad;
        const q = sin(t * 2 + k * 0.84);
        const dy = 102 + 11 * k + 23 * cos(k + t);
        const end = u - 61 + 36 * q;
        const strand = `M${u} -8 C${u + 26 * q} 35 ${u - 94} ${dy * 0.34} ${u - 53} ${dy * 0.56}
          S${end - 22} ${dy - 18} ${end} ${dy} q14 12 24 5`;
        line(g, strand, k % 2 ? '#16415c' : '#12364c', k % 3 === 0 ? 3.2 : 1.78);
        if (k % 3 === 0) line(g, strand, '#ffdda3', 0.8);
      }
      for (let j = 0; j < 3; j++) {
        const u = (j - 1) * 39;
        const wind = 24 * sin(t * 2 + j * 2);
        hinge(
          g,
          u,
          -13,
          0.18 + sin(2 * t + j) * 0.076,
          () => {
            const edge = `M-25 -3 Q-36 13 -22 30 Q-50 41 -27 56 Q-55 58 -37 83
           Q-62 96 -42 105 C-32 128 ${wind - 10} 123 ${wind - 24} 156
           Q${wind - 32} 169 ${wind - 53} 162 Q${wind - 22} 183 ${wind - 14} 154
           Q${wind - 5} 129 -23 107 Q-5 101 -22 83 Q1 79 -11 58 Q19 47 5 34 Q24 21 20 -3Z`;
            plate(
              g,
              edge,
              j === 1 ? '#17475b' : ink,
              bad
                ? []
                : [
                    slit(-16, 4, -10, 30, 6 * cut, 6),
                    slit(-14, 34, -23, 53, 4.6 * cut, 5),
                    slit(-16, 55, -34, 82, 5.5 * cut, 5),
                    slit(-32, 86, -31, 104, 4 * cut, 3),
                  ],
            );
            if (!bad) line(g, 'M-17 14 C8 31 -20 47 -24 62 Q-38 77 -29 95', gold, 2.2);
          },
          1,
          0.79 + 0.17 * j,
        );
      }

      hinge(
        g,
        0,
        0,
        0,
        () => {
          const dome =
            'M-127 -9 C-131 -56 -86 -123 -10 -127 C61 -132 118 -82 127 -18 Q132 16 108 13 Q97 26 79 13 Q63 33 44 16 Q25 38 7 18 Q-15 41 -33 16 Q-50 31 -66 12 Q-85 30 -99 11 Q-125 20 -127 -9Z';
          const cuts = [
            'M-115 -19 Q-110 -76 -46 -103 Q-81 -82 -82 -27Z',
            'M-74 -29 Q-69 -92 -19 -112 Q-41 -86 -38 -33Z',
            'M-29 -34 Q-33 -88 -5 -115 Q19 -93 16 -34Z',
            'M25 -34 Q29 -82 9 -113 Q59 -86 61 -30Z',
            'M69 -30 Q67 -81 36 -101 Q99 -76 108 -19Z',
          ];
          for (let j = -6; j <= 6; j++) {
            const u = j * 18;
            const v = -22 + 0.00092 * u * u;
            cuts.push(disk(u, v, 3.2 * cut));
          }
          if (!bad) {
            mask(g, dome, () => {
              plate(g, dome, lamp(g, -20, -48, 138, ['#ffdd8e', '#f58041', '#cf5953']));
              g.save();
              g.globalAlpha = shine;
              plate(g, dome, lamp(g, -20, -48, 138, ['#fffed6', '#ffce70', '#ef7349']));
              g.restore();
              glare(g, -11, -66, 95, '#fffde2be');
              for (let j = 0; j < 6; j++) {
                const phase = j * 1.45 + t;
                const a = 48 * cos(phase);
                dot(g, a, -53 + 12 * sin(phase), 3 + (4 * j) / 6, '#fffae1bf');
              }
            });
          }
          const scallops = [];
          for (let j = -3; j <= 3; j++) {
            const a = j * 34 + 6;
            scallops.push(slit(a - 11, 3 - 0.0007 * a * a, a + 10, 2 - 0.0007 * a * a, 5 * cut, 5));
          }
          if (!bad) {
            // Transmit the screen through the frilled hem.
            plate(g, 'M-126 -9 Q0 -27 126 -9 L110 10 L60 16 L4 18 L-81 12Z', '#56a6a6');
          }
          plate(g, dome, ink, bad ? [] : [...cuts, ...scallops]);
          if (!bad) line(g, 'M-120 -8 Q0 -35 121 -7', '#ffaa60', 1.3);
        },
        broad,
        high,
      );
    });
  }

  function greeting(g, f, p, bad) {
    const t = (TAU * f) / 168;
    screen(g, 421 + p.light, 222, 584, [
      [0, '#e8ffd4'],
      [0.28, '#87e2c7'],
      [0.57, '#298b94'],
      [0.81, '#174565'],
      [1, '#111936'],
    ]);
    const rand = stream(591);
    const rays = g.createLinearGradient(0, 0, 0, 390);
    rays.addColorStop(0, '#c5ffee54');
    rays.addColorStop(1, '#a7e9e400');
    hinge(
      g,
      0,
      0,
      0,
      () => {
        plate(
          g,
          'M209 -14 L267 -14 L-15 373 L-91 373Z M282 -14 H305 L83 362 H56Z M325 -14 H385 L228 370 H144Z M471 -14 H593 L478 368 H324Z M605 -14 H628 L564 347 H524Z',
          rays,
        );
      },
      1 + 0.034 * cos(t),
      1,
    );
    shoal(g, t, p.depth);
    for (let j = 0; j < 71; j++) {
      const x = rand() * 960 + 9 * cos(t + j);
      const y = rand() * 400 + 18 * sin(t + j);
      dot(g, x, y, 0.64 + rand() * 1.4, '#edffdb8f');
    }
    for (let i = 0; i < 12; i++) {
      const u = (f / 84 + i / 12) % 1;
      const x = 701 + 26 * u + 13 * cos(i + 7 * u),
        y = 153 - 185 * u;
      const r = (3 + (i % 3) * 3) * sin(PI * u) ** 0.56;
      ring(g, x, y, r, '#cdfff7a0', 1.3);
      dot(g, x - 0.25 * r, y - 0.4 * r, r * 0.25, '#dcfff4');
    }
    const offer = cue(f, [
      [0, 0],
      [17, 0],
      [51, 1],
      [81, 1],
      [116, 0],
      [168, 0],
    ]);
    const touch = cue(f, [
      [0, 0],
      [27, 0],
      [54, 1],
      [81, 1],
      [111, 0],
      [168, 0],
    ]);
    const pulse = cue(f, [
      [0, 0],
      [54, 0],
      [66, 1],
      [73, 1],
      [101, 0],
      [168, 0],
    ]);
    const x = 266 + 42 * touch + 15 * cos(t);
    const y = 183 + 28 * touch + 13 * sin(2 * t);
    const tx = mix(x + 102 + 18 * sin(2 * t), 439 + 7 * cos(t), touch);
    const ty = mix(y + 77 + 27 * sin(t), 247 + 6 * sin(t * 2), touch);
    const tilt = mix(-0.32, 0.43, offer);
    const wrist = [
      mix(518 + 5 * sin(t), 439 + 7 * cos(t) + 42 * cos(tilt), offer),
      mix(254, 247 + 6 * sin(t * 2) + 42 * sin(tilt), offer),
    ];
    medusa(g, x, y, t, tx, ty, pulse, p.cut, bad);
    diver(g, t, f, wrist, tilt, bad, pulse, p.cut);
    if (pulse > 0 && !bad) {
      glare(g, tx, ty, 9 + 51 * pulse, '#ffde86b5');
      spark(g, tx, ty, pulse * 18, '#fffcc0');
    }
    reef(g, t, seaInk);
    gauze(g, p.weave);
  }

  const velvet = '#24132d';
  const gilt = '#f2aa68';
  function fair(g, t, p) {
    screen(g, 478 + p.light, 265, 572, [
      [0, '#fff2bc'],
      [0.32, '#ffbf91'],
      [0.6, '#e26875'],
      [0.82, '#883862'],
      [1, '#411c4a'],
    ]);
    const a = stream(602);
    const beam = g.createLinearGradient(480, 0, 480, 540);
    beam.addColorStop(0, '#ffd779a8');
    beam.addColorStop(1, '#ffecb000');
    plate(g, 'M384 -12 H557 L800 560 H168Z', beam);
    for (let i = 0; i < 72; i++) {
      const x = a() * 960 + 8 * sin(t + i),
        y = a() * 441 + 6 * cos(t + i);
      if (i % 5) dot(g, x, y, a() * 1.7 + 0.42, '#ffefbd96');
      else spark(g, x, y, 3 + 4 * a(), '#fff3bebd');
    }
    // Wheel and tent cloth are behind the working line.
    project(g, p.depth, 0.65, (q) => {
      const c = '#772e5b';
      hinge(q, 779, 395, t / 14, () => {
        ring(q, 0, 0, 125, c, 7);
        ring(q, 0, 0, 105, c, 4);
        dot(q, 0, 0, 18, c);
        for (let i = 0; i < 14; i++) {
          const d = (TAU * i) / 14,
            x = 125 * cos(d),
            y = 125 * sin(d);
          line(q, `M0 0 L${x} ${y}`, c, 2.3);
          hinge(q, x, y, -t / 14, () => {
            plate(q, 'M-14 16 Q-11 24 11 22 L15 14 L14 8 H-14Z', c);
            line(q, 'M-12 14 L0 0 L12 14', c, 2.6);
          });
        }
      });
      plate(q, 'M774 390 L700 566 H721 L779 407 L842 565 H861 L785 390Z', c);
      for (const [x, y, s] of [
        [105, 327, 0.89],
        [363, 381, 0.85],
        [248, 282, 1.19],
        [593, 423, 1],
      ]) {
        hinge(
          q,
          x,
          y,
          0,
          () => {
            plate(q, 'M-1 0 V-41 Q14 -46 29 -38 Q40 -33 54 -39 Q35 -19 17 -26 Q9 -32 2 -28 L2 2Z', c);
            plate(q, 'M0 -10 Q16 57 167 102 V247 H-174 V106 Q-23 63 0 -10Z', c, [
              'M-3 7 Q-18 77 -28 118 L-84 111 Q-32 70 -3 7Z',
              'M4 7 Q20 66 90 114 L33 118 Q24 72 4 7Z',
              'M-26 53 Q-71 97 -132 103 L-104 106Z',
              'M22 43 Q69 93 109 105 L139 103Z',
            ]);
          },
          s,
        );
      }
    });
    project(g, p.depth * 0.46, 0.9, (q) => {
      const c = '#54234a';
      plate(q, 'M-25 400 Q386 550 1013 399 V567 H-25Z', c);
      for (let i = 0; i < 90; i++) {
        const x = a() * 1024 - 32;
        const h = 458 - 60 * ((480 - x) / 480) ** 2 + a() * 59;
        const r = 4 + a() * 12;
        dot(q, x, h, r, c);
        plate(q, `M${x - r} ${h + 6} q${-r} 8 ${-r} 30 v83 h${4 * r} v-83 q0 -18 ${-r} -30Z`, c);
      }
    });
  }

  function tassel(g, x, y, turn, scale) {
    hinge(
      g,
      x,
      y,
      turn,
      () => {
        line(g, 'M0 0 V32', velvet, 3.3);
        dot(g, 0, 35, 6, velvet);
        plate(g, 'M-5 43 Q-9 54 -12 67 Q1 70 13 67 Q8 60 7 43Z', velvet, [
          slit(-2, 47, -7, 70, 2),
          slit(4, 48, 7, 68, 2),
        ]);
        line(g, 'M-5 42 H6', gilt, 2.3);
      },
      scale,
    );
  }

  function proscenium(g, t) {
    const c = velvet;
    for (const m of [0, 1]) {
      hinge(
        g,
        m * 960,
        0,
        0,
        () => {
          plate(
            g,
            'M-18 -16 H390 Q329 36 216 24 Q209 47 179 53 Q178 68 166 69 Q120 87 109 79 Q83 160 70 204 Q82 220 68 234 Q95 276 110 346 Q117 407 145 555 H-19Z',
            c,
            [
              slit(35, 171, 137, -27, 7, 28),
              slit(52, 176, 131, 12, 3, 18),
              slit(54, 268, 117, 537, 8, 8),
              slit(31, 254, 50, 527, 4, 16),
            ],
          );
          plate(g, 'M-20 -16 H240 Q163 25 68 194 L6 215 L-15 252Z', '#3b1636');
          line(g, 'M4 221 Q58 228 72 207 M6 228 Q54 238 71 218', gilt, 2);
          line(g, 'M12 225 Q47 251 98 238 L93 280', c, 3);
          tassel(g, 94, 246, 0.04 * sin(t * 2), 1.15);
          line(g, 'M104 77 Q189 105 285 21 Q340 66 453 -3', c, 3.3);
          for (let i = 0; i < 15; i++) {
            const u = i / 14,
              x = 105 + 167 * u;
            const y = 82 + 60 * u - 111 * u * u;
            dot(g, x, y + 12 * sin(u * PI), i % 2 ? 3 : 4.8, c);
          }
          tassel(g, 280, 21, -0.06 * sin(t), 0.75);
          plate(g, 'M-20 540 L-16 459 H116 Q214 508 335 540Z', c);
        },
        m ? -1 : 1,
        1,
      );
    }
  }

  function swallow(g, x, y, a, side, flap, air, cut) {
    const c = velvet;
    hinge(
      g,
      x,
      y,
      a,
      () => {
        line(g, 'M-1 -11 L-3 -3 L3 0 M8 -9 L10 -4 L17 -1', c, 2.7);
        hinge(g, -3, -18, -0.43 * air, () => {
          plate(g, 'M9 -3 L-34 -20 L-54 -12 Q-34 -14 -28 -7 L-51 8 L-19 3Z', c);
          hinge(g, 3, -1, -0.51 + air * (0.56 * sin(flap) - 0.16), () => {
            plate(g, 'M-11 0 Q-15 -34 -67 -44 Q-48 -11 -24 -2Z', '#421e41');
          });
          plate(g, 'M-30 -5 Q-12 -16 8 -15 Q16 -30 31 -21 L34 -15 L48 -11 L33 -7 Q24 12 5 12 Q-12 12 -30 -5Z', c, [
            disk(25, -15, 2.2),
          ]);
          plate(g, 'M15 -4 Q24 -4 30 -9 Q27 2 14 6Z', gilt);
          hinge(
            g,
            7,
            -5,
            -0.12 + air * (0.77 * sin(flap) + 0.94),
            () => {
              plate(g, 'M4 0 Q-12 -21 -37 -8 L-59 0 L-37 3 L-52 8 L-26 7 L-33 12 Q-3 15 4 0Z', c, [
                slit(-38, 1, -7, 3, 3 * cut, -3),
                slit(-25, 7, -9, 6, 1.8 * cut, 1),
              ]);
            },
            1 + 0.3 * air,
            1 + 0.36 * air,
          );
        });
      },
      side * 0.86,
      0.86,
    );
  }

  function rod(g, f, t, angle, cut) {
    const c = velvet;
    hinge(g, 0, -49, angle, () => {
      plate(g, 'M-297 -3 Q0 -8 297 -3 V3 Q0 4 -297 3Z', c);
      for (const s of [-1, 1]) {
        dot(g, s * 299, 0, 11, c);
        pin(g, s * 299, 0, 6, gilt, c);
        tassel(g, s * 299, 4, -angle + 0.12 * sin(t * 3 + s), 0.55);
        line(g, `M${s * 278} -3 v6 M${s * 285} -3 v6`, gilt, 2.2);
      }
      for (const side of [1, -1]) {
        const first = side > 0;
        const landing = first ? 37 : 84;
        const leave = first ? 135 : 122;
        const near = cue(f, [
          [0, 0],
          [landing - 36, 0],
          [landing, 1],
          [leave, 1],
          [leave + 36, 0],
          [180, 0],
        ]);
        if (near <= 0) continue;
        const air =
          1 -
          cue(f, [
            [0, 0],
            [landing - 4, 0],
            [landing + 11, 1],
            [leave - 7, 1],
            [leave + 7, 0],
            [180, 0],
          ]);
        const dist = 1 - near;
        const lift = first ? 202 : 170;
        const y = -4 - dist * lift - 83 * sin(PI * dist);
        const x = side * (237 + 368 * dist);
        swallow(g, x, y, -angle * 0.8 * dist, -side, f * 0.77 + side, air, cut);
      }
    });
  }

  function portrait(g, t, look, cut) {
    const c = velvet;
    // A high bun and a soft feather hang on independent pivots.
    hinge(g, -19, -18, -0.12 + 0.11 * sin(t * 2) - look * 0.17, () => {
      plate(
        g,
        'M0 9 Q-14 -48 -104 -38 Q-94 -6 -74 0 L-82 -10 L-64 1 L-69 -9 Q-60 5 -44 6 L-52 -3 Q-33 13 0 9Z',
        c,
        [
          slit(-5, 2, -92, -32, 4 * cut, 6),
          slit(-41, -17, -52, -28, 2.4 * cut),
          slit(-56, -19, -75, -33, 2.2 * cut),
        ],
      );
    });
    dot(g, -27, -5, 19, c);
    plate(
      g,
      'M-27 -14 C-22 -43 19 -42 24 -19 L26 -11 L31 -8 L29 -6 L36 2 L29 4 L30 8 L27 10 L29 12 L26 14 Q26 23 15 20 L8 19 L9 38 L-13 35 L-8 10Z',
      c,
      [slit(11, -8, 25, -10, 3.6 * cut, -1), slit(-25, -14, 8, -29, 3.5 * cut, -5)],
    );
    plate(
      g,
      'M-30 -18 Q-32 -29 -20 -32 L-10 -35 L-17 -50 L-4 -44 L5 -58 L12 -42 L25 -46 L19 -29 Q-9 -31 -30 -18Z',
      c,
      [disk(3, -44, 3.2 * cut)],
    );
    line(g, 'M-28 -19 Q-12 -31 21 -28', gilt, 2.6);
    pin(g, -22, -23, 5, gilt, c);
    line(g, 'M-8 4 L-13 21', gilt, 1.8);
    dot(g, -13, 20, 3.4, gilt);
    line(g, 'M21 -10 l9 -5', c, 1.6);
  }

  function tutu(g, t, cut) {
    const c = velvet;
    hinge(g, 0, -20, 0.044 * sin(t * 3), () => {
      plate(
        g,
        'M-17 -7 Q-32 14 -74 20 L-93 21 Q-92 34 -79 35 Q-77 51 -64 47 Q-58 62 -40 55 Q-31 71 -16 61 Q-2 77 14 61 Q24 69 38 54 Q56 61 59 48 Q72 50 78 36 Q94 31 93 20 Q37 17 17 -6Z',
        c,
        [
          slit(-16, 1, -74, 28, 7 * cut, 5),
          slit(-13, 8, -54, 41, 9 * cut, 4),
          slit(-9, 9, -33, 50, 8 * cut, 4),
          slit(-3, 11, -11, 55, 8 * cut, 3),
          slit(4, 11, 11, 55, 8 * cut, -3),
          slit(9, 9, 33, 50, 8 * cut, -4),
          slit(13, 8, 54, 41, 9 * cut, -4),
          slit(16, 1, 74, 28, 7 * cut, -5),
        ],
      );
      for (let j = -4; j <= 4; j++) dot(g, 18 * j, 59 - 1.51 * j * j, 2.5, gilt);
    });
  }

  function stocking(g, hip, ankle, tilt, bend, cut, ink) {
    const joint = reach(hip, ankle, 78, 78, bend);
    limb(g, joint, {
      upper(q) {
        plate(q, 'M-8 -17 Q17 -23 60 -9 L76 -9 Q89 0 76 9 L45 10 Q11 20 -8 17Z', ink);
      },
      lower(q) {
        plate(q, 'M0 -8 Q15 -14 31 -10 L68 -5 L80 -6 L81 6 L48 6 Q20 14 0 8 Q-12 2 0 -8Z', ink, [
          slit(36, -6, 45, 6, 2.6 * cut),
          slit(46, -5, 55, 6, 2.7 * cut),
          slit(57, -5, 66, 5, 2.8 * cut),
        ]);
        pin(q, 0, 0, 4.4, gilt, ink);
      },
      tilt,
      end(q) {
        plate(q, 'M-6 -6 Q0 -7 12 -2 Q30 0 31 6 L29 10 H9 Q-7 9 -6 0Z', ink, [slit(5, 1, 25, 4, 2.2 * cut, 1)]);
      },
    });
  }

  function artiste(g, t, f, angle, body, look, cut) {
    const c = velvet;
    hinge(g, 0, 0, body, () => {
      rod(g, f, t, angle - body, cut);
      plate(
        g,
        'M-20 -99 Q0 -110 21 -100 L31 -82 L24 -74 Q11 -61 18 -28 L33 -12 L5 14 L-35 -6 Q-6 -33 -25 -70 L-30 -79Z',
        c,
        [slit(-12, -88, -2, -35, 3 * cut, 3), slit(11, -88, 3, -35, 3 * cut, -4)],
      );
      line(g, 'M-17 -30 Q0 -24 18 -30 M-18 -25 Q0 -20 18 -25', gilt, 2.5);
      hinge(g, 0, -126, look - 0.6 * body, () => portrait(g, t, look, cut));
      plate(g, 'M-31 -108 L-14 -107 L-8 -100 L4 -96 L24 -106 L34 -105 L30 -94 L18 -90 L16 -86 H-21 L-22 -93Z', c, [
        slit(-20, -98, 25, -98, 3 * cut, 8),
      ]);
      for (const s of [-1, 1]) {
        const a = angle - body;
        const grip = [s * 102 * cos(a), -49 + s * 102 * sin(a)];
        const arm = reach([s * 20, -86], grip, 64, 64, s);
        limb(g, arm, {
          upper(q) {
            plate(
              q,
              'M-4 -13 Q2 -22 13 -16 Q30 -18 31 -9 L64 -6 Q71 -1 64 6 L29 9 Q22 22 6 16 Q-11 20 -15 6 Q-21 -10 -4 -13Z',
              c,
              [slit(0, -11, 23, -5, 2.8 * cut, -4), slit(-7, 1, 22, 4, 2.8 * cut, 4)],
            );
            pin(q, 0, 0, 5.3, gilt, c);
          },
          lower(q) {
            plate(
              q,
              'M-5 -5 Q12 -11 51 -4 L54 -10 L59 -7 L61 -10 L65 -6 V6 L58 11 L55 7 L51 10 L50 4 Q2 10 -5 6Z',
              c,
            );
            pin(q, 0, 0, 3.6, gilt, c);
          },
          tilt: a,
          end(q) {
            plate(q, 'M-4 -6 Q-1 -13 6 -7 Q12 -9 12 -1 L10 6 L6 5 L-2 8Z', c);
          },
        });
      }
      tutu(g, t, cut);
    });
  }

  function highwire(g, f, p, bad) {
    const t = (TAU * (f % 180)) / 180,
      c = velvet;
    fair(g, t, p);
    const tilt = cue(f, [
      [0, -0.064],
      [22, 0.008],
      [37, -0.01],
      [52, 0.238],
      [67, 0.145],
      [84, 0.169],
      [99, -0.102],
      [110, 0.034],
      [122, 0.01],
      [133, 0.129],
      [148, -0.158],
      [164, -0.034],
      [180, -0.064],
    ]);
    const lean = cue(f, [
      [0, 0.035],
      [35, 0],
      [43, 0.015],
      [57, -0.183],
      [76, -0.112],
      [86, -0.13],
      [103, 0.1],
      [116, -0.022],
      [135, -0.071],
      [154, 0.083],
      [180, 0.035],
    ]);
    const look = cue(f, [
      [0, 0.045],
      [26, -0.14],
      [39, -0.11],
      [60, 0.12],
      [83, -0.1],
      [101, 0.1],
      [128, -0.14],
      [159, -0.03],
      [180, 0.045],
    ]);
    const load = cue(f, [
      [0, 0],
      [36, 0],
      [42, 11],
      [55, 4],
      [84, 4],
      [90, 14],
      [109, 6],
      [123, 6],
      [145, -4],
      [160, 0],
      [180, 0],
    ]);
    const slack = 435 + load;
    const px = 479 - 44 * lean;
    const py = slack - 160 + 21 * Math.abs(lean);
    line(g, `M-24 357 L491 ${slack} L995 357`, c, 4);
    line(g, `M-24 360 L491 ${slack + 3} L995 360`, gilt, 1);
    hinge(g, px, py, 0, () => {
      const ankle = [479 - px, slack - py - 9];
      const leg = bad ? [ankle[0] + 1, ankle[1] - 1] : [-130 + 10 * sin(t * 2), 48 + 22 * sin(t * 2) - 65 * lean];
      stocking(g, [-8, 1], leg, bad ? 0 : 2.53 + 0.19 * cos(t * 2), -1, p.cut, '#3c1d40');
      stocking(g, [7, 0], ankle, -0.044, -1, p.cut, c);
      artiste(g, t, f, tilt, lean, look, p.cut);
    });
    proscenium(g, t);
    gauze(g, p.weave);
  }

  globalThis.RezicsStudy = {
    id: 'silhouette',
    number: '17',
    name: 'Silhouette theatre',
    blurb: 'Hinged silhouettes, pierced patterns and coloured light turn a cloth screen into a stage.',
    controls: [
      { id: 'light', label: 'Lamp shift', min: -210, max: 210, value: 0, step: 10, unit: 'px' },
      { id: 'cut', label: 'Slit width', min: 0.25, max: 1.5, value: 1, step: 0.05, unit: '×' },
      { id: 'depth', label: 'Scenery blur', min: 0, max: 8, value: 3, step: 0.5, unit: 'px' },
      { id: 'weave', label: 'Cloth texture', min: 0, max: 0.5, value: 0.17, step: 0.01, unit: '' },
    ],
    clips: [
      {
        id: 'borrowed-moon',
        title: 'Borrowed moon',
        frames: 168,
        hero: 50,
        events: [40, 52, 89, 126, 138],
        note: 'A fox pushes the hanging moon, watches it swing and catches the rim on its return. Follow the small bend left in the elbow at release.',
        fault: 'The moon swings while the paw stays tucked against the chest.',
        fix: 'Pin the toes to the moving rim through both the push and the catch.',
        paint: glade,
      },
      {
        id: 'first-light',
        title: 'First light below',
        frames: 168,
        hero: 66,
        events: [17, 54, 66, 81, 116],
        note: 'A diver offers one finger to a jellyfish. Light passes through the bell and visor as the filament touches the glove.',
        fault: 'Unpierced plates hide the flash that connects the two figures.',
        fix: 'Cut windows in the bell and visor and light them from behind at contact.',
        paint: greeting,
      },
      {
        id: 'two-passengers',
        title: 'Two passengers',
        frames: 180,
        hero: 84,
        events: [37, 52, 84, 99, 122, 135],
        note: 'One swallow tips the balance pole and another helps to steady it. Watch the free leg answer the tilt while the shoe on the wire stays planted.',
        fault: 'The lifted leg lines up with the supporting one and disappears.',
        fix: 'Swing the free foot into the open light behind the skirt.',
        paint: highwire,
      },
    ],
  };
})();
