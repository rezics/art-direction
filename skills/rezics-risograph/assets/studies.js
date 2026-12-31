// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const { PI, cos, sin, min, max } = Math,
    tau = PI * 2,
    rad = PI / 180;
  const { create, registration } = globalThis.RezicsRiso;
  const white = [0, 0],
    red = [1, 0],
    blue = [0, 1],
    warm = [1, null];
  const smooth = (frame, first, last) => {
    const t = min(1, max(0, (frame - first) / (last - first)));
    return t * t * (3 - 2 * t);
  };
  const windowed = (frame, a, b, c, d) => smooth(frame, a, b) * (1 - smooth(frame, c, d));
  function seed(value) {
    return () => (value = (Math.imul(value, 1664525) + 1013904223) >>> 0) / 4294967296;
  }
  function ellipse(x, y, rx, ry = rx, angle = 0) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, angle, 0, tau);
    return p;
  }
  function box(x, y, width, height, radius = 0) {
    const p = new Path2D();
    if (radius) p.roundRect(x, y, width, height, radius);
    else p.rect(x, y, width, height);
    return p;
  }
  const path = (p) => (typeof p === 'string' ? new Path2D(p) : p);

  // All placements stay in sheet units. Style selection comes after each
  // object transform so the screen can cancel the entire local matrix.
  function drawing(layer, params, objectScreen) {
    const { ctx: g, index, ink } = layer;
    const screen = objectScreen ? { anchor: 'object' } : undefined;
    const dark = [params.overprint / 100, 1];
    g.lineJoin = 'round';
    g.lineCap = 'round';
    const fill = (pair, p) => layer.fill(path(p), pair, screen);
    const line = (pair, w, p) => layer.stroke(path(p), pair, w, screen);
    const dot = (pair, ...args) => fill(pair, ellipse(...args));
    const rect = (pair, ...args) => fill(pair, box(...args));
    function place(x, y, angle, draw, sx = 1, sy = sx) {
      g.save();
      g.translate(x, y);
      g.rotate(angle);
      g.scale(sx, sy);
      draw();
      g.restore();
    }
    function crop(p, draw) {
      g.save();
      g.clip(path(p));
      draw();
      g.restore();
    }
    function type(pair, words, x, baseline, width, size, options = {}) {
      if (pair[index] === null) return;
      const { face = 'Arial, sans-serif', weight = 'bold', tracking = 0 } = options;
      g.save();
      g.font = weight + ' ' + size + 'px ' + face;
      g.letterSpacing = tracking + 'px';
      g.translate(x, baseline);
      g.scale(width / (g.measureText(words).width - tracking), 1);
      g.fillStyle = ink(pair[index], screen);
      g.fillText(words, 0, 0);
      g.restore();
    }
    return { g, layer, fill, line, dot, rect, place, crop, type, dark };
  }

  // A press is reusable until the physical sheet or the two drums change.
  const presses = new WeakMap();
  function expose(ctx, params, colors, stock, paint, options = {}) {
    const { width, height } = ctx.canvas,
      ratio = width / 960;
    const { pitch, angle, plate, x, y } = params;
    const key = [width, height, colors, stock, pitch, angle].join('/');
    let cached = presses.get(ctx.canvas);
    if (!cached || key !== cached.key) {
      const press = create(width, height, {
        colors,
        stock,
        angles: [angle, angle + 45],
        pitch,
        pixelRatio: ratio,
      });
      presses.set(ctx.canvas, (cached = { key, press }));
    }
    const { shiftX = 0, shiftY = 0, local = false, reveal = [1, 1] } = options;
    cached.press.run((layer) => paint(drawing(layer, params, local)));
    cached.press.print(ctx, {
      offsets: [
        [0, 0],
        [(x + shiftX) * ratio, (y + shiftY) * ratio],
      ],
      only: plate ? plate - 1 : undefined,
      reveal,
      angle: -9,
      grain: 0.16,
    });
  }

  // BLOOM is cut as five condensed wood-type forms with gently flared bowls.
  function headline({ g, layer, place }) {
    if (!layer.index) return;
    const B =
      'M0 0H79C131 0 148 17 148 57C148 84 138 99 115 107C143 113 154 130 154 163C154 205 133 224 81 224H0Z M57 38V90H71Q91 90 91 65Q91 38 71 38Z M57 127V186H74Q96 186 96 156Q96 127 74 127Z';
    const L = 'M0 0H59V179H134V224H0Z';
    const O =
      'M81 -4C139 -4 162 22 162 83V141C162 202 139 228 81 228S0 202 0 141V83C0 22 23 -4 81 -4Z M81 37C64 37 60 49 60 79V145C60 177 64 187 81 187S102 177 102 145V79C102 49 98 37 81 37Z';
    const M = 'M0 0H79L104 119L130 0H209V224H155V87L125 224H82L53 87V224H0Z';
    for (const [letter, x] of [
      [B, 0],
      [L, 163],
      [O, 305],
      [O, 476],
      [M, 648],
    ]) {
      place(
        45 + x * 1.015,
        67,
        0,
        () => {
          g.fillStyle = layer.color;
          g.fill(new Path2D(letter), 'evenodd');
        },
        1.015,
        1,
      );
    }
  }

  function leaf(d, x, y, angle, scale, side) {
    const { fill, line, place, crop } = d;
    place(
      x,
      y,
      angle,
      () => {
        const shape =
          'M-3 3C-19 -28 -38 -46 -36 -94L-28 -87C-30 -118 -18 -147 0 -162Q29 -122 32 -94L38 -102C43 -62 19 -25 4 2Z';
        fill(blue, shape);
        crop(shape, () => {
          fill([0, 0.48], 'M4 3C-2 -63 6 -125 0 -162H52V3Z');
          for (let i = 0; i < 10; i++) {
            const y = -30 - 11 * i;
            line(white, 1.8, 'M0 ' + y + 'q-24 -17 -33 -43');
          }
        });
        line(white, 2.6, 'M1 -5Q-2 -80 1 -147');
      },
      scale * side,
      scale,
    );
  }

  function poppy(d, t, open, overprint, bad, size = 1) {
    const { g, layer, fill, dot, line, dark, place, crop } = d;
    const petals = [
      [-146, 1.16, 0.95],
      [-85, 1.04, 1.14],
      [-30, 1.14, 1.04],
      [171, 1.08, 0.94],
      [22, 1.02, 0.9],
      [121, 0.96, 1.02],
      [68, 0.89, 0.96],
    ];
    const silhouette =
      'M-8 0C8 -41 54 -94 120 -96Q149 -99 152 -81C164 -89 181 -83 179 -67Q200 -63 190 -36Q208 -27 201 -2Q207 11 197 19Q203 49 182 48C181 65 161 80 142 75C132 96 92 90 75 71Q34 73 -8 0Z';
    function fan(draw) {
      petals.forEach(([a, width, height], i) => {
        const flutter = sin(t * 2.0 + i * 2.41);
        place(
          0,
          0,
          a * rad + 0.04 * flutter + (i % 2 ? 1 : -1) * (1 - open) * 0.17,
          () => draw(i),
          width * (0.72 + 0.28 * open + 0.023 * flutter),
          height * (0.42 + 0.58 * open),
        );
      });
    }
    if (bad) {
      fan(() => line(white, 44 / size, silhouette));
      fan(() => fill(white, silhouette));
    } else if (layer.index === 1 && overprint < 100) {
      g.save();
      g.globalAlpha = 1 - overprint / 100;
      fan(() => fill([null, 0], silhouette));
      g.restore();
    }
    fan((i) => {
      fill(warm, silhouette);
      crop(silhouette, () => {
        const random = seed(311 + i * 29);
        fill([0.65, null], 'M-5 0Q33 -95 168 -136Q124 -66 109 -62Q145 -72 183 -103Q143 -49 90 -49Q58 -41 -5 0Z');
        fill([0.78, null], 'M-10 -5C63 7 122 87 218 21L230 126H-5Z');
        fill([1, 0.38], 'M-5 0Q39 -22 97 -26L46 -6L96 0L53 3L82 21L40 14L52 31Q11 29 -5 0Z');
        for (let j = 0; j < 11; j++) {
          const x = 62 + random() * 77,
            y = -54 + j * 10 + 5 * random();
          const drift = (y < 0 ? -1 : 1) * (random() * 13 + 6);
          const start = 12 + 35 * random();
          fill(
            [0.16, null],
            'M' +
              start +
              ' ' +
              y * 0.2 +
              ' Q' +
              x * 0.7 +
              ' ' +
              (y * 0.53 + drift) +
              ' ' +
              x +
              ' ' +
              y +
              ' Q' +
              x * 0.68 +
              ' ' +
              (y * 0.54 + drift + random() * 5 + 2) +
              ' ' +
              start +
              ' ' +
              y * 0.2,
          );
        }
        for (let j = 0; j < 13; j++) {
          const x = 121 + 82 * random(),
            y = -86 + 158 * random();
          dot([0, null], x, y, 1 + random() * 3, 0.6 + 0.9 * random(), y / 117);
        }
      });
    });
    // The seed head is dense at the base and breaks into long, pale filaments.
    const random = seed(232);
    for (let j = 0; j < 47; j++) {
      const a = (j * tau) / 47 + random() * 0.06;
      const length = 46 + random() * 25;
      place(0, 0, a, () => {
        line(j % 4 ? dark : white, 2.1, 'M16 0Q32 8 ' + length + ' 0');
        dot(dark, length, 0, 3.5 + 4 * random(), 2.5 + random() * 2, -0.4 + random());
      });
    }
    dot(dark, 0, 0, 38, 34);
    dot(white, 1, -3, 24, 21);
    for (let j = 0; j < 11; j++) {
      place(0, -3, (j * tau) / 11, () => fill(blue, 'M3 0Q14 -6 22 -2Q22 4 3 0Z'));
    }
    dot(dark, 1, -3, 7);
  }

  function bee(d, t) {
    const { fill, dot, line, place, crop, dark } = d;
    for (const sign of [-1, 1]) {
      place(-5, -5, sign * (0.45 + 0.25 * sin(t * 19)), () => {
        const wing = 'M0 0C-27 -4 -29 -36 -11 -31C1 -28 4 -10 0 0Z';
        fill([0, 0.17], wing);
        line(blue, 2, wing);
        line(blue, 1, 'M0 0L-13 -24');
      });
    }
    const body = ellipse(-6, 1, 17, 11);
    fill(red, body);
    crop(body, () => {
      for (let i = 0; i < 3; i++) line(dark, 5, 'M' + (-17 + i * 10) + ' -12q-6 12 0 26');
    });
    dot(dark, 13, 0, 9.5);
    dot(white, 16, -3, 2);
    line(blue, 1.8, 'M15 -6Q25 -17 31 -13 M12 -6Q12 -18 19 -21 M-1 8L-8 15 M6 7L12 14');
  }

  function bloom(ctx, frame, params, bad) {
    const t = (tau * frame) / 156;
    const open = windowed(frame, 21, 59, 116, 149);
    const reveal = windowed(frame, 3, 38, 124, 154);
    const bounce = sin(t) * 8;
    expose(
      ctx,
      params,
      ['#ff4832', '#1946ca'],
      '#fff4d8',
      (d) => {
        const { layer, type, dot, place, line, fill } = d;
        headline(d);
        type(blue, 'REZICS BOTANICAL SOCIETY', 47, 42, 328, 17, { tracking: 2.1 });
        type(blue, 'ANNUAL FLOWER SHOW', 622, 42, 290, 17, { tracking: 2.1 });
        for (let i = -1; i <= 1; i++) {
          place(493 + i * 37, 35, t * (i === 0 ? 1 : -1), () => {
            for (let j = 0; j < 5; j++) {
              place(0, 0, (tau * j) / 5, () => dot(i ? red : blue, 6, 0, 5, 3.5));
            }
            dot(white, 0, 0, 2);
          });
        }
        type(blue, '21–23', 44, 418, 213, 94, { face: 'Georgia, serif', weight: 'bold italic', tracking: -4 });
        type(red, 'JUNE', 48, 468, 206, 50, { tracking: 6 });
        type(blue, 'SUNRISE PARK', 47, 502, 208, 18, { tracking: 2.5 });
        line(blue, 14, 'M526 567Q591 474 ' + (600 + bounce) + ' 325');
        line(blue, 9, 'M643 565C760 507 782 441 856 411');
        line(blue, 8, 'M500 576Q437 458 372 419');
        leaf(d, 532, 541, -0.79 + 0.07 * sin(t), 1.24, -1);
        leaf(d, 578, 511, 0.52 + 0.04 * cos(t), 1.04, 1);
        leaf(d, 708, 503, 1.47 + 0.09 * sin(t), 1.18, -1);
        leaf(d, 460, 534, -1.36 + 0.06 * sin(t), 0.97, 1);
        place(
          855,
          412,
          0.89 + 0.14 * sin(t * 2),
          () => {
            fill(red, 'M0 18C-67 0 -53 -83 -20 -95Q-10 -113 8 -101Q38 -112 39 -77C68 -44 28 -2 0 18Z');
            fill([0.57, 0], 'M0 18Q-30 -38 -7 -101Q-70 -40 0 18Z');
            fill(blue, 'M0 24Q-56 -4 -51 -60Q-29 -28 3 -15Q42 -46 43 -69Q54 -8 0 24Z');
            line(white, 2, 'M-30 -24Q-23 -3 -6 6 M8 -3Q34 -23 39 -36');
          },
          0.88,
        );
        place(
          607 + bounce,
          337 + 6 * cos(t),
          0.08 * sin(t),
          () => {
            poppy(d, t, open, params.overprint, bad);
          },
          1.04,
          0.99,
        );
        place(
          366,
          422 + 4 * cos(t),
          -0.5 + 0.1 * cos(t),
          () => {
            poppy(d, t + 2, open, params.overprint, bad, 0.4);
          },
          0.4,
          0.37,
        );
        place(309 + 31 * cos(t), 335 + 12 * sin(t * 2), 0.19 * sin(t * 3), () => bee(d, t), 0.78);
        for (const x of [19, 941]) {
          for (const y of [19, 521]) registration(layer.ctx, x, y, 10, layer.color);
        }
      },
      { reveal: [reveal, 1], shiftX: -9 * (1 - open), shiftY: 6 * (1 - open) },
    );
  }

  // The smaller fish move against the lead. Their backs follow the tangent
  // of the current, while their tails lag by a fraction of a beat.
  function sardine(d, beat, near) {
    const { dot, fill, line, place, crop, dark } = d;
    const head = near ? blue : [0, 0.67],
      fin = near ? dark : blue;
    place(
      -34,
      1,
      -0.22 * sin(beat),
      () => {
        const tail = 'M5 0L-23 -16Q-22 -4 -16 0Q-22 4 -25 14Z';
        line(white, 4, tail);
        fill(fin, tail);
        line(white, 1.5, 'M-5 0L-16 -6M-4 1L-16 5');
      },
      0.9 + 0.17 * cos(beat),
      1,
    );
    const shape = 'M-41 0Q-11 -18 19 -14Q34 -12 44 -2Q27 21 -8 11Z';
    const top = 'M-18 -9Q-21 -15 -21 -21Q-4 -21 9 -9Z';
    line(white, 4, shape);
    line(white, 4, top);
    fill(head, top);
    fill(head, shape);
    crop(shape, () => {
      fill(white, 'M-47 0Q1 -4 52 2V24H-49Z');
      fill([0, 0.34], 'M-50 0Q17 15 52 0V24H-49Z');
      for (let i = 0; i < 5; i++) dot(fin, -24 + i * 8, -5 + 1.3 * cos(i), 1.9);
      line(head, 2.5, 'M15 -8Q10 4 18 12');
      line(fin, 1.5, 'M-30 3Q10 22 46 -3');
    });
    dot(white, 27, -5, 6.2);
    dot(fin, 28.3, -4.8, 3.6);
    dot(white, 29.9, -6.2, 1.1);
    fill(near ? red : blue, 'M5 -3Q-7 0 -8 10Q2 7 5 -3Z');
  }

  function current(d, t) {
    const { dot, line, fill, place } = d;
    fill([0, 0.12], 'M0 0H960V181Q817 137 643 195T265 208Q118 188 0 250Z');
    fill([0, 0.245], 'M0 0H960V88C780 20 394 191 0 125Z');
    fill([0, 0.15], 'M0 418C266 362 526 497 960 342V540H0Z');
    fill([0, 0.38], 'M0 472C210 406 622 588 960 390V540H0Z');
    for (let i = 0; i < 2; i++) {
      const y = i ? 479 : 68,
        amplitude = i ? 23 : 27;
      for (let j = 0; j < 8; j++) {
        const theta = (j / 8 - t / tau) * tau;
        const progress = (theta / tau + 1) % 1;
        const x = progress * 1240 - 140 + 10 * sin(j * 11.5);
        const phase = progress * tau + i * 2.8;
        const height = y + amplitude * sin(phase) + (j % 2 ? 24 : -19) + 8 * cos(t * 3 + j);
        const tilt = 0.17 * cos(phase) + 0.09 * sin(t * 4 + j);
        place(
          x,
          height,
          tilt,
          () => sardine(d, t * 9 + j, j % 3 !== 0),
          -(1 + 0.28 * sin(j * 3.6)),
          1.2 + 0.24 * cos(j * 3),
        );
      }
    }
    const random = seed(671);
    for (let i = 0; i < 32; i++) {
      const x = random() * 960,
        y = random() * 540;
      if (x > 160 && x < 754 && y > 100 && y < 429) continue;
      const ink = y < 108 || y > 440 ? white : [0, 0.74];
      const len = 18 + random() * 42;
      const offset = 12 * sin(t * 2 + i);
      line(ink, 2.2, 'M' + (x + offset) + ' ' + y + 'q' + len * 0.5 + ' -6 ' + len + ' -5');
    }
    for (let i = 0; i < 11; i++) {
      const x = i % 2 ? 35 + 43 * cos(i) : 872 + 85 * cos(i);
      const y = (i * 191 - (540 * t) / tau + 540) % 540;
      dot(y < 150 || y > 440 ? white : [0, 0.3], x + 13 * sin(t + i), y, 3 + 3 * sin(i * 2) + 0.3);
    }
  }

  function kelp(d, t, x, sign, size) {
    const { fill, line, place, dark } = d;
    place(
      x,
      560,
      0,
      () => {
        for (let i = 0; i < 7; i++) {
          place(
            6 * i,
            0,
            (i - 3) * 0.25 + 0.26 + 0.08 * sin(t * 2 + i),
            () => {
              fill(
                i % 2 ? dark : blue,
                'M-6 4Q-41 -68 -21 -109C-14 -126 -36 -134 -29 -162Q-4 -141 2 -108C26 -99 22 -76 9 -59Q-2 -38 7 -2Z',
              );
              line(white, 1.7, 'M0 1C-27 -77 11 -65 -22 -143');
            },
            0.78 + 0.1 * sin(i),
            0.88 + 0.21 * cos(i * 3),
          );
        }
      },
      sign * size,
      size,
    );
  }

  function fanTail(d, wave) {
    const { fill, line, crop, place, dot } = d;
    place(
      -77,
      0,
      0.14 + 0.24 * sin(wave),
      () => {
        const fin =
          'M8 -5C-31 -19 -48 -69 -112 -79Q-92 -63 -104 -51Q-83 -40 -95 -31Q-74 -9 -54 -7Q-83 0 -109 40Q-104 46 -108 54Q-99 53 -111 71C-67 78 -26 34 8 7Z';
        fill(red, fin);
        crop(fin, () => {
          fill([0.46, 0], 'M-108 -103Q-58 -28 -11 -4Q-88 -34 -123 -68L-140 0Q-72 -20 -26 -3Q-55 -8 -112 78H-134Z');
          fill([1, 0.22], 'M-76 -37Q-47 -10 -14 0Q-56 15 -68 44Q-34 20 8 9V-6Z');
          for (let j = -6; j <= 6; j++) {
            const y = j * 13;
            fill([0.03, 0], 'M-13 0Q-48 ' + y * 0.56 + ' -117 ' + y + 'Q-81 ' + (y * 0.85 + 2) + ' -13 0Z');
          }
          for (let j = 0; j < 7; j++) dot(red, -103 + j * 5, -49 + j * 2.3, 1.8);
        });
        line([1, 0.25], 2.5, 'M-99 58Q-59 15 -6 4');
      },
      0.94 + 0.13 * cos(wave),
      0.93 + 0.05 * sin(wave),
    );
  }

  function goldfish(d, t, puff) {
    const { fill, dot, line, crop, place, dark } = d;
    const beat = t * 5;
    fanTail(d, beat);
    place(-23, -38, 0.05 * sin(beat), () => {
      const fin = 'M-42 7Q-58 -15 -43 -43Q-19 -32 -16 -48Q-1 -41 5 -56Q24 -52 26 -65Q61 -57 79 -16L82 5Z';
      fill(red, fin);
      crop(fin, () => {
        for (let j = 0; j < 9; j++) {
          const x = -37 + j * 11;
          line([0.25, 0], 1.6, 'M' + x + ' ' + (-27 - 29 * sin(j * 0.33)) + 'q8 13 19 38');
        }
      });
    });
    place(-23, 44, -0.11 * sin(beat), () => {
      fill([1, 0.24], 'M-31 -15Q-43 2 -71 17Q-60 41 -39 47Q-3 42 19 12Z');
      for (let j = 0; j < 4; j++) line(white, 1.6, 'M3 -5Q-28 26 ' + (-63 + 7 * j) + ' ' + (24 + j * 7));
    });
    const body =
      'M-99 -8C-63 -24 -31 -77 43 -71C99 -67 123 -43 133 -5Q139 3 130 12Q121 44 75 60C2 88 -68 19 -99 8Z';
    fill(red, body);
    crop(body, () => {
      fill([1, 0.29], 'M-120 -5Q3 -68 97 -49Q126 -41 143 -24V-92H-120Z');
      fill([0.61, 0], 'M-87 -5Q-56 -5 -28 -30T72 -45L86 63L-88 52Z');
      fill([0.27, 0], 'M-86 2Q6 10 62 -7L90 59L-82 65Z');
      for (let j = 0; j < 5; j++) {
        for (let i = 0; i < 8; i++) {
          const x = -79 + i * 17 + (j % 2 ? 8.5 : 0);
          const y = -44 + j * 15 + 0.003 * (x - 12) ** 2;
          place(x, y, -0.09, () => {
            const scale = 'M7 -8C-8 -11 -12 9 7 8Q-1 1 7 -8Z';
            fill(j < 2 ? red : [0.64, 0], scale);
            line(j < 3 ? [0.18, 0] : red, 1.3, 'M5 -7C-8 -9 -11 9 5 7');
          });
        }
      }
      fill(white, 'M-87 10Q34 58 142 9L137 76H-87Z');
      fill([0, 0.32], 'M-47 27Q69 93 144 9L134 103H-47Z');
      const gill = 'M70 -65C30 -44 34 43 82 58L138 26V-70Z';
      fill(red, gill);
      fill([0.61, 0], 'M55 -47C26 -23 40 36 64 49Q45 4 55 -47Z');
      fill([0.34, 0], 'M56 19Q110 36 140 1L147 68H93Q70 59 56 19Z');
      line([1, 0.42], 2.8, 'M53 -48C30 -19 37 34 73 49');
      fill(white, 'M-37 -31Q23 -76 90 -54Q30 -65 -37 -31');
      const random = seed(45);
      for (let i = 0; i < 23; i++) {
        const x = random() * 97 - 15;
        dot(white, x, -52 + 0.002 * (x - 40) ** 2 + random() * 9, 0.5 + random() * 1.25);
      }
    });
    line([1, 0.28], 1.5, 'M75 60C2 88 -68 19 -99 8');
    // A hinged pectoral fin moves out of phase with the tail.
    place(40, 13, -0.16 + 0.2 * sin(beat - 1.1), () => {
      const fin = 'M4 -6Q-33 -17 -68 11Q-68 24 -59 27Q-60 37 -53 39Q-48 50 -39 51Q-6 35 4 4Z';
      fill(red, fin);
      line([1, 0.51], 1.8, fin);
      for (let i = 0; i < 5; i++) {
        const x = -62 + i * 6;
        fill(
          [0.1, 0],
          'M-7 1 Q-42 ' + (3 + i * 7) + ' ' + x + ' ' + (13 + i * 8) + 'Q-31 ' + (11 + i * 6) + ' -7 1',
        );
      }
    });
    const blink = windowed(t / tau, 0.69, 0.71, 0.713, 0.736);
    place(
      88,
      -19,
      -0.19,
      () => {
        dot(dark, 0, 0, 24.5);
        dot(white, -1, 0, 22.6);
        dot(dark, 6.5 + 1.8 * cos(t), 1.2 + 3.4 * sin(t), 14);
        dot(white, 12, -5, 4.8);
        dot(white, 5, 5, 2.2);
      },
      1,
      1 - blink * 0.92,
    );
    fill(dark, 'M57 -38Q61 -56 84 -52Q67 -47 57 -38Z');
    dot(dark, 123, -5, 2.2);
    for (let i = 0; i < 3; i++) line(white, 2.1, 'M' + (66 + 6 * i) + ' 10l-3 7');
    line(dark, 2.8, 'M100 13Q109 34 133 10');
    dot(red, 132, 10, 6 + puff * 3, 4.7 + puff * 3.1, -0.56);
    dot(dark, 134, 10, 3 + puff * 3, 1.8 + 3.8 * puff, -0.56);
  }

  function fishPose(frame) {
    const t = (frame / 144) * tau;
    const x = 456 + 33 * sin(t),
      y = 280 + 14 * cos(2 * t);
    const tilt = -0.06 + 0.08 * sin(2 * t);
    const size = 1.83 + 0.15 * sin(t - 0.6);
    const nose = x + size * (134 * cos(tilt) - 10 * sin(tilt));
    const lips = y + size * (134 * sin(tilt) + 10 * cos(tilt));
    return { t, x, y, tilt, size, nose, lips };
  }

  function shoal(ctx, frame, params, bad) {
    const { t, x, y, tilt, size } = fishPose(frame);
    const puff = windowed(frame, 40, 50, 62, 70);
    expose(
      ctx,
      params,
      ['#ff5126', '#007579'],
      '#fff5d8',
      (d) => {
        const { dot, line, place } = d;
        current(d, t);
        place(x, y, tilt, () => goldfish(d, t, puff), size);
        const retreat = windowed(frame, 43, 57, 71, 109);
        place(
          854 - 38 * sin(t - 0.5) + 61 * retreat,
          279 + 42 * cos(t + 0.2) - 33 * retreat,
          -0.12 + 0.18 * sin(t * 3),
          () => sardine(d, t * 7, true),
          -1.02,
          1.28,
        );
        for (let i = 0; i < 3; i++) {
          const release = 45 + 9 * i;
          const elapsed = frame - release;
          if (elapsed < 0 || elapsed > 77) continue;
          const { nose, lips } = fishPose(release);
          const a = min(1, elapsed / 17);
          const bx = nose + 13 + 32 * a + 12 * sin(elapsed / 8);
          const by = lips - elapsed * (4.1 + 0.014 * elapsed);
          const r = 2 + a * (17 - i * 4);
          dot(white, bx, by, r);
          line(blue, 2, ellipse(bx, by, r));
          dot(blue, bx + r * 0.4, by - r * 0.4, r * 0.17);
        }
        kelp(d, t, -3, 1, 1.13);
        kelp(d, t + PI, 957, -1, 0.93);
      },
      { local: bad },
    );
  }

  // Jacket lettering and disc label share a set of four flared capitals.
  const lunaLetters = [
    'M1 0H58V5C42 6 42 7 42 23V81Q42 95 55 94C76 94 83 84 89 57H94L92 100H1V95Q12 95 12 85V15Q12 5 1 5Z',
    'M0 0H56V5C43 6 41 8 41 18V63C41 87 47 93 61 93Q83 93 83 63V27Q83 6 64 5V0H104V5Q91 6 91 27V62Q91 102 53 102Q11 102 11 67V18Q11 6 0 5Z',
    'M0 0H41L86 57V22Q86 6 68 5V0H108V5Q94 6 94 22V100H82L20 21V72Q20 94 37 95V100H-3V95Q12 92 12 72V18Q12 5 0 5Z',
    'M-10 100V95Q0 94 8 77L43 -1H59L99 85Q103 95 111 95V100H54V95Q71 95 66 84L60 69H20L16 79Q10 95 29 95V100Z M23 62H57L40 22Z',
  ].map((s) => new Path2D(s));

  function luna(d, pair, x, y, width, height = width / 4.13) {
    const { place, g, layer } = d;
    if (pair[layer.index] === null) return;
    place(
      x,
      y,
      0,
      () => {
        for (let i = 0; i < lunaLetters.length; i++) {
          place([0, 98, 207, 302][i], 0, 0, () => {
            g.fillStyle = layer.ink(pair[layer.index]);
            g.fill(lunaLetters[i], 'evenodd');
          });
        }
      },
      width / 413,
      height / 100,
    );
  }

  function sparkle(d, x, y, r, pair) {
    d.place(
      x,
      y,
      0,
      () => {
        d.fill(pair, 'M0 -1.3Q0 0 1 0Q0 0 0 1.3Q0 0 -1 0Q0 0 0 -1.3Z');
      },
      r,
    );
  }

  function jacketCat(d, t) {
    const { fill, line, dot, place, crop, dark } = d;
    const pivot = 18 * sin(t * 2);
    const tail =
      'M256 337C352 330 391 272 341 233C254 168 347 121 ' +
      (367 + pivot) +
      ' 165C' +
      (383 + pivot) +
      ' 196 355 214 342 201';
    line(blue, 32, tail);
    line(white, 8, 'M338 213L321 235');
    line(white, 6, 'M327 196L306 213');
    const body =
      'M107 225Q94 302 138 342C164 370 224 389 299 373C323 363 328 324 305 296C278 254 199 265 180 212Z';
    fill(blue, body);
    crop(body, () => {
      fill([0.53, 1], 'M211 236Q167 297 214 355T316 350H344V399H102V232Z');
      fill(white, 'M115 328Q136 260 199 286Q169 315 220 392H115Z');
      line(blue, 4, 'M145 282Q162 301 155 319');
    });
    fill(blue, 'M149 306Q136 344 101 353Q68 358 79 379H174Q196 334 181 299Z');
    fill(blue, 'M263 309Q262 365 210 360Q189 368 201 379H279Q301 346 292 315Z');
    line(white, 4, 'M222 350C199 324 234 298 257 304');
    for (const x of [91, 101, 214, 224]) line(white, 3, 'M' + x + ' 379q-2 -8 4 -12');
    place(144, 219, -0.13 + 0.035 * sin(3 * t), () => {
      const head =
        'M-90 -3Q-98 -40 -83 -107Q-55 -100 -29 -73C-10 -78 10 -77 25 -71Q47 -92 78 -104Q90 -55 80 -12C88 38 40 66 -7 63Q-102 58 -90 -3Z';
      fill(blue, head);
      fill(red, 'M-78 -39L-75 -84L-49 -59Z M45 -59L69 -83L69 -35Z');
      const wink = windowed(t / tau, 0.31, 0.35, 0.39, 0.44);
      for (const side of [-1, 1]) {
        place(38 * side - 3, -11, side * -0.05, () => {
          const blink = side < 0 ? wink : 0;
          place(
            0,
            0,
            0,
            () => {
              fill(white, 'M-24 -7Q-8 -31 22 -11Q17 32 -24 -7Z');
              dot(dark, 8, -3, 7, 12, -0.12);
              dot(white, 11, -8, 2.7);
            },
            1,
            1 - blink * 0.96,
          );
          if (blink > 0.6) line(white, 3, 'M-21 2Q-4 -8 20 1');
        });
      }
      fill(red, 'M-17 8Q-7 3 6 7Q5 14 -5 18Q-17 11 -17 8Z');
      line(white, 3, 'M-5 18C-4 32 -20 33 -26 24M-5 18Q7 39 21 21');
      for (let i = 0; i < 3; i++) {
        const y = 13 + i * 9;
        line(dark, 2.5, 'M-79 ' + y + 'L-127 ' + (y + 15 * i - 10) + ' M70 ' + y + 'L121 ' + (y + 15 * i - 10));
        line(white, 2.7, 'M-41 ' + y + 'L-84 ' + (y + 5 * i - 4) + ' M30 ' + y + 'L76 ' + (y + 5 * i - 4));
      }
    });
    place(160, 278, -0.13, () => {
      fill(red, 'M-2 -2Q-31 -32 -42 -22L-36 16Q-26 17 -2 4Q27 23 37 17L43 -20Q32 -26 -2 -2Z');
      dot(dark, 0, 0, 8);
      dot(red, 0, 0, 6);
    });
  }

  function jacket(d, t) {
    const { fill, rect, line, dot, type, crop, dark } = d;
    const cover = box(0, 0, 424, 424);
    rect([0, 0.55], -12, 14, 431, 425);
    rect(blue, -5, 6, 430, 423);
    fill(red, cover);
    crop(cover, () => {
      fill([0.65, 0], 'M-5 136Q215 77 430 136V425H-5Z');
      dot(white, 206, 252, 137);
      fill(red, 'M-3 361Q110 296 240 365Q325 388 428 282V428H-4Z');
      rect(white, 0, 377, 424, 47);
      luna(d, white, 12, 13, 397, 82);
      for (const [x, y, radius] of [
        [29, 144, 13],
        [268, 152, 15],
        [251, 194, 8],
        [24, 316, 7],
        [399, 216, 10],
        [364, 338, 13],
        [231, 120, 5],
      ]) {
        sparkle(d, x, y, radius * (1 + 0.17 * cos(t * 5 + y)), y === 216 || x < 55 || x > 350 ? white : red);
      }
      jacketCat(d, t);
      line(dark, 2, 'M17 413H407');
      type(blue, 'REZICS', 17, 404, 86, 17, { tracking: 1.3 });
      type(blue, 'MOONLIGHT TRIO', 126, 404, 172, 15, { tracking: 1.6 });
      type(blue, 'RZ–013', 333, 404, 73, 15, { tracking: 0.8 });
      line(blue, 1.5, 'M113 391V404M318 391V404');
    });
  }

  function deck(d) {
    const { rect, line, dot, place, dark, type } = d;
    rect([0.36, 1], -252, -212, 574, 471, 30);
    rect(blue, -251, -232, 574, 475, 30);
    rect(white, -249, -236, 570, 471, 30);
    rect([0, 0.22], -240, -227, 552, 453, 22);
    for (const [x, y] of [
      [-224, -211],
      [-224, 210],
      [292, -207],
      [292, 206],
    ]) {
      dot(blue, x, y, 6.5);
      line(white, 1.7, 'M' + (x - 3) + ' ' + (y + 3) + 'l6 -6');
    }
    for (let i = 0; i < 2; i++) {
      const y = 79 + i * 70;
      place(253, y, 0, () => {
        dot([0, 0.54], -3, 6, 25);
        dot(dark, 0, 0, 24);
        dot(white, 1, -3, 20);
        dot(i ? red : blue, 1, -3, 15.5);
        line(white, 3.5, i ? 'M1 -5L11 -14' : 'M1 -4L-7 -15');
      });
    }
    rect(white, 236, 181, 34, 19, 6);
    type(blue, '33', 245, 195, 16, 14);
    dot(blue, 0, 3, 225);
    dot(white, 0, 0, 221);
    dot(dark, 0, 0, 216);
    for (let i = 0; i < 120; i++) {
      place(0, 0, (i * tau) / 120, () => rect(white, 207, -2, 7, 4));
    }
  }

  function vinyl(d, turn) {
    const { line, place, dot, crop, fill, type, dark } = d;
    dot(dark, 0, 0, 205);
    for (let i = 0; i < 37; i++) {
      const r = 80 + i * 3.33;
      line(i % 6 ? [0.58, 1] : blue, i % 6 ? 0.81 : 1.8, ellipse(0, 0, r));
    }
    place(0, 0, -0.38 + 0.06 * sin(turn), () => {
      const gleam = 'M4 9L-83 -210H33L-3 7L83 210H-33Z';
      crop(gleam, () => {
        for (let r = 82; r < 204; r += 3.33) line(blue, 1.7, ellipse(0, 0, r));
      });
      crop('M0 0L-25 -200H-3L0 0L25 200H4Z', () => {
        for (let r = 82; r < 204; r += 5) line([0, 0.74], 1.4, ellipse(0, 0, r));
      });
    });
    place(0, 0, turn, () => {
      for (let i = 0; i < 9; i++) {
        const arc = new Path2D();
        arc.arc(0, 0, 93 + i * 12, 0.11 + i * 5.4, 0.38 + i * 5.4);
        line(i % 2 ? blue : [0, 0.68], 1.5, arc);
      }
      dot(white, 0, 0, 76);
      dot(red, 0, 0, 69);
      line(blue, 1.7, ellipse(0, 0, 66));
      fill(white, 'M-66 0Q0 -38 66 0Q0 38 -66 0Z');
      dot(blue, 0, 0, 18);
      luna(d, white, -39, -43, 77);
      type(blue, 'SIDE A', -21, 41, 42, 11, { tracking: 1 });
      type(blue, '33', 28, 4, 13, 10);
      type(blue, '13', -42, 4, 13, 10);
      sparkle(d, 0, 54, 4, white);
      for (const x of [-12, 12]) dot(white, x, 53, 1.5);
    });
    dot(dark, 0, 0, 8);
    dot(white, 1, -2, 5.5);
  }

  function tonearm(d, frame) {
    const { dot, place, line, rect, dark, fill } = d;
    // Intersect the arm's circle with each successive playing radius.
    // On the downstroke the tip sits over the lead-in groove before release.
    const px = 246,
      py = -148,
      length = 258;
    const distance = Math.hypot(px, py);
    const radius = 188 - 96 * smooth(frame, 25, 109);
    const target =
      Math.atan2(-py, -px) - Math.acos((distance ** 2 + length ** 2 - radius ** 2) / (2 * distance * length));
    const swing = windowed(frame, 3, 21, 113, 128);
    const lift = 1 - windowed(frame, 20, 26, 108, 114);
    const angle = 1.79 + (target - 1.79) * swing;
    dot([0, 0.67], px - 5, py + 10, 48);
    dot(dark, px, py, 47);
    dot(white, px, py, 43);
    dot([0, 0.64], px, py, 37);
    place(px - 3 - 7 * lift, py + 5 + 8 * lift, angle, () => {
      rect([0.7, 1], -57, -8, 293, 16, 5);
      rect([0.72, 1], 208, -16, 56, 32, 4);
    });
    place(px, py, angle, () => {
      rect(dark, -60, -10, 287, 20, 4);
      rect(white, -55, -7, 280, 14, 3);
      rect([0, 0.38], 20, -6, 197, 5);
      rect(blue, -63, -22, 31, 44, 6);
      for (let i = 0; i < 4; i++) rect(white, -58 + i * 6, -16, 2, 32);
      rect(blue, 168, -8, 5, 16);
      rect(blue, 178, -8, 2, 16);
      fill(dark, 'M203 -12L222 -17H259Q265 -17 265 -12V12Q265 17 259 17H222L203 12Z');
      rect(white, 214, -13, 48, 26, 4);
      rect(red, 224, -10, 35, 20, 2);
      dot(dark, length, 0, 4.2);
      for (let i = 0; i < 2; i++) dot(white, 232, i ? 5 : -5, 2.7);
      line(white, 4, 'M218 8L203 38H192');
      dot(dark, 0, 0, 27);
      dot(red, 0, 0, 23);
      dot(white, 0, 0, 13);
      dot(blue, 0, 0, 9);
      rect(white, -2, -6, 4, 12);
    });
  }

  function moonlight(ctx, frame, params, bad) {
    const t = (tau * frame) / 130;
    const cue = windowed(frame, 0, 34, 95, 130);
    expose(
      ctx,
      params,
      ['#ff7435', '#243bb8'],
      '#fff2d2',
      (d) => {
        const { place, rect, line } = d;
        rect([0.29, 0], 0, 0, 960, 540);
        for (let i = 0; i < 6; i++) {
          line(red, 2.5, 'M-50 ' + (98 + 15 * i) + 'l1030 -270');
        }
        place(628, 264, 0.02, () => {
          deck(d);
          vinyl(d, 3 * t);
          tonearm(d, frame);
        });
        place(
          268 - 16 * cue,
          265 - 4 * sin(2 * t),
          0.065 - 0.164 * cue + 0.024 * sin(t * 4),
          () => {
            place(-212, -212, 0, () => jacket(d, t));
          },
          0.97,
        );
      },
      { shiftX: bad ? -26 : 0, shiftY: bad ? 17 : 0 },
    );
  }

  globalThis.RezicsStudy = {
    id: 'riso',
    number: '13',
    name: 'Two-ink Risograph',
    blurb: 'Two spot inks cross on warm paper to make a third, darker color.',
    controls: [
      { id: 'plate', label: 'Plate (0 both)', min: 0, max: 2, value: 0, step: 1, unit: '' },
      { id: 'overprint', label: 'Overprint', min: 0, max: 100, value: 100, step: 5, unit: '%' },
      { id: 'pitch', label: 'Dot pitch', min: 3, max: 12, value: 5, step: 0.5, unit: ' px' },
      { id: 'angle', label: 'Screen angle', min: -45, max: 45, value: 15, step: 1, unit: '°' },
      { id: 'x', label: 'Register X', min: -12, max: 12, value: 2, step: 0.5, unit: ' px' },
      { id: 'y', label: 'Register Y', min: -12, max: 12, value: -1.5, step: 0.5, unit: ' px' },
    ],
    clips: [
      {
        id: 'bloom',
        title: 'Open gardens',
        frames: 156,
        hero: 74,
        events: [21, 59, 125],
        note: 'Watch the vermilion pass meet the blue headline. The poppy opens into both O shapes while their counters stay legible.',
        fault: 'A broad knockout cuts away the lower half of the lettering.',
        fix: 'Let the petals overprint the title and reserve paper inside the seed head.',
        paint: bloom,
      },
      {
        id: 'shoal',
        title: 'Against the current',
        frames: 144,
        hero: 67,
        events: [29, 54, 102],
        note: 'The goldfish turns toward a passing sardine and blows three bubbles. Follow one dot on its cheek as the outline turns past it.',
        fault: 'A screen tied to the fish grows and swivels with each turn.',
        fix: 'Anchor the dots to the sheet and move only the silhouette.',
        paint: shoal,
      },
      {
        id: 'moonlight',
        title: 'Moonlight Trio',
        frames: 130,
        hero: 86,
        events: [25, 47, 110],
        note: 'The sleeve tips and the cat winks as the needle drops. Compare the two plates at the spindle while the label turns.',
        fault: 'A large shift splits the spindle, the stylus and the eyes into colored ghosts.',
        fix: 'Align the plates at the spindle and keep the remaining shift narrower than the stylus.',
        paint: moonlight,
      },
    ],
  };
})();
