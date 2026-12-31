// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const tau = 2 * Math.PI;
  const { cos, sin, abs, sqrt } = Math;
  const shaft = 273;
  const R = [1, 0],
    B = [0, 1],
    K = [1, 1],
    P = [0, 0];
  const soft = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
  const between = (lo, hi, t) => lo + (hi - lo) * t;
  function track(f, times) {
    for (let i = 2; i < times.length; i += 2) {
      if (f <= times[i])
        return between(times[i - 1], times[i + 1], soft((f - times[i - 2]) / (times[i] - times[i - 2])));
    }
    return times.at(-1);
  }

  function pose(f) {
    const p = (f * tau) / 144;
    const wind = track(f, [0, 0, 19, 0, 39, 0.78, 50, 1, 64, 0.9, 80, 0.72, 95, 0.1, 110, 0]);
    const lean = track(
      f,
      [0, 0, 21, 0, 42, 0.14, 56, 0.29, 67, 0.22, 79, 0.14, 91, -0.18, 105, 0.08, 117, -0.03, 135, 0],
    );
    const hip = track(
      f,
      [0, 265, 24, 265, 46, 288, 56, 327, 70, 310, 80, 297, 91, 241, 107, 279, 118, 257, 135, 265],
    );
    const crouch = track(f, [0, 0, 26, 0, 48, 9, 57, -16, 72, 7, 82, 10, 93, 19, 108, -3, 126, 0]);
    const angle =
      track(
        f,
        [
          0, 0.32, 18, 0.29, 27, 0.38, 44, 1.12, 56, 1.36, 67, 1.27, 79, 1.29, 89, 1.23, 95, 1.13, 106, 0.19, 113,
          0.4, 129, 0.32,
        ],
      ) +
      0.023 * sin(p * 3);
    const bend = track(
      f,
      [
        0, 1, 28, 1, 43, 0.84, 47, 0.71, 53, -1.04, 58, -0.88, 65, -0.97, 81, -0.93, 90, -0.82, 96, 1.09, 102,
        0.87, 110, 1.04, 125, 1,
      ],
    );
    const x = track(
      f,
      [0, 431, 20, 431, 38, 461, 55, 495, 62, 485, 80, 473, 91, 398, 103, 433, 114, 423, 135, 431],
    );
    const y =
      track(
        f,
        [0, 332, 20, 332, 43, 346, 50, 357, 57, 327, 66, 344, 84, 363, 92, 371, 105, 323, 114, 338, 133, 332],
      ) +
      2 * sin(2 * p);
    const runner = track(f, [0, 88, 44, 88, 55, 69, 75, 69, 90, 30, 99, 101, 110, 88]);
    const reach = track(f, [0, 47, 57, 33, 72, 68, 75, 68, 90, 30, 100, 66, 115, 47]);
    return { f, p, wind, lean, hip, crouch, x, y, angle, bend, runner, reach };
  }

  function scene(layer, a) {
    const { fill, stroke, ctx: g } = layer;
    const { p, f, wind, lean, hip, crouch, x, y, angle, bend, reach, runner } = a;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    function group(x, y, r, draw) {
      g.save();
      g.translate(x, y);
      g.rotate(r);
      draw();
      g.restore();
    }
    function paint(data, color, edge, width = 3) {
      const shape = typeof data === 'string' ? new Path2D(data) : data;
      if (color) fill(shape, color);
      if (edge) stroke(shape, edge, width);
    }
    function oval(x, y, w, h, ink, theta = 0) {
      const circle = new Path2D();
      circle.ellipse(x, y, w, h, theta, 0, tau);
      fill(circle, ink);
    }
    function line(x, y, u, v, ink, width) {
      const l = new Path2D();
      l.moveTo(x, y);
      l.lineTo(u, v);
      stroke(l, ink, width);
    }
    function gusts() {
      const drift = 144 * (f / 144) + wind * 98;
      for (let i = 0; i < 4; i++) {
        const y = 70 + 89 * i;
        const x = -416 + (1090 + 443) * ((f / 144 + i * 0.31) % 1);
        group(x, y + 18 * sin(2 * p + i), -0.13 + 0.06 * cos(i), () => {
          const d = 'M0 0 C118 -24 295 41 336 -6 C357 -32 317 -48 303 -19 C288 8 337 16 409 2';
          paint(d, null, [0, 0.26 + 0.34 * wind], 3.6 + 1.1 * wind);
          paint('M108 24 Q215 41 278 24', null, [0, 0.31], 3);
        });
      }
      for (let i = 0; i < 30; i++) {
        const t = (i * 0.371 + f / 144 + drift / 144) % 1;
        const dx = 1170 * t - 130;
        const dy = 35 + ((169 * i) % 375) + 18 * sin(i + p);
        const len = 27 + wind * 55 + 19 * cos(i * 1.97);
        line(
          dx,
          dy,
          dx + len,
          dy - len * (0.15 + 0.14 * sin(i)),
          i % 3 === 0 ? B : [0, 0.47],
          i % 3 === 2 ? 0.4 + wind * 3.4 : 1.8 + (i % 3),
        );
      }
    }
    function coast() {
      const shore = new Path2D();
      shore.moveTo(-10, 469);
      shore.lineTo(-10, 404);
      for (let i = 0; i <= 12; i++) {
        const x = i * 82;
        shore.quadraticCurveTo(x + 31, 377 + 13 * cos(p + i), x + 82, 405 + 8 * sin(p + i * 0.8));
      }
      shore.lineTo(984, 471);
      shore.quadraticCurveTo(599, 442, -10, 467);
      paint(shore, [0, 0.25]);
      for (let i = 0; i < 57; i++) {
        const x = ((137 * i) % 1010) - 27 + 14 * cos(i + p);
        const y = 410 + ((41 * i) % 47);
        const w = 4 + ((i * 11) % 42);
        line(x, y, x + w, y, i % 4 ? P : B, 2 + (i % 3));
      }
      oval(445, 507, 343, 6, [0, 0.27]);
      oval(231, 500, 207, 4, B);
      oval(834, 481, 84, 3, [0, 0.4]);
      oval(665, 475, 109, 2, B);
      oval(586, 517, 128, 2, B);
      oval(80, 473, 62, 2, B);
    }
    function leaf(x, y, s, rotation) {
      group(x, y, rotation, () => {
        g.scale(s, s);
        paint('M-28 0 Q-4 -24 26 -4 Q5 18 -28 0Z', R);
        paint('M-34 3 Q-11 -5 5 -2', null, K, 2);
      });
    }
    coast();
    gusts();
    for (let i = 0; i < 5; i++) {
      const t = (f / 144 + [0, 0.055, 0.419, 0.67, 0.714][i]) % 1;
      const h = [66, 215, 364, 136, 315][i];
      const x = 1260 * t - 192 + wind * 125;
      leaf(x, h + 38 * sin(p * 2 + i), 0.38 + 0.13 * i, p * (i + 1) + i);
    }

    function boot(x, y, r) {
      group(x, y, r, () => {
        paint('M-26 -55 H25 L20 -28 Q61 -34 64 -10 L61 1 L-22 1Z', K);
        paint('M-28 -62 H28 V-50 H-28Z', R);
        line(-15, -8, 53, -8, P, 3);
        line(-13, -41, -13, -27, B, 6);
      });
    }
    const step = track(f, [0, 0, 36, 0, 56, 1, 68, 0.42, 83, 0, 144, 0]);
    const footL = 194 + 37 * step;
    const footR = 336 + 19 * wind;
    const floor = 493;
    line(hip - 33, 417 + crouch, footL, floor - 38 - 30 * step, K, 31);
    line(hip + 22, 427 + crouch, footR, floor - 44, K, 31);
    boot(footL, floor - 30 * step, 0.26 * step);
    boot(footR, floor, 0);
    const shoulder = [hip + 21 + 86 * sin(lean), 328 + crouch];
    const far = [x + reach * sin(angle), y - reach * cos(angle)];
    function sleeve(x1, y1, x2, y2, near) {
      group(x1, y1, Math.atan2(y2 - y1, x2 - x1), () => {
        const l = Math.hypot(x2 - x1, y2 - y1);
        const d = new Path2D();
        d.moveTo(0, -24);
        d.quadraticCurveTo(l * 0.43, -16, l - 17, -23);
        d.lineTo(l - 17, 22);
        d.quadraticCurveTo(l * 0.7, 29, 0, 30);
        d.bezierCurveTo(-34, 32, -36, -23, 0, -24);
        paint(d, near ? B : [0.56, 1], near ? B : K, 3);
        const sh = new Path2D();
        sh.moveTo(-18, 12);
        sh.quadraticCurveTo(l * 0.3, 21, l - 18, 5);
        sh.lineTo(l - 18, 22);
        sh.quadraticCurveTo(l * 0.55, 32, -4, 29);
        paint(sh, [0.53, 1]);
        line(l - 32, -21, l - 32, 22, P, 6);
        line(l - 41, -20, l - 41, 22, P, 2.6);
      });
    }
    sleeve(shoulder[0] + 20, shoulder[1] - 11, ...far, false);
    group(hip, 416 + crouch, lean, () => {
      group(-51, -25, -0.18 + 0.4 * wind + 0.12 * sin(4 * p), () => {
        const tail = 'M2 -17 Q-54 3 -78 -53 Q-90 -41 -87 -21 L-95 -31 Q-92 16 -47 19 Q-18 22 0 12Z';
        paint(tail, P, K, 4);
        paint('M-95 -31 Q-90 -3 -76 4 L-58 -15 L-67 -12 L-62 -29 Q-71 -36 -78 -53 Q-90 -37 -87 -21Z', B);
      });
      paint('M-49 -116 Q-70 -62 -92 21 Q-4 42 95 12 L59 -120 Q5 -158 -49 -116Z', B, K, 4);
      paint('M-40 -115 L-80 15 Q-43 26 -22 23 Q-37 -46 -12 -120Z', [0.36, 1]);
      paint('M-46 -60 L-8 -55 L-16 -18 Q-38 -9 -53 -29Z', [0, 0.65], K, 3);
      line(-48, -59, -7, -54, P, 3);
      line(37, -96, 48, 16, K, 3);
      for (let i = 0; i < 3; i++) oval(28 + i * 3, -78 + 34 * i, 5, 5, P);
      paint('M-55 -10 Q-5 3 79 -14', null, [0.65, 1], 3);
      // A loose knot catches up with the coat after each pull.
      group(-50, -122, wind * 0.56 + 0.17 * sin(3 * p), () => {
        paint('M6 1 Q-29 -6 -56 3 L-49 19 L-67 26 Q-38 34 4 12Z', R, K, 3);
        line(-37, 2, -39, 23, P, 5);
      });
      paint('M-55 -131 Q-11 -118 56 -148 L71 -111 Q9 -82 -60 -100Z', R, K, 4);
      paint('M-49 -118 Q16 -111 62 -136', null, P, 5);
      const look = track(f, [0, -0.13, 21, -0.18, 42, -0.11, 55, 0, 72, -0.15, 91, 0.09, 110, -0.16, 135, -0.13]);
      group(0, -181, look - lean * 0.56, () => {
        // Two separate ears fold ahead in the wind.
        group(16, -22, wind * 0.9, () => {
          paint('M-32 7 Q18 -85 30 -53 L45 4Z', B, K, 5);
          paint('M-14 0 L21 -39 L26 -8Z', [0.38, 1]);
        });
        paint(
          'M-68 -26 Q-22 -76 35 -42 Q56 -29 64 -9 L99 -3 Q122 27 81 43 Q45 59 -14 59 Q-55 56 -75 22 L-91 27 L-77 5 L-92 7Z',
          P,
          K,
          5,
        );
        paint('M-76 9 Q-57 40 -8 41 Q38 44 85 35 Q36 65 -16 55 Q-57 49 -76 9', [0, 0.23]);
        group(-45, -24, wind * 0.72 + 0.08 * sin(3 * p), () => {
          paint('M-20 20 Q-56 -70 -30 -71 Q-10 -72 28 -16 Q39 -1 19 15 Q-1 33 -20 20Z', K, K, 3);
          paint('M-24 4 Q-43 -58 -27 -53 Q-9 -41 7 -13 L-7 -18 L-3 -2Z', B);
        });
        const blink = track(
          f,
          [0, 0, 14, 0, 16, 1, 18, 0, 38, 0, 44, 0.8, 49, 0, 84, 0, 90, 1, 98, 1, 101, 0, 128, 0, 131, 1, 134, 0],
        );
        const alarm = track(f, [0, 0, 39, 0, 50, 1, 75, 1, 85, 0]);
        group(22, -13, 0, () => {
          oval(0, 0, 21 + alarm * 2, 25 + alarm * 4, B, -0.3);
          if (blink > 0.8) {
            paint('M-7 -2 L10 3 L-7 8', null, P, 4);
          } else {
            oval(3, -2, 12, 16 * (1 - blink), P);
            oval(7, -5 + 6 * wind, 7 + 1.5 * alarm, 10 * (1 - blink), K);
            oval(8, -10 + 6 * wind, 2.3, 2.3, P);
          }
          line(-9, -31 - alarm * 5, 7, -34 - alarm, K, 4);
        });
        oval(-12, 19, 17, 10, [0.55, 0], 0.13);
        oval(101, 4, 21, 14, K, -0.4);
        oval(108, -2, 5, 3, P, -0.45);
        line(88, 11, 83, 22, K, 3.2);
        if (alarm > 0.6) oval(68, 29, 8, 8, K);
        else paint('M38 22 Q55 38 83 21', null, K, 4);
        for (const [u, v] of [
          [58, 3],
          [66, 11],
          [45, 8],
        ])
          oval(u, v, 2.35, 2.35, K);
      });
    });

    function paw() {
      paint('M-14 -22 Q14 -27 19 -11 L18 10 Q17 23 -10 22 Q-28 17 -29 2 Q-29 -11 -14 -22Z', P, K, 4);
      paint('M6 -7 L17 -6 M8 5 L17 5', null, K, 3);
      paint('M-27 -3 Q-21 -22 1 -17 Q8 -12 2 -6 L-12 -4', P, K, 3);
    }

    function canopy() {
      const d = bend * 123;
      const span = sqrt(246 ** 2 - d * d);
      const corners = [-1, -0.57, 0, 0.57, 1].map((u, i) => {
        const flutter = (3 + wind * 7) * sin(p * 8 + i);
        return [u * span, d + (1 - u * u) * (19 + 9 * wind) + flutter];
      });
      const panelControl = ([u, v]) => [u * 0.81, v * (0.23 - 0.19 * (abs(u) / span))];
      for (const i of [0, 4]) {
        const end = corners[i],
          control = panelControl(end);
        const u = 0.64;
        const px = u * u * end[0] + 2 * u * (1 - u) * control[0];
        const py = u * u * end[1] + 2 * u * (1 - u) * control[1];
        line(0, shaft - runner, px, py, K, 3.6);
        oval(px, py, 5, 5, K);
      }
      for (let i = 0; i < 4; i++) {
        const left = corners[i],
          right = corners[i + 1];
        const mid = [(left[0] + right[0]) / 2, (left[1] + right[1]) / 2 - 40 * bend];
        const wedge = new Path2D();
        wedge.moveTo(0, 0);
        wedge.quadraticCurveTo(...panelControl(left), ...left);
        wedge.quadraticCurveTo(...mid, ...right);
        wedge.quadraticCurveTo(...panelControl(right), 0, 0);
        const color = i === 0 ? [1, 0.37] : i === 1 ? R : i === 2 ? [0.82, 0] : [1, 0.1];
        paint(wedge, color, R, 4);
        if (i === 1) {
          const reflection = new Path2D();
          reflection.moveTo(-10, 4);
          reflection.quadraticCurveTo(-span * 0.22, d * 0.27, -span * 0.31, d * 0.71);
          reflection.quadraticCurveTo(-span * 0.17, d * 0.38, -10, 4);
          paint(reflection, [0.49, 0]);
        }
      }
      for (const [i, end] of corners.entries()) {
        const rib = new Path2D();
        rib.moveTo(0, 0);
        rib.quadraticCurveTo(...panelControl(end), ...end);
        stroke(rib, i === 0 || i === 4 ? K : [1, 0.66], i === 0 || i === 4 ? 3.9 : 3);
        oval(...end, 5, 5, K);
      }
      line(0, 3, 0, -18, K, 6);
      oval(0, 0, 10, 6, K);
    }

    group(x, y, angle, () => {
      line(0, -shaft, 0, 32, K, 9);
      line(1, -shaft + 19, 1, -22, B, 3);
      line(0, -runner - 9, 0, -runner + 9, K, 17);
      line(-7, -runner - 8, 7, -runner - 8, R, 5);
      group(0, -shaft, 0, canopy);
      group(0, -reach, 0, paw);
    });
    sleeve(shoulder[0] - 8, shoulder[1] + 10, x, y, true);
    group(x, y, angle, () => {
      paint('M0 12 V43 Q0 67 19 67 Q42 67 42 44', null, K, 19);
      paint('M0 12 V43 Q0 67 19 67 Q42 67 42 44', null, R, 11);
      paw();
    });
  }

  let current;
  function paint(ctx, frame) {
    const w = ctx.canvas.width,
      h = ctx.canvas.height;
    const ratio = w / 960;
    if (!current || current.w !== w || current.h !== h) {
      const press = RezicsRiso.create(w, h, {
        colors: ['#ff4237', '#144aaf'],
        stock: '#fff5db',
        pixelRatio: ratio,
        pitch: 6,
        angles: [18, -25],
      });
      current = { w, h, press };
    }
    const a = pose(frame);
    current.press.run((layer) => scene(layer, a));
    current.press.print(ctx, {
      offsets: [
        [0, 0],
        [1.4 * ratio, -1.1 * ratio],
      ],
      grain: 0.15,
    });
  }
  globalThis.RezicsTransfer = {
    title: 'A stiff breeze',
    frames: 144,
    hero: 65,
    events: [21, 48, 54, 74, 94, 111],
    paint,
  };
})();
